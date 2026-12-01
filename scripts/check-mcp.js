import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  authenticateApiKey,
  issueApiKey,
  listApiKeys,
  resetKeyMemoryForTests,
  revokeApiKey,
  storedKeysForTests,
  useKeyStoreForTests,
} from "../lib/mcp-api-keys.js";
import { handleMcpHttp } from "../lib/mcp-http.js";
import { MCP_THEMES } from "../lib/mcp-themes.js";
import { buildWorkbenchCopyHtml } from "../lib/wechat-copy.js";

function fail(message) {
  console.error(message);
  process.exit(1);
}

function assert(condition, message) {
  if (!condition) fail(message);
}

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (relative) => readFileSync(path.join(root, relative), "utf8");

const themesSource = read("public/themes.js");
const orderLine = themesSource.slice(themesSource.indexOf("const THEME_ORDER"), themesSource.indexOf(";", themesSource.indexOf("const THEME_ORDER")));
const themeOrder = [...orderLine.matchAll(/"([^"]+)"/g)].map((match) => match[1]);
assert(themeOrder.length === 15, "主题顺序应该是十五套");
for (const id of themeOrder) {
  const start = themesSource.indexOf(`\n  ${id}: {`);
  const slice = themesSource.slice(start, start + 240);
  const label = slice.match(/label:\s*"([^"]+)"/);
  assert(label, `主题表缺少 ${id} 的显示名`);
  const listed = MCP_THEMES.find((theme) => theme.id === id);
  assert(listed && listed.label === label[1], `${id} 的显示名要和主题表一致`);
}
assert(MCP_THEMES.at(-1)?.id === "classic" && MCP_THEMES.at(-1)?.label === "经典", "最后要留经典");
assert(!MCP_THEMES.some((theme) => theme.label === "杂志编辑部"), "不要把杂志编辑部列进 MCP");

const rateSource = read("lib/edgeone-rate-limit.ts");
assert(!rateSource.includes("skip quota"), "额度存储失败不能再写成跳过");
assert(rateSource.includes("QUOTA_UNAVAILABLE"), "额度存储失败要有拒绝码");
assert(rateSource.includes("skipIpMinute"), "MCP 不能套用同一 IP 每分钟 2 次");
const defaultRate = rateSource.match(/DEFAULT_MCP_KEY_PER_MINUTE = (\d+)/);
assert(defaultRate && defaultRate[1] === "30", "默认每分钟次数要写在代码里");
assert(rateSource.includes("MAX_MCP_KEY_PER_MINUTE = 120"), "每分钟上限要写在代码里");
const doc = read("docs/mcp.md");
assert(doc.includes(defaultRate[1]), "说明里的每分钟次数要和代码一致");
assert(doc.includes("120"), "说明里要写每分钟上限");
assert(doc.includes("https://www.yoooco.com/mcp"), "说明里要有远程地址");
assert(doc.includes("/mcp-guide"), "说明里要写公开说明页");
assert(doc.includes("Bearer"), "说明里要写 Bearer");

