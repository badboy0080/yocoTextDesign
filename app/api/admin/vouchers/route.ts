import { currentBillingIdentity, adminEmailSet, billingIdentityExists } from "@/lib/local-accounts";
import { PLANS } from "@/lib/membership-plans";
import { manualEnabled } from "@/lib/membership";
import { issueVoucher } from "@/lib/membership-vouchers";

function respond(message: string, status: number, voucher?: string) {
  return Response.json({ message, voucher }, { status, headers: { "Cache-Control": "private, no-store" } });
}

export async function POST(request: Request) {
  if (!manualEnabled()) return respond("未开放兑换。", 404);
  if (request.headers.get("origin") !== new URL(request.url).origin ||
      request.headers.get("content-type")?.split(";")[0] !== "application/json") return respond("请求来源无效。", 403);
  try {
    const user = await currentBillingIdentity(request);
    if (!user || !adminEmailSet().has(user.email)) return respond("仅指定站长可发码。", 403);
    const data = await request.json().catch(() => null) as Record<string, unknown> | null;
    const plan = PLANS.find(p => p.months === data?.months && p.cents === data?.cents);
    if (!data || !plan || typeof data.trade !== "string" || typeof data.code !== "string" ||
        !/^WX-[0-9A-F]{20}$/.test(data.code) || !/^\d{12,64}$/.test(data.trade) ||
        !await billingIdentityExists(data.code)) return respond("请核对交易单号、金额、方案和账号识别码。", 400);
    const voucher = await issueVoucher(data.trade, data.code, plan, user.id);
    if (!voucher) return respond("这笔交易已用于其他账号或方案。", 409);
    return respond("请将兑换码私发给对应用户。", 200, voucher);
  } catch {
    return respond("发码状态未知，请用相同交易单号重试。", 503);
  }
}
