import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { normalizeWithDeepSeek } from "../lib/deepseek-normalizer.js";
import { humanizeText } from "../lib/deepseek-tools.js";
import {
  beijingDateKey,
  readModelUsage,
  readTokenMetrics,
  recordModelUsage,
  resetTokenUsageForTests,
  setTokenUsageBackend,
  withTokenMetrics,
} from "../lib/model-usage.js";

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function read(rel) {
  return readFileSync(path.join(root, rel), "utf8");
}

function same(a, b) {
  return JSON.stringify(sortKeys(a)) === JSON.stringify(sortKeys(b));
}

function sortKeys(value) {
  if (Array.isArray(value)) return value.map(sortKeys);
  if (value && typeof value === "object") {
    const out = {};
    for (const key of Object.keys(value).sort()) out[key] = sortKeys(value[key]);
    return out;
  }
  return value;
}

const BANNED_KEYS = ["cost", "price", "fee", "cny", "usd", "yuan", "rmb", "billing", "charge", "费用", "人民币", "金额"];

function assertNoMoney(value, label) {
  const walk = (node) => {
    if (Array.isArray(node)) {
      for (const item of node) walk(item);
      return;
    }
    if (!node || typeof node !== "object") return;
    for (const key of Object.keys(node)) {
      const lower = key.toLowerCase();
      for (const banned of BANNED_KEYS) {
        if (lower.includes(banned.toLowerCase()) || key.includes(banned)) {
          throw new Error(`${label} 出现费用字段 ${key}`);
        }
      }
      walk(node[key]);
    }
  };
  walk(value);
}

function walkSources(dir, hits) {
  for (const name of readdirSync(dir)) {
    if (name === "node_modules" || name === ".next" || name === "dist") continue;
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) {
      walkSources(full, hits);
      continue;
    }
    if (!/\.(js|ts|tsx|mjs)$/.test(name)) continue;
    const text = readFileSync(full, "utf8");
    if (text.includes("api.deepseek.com")) hits.push(path.relative(root, full));
  }
}

const callSites = [];
for (const dir of ["lib", "app", "public"]) walkSources(path.join(root, dir), callSites);
callSites.sort();
assert(
  same(callSites, ["lib/deepseek-normalizer.js", "lib/deepseek-tools.js"]),
  `模型调用只能有这两处，实际是 ${callSites.join(", ")}`,
);

const normalizer = read("lib/deepseek-normalizer.js");
const tools = read("lib/deepseek-tools.js");
const usageLib = read("lib/model-usage.js");
const analytics = read("lib/analytics-store.ts");
const metricsRoute = read("app/api/metrics/route.ts");
const normalizeRoute = read("app/api/normalize/route.ts");
const toolsRoute = read("app/api/tools/route.ts");
const mcpRoute = read("app/mcp/route.ts");
const metricsPage = read("app/metrics/page.tsx");

assert(normalizer.includes("settleModelUsage"), "优化排版要把回包交给用量账");
assert(tools.includes("settleModelUsage"), "人味改写要把回包交给用量账");
assert(!normalizer.includes("spendCredits") && !tools.includes("spendCredits") && !usageLib.includes("spendCredits"), "记用量不能去扣积分");
assert(normalizer.includes("const NORMALIZE_TIMEOUT_MS = 120_000;"), "记用量不能改掉 120 秒超时");
assert(normalizer.includes("网络异常，请再试一次！"), "三句失败提示原文还在");
assert(normalizer.includes("您的文章可能过长了，缩短一点再试一次吧！"), "过长提示原文还在");
assert(normalizer.includes("网站处理业务过多，请再试一次！"), "繁忙提示原文还在");

for (const banned of ["cost", "price", "cny", "usd", "yuan", "费用", "人民币"]) {
  assert(!usageLib.includes(banned), `用量账本不能写 ${banned}`);
  assert(!metricsRoute.includes(banned), `统计口不能写 ${banned}`);
  assert(!metricsPage.includes(banned), `统计页不能写 ${banned}`);
}

assert(analytics.includes('const STORE_KEY = "funnel/v1"'), "原来的漏斗账还在");
assert(analytics.includes('const TOKEN_STORE_KEY = "tokens/v1"'), "token 用同一存储里的另一格，不另做公开接口");
assert(analytics.includes("setTokenUsageBackend"), "统计存储要接上 token 账");
assert(analytics.includes("function metricsAuthState"), "统计口令还走原来的校验");
assert(usageLib.includes("new Date(now + 8 * 3600 * 1000).toISOString().slice(0, 10)"), "按北京时间自然日切天");

