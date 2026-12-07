/**
 * 模型 token 按北京时间自然日汇总。
 * 只记回包里的 prompt / completion / total。不换算成钱。
 * 写入失败只打日志，调用方照常返回排版结果。
 */

const KEEP_DAYS = 60;
const COUNT_KEYS = ["calls", "promptTokens", "completionTokens", "totalTokens", "missingUsage", "failed"];

export const TOKEN_SOURCES = ["normalize_studio", "normalize_mcp", "humanize"];

let memoryDoc = null;
let openBackend = null;

export function beijingDateKey(now = Date.now()) {
  return new Date(now + 8 * 3600 * 1000).toISOString().slice(0, 10);
}

export function usageSourceFor(kind, channel) {
  if (kind === "humanize") return "humanize";
  return channel === "mcp" ? "normalize_mcp" : "normalize_studio";
}

function tokenNumber(value) {
  if (typeof value === "boolean" || value == null) return null;
  if (typeof value === "string" && value.trim() === "") return null;
  const number = Number(value);
  if (!Number.isFinite(number) || number < 0) return null;
  return Math.floor(number);
}

/** 从模型回包读 usage。三个数字都没有时返回 null。 */
export function readModelUsage(payload) {
  const usage = payload && typeof payload === "object" ? payload.usage : null;
  if (!usage || typeof usage !== "object" || Array.isArray(usage)) return null;
  const prompt = tokenNumber(usage.prompt_tokens);
  const completion = tokenNumber(usage.completion_tokens);
  const total = tokenNumber(usage.total_tokens);
  if (prompt == null && completion == null && total == null) return null;
  const promptTokens = prompt ?? 0;
  const completionTokens = completion ?? 0;
  const totalTokens = total ?? (prompt != null && completion != null ? prompt + completion : 0);
  return { promptTokens, completionTokens, totalTokens };
}

function emptyCounts() {
  return {
    calls: 0,
    promptTokens: 0,
    completionTokens: 0,
    totalTokens: 0,
    missingUsage: 0,
    failed: 0,
  };
}

function emptyDay() {
  return {
    normalize_studio: emptyCounts(),
    normalize_mcp: emptyCounts(),
    humanize: emptyCounts(),
  };
}

function emptyDoc() {
  return { version: 1, days: {} };
}

function copyCounts(raw) {
  const counts = emptyCounts();
  if (!raw || typeof raw !== "object") return counts;
  for (const key of COUNT_KEYS) {
    const value = Number(raw[key]);
    counts[key] = Number.isFinite(value) && value > 0 ? Math.floor(value) : 0;
  }
  return counts;
}

function copyDay(raw) {
  const day = emptyDay();
  if (!raw || typeof raw !== "object") return day;
  for (const source of TOKEN_SOURCES) day[source] = copyCounts(raw[source]);
  return day;
}

export function normalizeTokenDoc(raw) {
  if (!raw || typeof raw !== "object") return emptyDoc();
  const days = raw.days;
  if (!days || typeof days !== "object") return emptyDoc();
  const doc = emptyDoc();
  for (const [date, value] of Object.entries(days)) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) continue;
    doc.days[date] = copyDay(value);
  }
  return doc;
}

function pruneTokenDays(doc, today = beijingDateKey()) {
  const dates = Object.keys(doc.days).sort();
  const cutoff = dates.filter((date) => date <= today).slice(-KEEP_DAYS);
  const allowed = new Set(cutoff);
  const next = emptyDoc();
  for (const date of cutoff) next.days[date] = doc.days[date];
  for (const date of dates) {
    if (!allowed.has(date) && date > today) next.days[date] = doc.days[date];
  }
  return next;
}

function addCount(current, value) {
  const number = Number(value);
  if (!Number.isFinite(number) || number <= 0) return current;
  return current + Math.floor(number);
}

function applyUsage(doc, entry, now) {
  const source = TOKEN_SOURCES.includes(entry?.source) ? entry.source : "";
  const outcome = entry?.outcome;
  if (!source || (outcome !== "usage" && outcome !== "missing" && outcome !== "failed")) return doc;
  const date = beijingDateKey(now);
  const next = pruneTokenDays(doc, date);
  const day = copyDay(next.days[date]);
  const bucket = day[source];
  if (outcome === "usage") {
    bucket.calls += 1;
    bucket.promptTokens = addCount(bucket.promptTokens, entry.promptTokens);
    bucket.completionTokens = addCount(bucket.completionTokens, entry.completionTokens);
    bucket.totalTokens = addCount(bucket.totalTokens, entry.totalTokens);
  } else if (outcome === "missing") {
    bucket.missingUsage += 1;
  } else {
    bucket.failed += 1;
  }
  day[source] = bucket;
  next.days[date] = day;
  return pruneTokenDays(next, date);
}

