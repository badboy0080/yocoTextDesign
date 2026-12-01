import { creditCost } from "./credits.js";
import { validateRequest } from "./deepseek-normalizer.js";
import { MCP_THEMES, THEME_IDS } from "./mcp-themes.js";
import { buildWorkbenchCopyHtml } from "./wechat-copy.js";

export const MCP_PROTOCOL_VERSIONS = ["2026-07-28", "2025-11-25", "2025-06-18", "2025-03-26"];
const MODERN_VERSION = "2026-07-28";
const MAX_BODY_BYTES = 1024 * 1024;

const TOOLS = [
  {
    name: "yooco_credits",
    description: "查看这把 API Key 所属账号的积分。不扣积分。字段和网站上已登录时看到的一致。额度用完不会在这里自动扣款。",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
  },
  {
    name: "yooco_themes",
    description: "列出优化排版可用的主题。调用 yooco_normalize 时，theme 填这里的 id。例如 mono 是素墨，serene 是静山，island 是动森。",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
  },
  {
    name: "yooco_normalize",
    description: "把正文优化成能直接贴进微信公众号的稿。成功扣 1 积分。返回的文字就是这份稿，颜色和边距跟所选主题走，和工作台的「复制排版」是同一套。失败不扣这次成功的积分，也不会给一份能贴的稿。积分不够、正文超限、额度暂时存不上，都会拒绝。",
    inputSchema: {
      type: "object",
      properties: {
        source: { type: "string", description: "要排版的正文，最多 160000 个字符。" },
        theme: {
          type: "string",
          description: "主题 id。不填则由服务按文章挑选。",
          enum: THEME_IDS,
        },
      },
      required: ["source"],
      additionalProperties: false,
    },
  },
];