const authAt = metricsRoute.indexOf("const auth = metricsAuthState");
const deniedAt = metricsRoute.indexOf("UNAUTHORIZED");
const readAt = metricsRoute.indexOf("await readTokenMetrics(");
const attachAt = metricsRoute.indexOf("withTokenMetrics(metrics, tokens)");
assert(authAt >= 0 && deniedAt > authAt && readAt > deniedAt && attachAt > readAt, "先对口令，通过后才带上 token");
assert(!metricsRoute.slice(0, readAt).includes("tokens:"), "拒绝时的正文不能带 token 汇总");

assert(normalizeRoute.includes('usageChannel: "studio"'), "工作台优化排版记到工作台");
assert(normalizeRoute.includes("ensureTokenUsageStore()"), "工作台排版要接上同一份存储");
assert(
  normalizeRoute.indexOf("await normalizeWithDeepSeek(") < normalizeRoute.indexOf("await spendCredits("),
  "仍是排版成功之后才扣积分",
);
assert(!normalizeRoute.includes("settleModelUsage") && !normalizeRoute.includes("recordModelUsage"), "工作台接口不要再记一次");

assert(toolsRoute.includes("ensureTokenUsageStore()"), "人味接口要接上同一份存储");
assert(toolsRoute.indexOf("await humanizeText(") < toolsRoute.indexOf("await spendCredits("), "仍是改写成功之后才扣积分");
assert(!toolsRoute.includes("settleModelUsage") && !toolsRoute.includes("recordModelUsage"), "人味接口不要再记一次");

assert(mcpRoute.includes('usageChannel: "mcp"'), "MCP 优化排版记到 MCP");
assert(mcpRoute.includes("ensureTokenUsageStore()"), "MCP 要接上同一份存储");
assert(
  mcpRoute.includes("normalizeWithDeepSeek(source, getDeepseekApiKey(), getDeepseekModel(), assignment)"),
  "MCP 仍调用同一套排版",
);
assert(!mcpRoute.includes("settleModelUsage") && !mcpRoute.includes("recordModelUsage"), "MCP 接口不要再记一次");

assert(readModelUsage(null) == null, "没有回包不算用量");
assert(readModelUsage({}) == null, "没有 usage 不算用量");
assert(readModelUsage({ usage: {} }) == null, "空 usage 不算用量");
assert(readModelUsage({ usage: { prompt_tokens: "nope" } }) == null, "读不出数字不算用量");
assert(same(readModelUsage({ usage: { prompt_tokens: 0, completion_tokens: 0, total_tokens: 0 } }), {
  promptTokens: 0,
  completionTokens: 0,
  totalTokens: 0,
}), "三个 0 也是一笔用量");
assert(same(readModelUsage({ usage: { total_tokens: 9 } }), {
  promptTokens: 0,
  completionTokens: 0,
  totalTokens: 9,
}), "只带回 total 时不要编 prompt 和 completion");
assert(same(readModelUsage({ usage: { prompt_tokens: "2", completion_tokens: 3 } }), {
  promptTokens: 2,
  completionTokens: 3,
  totalTokens: 5,
}), "没带回 total 时用 prompt 加 completion");

const beforeMidnight = Date.parse("2026-12-05T15:59:59.000Z");
const afterMidnight = Date.parse("2026-12-05T16:00:00.000Z");
assert(beijingDateKey(beforeMidnight) === "2026-12-05", "北京时间跨天前还是 12 月 5 日");
assert(beijingDateKey(afterMidnight) === "2026-12-06", "北京时间 0 点进 12 月 6 日");

const fixedNow = Date.parse("2026-12-05T17:30:00.000Z");
const yesterdayAt = Date.parse("2026-12-05T02:00:00.000Z");
const dayBeforeAt = Date.parse("2026-12-04T02:00:00.000Z");

resetTokenUsageForTests();
await recordModelUsage({ source: "normalize_studio", outcome: "usage", promptTokens: 1000, completionTokens: 400, totalTokens: 1400, at: yesterdayAt });
await recordModelUsage({ source: "normalize_mcp", outcome: "usage", promptTokens: 200, completionTokens: 80, totalTokens: 280, at: yesterdayAt });
await recordModelUsage({ source: "humanize", outcome: "usage", promptTokens: 10, completionTokens: 5, totalTokens: 15, at: yesterdayAt });
await recordModelUsage({ source: "humanize", outcome: "usage", promptTokens: 20, completionTokens: 8, totalTokens: 28, at: yesterdayAt });
await recordModelUsage({ source: "normalize_studio", outcome: "missing", at: yesterdayAt });
await recordModelUsage({ source: "humanize", outcome: "failed", at: yesterdayAt });
await recordModelUsage({ source: "normalize_studio", outcome: "usage", promptTokens: 3, completionTokens: 3, totalTokens: 6, at: dayBeforeAt });

