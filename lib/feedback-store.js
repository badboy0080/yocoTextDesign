// 用户反馈单独存放，不进文章图片库，也不进统计库。
// 文字记在 yooco-feedback。图片也放这个库，只有管理员接口能读。
import { createHash, randomBytes } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { sniffArticleImage } from "./article-images.js";

export const FEEDBACK_STORE = "yooco-feedback";
export const FEEDBACK_TEXT_MAX = 2000;
export const FEEDBACK_IMAGE_MAX_BYTES = 2 * 1024 * 1024;
export const FEEDBACK_PER_MINUTE = 8;
export const FEEDBACK_PER_DAY = 40;
export const FEEDBACK_MAX_ENTRIES = 2000;

const DISK_DIR = path.join(os.tmpdir(), "yooco-feedback");
const CACHE_ORIGIN = "https://yooco-feedback.invalid";
const INDEX_KEY = "entries/v1";
const memory = new Map();
let mode = "";
let blobStore = null;

function isCloudflareWorker() {
  return Boolean(globalThis.caches?.default);
}

export function useFeedbackMemoryForTests() {
  mode = "memory";
  blobStore = null;
  memory.clear();
}

function json(status, body, extra = {}) {
  return Response.json(body, {
    status,
    headers: { "cache-control": "no-store", ...extra },
  });
}

function beijingDateKey(now = Date.now()) {
  return new Date(now + 8 * 3600 * 1000).toISOString().slice(0, 10);
}

function clientIp(request) {
  const forwarded = request.headers.get("x-forwarded-for") || "";
  const first = forwarded.split(",")[0]?.trim();
  return (
    first ||
    request.headers.get("x-real-ip")?.trim() ||
    request.headers.get("eo-connecting-ip")?.trim() ||
    request.headers.get("true-client-ip")?.trim() ||
    "unknown"
  );
}

function ipHash(ip) {
  return createHash("sha256").update(`yooco-feedback|${ip}`).digest("hex").slice(0, 24);
}

function diskFile(key) {
  return path.join(DISK_DIR, createHash("sha256").update(key).digest("hex"));
}

async function ensureMode() {
  if (mode) return mode;
  if (isCloudflareWorker()) {
    mode = "cache";
    return mode;
  }
  if (process.env.NODE_ENV !== "production") {
    mode = "disk";
    return mode;
  }
  const { getStore } = await import("@edgeone/pages-blob");
  blobStore = getStore(FEEDBACK_STORE);
  mode = "blob";
  return mode;
}

function cacheRequest(key) {
  return new Request(`${CACHE_ORIGIN}/${encodeURIComponent(key)}`, { method: "GET" });
}

async function putBytes(key, bytes) {
  const current = await ensureMode();
  const raw = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  if (current === "blob") {
    await blobStore.set(key, raw);
    return;
  }
  if (current === "cache") {
    await globalThis.caches.default.put(cacheRequest(key), new Response(raw, {
      headers: { "content-type": "application/octet-stream", "cache-control": "max-age=31536000" },
    }));
    return;
  }
  if (current === "memory") {
    memory.set(key, Buffer.from(raw));
    return;
  }
  mkdirSync(DISK_DIR, { recursive: true });
  writeFileSync(diskFile(key), raw);
}

async function getBytes(key) {
  const current = await ensureMode();
  if (current === "blob") {
    const value = await blobStore.get(key, { type: "arrayBuffer", consistency: "strong" });
    return value ? new Uint8Array(value) : null;
  }
  if (current === "cache") {
    const hit = await globalThis.caches.default.match(cacheRequest(key));
    if (!hit) return null;
    return new Uint8Array(await hit.arrayBuffer());
  }
  if (current === "memory") {
    const hit = memory.get(key);
    return hit ? new Uint8Array(hit) : null;
  }
  const file = diskFile(key);
  if (!existsSync(file)) return null;
  return new Uint8Array(readFileSync(file));
}

async function readCount(key) {
  const bytes = await getBytes(key);
  if (!bytes) return 0;
  const count = Number(new TextDecoder().decode(bytes));
  return Number.isFinite(count) && count > 0 ? count : 0;
}

async function writeCount(key, count) {
  await putBytes(key, new TextEncoder().encode(String(count)));
}

async function consumeRate(ip, now = Date.now()) {
  const hash = ipHash(ip);
  const minuteKey = `rate/v1/m/${hash}/${Math.floor(now / 60_000)}`;
  const dayKey = `rate/v1/d/${hash}/${beijingDateKey(now)}`;
  const minute = await readCount(minuteKey);
  const day = await readCount(dayKey);
  if (minute >= FEEDBACK_PER_MINUTE || day >= FEEDBACK_PER_DAY) {
    const retryAfter = minute >= FEEDBACK_PER_MINUTE
      ? 60 - Math.floor((now / 1000) % 60)
      : 3600;
    return { ok: false, retryAfter };
  }
  await writeCount(minuteKey, minute + 1);
  await writeCount(dayKey, day + 1);
  return { ok: true, retryAfter: 0 };
}

function emptyDoc() {
  return { version: 1, entries: [] };
}

