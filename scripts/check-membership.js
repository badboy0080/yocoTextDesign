import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { registerHooks } from "node:module";
import "./verify-credit-register.mjs";

// 只替换网络和云存储，通知处理、查单、订单归属、额度计算都运行产品代码。
const blobs = new Map();
let failIndex = false;
globalThis.membershipTestStore = {
  async setJSON(key, value, options) {
    if (key.startsWith("members/") && failIndex) throw Error("storage unavailable");
    if (options?.onlyIfNew && blobs.has(key)) throw Error("duplicate");
    blobs.set(key, value);
  },
  async get(key) { return blobs.get(key); },
  async getMetadata(key) { return blobs.has(key) ? {} : null; },
  async list({ prefix }) { return { blobs: [...blobs.keys()].filter(k => k.startsWith(prefix)).map(key => ({key})) }; },
};
registerHooks({
  resolve(specifier, context, next) {
    if (specifier.startsWith("@/lib/")) return {shortCircuit: true, url: new URL("../" + specifier.slice(2) + ".ts", import.meta.url).href};
    if (specifier === "@edgeone/pages-blob") return {
      shortCircuit: true, url: "data:text/javascript,export const getStore=()=>globalThis.membershipTestStore",
    };
    return next(specifier, context);
  },
});
const { POST } = await import("../app/api/membership/webhook/route.ts");
const { bindingCode, paymentLedger, membership } = await import("../lib/membership.ts");
const { settle } = await import("../lib/afdian.ts");
const { quotaAccountById } = await import("../lib/local-accounts.ts");

const secret = "test".repeat(10);
Object.assign(process.env, {
  AFDIAN_USER_ID: "test", AFDIAN_TOKEN: "dummy", AFDIAN_PLAN_ID: "plan",
  AFDIAN_BINDING_SECRET: secret, AFDIAN_WEBHOOK_SECRET: secret, AFDIAN_PLAN_URL: "https://afdian.com/a/test",
});
const user = { id: 42, email: "example@example.org", createdAt: new Date().toISOString(), name: "测试" };
blobs.set("accounts", { users: [user], sessions: [] });
const code = bindingCode(user);
assert.notEqual(bindingCode({...user, createdAt: "2020-01-01"}), code);
const trade = "20261221987654321234";
const paid = { status: 2, plan_id: "plan", month: 1, total_amount: "9.90", product_type: 0, out_trade_no: trade, remark: code };
let result = paid;
let requests = 0;
globalThis.fetch = async (url, options) => {
  requests++;
  assert.equal(url, "https://afdian.com/api/open/query-order");
  const {params, user_id, ts, sign} = JSON.parse(options.body);
  assert.equal(JSON.parse(params).out_trade_no, trade);
  assert.equal(sign, createHash("md5").update(`dummyparams${params}ts${ts}user_id${user_id}`).digest("hex"));
  return Response.json({ec: 200, data: {list: [result]}});
};
const notify = (key = secret) => POST(new Request("https://example.org/api/membership/webhook?key=" + key, {
  method: "POST", body: JSON.stringify({data: {type: "order", order: {...paid, month: 12}}}),
}));
const ledger = await paymentLedger();
const read = async () => membership(await ledger.read(code));
assert.equal((await notify("wrong")).status, 403);
assert.equal(requests, 0);
for (const patch of [{status: 1}, {total_amount: "0.01"}, {month: 3}, {plan_id: "other"},
  {remark: ""}, {remark: "not a code"}, {product_type: 1}, {redeem_id: "free"}, {out_trade_no: trade + "1"}]) {
  result = {...paid, ...patch};
  await notify();
  assert.equal((await read()).count, 0);
}
result = paid;
assert.equal(await settle(ledger, "plan", trade, paid, "YC-00000000000000000000"), false);
assert.equal((await read()).count, 0);
failIndex = true;
assert.equal((await notify()).status, 503);
failIndex = false;
const responses = await Promise.all([notify(),notify(),notify()]);
for (const response of responses) assert.equal((await response.json()).ec, 200);
const first = await read();
assert.equal(first.count, 1);
assert.equal(first.expires, blobs.get("orders/" + trade).at + 31 * 86400000);
assert.equal((await quotaAccountById(user.id)).account.dailyLimit, 30);
const storedUser = blobs.get("accounts").users.find(row => row.id === user.id);
storedUser.dailyLimit = 80;
assert.equal((await quotaAccountById(user.id)).account.dailyLimit, 80);
storedUser.unlimitedUses = true;
assert.equal((await quotaAccountById(user.id)).account.unlimitedUses, true);
await settle(ledger, "plan", trade+"2", {...paid, out_trade_no: trade+"2", month: 12, total_amount: "59.90"});
assert.equal((await read()).expires, first.expires + 372 * 86400000);
assert.equal(membership([{months: 1,at: 100}]).active, false);
assert.equal(membership([{months: 1,at: 100}, {months: 1,at: first.expires}]).expires, first.expires + 31*86400000);
console.log("membership checks passed");