const home = read("app/home-landing.tsx");
assert(home.includes('className="ol-mcp"') && home.includes('href="/mcp-guide"') && home.includes(">MCP<"), "首页顶栏要有 MCP 图标入口");
const guide = read("app/mcp-guide/page.tsx");
for (const piece of [
  "AccountLayout",
  "/account",
  "明文只在签发当时出现一次",
  "Streamable HTTP",
  "https://www.yoooco.com/mcp",
  "Authorization",
  "Bearer",
  "yooco_credits",
  "yooco_themes",
  "yooco_normalize",
  "1 积分",
  "能直接复制进微信公众号",
  "复制排版",
  "未登录试用",
  "人味改写",
  "历史稿",
  "OAuth",
  "本地安装包",
]) {
  assert(guide.includes(piece), `说明页要写明：${piece}`);
}
assert(!existsSync(new URL("../app/mcp/page.tsx", import.meta.url)), "说明页不能占用 /mcp");
assert(guide.includes("AgentPrompt"), "说明页要放上可复制提示词");
const prompt = read("app/mcp-guide/agent-prompt.tsx");
assert(prompt.includes("发给个人 agent 的提示词"), "提示词一节要有标题");
assert(prompt.includes("navigator.clipboard.writeText"), "提示词要能复制");
assert(prompt.includes(">复制<"), "提示词要有复制按钮");
for (const piece of [
  "yooco_credits",
  "yooco_themes",
  "yooco_normalize",
  "https://www.yoooco.com/mcp",
  "https://www.yoooco.com/account",
  "不要走未登录试用",
  "能直接复制进微信公众号",
  "成功会扣 1 积分",
  "额度存不上",
  "不要编造",
]) {
  assert(prompt.includes(piece), `可复制提示词要写明：${piece}`);
}
for (const relative of ["app/mcp-guide/page.tsx", "app/mcp-guide/agent-prompt.tsx", "docs/mcp.md", "lib/mcp-http.js"]) {
  const source = read(relative);
  for (const stale of ["结构化主题稿", "不是可直接粘贴到公众号的 HTML", "不是能直接贴进微信", "不是微信 HTML", "这还不是"]) {
    assert(!source.includes(stale), `${relative} 还写着旧说法：${stale}`);
  }
}
assert(doc.includes("能直接复制进微信公众号") && doc.includes("复制排版"), "说明文档要写明返回的是公众号稿");
assert(!doc.includes("公众号 HTML、本地安装包"), "说明文档不要再把公众号稿写成不做");
const copyLib = read("lib/wechat-copy.js");
assert(copyLib.includes("public/app.js") && copyLib.includes("function buildCopyHtml()"), "公众号稿要复用工作台的 buildCopyHtml");
assert(!/yooco_[A-Za-z0-9_-]{16,}/.test(prompt), "提示词里不能写真实钥匙");

for (const relative of ["app/mcp/route.ts", "lib/mcp-http.js", "lib/mcp-api-keys.js", "lib/mcp-themes.js"]) {
  const source = read(relative);
  for (const banned of ["humanize", "/api/track", "/api/waitlist", "/api/metrics", "/api/admin", "buildCopyHtml"]) {
    assert(!source.includes(banned), `${relative} 不要带上 ${banned}`);
  }
}
const route = read("app/mcp/route.ts");
assert(route.includes("getDeepseekApiKey"), "优化排版要复用现有的模型入口");
assert(route.includes("prepareCreditSpend"), "扣积分要复用现有逻辑");
assert(!route.includes('runtime = "edge"') && !route.includes("runtime = 'edge'"), "MCP 不要放进 Edge Functions");
assert(read("lib/mcp-http.js").includes("requireAccount: true"), "MCP 排版必须绑定登录账号");
assert(read("lib/mcp-http.js").includes("requireStore: true"), "MCP 排版在额度存不上时必须拒绝");

function post(body, { token, version = "2026-07-28", accept, origin, extra = {} } = {}) {
  const headers = new Headers({
    "content-type": "application/json",
    accept: accept === undefined ? "application/json, text/event-stream" : accept,
  });
  if (version) headers.set("mcp-protocol-version", version);
  if (body?.method) headers.set("mcp-method", body.method);
  if (body?.params?.name) headers.set("mcp-name", body.params.name);
  if (token) headers.set("authorization", `Bearer ${token}`);
  if (origin) headers.set("origin", origin);
  for (const [key, value] of Object.entries(extra)) headers.set(key, value);
  return new Request("https://www.yoooco.com/mcp", {
    method: "POST",
    headers,
    body: JSON.stringify(body),
  });
}

function rpc(method, params, id = 1) {
  return { jsonrpc: "2.0", id, method, params };
}