function normalizeEntry(item) {
  if (!item || typeof item !== "object") return null;
  const id = String(item.id || "");
  const createdAt = String(item.createdAt || "");
  const text = String(item.text || "");
  const imageId = String(item.imageId || "");
  const page = String(item.page || "").slice(0, 200);
  if (!/^[a-f0-9]{32}$/.test(id) || !createdAt) return null;
  if (imageId && !/^[a-f0-9]{32}$/.test(imageId)) return null;
  if (!text && !imageId) return null;
  return { id, createdAt, text, imageId, page };
}

function normalizeDoc(raw) {
  if (!raw || typeof raw !== "object") return emptyDoc();
  const entries = Array.isArray(raw.entries) ? raw.entries : [];
  const next = [];
  const seen = new Set();
  for (const item of entries) {
    const entry = normalizeEntry(item);
    if (!entry || seen.has(entry.id)) continue;
    seen.add(entry.id);
    next.push(entry);
    if (next.length >= FEEDBACK_MAX_ENTRIES) break;
  }
  return { version: 1, entries: next };
}

async function readDoc() {
  const bytes = await getBytes(INDEX_KEY);
  if (!bytes) return emptyDoc();
  try {
    return normalizeDoc(JSON.parse(new TextDecoder().decode(bytes)));
  } catch {
    return emptyDoc();
  }
}

async function writeDoc(doc) {
  await putBytes(INDEX_KEY, new TextEncoder().encode(JSON.stringify(doc)));
}

function cleanText(value) {
  return String(value || "").replace(/\u0000/g, "").trim().slice(0, FEEDBACK_TEXT_MAX);
}

function cleanPage(value) {
  return String(value || "").replace(/\s+/g, " ").trim().slice(0, 200);
}

async function readSubmission(request) {
  const type = String(request.headers.get("content-type") || "");
  if (type.includes("multipart/form-data")) {
    const form = await request.formData();
    const text = cleanText(form.get("text"));
    const page = cleanPage(form.get("page"));
    const file = form.get("image");
    let imageBytes = null;
    if (file && typeof file === "object" && typeof file.arrayBuffer === "function" && file.size > 0) {
      imageBytes = new Uint8Array(await file.arrayBuffer());
    }
    return { text, page, imageBytes };
  }
  const body = await request.json().catch(() => null);
  return {
    text: cleanText(body?.text),
    page: cleanPage(body?.page),
    imageBytes: null,
  };
}

export async function handleFeedbackPost(request) {
  try {
    const declared = Number(request.headers.get("content-length") || 0);
    if (Number.isFinite(declared) && declared > FEEDBACK_IMAGE_MAX_BYTES + 16 * 1024) {
      return json(413, { ok: false, error: { code: "TOO_LARGE", message: "内容太大，没有提交。" } });
    }
    const limited = await consumeRate(clientIp(request));
    if (!limited.ok) {
      return json(429, { ok: false, error: { code: "RATE_LIMITED", message: "提交太勤，过一会儿再试。" } }, { "retry-after": String(limited.retryAfter) });
    }
    const { text, page, imageBytes } = await readSubmission(request);
    if (imageBytes && imageBytes.byteLength > FEEDBACK_IMAGE_MAX_BYTES) {
      return json(413, { ok: false, error: { code: "IMAGE_TOO_LARGE", message: "这张图片太大，没有提交。" } });
    }
    if (imageBytes && (!imageBytes.byteLength || !sniffArticleImage(imageBytes))) {
      return json(400, { ok: false, error: { code: "IMAGE_TYPE", message: "只能放 png、jpg、gif 或 webp。" } });
    }
    if (!text && !imageBytes) {
      return json(400, { ok: false, error: { code: "EMPTY", message: "请写一点文字，或上传一张图片。" } });
    }
    const doc = await readDoc();
    if (doc.entries.length >= FEEDBACK_MAX_ENTRIES) {
      return json(503, { ok: false, error: { code: "FULL", message: "反馈暂时存满了，请稍后再试。" } });
    }
    const id = randomBytes(16).toString("hex");
    let imageId = "";
    if (imageBytes) {
      imageId = randomBytes(16).toString("hex");
      await putBytes(`img/v1/${imageId}`, imageBytes);
    }
    const entry = {
      id,
      createdAt: new Date().toISOString(),
      text,
      imageId,
      page,
    };
    doc.entries.unshift(entry);
    await writeDoc(doc);
    return json(200, { ok: true, id });
  } catch (error) {
    console.warn("[feedback] 保存失败", error);
    return json(503, { ok: false, error: { code: "STORE_UNAVAILABLE", message: "反馈暂时存不上。" } });
  }
}

export async function listFeedback() {
  const doc = await readDoc();
  return doc.entries.map((entry) => ({
    id: entry.id,
    createdAt: entry.createdAt,
    text: entry.text,
    page: entry.page,
    imageId: entry.imageId,
    imagePath: entry.imageId ? `/api/admin/feedback/images/${entry.imageId}` : "",
  }));
}

export async function handleFeedbackImageGet(id) {
  if (!/^[a-f0-9]{32}$/.test(String(id || ""))) return new Response(null, { status: 404 });
  try {
    const bytes = await getBytes(`img/v1/${id}`);
    const type = bytes ? sniffArticleImage(bytes) : "";
    if (!bytes || !type) return new Response(null, { status: 404 });
    return new Response(bytes, {
      headers: {
        "content-type": type,
        "cache-control": "private, no-store",
        "x-content-type-options": "nosniff",
      },
    });
  } catch (error) {
    console.warn("[feedback] 读图失败", error);
    return new Response(null, { status: 503 });
  }
}