// 微信核款只在指定管理员确认后发码，身份和交易单号都不可复用到别的订单。
const admin = await import("../app/api/admin/vouchers/route.ts");
const api = await import("../app/api/membership/route.ts");
const { memberRef, contactQR } = await import("../lib/membership.ts");
const { NextRequest } = await import("next/server.js");
const buyer = {...user, id: 55, email: "buyer@example.org", dailyLimit: 3, unlimitedUses: false};
const other = {...buyer, id: 56, email: "other@example.org", unlimitedUses: true};
const sessions = [user, buyer, other].map(person => ({
  userId: person.id, tokenHash: createHash("sha256").update("test-" + person.id).digest("hex"), expiresAt: Date.now() + 60000,
}));
blobs.set("accounts", {users:[user,buyer,other],sessions});
const origin = "https://example.org";
const req = (person, body, site = origin) => new NextRequest(origin + "/api/membership", {
  method: body ? "POST" : "GET", headers: { host: "example.org", origin: site,
    "content-type": "application/json", cookie: "yooco_session=test-" + person.id },
  ...(body && {body: JSON.stringify(body)}),
});
delete process.env.AFDIAN_BINDING_SECRET;
delete process.env.YOOCO_VOUCHER_SECRET;
assert.equal((await admin.POST(req(user, {}))).status, 404);
assert.equal((await (await api.GET(req(buyer))).json()).mode, "preview");
Object.assign(process.env, {ADMIN_EMAILS:user.email, YOOCO_VOUCHER_SECRET:"local-test".repeat(4), YOOCO_WECHAT_QR:"https://example.org/not-valid.png"});
assert.equal(contactQR(), undefined);
process.env.YOOCO_WECHAT_QR = "/membership/contact.png";
assert.equal(contactQR(), undefined);
process.env.YOOCO_WECHAT_OPEN = "1";
process.env.ADMIN_EMAILS = "";
assert.equal((await (await api.GET(req(buyer))).json()).mode, "preview");
process.env.ADMIN_EMAILS = user.email;
const info = await (await api.GET(req(buyer))).json();
assert.equal(info.mode,"manual");
assert.equal(info.code, memberRef(buyer));
assert.equal(info.contact, "/membership/contact.png");
assert.equal(info.code.includes(buyer.email),false);
const sale = {trade,code:info.code,months:1,cents:990};
assert.equal((await admin.POST(req(buyer,sale))).status,403);
assert.equal((await admin.POST(req(other,sale))).status,403);
assert.equal((await admin.POST(req(user,sale,"https://evil.invalid"))).status,403);
assert.equal((await admin.POST(req(user,{...sale,cents:1}))).status,400);
assert.equal((await admin.POST(req(user,{...sale,code:memberRef({...buyer,id:555})}))).status,400);
const issue = async sale => (await (await admin.POST(req(user,sale))).json()).voucher;
const voucher = await issue(sale);
assert.match(voucher,/^[A-F0-9]{32}$/);
assert.equal(await issue(sale), voucher);
const previousSecret = process.env.YOOCO_VOUCHER_SECRET;
process.env.YOOCO_VOUCHER_SECRET = "test-rotate".repeat(4);
assert.equal((await admin.POST(req(user,sale))).status,409);
assert.equal(memberRef(buyer), info.code);
process.env.YOOCO_VOUCHER_SECRET = previousSecret;
assert.equal((await admin.POST(req(user,{...sale,code:memberRef(other)}))).status,409);
assert.equal((await api.POST(req(other,{voucher}))).status,422);
assert.equal((await api.POST(req(buyer,{voucher:"no"}))).status,422);
assert.equal((await api.POST(req(buyer,{voucher},"https://evil.invalid"))).status,403);
assert.equal((await quotaAccountById(buyer.id)).account.dailyLimit,3);
const redeem = async voucher => (await (await api.POST(req(buyer,{voucher,months:12}))).json());
const results = await Promise.all([redeem(voucher),redeem(voucher),redeem(voucher)]);
assert.ok(results.every(s => s.count === 1 && s.active && s.expires === results[0].expires));
assert.equal((await quotaAccountById(buyer.id)).account.dailyLimit,30);
const quarterly = await issue({...sale,trade:trade+"3",months:3,cents:2670});
assert.equal((await redeem(quarterly)).expires,results[0].expires+93*86400000);
const annual = await issue({...sale,trade:trade+"9",months:12,cents:5990});
delete process.env.YOOCO_WECHAT_QR;
const last = await redeem(annual);
assert.equal(last.mode,"preview");
assert.equal(last.expires,results[0].expires+(93+372)*86400000);
const now = Date.now;
Date.now = () => last.expires + 100;
assert.equal((await quotaAccountById(buyer.id)).account.dailyLimit,3);
Date.now = now;
console.log("manual membership checks passed");

