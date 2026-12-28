import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(fileURLToPath(new URL("../package.json", import.meta.url)));

function fail(message) {
  console.error(message);
  process.exit(1);
}

function read(relative) {
  return readFileSync(path.join(root, relative), "utf8");
}

const studio = read("public/studio.html");
const app = read("public/app.js");
const rate = read("lib/edgeone-rate-limit.ts");
const normalize = read("app/api/normalize/route.ts");
const tools = read("app/api/tools/route.ts");
const faq = read("lib/site-faq.ts");
const auth = read("components/auth-page.tsx");
const mcp = read("lib/mcp-http.js");

if (!studio.includes("登录后可以使用免费排版")) fail("工作台说明还在写未登录可以试用");
if (studio.includes("未登录也可以先试用")) fail("工作台说明还允许未登录试用");
if (!studio.includes('id="trialLoginActions"')) fail("工作台没有登录注册引导");
if (!studio.includes('href="/login?next=/studio.html"')) fail("未登录排版没有登录入口");
if (!studio.includes('href="/register?next=/studio.html"')) fail("未登录排版没有注册入口");
if (!studio.includes("免费积分用完了。邀请好友，双方各再得 +5 积分。")) fail("登录后积分用完的横幅被改掉了");

if (!app.includes("请先登录或注册后再使用免费排版。")) fail("工作台没有拦住未登录排版");
if (!app.includes("promptNeedLogin")) fail("点免费排版时没有引导登录或注册");
if (!app.includes('payload?.error?.code === "UNAUTHORIZED"')) fail("接口拒绝未登录时，前端没有改去登录");
if (app.includes("未登录时工作台仍可试用")) fail("工作台还写着未登录可以试用");

if (!rate.includes("LOGIN_REQUIRED_PROMPT")) fail("服务端没有未登录拒绝文案");
if (!rate.includes('throw loginRequired()')) fail("服务端没有拒绝未登录免费排版");
if (!rate.includes("未登录直接拒绝")) fail("配额说明还在给访客按 IP 计次");
if (!normalize.includes("peekNormalizeQuota") || !normalize.includes("prepareCreditSpend")) {
  fail("排版接口没有继续走现有扣次");
}
if (!tools.includes("prepareCreditSpend")) fail("人味改写没有继续走现有扣次");
if (!mcp.includes("requireAccount: true")) fail("MCP 不再要求登录账号");

if (!faq.includes("未登录不能使用免费排版")) fail("常见问题还在写未登录每天免费");
if (faq.includes("未登录每天免费 3 积分")) fail("常见问题还留着未登录免费积分");
if (auth.includes("免登录试用工作台")) fail("登录页还在写免登录试用");
if (!auth.includes("忘记密码") || !auth.includes('href="/forgot-password"')) fail("登录页没有忘记密码入口");

const tsx = path.join(root, "node_modules/tsx/dist/cli.mjs");
for (const script of [
  "scripts/check-account-admin.ts",
  "scripts/check-unlimited-uses.ts",
  "scripts/check-invite.ts",
  "scripts/check-reset-password.ts",
]) {
  const result = spawnSync(process.execPath, [tsx, path.join(root, script)], {
    stdio: "inherit",
    cwd: root,
  });
  if (result.status !== 0) fail(`${script} 没有通过`);
}

console.log("login layout checks ok");
