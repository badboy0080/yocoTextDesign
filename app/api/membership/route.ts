import { readContact } from "@/lib/membership-contact";
import { validMembershipRequest } from "@/lib/membership-request";
import { randomBytes } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { afdianConfig, queryOrder, settle, tradePattern } from "@/lib/afdian";
import { adminEmailSet, currentBillingIdentity } from "@/lib/local-accounts";
import { redeemVoucher } from "@/lib/membership-vouchers";
import { contactQR, manualEnabled, memberRef, memberReceipts, bindingCode, membership, paymentLedger, type Receipt, type Ledger } from "@/lib/membership";
import { PLANS, type MembershipState } from "@/lib/membership-plans";

const headers = { "Cache-Control": "private, no-store" };
function fail(message: string, status: number) {
  return NextResponse.json({ message }, { status, headers });
}

function isDemo(req: NextRequest) {
  return process.env.NODE_ENV === "development" && process.env.YOOCO_MEMBERSHIP_DEMO === "1"
    && /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(req.headers.get("host") || "");
}

// 本机演示只存进程内订单，既不使用登录账号，也不访问爱发电和云存储。
const demoOrders = new Map<string, Receipt>();
const demoLedger: Ledger = {
  async record(trade, row) {
    const key = row.code + trade;
    if (!demoOrders.has(key)) demoOrders.set(key, row);
    return demoOrders.get(key)!;
  },
  async read(code) { return [...demoOrders.values()].filter(row => row.code === code); },
};

async function demo(req: NextRequest, action?: { reset?: boolean; months?: number; trade?: string }) {
  const cookie = req.cookies.get("yooco_demo")?.value;
  const code = cookie && /^YC-[A-F0-9]{20}$/.test(cookie)
    ? cookie : "YC-" + randomBytes(10).toString("hex").toUpperCase();
  if (action && cookie !== code) return fail("请刷新后重新选择方案。", 400);
  if (action?.reset === true) {
    for (const [key, row] of demoOrders) if (row.code === code) demoOrders.delete(key);
  } else if (action) {
    const plan = PLANS.find(p => p.months === action.months);
    if (!plan || typeof action.trade !== "string" || !tradePattern.test(action.trade)) {
      return fail("请刷新后重新选择方案。", 400);
    }
    await settle(demoLedger, "preview", action.trade, {
      out_trade_no: action.trade, status: 2, product_type: 0, remark: code,
      plan_id: "preview", month: plan.months, total_amount: (plan.cents / 100).toFixed(2),
    }, code);
  }
  const response = NextResponse.json<MembershipState>({
    mode: "demo", signedIn: true, code, ...membership(await demoLedger.read(code)),
  }, { headers });
  response.cookies.set("yooco_demo", code, { httpOnly: true, sameSite: "strict", path: "/api/membership" });
  return response;
}

export async function GET(req: NextRequest) {
  if (isDemo(req)) return demo(req);
  try {
    const config = afdianConfig();
    const live = config && process.env.NEXT_PUBLIC_MEMBERSHIP === "1" && process.env.AFDIAN_CHECKOUT_ENABLED === "1";
    const allowed = adminEmailSet().size > 0 && process.env.YOOCO_WECHAT_OPEN !== "0";
    const setting = allowed ? await readContact() : null;
    const contact = setting ? (setting.open ? "/api/membership/contact?v=" + setting.version : undefined)
      : allowed ? contactQR() : undefined;
    const user = (manualEnabled() || process.env.AFDIAN_BINDING_SECRET) ? await currentBillingIdentity(req) : null;
    const code = user && (contact ? memberRef(user) : bindingCode(user));
    const rows = user ? await memberReceipts(user) : [];
    return NextResponse.json<MembershipState>({
      mode: contact ? "manual" : live ? "live" : "preview", signedIn: !!user, redeemable: manualEnabled(),
      ...(contact ? { contact, code: code || undefined } : code && live ? { code, checkout: config.url } : {}), ...membership(rows),
    }, { headers });
  } catch {
    return fail("会员状态暂时无法读取，请稍后刷新。", 503);
  }
}

export async function POST(req: NextRequest) {
  if (!validMembershipRequest(req)) return fail("请求来源无效。", 403);
  const body = await req.json().catch(() => null) as { voucher?: string; trade?: string; months?: number; reset?: boolean } | null;
  if (!body || typeof body !== "object") return fail("请检查订单信息。", 400);
  if (isDemo(req)) return demo(req, body);
  if (manualEnabled() && typeof body.voucher === "string") {
    try {
      const user = await currentBillingIdentity(req);
      const ref = user && memberRef(user);
      if (!ref) return fail("请先登录购买时使用的账号。", 401);
      if (!await redeemVoucher(body.voucher, ref)) return fail("兑换码无效或与当前账号不匹配。", 422);
      return GET(req);
    } catch {
      return fail("暂时无法确认结果，请用原码重试。", 503);
    }
  }
  const config = afdianConfig();
  if (!config) return fail("暂未开放核单。", 503);
  if (typeof body.trade !== "string" || !tradePattern.test(body.trade)) return fail("请输入爱发电订单号。", 400);
  try {
    const user = await currentBillingIdentity(req);
    const code = user && bindingCode(user);
    if (!code) return fail("请重新登录后核对订单。", 401);
    const ledger = await paymentLedger();
    const order = await queryOrder(config, body.trade);
    if (!await settle(ledger, config.planId, body.trade, order, code)) {
      return fail("未找到与本账号匹配的已付订单。请核对订单号和留言，勿重复付款。", 422);
    }
    return GET(req);
  } catch {
    return fail("暂时无法核单，请稍后重试，勿重复付款。", 503);
  }
}