// 购买设置、云端自检和好友码必须由站长控制。上传后仍须明确开放。
const settingsRoute = await import("../app/api/admin/membership/route.ts");
const imageRoute = await import("../app/api/membership/contact/route.ts");
const { validMembershipRequest } = await import("../lib/membership-request.ts");
const localReq = new NextRequest("http://localhost:5324/api/admin/vouchers", {
  method: "POST", headers: {host:"127.0.0.1:5324",origin:"http://127.0.0.1:5324","content-type":"application/json"},
});
assert.equal(validMembershipRequest(localReq),true);
assert.equal(validMembershipRequest(req(user,{},"http://example.org")),false);
delete process.env.YOOCO_WECHAT_OPEN;
const image = Buffer.concat([Buffer.from([255,216]),Buffer.alloc(512),Buffer.from([255,217]),Buffer.from("trailing metadata")]);
const prepare = {action:"prepare",image:image.toString("base64")};
const change = (data, who=user, url=origin) => settingsRoute.POST(req(who,data,url));
assert.equal((await change(prepare,buyer)).status,403);
assert.equal((await change(prepare,user,"https://evil.invalid")).status,403);
assert.equal((await change({...prepare,image:"invalid"})).status,400);
failIndex=true;
assert.equal((await change(prepare)).status,503);
failIndex=false;
const {setting} = await (await change(prepare)).json();
assert.equal(setting.open,false);
const v=setting.version;
const photo = person => imageRoute.GET(new NextRequest(origin+"/api/membership/contact?v="+v, {
  headers:{cookie:"yooco_session=test-"+person.id},
}));
assert.equal((await photo(buyer)).status,404);
assert.equal((await photo(user)).status,200);
assert.equal((await change({action:"open",version:"stale"})).status,409);
assert.equal((await change({action:"open",version:v}, buyer)).status,403);
assert.equal((await change({action:"open",version:v})).status,200);
assert.equal((await change(prepare)).status,409);
const status=await (await api.GET(req(buyer))).json();
assert.equal(status.mode,"manual");
assert.equal(status.contact,"/api/membership/contact?v="+v);
const response=await photo(buyer);
assert.equal(response.headers.get("cache-control"),"private, no-store");
assert.deepEqual(Buffer.from(await response.arrayBuffer()),image);
assert.equal((await photo({id:999})).status,401);
assert.equal((await change({action:"close",version:v})).status,200);
assert.equal((await photo(buyer)).status,404);
assert.equal((await (await api.GET(req(buyer))).json()).mode,"preview");
assert.equal((await quotaAccountById(buyer.id)).account.dailyLimit,30);
console.log("membership contact checks passed");
