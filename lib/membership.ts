import { createHash, createHmac } from "node:crypto";
import { DAYS_PER_MONTH, PLANS } from "./membership-plans";

export type Identity = { id: number; createdAt: string; email: string };

export function manualEnabled() {
  return (process.env.YOOCO_VOUCHER_SECRET?.length ?? 0) >= 32;
}

// 只接受站内公开的联系二维码。关闭新购不影响已有订单和兑换。
export function contactQR() {
  const qr = process.env.YOOCO_WECHAT_QR || "";
  return process.env.YOOCO_WECHAT_OPEN === "1" && manualEnabled() && /^\/membership\/[\w-]+\.(png|webp|jpg)$/.test(qr) ? qr : undefined;
}

export function memberRef(user: Identity) {
  if (!manualEnabled()) return null;
  // 账号识别码只用于查找，授权仍由登录会话与独立兑换码校验。
  return "WX-" + createHash("sha256")
    .update(JSON.stringify([user.id, user.createdAt, user.email])).digest("hex").slice(0, 20).toUpperCase();
}

export function bindingCode(user: Identity) {
  const secret = process.env.AFDIAN_BINDING_SECRET;
  if (!secret || secret.length < 32) return null;
  // 删除后数字 id 有可能被复用。绑定码不含明文个人信息。
  return "YC-" + createHmac("sha256", secret)
    .update(JSON.stringify([user.id, user.createdAt, user.email]))
    .digest("hex").slice(0, 20).toUpperCase();
}

export type Receipt = { code: string; months: number; cents: number; at: number };
export type Ledger = {
  record: (trade: string, receipt: Receipt) => Promise<Receipt>;
  read: (code: string) => Promise<Receipt[]>;
};

export function membership(receipts: Receipt[]) {
  const expires = [...receipts].sort((a, b) => a.at - b.at).reduce(
    (end, row) => Math.max(end, row.at) + row.months * DAYS_PER_MONTH * 86400000, 0,
  );
  return { count: receipts.length, expires, active: expires > Date.now() };
}

// 每笔订单只创建一次。先锁定原始归属和时间，再补账号索引，中途失败可原样重试。
export type LedgerStore = "yooco-membership" | "yooco-membership-checks";
export async function paymentLedger(name: LedgerStore = "yooco-membership"): Promise<Ledger> {
  const { getStore } = await import("@edgeone/pages-blob");
  const store = await getStore(name);
  return {
    async record(trade, receipt) {
      const key = "orders/" + trade;
      try {
        await store.setJSON(key, receipt, { onlyIfNew: true });
      } catch (error) {
        if (!await store.getMetadata(key, { consistency: "strong" })) throw error;
      }
      const saved = await store.get(key, { type: "json", consistency: "strong" }) as Receipt | null;
      if (!saved || saved.code !== receipt.code || saved.months !== receipt.months || saved.cents !== receipt.cents) {
        throw new Error("Receipt conflict");
      }
      await store.setJSON(`members/${saved.code}/${trade}`, saved);
      return saved;
    },
    async read(code) {
      const prefix = `members/${code}/`;
      const { blobs } = await store.list({ prefix, consistency: "strong" });
      return Promise.all(blobs.filter(({ key }) => key.startsWith(prefix)).map(async ({ key }) => {
        const row = await store.get(key, { type: "json", consistency: "strong" }) as Receipt | null;
        if (!row || row.code !== code || !Number.isSafeInteger(row.at) ||
            !PLANS.some(p => p.months === row.months)) throw new Error("Invalid receipt");
        return row;
      }));
    },
  };
}

export async function memberReceipts(user: Identity) {
  const refs = [bindingCode(user), memberRef(user)].filter((ref): ref is string => !!ref);
  if (!refs.length) return [];
  const ledger = await paymentLedger();
  return (await Promise.all(refs.map(ref => ledger.read(ref)))).flat();
}

export async function membershipExpiry(user: Identity) {
  return membership(await memberReceipts(user)).expires;
}
