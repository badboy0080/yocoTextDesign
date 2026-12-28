import { createHash } from "node:crypto";
import { PLANS } from "./membership-plans";
import type { Ledger } from "./membership";

export function afdianConfig() {
  const { AFDIAN_USER_ID: userId, AFDIAN_TOKEN: token, AFDIAN_PLAN_ID: planId,
    AFDIAN_PLAN_URL: url, AFDIAN_WEBHOOK_SECRET: secret, AFDIAN_BINDING_SECRET: binding } = process.env;
  if (!userId || !token || !planId || !url || !secret || secret.length < 32 || !binding || binding.length < 32) return null;
  if (!/^https:\/\/afdian\.com\/(?:a|item|order)\//.test(url)) return null;
  return { userId, token, planId, url, secret };
}

type Config = NonNullable<ReturnType<typeof afdianConfig>>;
export const tradePattern = /^\d{12,48}$/;

// 爱发电通知只用于触发查单，金额、留言和付款状态只信任服务器查到的记录。
export async function queryOrder(config: Config, trade: string) {
  const params = JSON.stringify({ out_trade_no: trade });
  const ts = Math.floor(Date.now() / 1000);
  const sign = createHash("md5").update(`${config.token}params${params}ts${ts}user_id${config.userId}`).digest("hex");
  const response = await fetch("https://afdian.com/api/open/query-order", {
    method: "POST", cache: "no-store", redirect: "error", signal: AbortSignal.timeout(8000),
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ user_id: config.userId, params, ts, sign }),
  });
  if (!response.ok) throw new Error("Order query failed");
  const body = await response.json() as { ec?: number; data?: { list?: Record<string, unknown>[] } };
  if (body?.ec !== 200 || !Array.isArray(body.data?.list)) throw new Error("Order query rejected");
  return body.data.list.find(row => row?.out_trade_no === trade);
}

export async function settle(ledger: Ledger, planId: string, trade: string,
  order: Record<string, unknown> | undefined, expectedCode?: string) {
  if (!tradePattern.test(trade) || order?.out_trade_no !== trade || order.status !== 2 ||
      order.product_type !== 0 || order.plan_id !== planId || order.redeem_id) return false;
  const code = typeof order.remark === "string" ? order.remark.trim().toUpperCase() : "";
  if (!/^YC-[A-F0-9]{20}$/.test(code) || (expectedCode && code !== expectedCode)) return false;
  const plan = PLANS.find(p => p.months === order.month);
  if (!plan || order.total_amount !== (plan.cents / 100).toFixed(2)) return false;
  await ledger.record(trade, { code, months: plan.months, cents: plan.cents, at: Date.now() });
  return true;
}
