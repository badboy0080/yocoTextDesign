import { createHash, createHmac } from "node:crypto";
import { PLANS, type Plan } from "./membership-plans";
import { paymentLedger, manualEnabled, type LedgerStore } from "./membership";

function digest(text: string) {
  return createHash("sha256").update(text).digest("hex");
}

async function storage(name: LedgerStore) {
  const { getStore } = await import("@edgeone/pages-blob");
  return getStore(name);
}

type Voucher = { voucherHash: string; code: string; months: number; cents: number; issuedBy: number; issuedAt: number };

// 管理员核实收款后发码。相同交易只能对应一份权益，重试返回同一个码。
export async function issueVoucher(trade: string, code: string, plan: Plan, issuedBy: number, name: LedgerStore = "yooco-membership") {
  if (!manualEnabled() || !/^\d{12,64}$/.test(trade) || !/^WX-[0-9A-F]{20}$/.test(code)) return null;
  const voucher = createHmac("sha256", process.env.YOOCO_VOUCHER_SECRET!)
    .update("wechat-order:" + trade).digest("hex").slice(0, 32).toUpperCase();
  const key = "transactions/" + digest(trade);
  const store = await storage(name);
  const row: Voucher = { voucherHash: digest(voucher), code, months: plan.months, cents: plan.cents, issuedBy, issuedAt: Date.now() };
  try {
    await store.setJSON(key, row, { onlyIfNew: true });
  } catch (err) {
    if (!await store.getMetadata(key, { consistency: "strong" })) throw err;
  }
  const saved = await store.get(key, { type: "json", consistency: "strong" }) as Voucher | null;
  if (!saved) throw new Error("Cannot confirm voucher");
  if (saved.voucherHash !== row.voucherHash || saved.code !== code || saved.months !== plan.months || saved.cents !== plan.cents) return null;
  await store.setJSON("vouchers/" + saved.voucherHash, saved);
  return voucher;
}

export async function redeemVoucher(value: string, code: string, name: LedgerStore = "yooco-membership") {
  const voucher = value.trim().toUpperCase();
  if (!manualEnabled() || !/^[0-9A-F]{32}$/.test(voucher)) return false;
  const key = digest(voucher);
  const store = await storage(name);
  const saved = await store.get("vouchers/" + key, { type: "json", consistency: "strong" }) as Voucher | null;
  if (!saved || saved.voucherHash !== key || saved.code !== code || !PLANS.some(p => p.months === saved.months && p.cents === saved.cents)) return false;
  await (await paymentLedger(name)).record("wx-" + key, { code, months: saved.months, cents: saved.cents, at: Date.now() });
  return true;
}