function originAllowed(origin) {
  if (!origin) return true;
  try {
    const url = new URL(origin);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

function corsHeaders(request) {
  const headers = {
    "access-control-allow-methods": "POST, OPTIONS",
    "access-control-allow-headers": "authorization, content-type, accept, mcp-protocol-version, mcp-method, mcp-name, mcp-session-id, last-event-id",
    "access-control-expose-headers": "mcp-protocol-version, www-authenticate",
    "access-control-max-age": "600",
    vary: "Origin",
    "cache-control": "no-store",
  };
  const origin = request.headers.get("origin");
  if (origin && originAllowed(origin)) headers["access-control-allow-origin"] = origin;
  else if (!origin) headers["access-control-allow-origin"] = "*";
  return headers;
}

function bearerToken(request) {
  const header = request.headers.get("authorization") || "";
  const match = /^Bearer\s+(\S+)\s*$/i.exec(header);
  return match ? match[1] : "";
}

function decodeHeaderValue(value) {
  if (typeof value !== "string") return "";
  if (value.startsWith("=?base64?") && value.endsWith("?=")) {
    const encoded = value.slice("=?base64?".length, -2);
    try {
      return Buffer.from(encoded, "base64").toString("utf8");
    } catch {
      return value;
    }
  }
  return value;
}

function wantsJson(accept) {
  if (!accept) return true;
  const parts = accept.split(",").map((item) => item.split(";")[0].trim().toLowerCase());
  if (parts.includes("application/json") || parts.includes("*/*")) return true;
  if (parts.includes("text/event-stream")) return false;
  return true;
}

function jsonResponse(request, status, payload, extra = {}) {
  const headers = { ...corsHeaders(request), "content-type": "application/json; charset=utf-8", ...extra };
  const body = payload === undefined ? null : JSON.stringify(payload);
  return new Response(body, { status, headers });
}

function sseResponse(request, status, payload, extra = {}) {
  const headers = {
    ...corsHeaders(request),
    "content-type": "text/event-stream; charset=utf-8",
    "x-accel-buffering": "no",
    ...extra,
  };
  const body = `event: message\ndata: ${JSON.stringify(payload)}\n\n`;
  return new Response(body, { status, headers });
}

function rpcResult(request, id, result, status = 200, extra = {}) {
  const payload = { jsonrpc: "2.0", id, result };
  const headers = { ...extra };
  if (extra["mcp-protocol-version"]) headers["mcp-protocol-version"] = extra["mcp-protocol-version"];
  if (wantsJson(request.headers.get("accept"))) return jsonResponse(request, status, payload, headers);
  return sseResponse(request, status, payload, headers);
}

function rpcError(request, id, status, code, message, data) {
  const error = { code, message };
  if (data !== undefined) error.data = data;
  const payload = { jsonrpc: "2.0", id: id ?? null, error };
  if (status === 401) {
    return jsonResponse(request, status, payload, { "www-authenticate": 'Bearer realm="Yooco"' });
  }
  if (wantsJson(request.headers.get("accept")) || status === 401 || status === 403) {
    return jsonResponse(request, status, payload);
  }
  return sseResponse(request, status, payload);
}

function appCode(error) {
  return error && typeof error.code === "string" ? error.code : "";
}

function appStatus(error) {
  return error && Number.isInteger(error.status) ? error.status : 500;
}

function toolError(message, code, extra = {}) {
  return {
    content: [{ type: "text", text: message }],
    isError: true,
    structuredContent: { ok: false, error: { code, message, ...extra } },
  };
}

function toolOk(text, structuredContent) {
  return {
    content: [{ type: "text", text }],
    isError: false,
    structuredContent,
  };
}

function creditText(trial) {
  const credits = trial?.credits || {};
  if (credits.unlimited) return "这个账号不限积分。";
  return `剩余 ${credits.remaining ?? "未知"} / ${credits.limit ?? "未知"} 积分。`;
}

function requestedVersion(message, request) {
  const header = (request.headers.get("mcp-protocol-version") || "").trim();
  const meta = message?.params?._meta?.["io.modelcontextprotocol/protocolVersion"];
  const metaVersion = typeof meta === "string" ? meta.trim() : "";
  const initVersion = message?.method === "initialize" && typeof message?.params?.protocolVersion === "string"
    ? message.params.protocolVersion.trim()
    : "";
  if (header && metaVersion && header !== metaVersion) {
    return { error: "mismatch" };
  }
  const version = header || metaVersion || initVersion || "2025-03-26";
  return { version, header, metaVersion };
}

function headerProblems(message, request, version) {
  const methodHeader = request.headers.get("mcp-method");
  const nameHeader = request.headers.get("mcp-name");
  if (methodHeader && methodHeader !== message.method) return "Mcp-Method 和正文的 method 不一致。";
  if (version === MODERN_VERSION) {
    const header = (request.headers.get("mcp-protocol-version") || "").trim();
    if (!header) return "缺少 MCP-Protocol-Version。";
    if (!methodHeader) return "缺少 Mcp-Method。";
    const accept = request.headers.get("accept") || "";
    if (!accept.includes("application/json") && !accept.includes("*/*")) {
      return "Accept 需要带上 application/json。";
    }
    if (!accept.includes("text/event-stream") && !accept.includes("*/*")) {
      return "Accept 需要带上 text/event-stream。";
    }
  }
  if (message.method === "tools/call") {
    const name = message?.params?.name;
    if (version === MODERN_VERSION && !nameHeader) return "缺少 Mcp-Name。";
    if (nameHeader && decodeHeaderValue(nameHeader) !== name) return "Mcp-Name 和正文的工具名不一致。";
  }
  return "";
}

function argumentsOf(params) {
  const raw = params?.arguments;
  if (raw == null) return {};
  if (typeof raw === "string") {
    try {
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : null;
    } catch {
      return null;
    }
  }
  if (typeof raw === "object" && !Array.isArray(raw)) return raw;
  return null;
}

async function loadBoundAccount(deps, auth) {
  const loaded = await deps.loadAccount(auth.userId);
  if (!loaded?.ok) {
    const reason = loaded?.reason === "unavailable" ? "unavailable" : "missing";
    return { ok: false, reason };
  }
  return { ok: true, account: loaded.account };
}

async function runNormalize(deps, request, account, args) {
  const theme = args.theme;
  if (theme != null && theme !== "" && (typeof theme !== "string" || !THEME_IDS.includes(theme))) {
    const error = new Error("没有这个主题。先用列主题看可用的 id。");
    error.code = "INVALID_INPUT";
    error.status = 400;
    throw error;
  }
  const body = { source: args.source };
  if (typeof theme === "string" && theme) body.assignment = { mode: "fixed", theme };
  const { source, assignment } = validateRequest(body);
  const cost = creditCost("layout");
  if (!cost) {
    const error = new Error("排版积分价格没配好。");
    error.code = "INTERNAL_ERROR";
    error.status = 500;
    throw error;
  }
  const creditUser = await deps.prepareCreditSpend(request, cost, {
    account,
    requireAccount: true,
    requireStore: true,
    skipIpMinute: true,
  });
  const data = await deps.normalizeWithDeepSeek(source, assignment);
  const copy = buildWorkbenchCopyHtml({
    document: data?.document,
    template: data?.template,
    assignment,
    source,
  });
  const trial = await deps.spendCredits(creditUser, "layout", cost);
  const known = MCP_THEMES.find((item) => item.id === copy.themeId);
  return {
    html: copy.html,
    theme: { id: copy.themeId, label: known?.label || copy.themeId },
    trial,
    credits: trial.credits,
  };
}

async function callTool(deps, request, auth, message) {
  const name = message?.params?.name;
  const args = argumentsOf(message?.params);
  if (typeof name !== "string" || !name) {
    return { kind: "error", status: 400, code: -32602, message: "缺少工具名。" };
  }
  if (!args) return { kind: "error", status: 400, code: -32602, message: "工具参数不是对象。" };
  const known = TOOLS.some((tool) => tool.name === name);
  if (!known) return { kind: "error", status: 400, code: -32602, message: "没有这个工具。" };

  if (name === "yooco_themes") {
    const themes = await deps.listThemes();
    return {
      kind: "result",
      result: toolOk(JSON.stringify({ themes }), { ok: true, themes }),
    };
  }

  const bound = await loadBoundAccount(deps, auth);
  if (!bound.ok) {
    if (bound.reason === "unavailable") {
      return { kind: "error", status: 503, code: -32002, message: "账号额度暂时读不到，请稍后再试。" };
    }
    return { kind: "error", status: 401, code: -32001, message: "API Key 对应的账号不存在。" };
  }

  if (name === "yooco_credits") {
    const trial = await deps.peekCredits(bound.account);
    const payload = {
      ok: true,
      trial,
      credits: trial.credits,
      upgrade: trial.remaining === 0 ? { monthly: "¥9.9/月", yearly: "¥59.9/年" } : undefined,
    };
    return { kind: "result", result: toolOk(creditText(trial), payload) };
  }

  const outcome = await runNormalize(deps, request, bound.account, args);
  return {
    kind: "result",
    result: toolOk(outcome.html, {
      ok: true,
      html: outcome.html,
      theme: outcome.theme,
      trial: outcome.trial,
      credits: outcome.credits,
    }),
  };
}

function authFailure(code) {
  if (code === "missing") {
    return { status: 401, message: "缺少 API Key。请在 Authorization 里用 Bearer 带上钥匙。" };
  }
  if (code === "revoked") return { status: 401, message: "这把 API Key 已经吊销。" };
  if (code === "unavailable") return { status: 503, message: "暂时无法核对 API Key，请稍后再试。" };
  return { status: 401, message: "API Key 无效。" };
}

function mapThrown(error) {
  const code = appCode(error);
  const status = appStatus(error);
  const message = error instanceof Error && error.message ? error.message : "服务出现意外错误，请稍后重试。";
  if (code === "QUOTA_UNAVAILABLE") return { kind: "error", status: status || 503, code: -32002, message };
  if (code === "RATE_LIMITED") return { kind: "error", status: 429, code: -32004, message, retryAfter: error.retryAfter };
  if (code === "TRIAL_EXHAUSTED") {
    return {
      kind: "result",
      result: toolError(message, code, {
        remaining: error.remaining,
        limit: error.limit,
        bonus: error.bonus,
      }),
    };
  }
  if (code && status >= 400 && status < 500) return { kind: "result", result: toolError(message, code) };
  if (code && status >= 500) return { kind: "result", result: toolError(message, code) };
  return { kind: "error", status: 500, code: -32603, message: "服务出现意外错误，请稍后重试。" };
}

export async function handleMcpHttp(request, deps) {
  if (!originAllowed(request.headers.get("origin"))) {
    return rpcError(request, null, 403, -32003, "Origin 不被接受。");
  }
  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsHeaders(request) });
  }
  if (request.method === "GET" || request.method === "DELETE" || request.method === "PUT" || request.method === "PATCH") {
    return jsonResponse(request, 405, {
      jsonrpc: "2.0",
      id: null,
      error: { code: -32601, message: "这个地址只接受 POST。" },
    }, { allow: "POST, OPTIONS" });
  }
  if (request.method !== "POST") {
    return rpcError(request, null, 405, -32601, "这个地址只接受 POST。");
  }

  const contentLength = Number(request.headers.get("content-length") || 0);
  if (contentLength > MAX_BODY_BYTES) {
    return rpcError(request, null, 413, -32600, "提交内容过大。");
  }
  const contentType = request.headers.get("content-type") || "";
  if (contentType && !contentType.toLowerCase().includes("application/json")) {
    return rpcError(request, null, 415, -32600, "请用 application/json。");
  }

  let message;
  try {
    message = await request.json();
  } catch {
    return rpcError(request, null, 400, -32700, "JSON 解析失败。");
  }
  if (Array.isArray(message) || !message || typeof message !== "object") {
    return rpcError(request, null, 400, -32600, "一次只接受一条 JSON-RPC 消息。");
  }
  if (message.jsonrpc !== "2.0" || typeof message.method !== "string" || !message.method) {
    return rpcError(request, message.id ?? null, 400, -32600, "不是合法的 JSON-RPC 请求。");
  }

  const token = bearerToken(request);
  const auth = await deps.authenticate(token);
  if (!auth?.ok) {
    const failure = authFailure(auth?.code);
    return rpcError(request, message.id ?? null, failure.status, failure.status === 503 ? -32002 : -32001, failure.message);
  }

  const versionInfo = requestedVersion(message, request);
  if (versionInfo.error) {
    return rpcError(request, message.id ?? null, 400, -32020, "协议版本请求头和正文不一致。");
  }
  if (!MCP_PROTOCOL_VERSIONS.includes(versionInfo.version)) {
    return rpcError(request, message.id ?? null, 400, -32602, "不支持这个协议版本。", {
      name: "UnsupportedProtocolVersionError",
      supported: MCP_PROTOCOL_VERSIONS,
      requested: versionInfo.version,
    });
  }
  const headerError = headerProblems(message, request, versionInfo.version);
  if (headerError) return rpcError(request, message.id ?? null, 400, -32020, headerError);

  try {
    await deps.consumeRate(auth.keyId);
  } catch (error) {
    const mapped = mapThrown(error);
    const retry = mapped.retryAfter ? { "retry-after": String(mapped.retryAfter) } : {};
    if (mapped.kind === "error") {
      const response = rpcError(request, message.id ?? null, mapped.status, mapped.code, mapped.message);
      if (mapped.retryAfter) response.headers.set("retry-after", String(mapped.retryAfter));
      return response;
    }
    return rpcResult(request, message.id ?? null, mapped.result, 200, retry);
  }

  if (message.method.startsWith("notifications/")) {
    if (message.method === "notifications/initialized" || message.method === "notifications/cancelled") {
      return new Response(null, { status: 202, headers: corsHeaders(request) });
    }
    return rpcError(request, null, 400, -32601, "不接受这个通知。");
  }

  try {
    if (message.method === "initialize") {
      const result = {
        protocolVersion: versionInfo.version,
        capabilities: { tools: { listChanged: false } },
        serverInfo: { name: "Yooco", version: "0.1.0" },
        instructions: "需要 API Key。第一期只有查积分、列主题、优化排版。优化排版成功扣 1 积分，返回的文字就是能直接贴进微信公众号的稿。失败不要编造成稿。",
      };
      return rpcResult(request, message.id ?? null, result, 200, { "mcp-protocol-version": versionInfo.version });
    }
    if (message.method === "ping" || message.method === "logging/setLevel") {
      return rpcResult(request, message.id ?? null, {}, 200, { "mcp-protocol-version": versionInfo.version });
    }
    if (message.method === "tools/list") {
      return rpcResult(request, message.id ?? null, { tools: TOOLS }, 200, { "mcp-protocol-version": versionInfo.version });
    }
    if (message.method === "tools/call") {
      const called = await callTool(deps, request, auth, message);
      if (called.kind === "error") return rpcError(request, message.id ?? null, called.status, called.code, called.message);
      return rpcResult(request, message.id ?? null, called.result, 200, { "mcp-protocol-version": versionInfo.version });
    }
    return rpcError(request, message.id ?? null, 404, -32601, "没有这个方法。");
  } catch (error) {
    const mapped = mapThrown(error);
    if (mapped.kind === "result") {
      return rpcResult(request, message.id ?? null, mapped.result, 200, { "mcp-protocol-version": versionInfo.version });
    }
    const response = rpcError(request, message.id ?? null, mapped.status, mapped.code, mapped.message);
    if (mapped.retryAfter) response.headers.set("retry-after", String(mapped.retryAfter));
    return response;
  }
}