function sumCounts(items) {
  const total = emptyCounts();
  for (const item of items) {
    for (const key of COUNT_KEYS) total[key] += item[key] || 0;
  }
  return total;
}

function publicDay(date, day) {
  const bySource = {
    normalize_studio: copyCounts(day.normalize_studio),
    normalize_mcp: copyCounts(day.normalize_mcp),
    humanize: copyCounts(day.humanize),
  };
  const normalize = sumCounts([bySource.normalize_studio, bySource.normalize_mcp]);
  const humanize = copyCounts(bySource.humanize);
  return {
    date,
    ...sumCounts([normalize, humanize]),
    byKind: { normalize, humanize },
    bySource,
  };
}

export function summarizeTokenDoc(doc, now = Date.now()) {
  const normalized = normalizeTokenDoc(doc);
  const yesterdayKey = beijingDateKey(now - 24 * 3600 * 1000);
  const dates = Object.keys(normalized.days).sort().reverse();
  const days = dates.map((date) => publicDay(date, normalized.days[date] || emptyDay()));
  const totals = publicDay("", emptyDay());
  for (const day of days) {
    for (const key of COUNT_KEYS) totals[key] += day[key];
    for (const source of TOKEN_SOURCES) {
      for (const key of COUNT_KEYS) totals.bySource[source][key] += day.bySource[source][key];
    }
    for (const key of COUNT_KEYS) {
      totals.byKind.normalize[key] += day.byKind.normalize[key];
      totals.byKind.humanize[key] += day.byKind.humanize[key];
    }
  }
  delete totals.date;
  return {
    timezone: "Asia/Shanghai",
    yesterday: publicDay(yesterdayKey, normalized.days[yesterdayKey] || emptyDay()),
    days,
    totals,
  };
}

const memoryBackend = {
  async read() {
    return memoryDoc;
  },
  async write(doc) {
    memoryDoc = doc;
  },
};

export function setTokenUsageBackend(opener) {
  openBackend = typeof opener === "function" ? opener : null;
}

async function resolveStore() {
  if (typeof openBackend !== "function") return memoryBackend;
  try {
    const store = await openBackend();
    if (!store || typeof store.read !== "function" || typeof store.write !== "function") return memoryBackend;
    return store;
  } catch (error) {
    console.warn("[usage] store unavailable, using memory", error);
    return memoryBackend;
  }
}

export async function recordModelUsage(entry) {
  const now = Number.isFinite(entry?.at) ? entry.at : Date.now();
  try {
    const store = await resolveStore();
    const current = normalizeTokenDoc(await store.read());
    await store.write(applyUsage(current, entry, now));
  } catch (error) {
    console.warn("[usage] record failed, skip", error);
  }
}

export async function noteModelUsage(entry) {
  try {
    await recordModelUsage(entry);
  } catch (error) {
    console.warn("[usage] record failed, skip", error);
  }
}

export async function settleModelUsage(kind, channel, payload, readable) {
  const source = usageSourceFor(kind, channel);
  if (!readable) {
    await noteModelUsage({ source, outcome: "failed" });
    return;
  }
  const usage = readModelUsage(payload);
  if (!usage) {
    await noteModelUsage({ source, outcome: "missing" });
    return;
  }
  await noteModelUsage({
    source,
    outcome: "usage",
    promptTokens: usage.promptTokens,
    completionTokens: usage.completionTokens,
    totalTokens: usage.totalTokens,
  });
}

export async function readTokenMetrics(now = Date.now()) {
  try {
    const store = await resolveStore();
    return summarizeTokenDoc(normalizeTokenDoc(await store.read()), now);
  } catch (error) {
    console.warn("[usage] read failed, empty metrics", error);
    return summarizeTokenDoc(emptyDoc(), now);
  }
}

export function withTokenMetrics(metrics, tokens) {
  return { ok: true, ...metrics, tokens };
}

export function resetTokenUsageForTests() {
  memoryDoc = null;
  openBackend = null;
}