function deps(overrides = {}) {
  const calls = { normalize: 0, prepare: 0, spend: 0, peek: 0 };
  return {
    calls,
    authenticate: async (token) => {
      if (!token) return { ok: false, code: "missing" };
      if (token === "yooco_revoked_key_abcdefghijk") return { ok: false, code: "revoked" };
      if (token === "yooco_valid_key_abcdefghijklm") return { ok: true, userId: 4, keyId: "yk_test", prefix: "yooco_valid" };
      return { ok: false, code: "invalid" };
    },
    loadAccount: async () => ({ ok: true, account: { id: 4, dailyLimit: 3 } }),
    peekCredits: async () => {
      calls.peek += 1;
      return {
        remaining: 3,
        limit: 3,
        bonus: 0,
        enforced: true,
        credits: { remaining: 3, limit: 3, bonus: 0, unlimited: false },
      };
    },
    consumeRate: async () => {},
    prepareCreditSpend: async (_request, cost, options) => {
      calls.prepare += 1;
      calls.prepareOptions = options;
      calls.cost = cost;
      return { request: _request, unlimited: false, skipped: false, userId: 4, limit: 3, bonus: 0 };
    },
    spendCredits: async (_user, action, cost) => {
      calls.spend += 1;
      return {
        remaining: 2,
        limit: 3,
        bonus: 0,
        enforced: true,
        credits: { remaining: 2, limit: 3, bonus: 0, unlimited: false, action, cost },
      };
    },
    normalizeWithDeepSeek: async () => {
      calls.normalize += 1;
      return { document: { title: "稿" }, template: { name: "样" }, summary: { paragraphCount: 1 } };
    },
    listThemes: async () => MCP_THEMES,
    ...overrides,
    calls,
  };
}

async function readJson(response) {
  const text = await response.text();
  return { status: response.status, type: response.headers.get("content-type") || "", body: text ? JSON.parse(text) : null, text };
}

const missing = deps();
const missingResponse = await readJson(await handleMcpHttp(post(rpc("tools/list", {})), missing));
assert(missingResponse.status === 401, "没有钥匙要拒绝");
assert(missingResponse.body.error.message.includes("缺少 API Key"), "缺钥匙要说明白");
assert(missing.calls.normalize === 0, "没钥匙不能排版");

const bad = deps();
const badResponse = await readJson(await handleMcpHttp(post(rpc("tools/list", {}), { token: "yooco_not_a_real_key_123456" }), bad));
assert(badResponse.status === 401 && badResponse.body.error.message.includes("无效"), "错钥匙要拒绝");

const revoked = deps();
const revokedResponse = await readJson(await handleMcpHttp(post(rpc("initialize", { protocolVersion: "2026-07-28" }), { token: "yooco_revoked_key_abcdefghijk" }), revoked));
assert(revokedResponse.status === 401 && revokedResponse.body.error.message.includes("吊销"), "吊销后要拒绝");
assert(revoked.calls.normalize === 0, "吊销后不能排版");

const modern = deps();
const listed = await readJson(await handleMcpHttp(post(rpc("tools/list", {}), { token: "yooco_valid_key_abcdefghijklm" }), modern));
assert(listed.status === 200 && listed.type.includes("application/json"), "工具列表直接返回 JSON");
assert(!listed.type.includes("text/event-stream"), "第一期默认不走 SSE");
const names = listed.body.result.tools.map((tool) => tool.name);
assert(names.join(",") === "yooco_credits,yooco_themes,yooco_normalize", "第一期只有三个工具");
const normalizeTool = listed.body.result.tools.find((tool) => tool.name === "yooco_normalize");
assert(normalizeTool.description.includes("微信公众号") && normalizeTool.description.includes("复制排版"), "工具说明要写明返回公众号稿");
assert(!normalizeTool.description.includes("不是"), "工具说明不要再写返回不是公众号稿");

const credits = deps();
const creditResponse = await readJson(await handleMcpHttp(post(rpc("tools/call", { name: "yooco_credits", arguments: {} }), { token: "yooco_valid_key_abcdefghijklm" }), credits));
assert(creditResponse.body.result.isError !== true, "查积分应该成功");
assert(creditResponse.body.result.structuredContent.credits.remaining === 3, "查积分要带回剩余");
assert(credits.calls.peek === 1 && credits.calls.normalize === 0, "查积分不排版");