const scripted = await readTokenMetrics(fixedNow);
assert(scripted.timezone === "Asia/Shanghai", "汇总时区是北京");
assert(scripted.yesterday.date === "2026-12-05", "昨天按北京时间");
assert(scripted.yesterday.calls === 4, "昨天只数带回 usage 的调用");
assert(scripted.yesterday.promptTokens === 1230, "昨天 prompt 要加总");
assert(scripted.yesterday.completionTokens === 493, "昨天 completion 要加总");
assert(scripted.yesterday.totalTokens === 1723, "昨天 total 要加总");
assert(scripted.yesterday.missingUsage === 1, "昨天要留下没带 usage 的次数");
assert(scripted.yesterday.failed === 1, "昨天要留下请求失败的次数");
assert(scripted.yesterday.bySource.normalize_studio.totalTokens === 1400, "工作台排版单独一栏");
assert(scripted.yesterday.bySource.normalize_mcp.totalTokens === 280, "MCP 排版单独一栏");
assert(scripted.yesterday.bySource.humanize.calls === 2, "人味两次都要记上");
assert(scripted.yesterday.byKind.normalize.calls === 2, "优化排版把工作台和 MCP 加在一起");
assert(scripted.yesterday.byKind.normalize.totalTokens === 1680, "优化排版的 total 不含人味");
assert(scripted.yesterday.byKind.humanize.totalTokens === 43, "人味单独加总");
assert(scripted.days.map((day) => day.date).join(",") === "2026-12-05,2026-12-04", "按天从新到旧");
assert(scripted.totals.calls === 5, "累计含更早那天");
assert(scripted.totals.totalTokens === 1729, "累计 total 含更早那天");
assertNoMoney(scripted, "汇总");

const sample = JSON.parse(read("docs/previews/token-usage/sample.json"));
assert(sample.ok === true, "示例要是统计口成功时的样子");
assert(same(sample.tokens, scripted), "示例 JSON 要和按日汇总一致");
assertNoMoney(sample, "示例 JSON");
const wrapped = withTokenMetrics({ timezone: "Asia/Shanghai", days: [], totals: {} }, scripted);
assert(wrapped.ok === true && same(wrapped.tokens, sample.tokens), "成功响应要把 token 附在原统计上");

const validJson = JSON.stringify({
  version: 2,
  template: { type: "universal", name: "测试", params: { theme: "fresh", articleType: "lifestyle" } },
  document: { title: "", blocks: [{ type: "paragraph", text: "雨停以后。" }] },
  summary: {},
});

function jsonResponse(payload, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    async json() {
      return payload;
    },
  };
}

function completion(content, usage) {
  return jsonResponse({
    choices: [{ finish_reason: "stop", message: { content } }],
    usage,
  });
}

resetTokenUsageForTests();
const studio = await normalizeWithDeepSeek("雨停以后。", "test-key", "deepseek-flash", { mode: "choose" }, {
  fetchImpl: async () => completion(validJson, { prompt_tokens: 11, completion_tokens: 7, total_tokens: 18 }),
});
assert(studio?.document?.blocks?.some((block) => String(block.text || "").includes("雨停以后")), "有用量时排版仍要成功");
let today = await readTokenMetrics();
assert(today.totals.calls === 1, "一次回包只记一笔");
assert(today.totals.totalTokens === 18, "记下回包里的 total");
assert(today.totals.bySource.normalize_studio.calls === 1, "默认算工作台");
assert(today.totals.bySource.normalize_mcp.calls === 0, "不要把工作台再记进 MCP");
assert(today.totals.bySource.humanize.calls === 0, "排版不要记成人味");

resetTokenUsageForTests();
const mcp = await normalizeWithDeepSeek("雨停以后。", "test-key", "deepseek-flash", { mode: "choose" }, {
  usageChannel: "mcp",
  fetchImpl: async () => completion(validJson, { prompt_tokens: 5, completion_tokens: 4, total_tokens: 9 }),
});
assert(mcp?.document?.blocks?.length > 0, "MCP 渠道排版仍要成功");
today = await readTokenMetrics();
assert(today.totals.bySource.normalize_mcp.totalTokens === 9, "MCP 记到 MCP 栏");
assert(today.totals.bySource.normalize_studio.calls === 0, "MCP 不要再记一份工作台");

resetTokenUsageForTests();
const rewritten = await humanizeText("雨停以后。", "test-key", "deepseek-flash", {
  fetchImpl: async () => completion("雨停以后，街上 quiet。", { prompt_tokens: 4, completion_tokens: 2, total_tokens: 6 }),
});
assert(rewritten.includes("雨停以后"), "有用量时人味改写仍要返回正文");
today = await readTokenMetrics();
assert(today.totals.bySource.humanize.totalTokens === 6, "人味记到人味栏");
assert(today.totals.bySource.normalize_studio.calls === 0, "人味不要记成排版");

