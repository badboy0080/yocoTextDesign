import { randomBytes, createHash } from "node:crypto";
import { manualEnabled, membership, paymentLedger } from "./membership";
import { issueVoucher, redeemVoucher } from "./membership-vouchers";
import { PLANS } from "./membership-plans";

const settingKey = "wechat/current";
type Setting = { version: string; open: boolean; checkedAt: number; operator: number };

async function settings() {
  const { getStore } = await import("@edgeone/pages-blob");
  return getStore("yooco-membership-settings");
}

export async function readContact() {
  if (!manualEnabled()) return null;
  const row = await (await settings()).get(settingKey, { type: "json", consistency: "strong" }) as Setting | null;
  if (!row || !/^[a-f0-9]{64}$/.test(row.version)) return null;
  return row;
}

export async function contactImage(version: string) {
  const image = await (await settings()).get("wechat/images/" + version, { type: "json", consistency: "strong" }) as string | null;
  if (!image) throw new Error("Contact image not found");
  const bytes = Buffer.from(image, "base64");
  if (createHash("sha256").update(bytes).digest("hex") !== version) throw new Error("Invalid contact image");
  return bytes;
}

// 只在指定站长操作时验证。测试身份、交易、订单均与真实账号账本隔离。
async function checkVouchers(operator: number) {
  const name = "yooco-membership-checks";
  const trade = () => BigInt("0x" + randomBytes(16).toString("hex")).toString().padStart(39, "0");
  const ref = () => "WX-" + randomBytes(10).toString("hex").toUpperCase();
  const code = ref();
  const other = ref();
  const number = trade();
  const voucher = await issueVoucher(number, code, PLANS[0], operator, name);
  if (!voucher || await issueVoucher(number, code, PLANS[0], operator, name) !== voucher ||
      await issueVoucher(number, other, PLANS[1], operator, name) ||
      await redeemVoucher(voucher, other, name)) throw new Error("Order binding failed");
  const ledger = await paymentLedger(name);
  if (!await redeemVoucher(voucher, code, name)) throw new Error("Redemption failed");
  const first = membership(await ledger.read(code));
  const renewal = await issueVoucher(trade(), code, PLANS[1], operator, name);
  if (!first.active || first.count !== 1 || !renewal || !await redeemVoucher(voucher, code, name) ||
      !await redeemVoucher(renewal, code, name)) throw new Error("Renewal failed");
  const next = membership(await ledger.read(code));
  if (next.count !== 2 || next.expires !== first.expires + 93 * 86400000 ||
      (await ledger.read(other)).length) throw new Error("Duplicate or misdirected credit");
}

export async function prepareContact(image: string, operator: number) {
  const bytes = Buffer.from(image, "base64");
  // 微信等应用有时会在 JPEG 结束标记之后写入附加信息。校验标记，保持原始字节。
  if (bytes.length > 512 * 1024 || bytes.length < 256 || bytes.readUInt16BE(0) !== 0xffd8 ||
      bytes.lastIndexOf(Buffer.from([0xff, 0xd9])) < 4) return null;
  const store = await settings();
  const version = createHash("sha256").update(bytes).digest("hex");
  await store.setJSON("wechat/images/" + version, bytes.toString("base64"));
  await contactImage(version);
  await checkVouchers(operator);
  const row: Setting = { version, open: false, checkedAt: Date.now(), operator };
  await store.setJSON(settingKey, row);
  return row;
}

export async function setContactOpen(version: string, open: boolean, operator: number) {
  const row = await readContact();
  if (!row || row.version !== version) return null;
  if (open) {
    if (process.env.YOOCO_WECHAT_OPEN === "0" || row.checkedAt < Date.now() - 86400000) return null;
    await contactImage(version);
  }
  const next = { ...row, open, operator };
  await (await settings()).setJSON(settingKey, next);
  return next;
}