const themeCall = deps();
const themeResponse = await readJson(await handleMcpHttp(post(rpc("tools/call", { name: "yooco_themes", arguments: {} }), { token: "yooco_valid_key_abcdefghijklm" }), themeCall));
const returned = themeResponse.body.result.structuredContent.themes;
assert(returned.find((theme) => theme.id === "mono")?.label === "素墨", "素墨标识要对");
assert(returned.find((theme) => theme.id === "serene")?.label === "静山", "静山标识要对");
assert(returned.find((theme) => theme.id === "island")?.label === "动森", "动森标识要对");

const sampleSource = [
  "周末小记",
  "",
  "今天把文章排好。重点是先看配图。",
  "",
  "![配图](https://example.com/pic.png)",
  "",
  "也可以打开[说明](https://example.com/note)。",
].join("\n");
const sampleDocument = {
  title: "周末小记",
  blocks: [
    { type: "paragraph", text: "今天把文章排好。重点是先看配图。", marks: [{ type: "highlight", text: "先看配图" }] },
    { type: "image", url: "https://example.com/pic.png", alt: "配图" },
    { type: "paragraph", text: "也可以打开[说明](https://example.com/note)。" },
  ],
};
function sampleResult(theme) {
  return {
    document: JSON.parse(JSON.stringify(sampleDocument)),
    template: { name: theme, params: { theme } },
    summary: { paragraphCount: 2 },
  };
}
function pasted(theme) {
  return buildWorkbenchCopyHtml({
    document: JSON.parse(JSON.stringify(sampleDocument)),
    template: { name: theme, params: { theme } },
    assignment: { mode: "fixed", theme },
    source: sampleSource,
  }).html;
}

const normalized = deps();
normalized.normalizeWithDeepSeek = async () => {
  normalized.calls.normalize += 1;
  return sampleResult("mono");
};
const normalizeResponse = await readJson(await handleMcpHttp(post(rpc("tools/call", {
  name: "yooco_normalize",
  arguments: { source: sampleSource, theme: "mono" },
}), { token: "yooco_valid_key_abcdefghijklm" }), normalized));
const monoHtml = normalizeResponse.body.result.content[0].text;
const monoDirect = pasted("mono");
assert(normalizeResponse.body.result.isError !== true, "排版成功要返回文稿");
assert(monoHtml === normalizeResponse.body.result.structuredContent.html, "要复制的那段就是公众号稿");
assert(monoHtml === monoDirect, "MCP 返回的稿要和工作台复制排版一致");
assert(normalizeResponse.body.result.structuredContent.theme.id === "mono", "元数据留下主题 id");
assert(normalizeResponse.body.result.structuredContent.theme.label === "素墨", "元数据留下主题名");
assert(monoHtml.includes("<section") && monoHtml.includes("background-color:#ffffff"), "素墨纸面是白的");
assert(monoHtml.includes("color:#52525b"), "素墨用主题字色");
assert(monoHtml.includes("border-bottom:3px solid #f4f4f5"), "素墨重点是下划线");
assert(monoHtml.includes("<img") && monoHtml.includes("https://example.com/pic.png"), "图片要能带进公众号稿");
assert(monoHtml.includes("<a ") && monoHtml.includes("https://example.com/note"), "链接要留在公众号稿里");
assert(!monoHtml.includes("font-family"), "公众号稿不写字体名");
assert(!monoHtml.includes("#0a0a0a") && !monoHtml.includes("#ccff00"), "不要用站点外壳色");
assert(!normalizeResponse.body.result.structuredContent.document, "不要再把结构化主题稿交给调用方拼");
assert(normalized.calls.prepare === 1 && normalized.calls.spend === 1 && normalized.calls.normalize === 1, "成功才扣 1 次");
assert(normalized.calls.cost === 1, "扣的是 1 积分");
assert(normalized.calls.prepareOptions.requireAccount === true, "不能落到未登录试用");
assert(normalized.calls.prepareOptions.skipIpMinute === true, "不能套 IP 每分钟 2 次");
assert(normalized.calls.prepareOptions.requireStore === true, "额度存不上必须拒绝");
assert(normalized.calls.prepareOptions.account.id === 4, "扣的是钥匙所属账号");