resetTokenUsageForTests();
let normalizeCalls = 0;
const retried = await normalizeWithDeepSeek("雨停以后。", "test-key", "deepseek-flash", { mode: "choose" }, {
  fetchImpl: async () => {
    normalizeCalls += 1;
    if (normalizeCalls === 1) return completion("不是 JSON", { prompt_tokens: 1, completion_tokens: 1, total_tokens: 2 });
    return completion(validJson, { prompt_tokens: 3, completion_tokens: 4, total_tokens: 7 });
  },
});
assert(normalizeCalls === 2, "解析失败后还要再打一次模型");
assert(retried?.document?.blocks?.length > 0, "第一次解析失败、第二次成功，排版仍成功");
today = await readTokenMetrics();
assert(today.totals.calls === 2, "两次打到模型就要记两笔");
assert(today.totals.promptTokens === 4 && today.totals.completionTokens === 5 && today.totals.totalTokens === 9, "两笔 token 相加");

resetTokenUsageForTests();
let humanizeCalls = 0;
const human = await humanizeText("雨停以后。", "test-key", "deepseek-flash", {
  fetchImpl: async () => {
    humanizeCalls += 1;
    if (humanizeCalls === 1) {
      return completion("", { prompt_tokens: 8, completion_tokens: 8, total_tokens: 16 });
    }
    return completion("这句话更像人写的。", { prompt_tokens: 1, completion_tokens: 1, total_tokens: 2 });
  },
});
assert(human.includes("人写的"), "人味重试成功仍返回正文");
today = await readTokenMetrics();
assert(today.totals.bySource.humanize.calls === 2, "人味两次请求都记");
assert(today.totals.bySource.humanize.totalTokens === 18, "人味两笔 total 相加");
assert(today.totals.byKind.normalize.calls === 0, "人味重试不要记进排版");

resetTokenUsageForTests();
const missingUsage = await normalizeWithDeepSeek("雨停以后。", "test-key", "deepseek-flash", { mode: "choose" }, {
  fetchImpl: async () => completion(validJson),
});
assert(missingUsage?.document?.blocks?.length > 0, "回包没有 usage 时排版仍成功");
today = await readTokenMetrics();
assert(today.totals.calls === 0 && today.totals.totalTokens === 0, "没有 usage 不要编 token");
assert(today.totals.missingUsage === 1, "记下回包没带 usage");

resetTokenUsageForTests();
let busy = null;
try {
  await normalizeWithDeepSeek("雨停以后。", "test-key", "deepseek-flash", { mode: "choose" }, {
    fetchImpl: async () => jsonResponse({
      usage: { prompt_tokens: 6, completion_tokens: 1, total_tokens: 7 },
    }, 500),
  });
} catch (error) {
  busy = error;
}
assert(busy?.message === "网络异常，请再试一次！", "记用量不能改失败提示");
today = await readTokenMetrics();
assert(today.totals.calls === 1 && today.totals.totalTokens === 7, "失败响应里如果带了 usage 也要记下");

resetTokenUsageForTests();
let missingKey = null;
try {
  await normalizeWithDeepSeek("雨停以后。", "", "deepseek-flash", { mode: "choose" }, {
    fetchImpl: async () => {
      throw new Error("不应该请求");
    },
  });
} catch (error) {
  missingKey = error;
}
assert(missingKey?.code === "DEEPSEEK_API_KEY_MISSING", "没配密钥仍是原来的错误");
today = await readTokenMetrics();
assert(today.totals.calls === 0 && today.totals.failed === 0 && today.totals.missingUsage === 0, "没打到模型不要记账");

resetTokenUsageForTests();
setTokenUsageBackend(async () => ({
  async read() {
    throw new Error("read failed");
  },
  async write() {
    throw new Error("write failed");
  },
}));
const saved = await normalizeWithDeepSeek("雨停以后。", "test-key", "deepseek-flash", { mode: "choose" }, {
  fetchImpl: async () => completion(validJson, { prompt_tokens: 2, completion_tokens: 2, total_tokens: 4 }),
});
assert(saved?.document?.blocks?.some((block) => String(block.text || "").includes("雨停以后")), "记账失败不能让排版失败");
let timedOut = null;
try {
  await normalizeWithDeepSeek("雨停以后。", "test-key", "deepseek-flash", { mode: "choose" }, {
    timeoutMs: 30,
    fetchImpl(_url, init) {
      return new Promise((_resolve, reject) => {
        init.signal.addEventListener("abort", () => {
          const error = new Error("aborted");
          error.name = "AbortError";
          reject(error);
        });
      });
    },
  });
} catch (error) {
  timedOut = error;
}
assert(timedOut?.code === "DEEPSEEK_TIMEOUT", "记账失败不能改超时错误码");
assert(timedOut?.message === "您的文章可能过长了，缩短一点再试一次吧！", "记账失败不能改超时提示");
resetTokenUsageForTests();

console.log("model usage checks ok");
