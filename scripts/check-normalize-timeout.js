import { readFileSync } from "node:fs";
import { AppError, normalizeWithDeepSeek } from "../lib/deepseek-normalizer.js";

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

const normalizer = readFileSync(new URL("../lib/deepseek-normalizer.js", import.meta.url), "utf8");
assert(normalizer.includes("const NORMALIZE_TIMEOUT_MS = 120_000;"), "优化排版要自己停在 120 秒");
assert(!normalizer.includes("26_000") && !normalizer.includes("26 秒"), "不要再把优化排版停在 26 秒");

const edgeone = JSON.parse(readFileSync(new URL("../edgeone.json", import.meta.url), "utf8"));
assert(edgeone.cloudFunctions?.nodejs?.maxDuration === 120, "Node 云函数要允许跑满 120 秒");
assert(edgeone.cloudFunctions?.maxDuration === 120, "旧的平铺超时也要是 120 秒，不能留在 60 秒");

const appJs = readFileSync(new URL("../public/app.js", import.meta.url), "utf8");
const normalizeFn = appJs.slice(
  appJs.indexOf("async function normalizeWithDeepSeek()"),
  appJs.indexOf("function wechatTextAlign"),
);
assert(normalizeFn.includes('fetch("/api/normalize"'), "工作台优化排版仍请求原来的接口");
assert(!normalizeFn.includes("AbortController"), "工作台这次请求不要自己提前掐断");
assert(!/26_000|26000|30_000|30000/.test(normalizeFn), "工作台不要另设更短的等待");

const mcpRoute = readFileSync(new URL("../app/mcp/route.ts", import.meta.url), "utf8");
assert(
  mcpRoute.includes("normalizeWithDeepSeek(source, getDeepseekApiKey(), getDeepseekModel(), assignment)"),
  "MCP 优化排版走同一套超时",
);
assert(!mcpRoute.includes("timeoutMs"), "MCP 不要另设更短的超时");

const missing = await normalizeWithDeepSeek("雨停以后。", "", "deepseek-flash", { mode: "choose" }).then(
  () => null,
  (error) => error,
);
assert(missing instanceof AppError, "没配密钥要是已知错误");
assert(missing?.code === "DEEPSEEK_API_KEY_MISSING", "没配密钥要马上说明，不能干等");
assert(missing?.status === 503, "没配密钥是 503，不是超时");

let seen = null;
const hung = normalizeWithDeepSeek("雨停以后。", "test-key", "deepseek-flash", { mode: "choose" }, {
  timeoutMs: 40,
  fetchImpl(_url, init) {
    seen = JSON.parse(init.body);
    return new Promise((_resolve, reject) => {
      init.signal.addEventListener("abort", () => {
        const error = new Error("aborted");
        error.name = "AbortError";
        reject(error);
      });
    });
  },
});
const timedOut = await hung.then(
  () => null,
  (error) => error,
);
assert(seen?.thinking?.type === "disabled", "排版请求要关掉思考，避免把网关拖成 504");
assert(seen?.response_format?.type === "json_object", "仍只要 JSON");
assert(!seen?.messages?.[0]?.content?.includes("sk-"), "提示词里不能带密钥");
assert(timedOut instanceof AppError, "超时要是已知错误");
assert(timedOut?.code === "DEEPSEEK_TIMEOUT", "超时仍是原来的错误码");
assert(timedOut?.status === 503, "自己停下时用 503，不要再回 504");
assert(timedOut?.message === "您的文章可能过长了，缩短一点再试一次吧！", "超时提示要说文章可能过长");
assert(!String(timedOut?.message || "").includes("DEEPSEEK"), "超时提示里不要出现错误码");

console.log("normalize timeout checks ok");