const islandRun = deps();
islandRun.normalizeWithDeepSeek = async () => {
  islandRun.calls.normalize += 1;
  return sampleResult("island");
};
const islandResponse = await readJson(await handleMcpHttp(post(rpc("tools/call", {
  name: "yooco_normalize",
  arguments: { source: sampleSource, theme: "island" },
}), { token: "yooco_valid_key_abcdefghijklm" }), islandRun));
const islandHtml = islandResponse.body.result.content[0].text;
assert(islandHtml === pasted("island"), "动森稿也要和工作台复制排版一致");
assert(islandHtml !== monoHtml, "换主题后稿不能还是上一套");
assert(islandHtml.includes("background-color:#ffffff") && islandHtml.includes("color:#794f27"), "动森纸面是纯白，字用主题棕色");
assert(islandHtml.includes("background-color:#f5c31c"), "动森重点用主题黄");
assert(islandHtml.includes("border-width:26px 14px 26px 0"), "动森标题用复制排版里的飘带");
assert(!islandHtml.includes("#52525b") && !islandHtml.includes("#0a0a0a") && !islandHtml.includes("#ccff00"), "动森不要套素墨色或站点外壳色");
assert(islandResponse.body.result.structuredContent.theme.label === "动森", "动森要带回主题名");
assert(islandRun.calls.spend === 1, "动森成功也扣 1 积分");

const blank = deps();
blank.normalizeWithDeepSeek = async () => {
  blank.calls.normalize += 1;
  return { document: { title: "稿" }, template: { name: "样" }, summary: { paragraphCount: 1 } };
};
const blankResponse = await readJson(await handleMcpHttp(post(rpc("tools/call", {
  name: "yooco_normalize",
  arguments: { source: "今天把文章排好。", theme: "mono" },
}), { token: "yooco_valid_key_abcdefghijklm" }), blank));
assert(blankResponse.body.result.isError === true, "没有可编辑正文时要拒绝");
assert(!blankResponse.text.includes("<section"), "没有正文时不能编一份能贴的稿");
assert(blank.calls.spend === 0, "没有可编辑正文不能扣成功的积分");

const broke = deps({
  normalizeWithDeepSeek: async () => {
    const error = new Error("网络异常，请再试一次！");
    error.code = "DEEPSEEK_TIMEOUT";
    error.status = 503;
    throw error;
  },
});
const brokeResponse = await readJson(await handleMcpHttp(post(rpc("tools/call", {
  name: "yooco_normalize",
  arguments: { source: "今天把文章排好。" },
}), { token: "yooco_valid_key_abcdefghijklm" }), broke));
assert(brokeResponse.body.result.isError === true, "模型失败要告诉调用方");
assert(brokeResponse.body.result.content[0].text === "网络异常，请再试一次！", "失败提示不要改写");
assert(!brokeResponse.text.includes("<section"), "失败不能给一份能贴的稿");
assert(broke.calls.spend === 0, "失败不能扣成功的积分");

const poor = deps({
  prepareCreditSpend: async () => {
    const error = new Error("免费积分已用完（每天 3 积分）。升级专业版：¥9.9/月 或 ¥59.9/年。");
    error.code = "TRIAL_EXHAUSTED";
    error.status = 429;
    error.remaining = 0;
    error.limit = 3;
    error.bonus = 0;
    throw error;
  },
});
const poorResponse = await readJson(await handleMcpHttp(post(rpc("tools/call", {
  name: "yooco_normalize",
  arguments: { source: "今天把文章排好。", theme: "island" },
}), { token: "yooco_valid_key_abcdefghijklm" }), poor));
assert(poorResponse.body.result.isError === true, "积分不足要拒绝");
assert(poor.calls.normalize === 0, "积分不足不能去排版");

const storedDown = deps({
  prepareCreditSpend: async () => {
    const error = new Error("这次没扣成积分，请稍后再试。");
    error.code = "QUOTA_UNAVAILABLE";
    error.status = 503;
    throw error;
  },
});
const storedResponse = await readJson(await handleMcpHttp(post(rpc("tools/call", {
  name: "yooco_normalize",
  arguments: { source: "今天把文章排好。", theme: "serene" },
}), { token: "yooco_valid_key_abcdefghijklm" }), storedDown));
assert(storedResponse.status === 503, "额度存不上要拒绝");
assert(!storedResponse.text.includes("稿") && !storedResponse.text.includes("<section"), "额度存不上不能把文稿交出去");
assert(storedDown.calls.normalize === 0, "额度存不上不能去排版");

let rateHits = 0;
const crowded = deps({
  consumeRate: async () => {
    rateHits += 1;
    if (rateHits > 2) {
      const error = new Error("这把 API Key 调用太频繁，请稍等一分钟再试。");
      error.code = "RATE_LIMITED";
      error.status = 429;
      error.retryAfter = 15;
      throw error;
    }
  },
});
await handleMcpHttp(post(rpc("tools/list", {}, 1), { token: "yooco_valid_key_abcdefghijklm" }), crowded);
await handleMcpHttp(post(rpc("tools/list", {}, 2), { token: "yooco_valid_key_abcdefghijklm" }), crowded);
const crowdedResponse = await readJson(await handleMcpHttp(post(rpc("tools/call", {
  name: "yooco_normalize",
  arguments: { source: "今天把文章排好。" },
}, 3), { token: "yooco_valid_key_abcdefghijklm" }), crowded));
assert(crowdedResponse.status === 429, "超过钥匙限额要拒绝");
assert(crowdedResponse.body.error.message.includes("API Key"), "限流要说明是这把钥匙");
assert(crowded.calls.normalize === 0, "超限不能去排版");

const guest = deps({
  loadAccount: async () => ({ ok: false, reason: "missing" }),
  peekCredits: async () => {
    fail("账号不存在不能去查访客积分");
  },
});
const guestResponse = await readJson(await handleMcpHttp(post(rpc("tools/call", { name: "yooco_credits", arguments: {} }), { token: "yooco_valid_key_abcdefghijklm" }), guest));
assert(guestResponse.status === 401, "账号不存在不能当成未登录试用");

const unavailableAccount = deps({
  loadAccount: async () => ({ ok: false, reason: "unavailable" }),
});
const unavailableResponse = await readJson(await handleMcpHttp(post(rpc("tools/call", {
  name: "yooco_normalize",
  arguments: { source: "今天把文章排好。" },
}), { token: "yooco_valid_key_abcdefghijklm" }), unavailableAccount));
assert(unavailableResponse.status === 503 && unavailableAccount.calls.normalize === 0, "账号库打不开不能排版");

const human = deps();
const humanResponse = await readJson(await handleMcpHttp(post(rpc("tools/call", { name: "humanize", arguments: { text: "你好" } }), { token: "yooco_valid_key_abcdefghijklm" }), human));
assert(humanResponse.status === 400, "人味改写不开放");
assert(human.calls.normalize === 0, "人味改写不能走到排版");

const oldClient = deps();
const oldResponse = await readJson(await handleMcpHttp(post({
  jsonrpc: "2.0",
  id: 7,
  method: "initialize",
  params: { protocolVersion: "2025-03-26", capabilities: {}, clientInfo: { name: "old", version: "0" } },
}, { token: "yooco_valid_key_abcdefghijklm", version: "" }), oldClient));
assert(oldResponse.body.result.protocolVersion === "2025-03-26", "旧客户端仍可完成 initialize");
assert(oldResponse.body.result.serverInfo.name === "Yooco", "服务名是 Yooco");
assert(oldResponse.body.result.instructions.includes("微信公众号"), "初始化说明要写明返回公众号稿");
assert(!oldResponse.body.result.instructions.includes("不是微信"), "初始化说明不要再否定公众号稿");

const notified = await handleMcpHttp(post({ jsonrpc: "2.0", method: "notifications/initialized" }, { token: "yooco_valid_key_abcdefghijklm" }), deps());
assert(notified.status === 202 && (await notified.text()) === "", "初始化通知返回空的 202");

const options = await handleMcpHttp(new Request("https://www.yoooco.com/mcp", {
  method: "OPTIONS",
  headers: { origin: "https://cursor.com", "access-control-request-method": "POST" },
}), deps());
assert(options.status === 204, "预检要成功");
assert(options.headers.get("access-control-allow-origin") === "https://cursor.com", "只回请求来源");
assert((options.headers.get("access-control-allow-headers") || "").includes("authorization"), "预检要允许 Authorization");

const badOrigin = await readJson(await handleMcpHttp(post(rpc("tools/list", {}), {
  token: "yooco_valid_key_abcdefghijklm",
  origin: "not a url",
}), deps()));
assert(badOrigin.status === 403, "不合法的 Origin 要拒绝");

const getResponse = await readJson(await handleMcpHttp(new Request("https://www.yoooco.com/mcp"), deps()));
assert(getResponse.status === 405, "长连接 GET 不开放");

const headerMiss = await readJson(await handleMcpHttp(post(rpc("tools/list", {}), {
  token: "yooco_valid_key_abcdefghijklm",
  extra: { "mcp-method": "tools/call" },
}), deps()));
assert(headerMiss.status === 400 && headerMiss.body.error.code === -32020, "请求头和正文不一致要拒绝");

resetKeyMemoryForTests();
const issued = await issueApiKey({ userId: 8, name: "Cursor" });
assert(issued.ok && issued.secret.startsWith("yooco_"), "签发要给出钥匙");
assert(issued.secret.length > issued.key.prefix.length, "列表里的前缀不是整把钥匙");
const stored = JSON.stringify(storedKeysForTests());
assert(!stored.includes(issued.secret), "库里不能留下明文");
assert(stored.includes(issued.key.prefix), "库里只留前缀和哈希");
const listedKeys = await listApiKeys(8);
assert(listedKeys.length === 1 && !JSON.stringify(listedKeys).includes(issued.secret), "列表接口不能带回明文");
assert(listedKeys[0].keyHash === undefined, "列表不能带回哈希");
const authed = await authenticateApiKey(issued.secret);
assert(authed.ok && authed.userId === 8, "新钥匙能对上账号");
const revokedKey = await revokeApiKey({ userId: 8, keyId: issued.key.id });
assert(revokedKey.ok && revokedKey.key.revokedAt, "吊销后要留下时间");
const after = await authenticateApiKey(issued.secret);
assert(!after.ok && after.code === "revoked", "吊销后的明文不能再用");
const stranger = await revokeApiKey({ userId: 9, keyId: issued.key.id });
assert(!stranger.ok, "不能吊销别人的钥匙");

useKeyStoreForTests(async () => {
  throw new Error("down");
});
const down = await authenticateApiKey(`yooco_${"a".repeat(24)}`);
assert(!down.ok && down.code === "unavailable", "钥匙库打不开要单独拒绝");
resetKeyMemoryForTests();

const result = spawnSync(
  process.execPath,
  [path.join(root, "node_modules/tsx/dist/cli.mjs"), path.join(root, "scripts/check-mcp-quota.ts")],
  { stdio: "inherit", cwd: root },
);
if (result.status !== 0) fail("额度失败拒绝和按钥匙限流没有跑过");

console.log("mcp checks ok");
