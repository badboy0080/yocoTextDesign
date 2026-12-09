// 文章里的本机图存到单独的图片库，不进统计库 yooco-analytics。
// 读图走我们自己的接口，地址是 https://www.yoooco.com/api/article-images/<随机编号>。
import { createHash, randomBytes } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";

export const ARTICLE_IMAGE_STORE = "yooco-article-images";
export const ARTICLE_IMAGE_ORIGIN = "https://www.yoooco.com";
export const ARTICLE_IMAGE_MAX_BYTES = 2 * 1024 * 1024;
export const ARTICLE_IMAGE_PER_MINUTE = 30;
export const ARTICLE_IMAGE_PER_DAY = 200;

const DISK_DIR = path.join(os.tmpdir(), "yooco-article-images");
const CACHE_ORIGIN = "https://yooco-article-images.invalid";
const memory = new Map();
let mode = "";
let blobStore = null;

function isCloudflareWorker() {
  return Boolean(globalThis.caches?.default);
}

export function useArticleImageMemoryForTests() {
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
  return createHash("sha256").update(`yooco-article-image|${ip}`).digest("hex").slice(0, 24);
}

export function sniffArticleImage(bytes) {
  const raw = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes || []);
  if (raw.length >= 8 && raw[0] === 0x89 && raw[1] === 0x50 && raw[2] === 0x4e && raw[3] === 0x47) return "image/png";
  if (raw.length >= 3 && raw[0] === 0xff && raw[1] === 0xd8 && raw[2] === 0xff) return "image/jpeg";
  if (
    raw.length >= 6
    && raw[0] === 0x47 && raw[1] === 0x49 && raw[2] === 0x46 && raw[3] === 0x38
    && (raw[4] === 0x37 || raw[4] === 0x39) && raw[5] === 0x61
  ) return "image/gif";
  if (
    raw.length >= 12
    && raw[0] === 0x52 && raw[1] === 0x49 && raw[2] === 0x46 && raw[3] === 0x46
    && raw[8] === 0x57 && raw[9] === 0x45 && raw[10] === 0x42 && raw[11] === 0x50
  ) return "image/webp";
  return "";
}

export function publicArticleImageSrc(id) {
  if (!/^[a-f0-9]{32}$/.test(String(id || ""))) return "";
  return `${ARTICLE_IMAGE_ORIGIN}/api/article-images/${id}`;
}

function diskFile(key) {
  return path.join(DISK_DIR, createHash("sha256").update(key).digest("hex"));
}

async function ensureMode() {
  if (mode) return mode;
  // 本地开发跑在 workerd 里，和统计一样先放缓存。正式环境才进 EdgeOne 图片库。
  if (isCloudflareWorker()) {
    mode = "cache";
    return mode;
  }
  if (process.env.NODE_ENV !== "production") {
    mode = "disk";
    return mode;
  }
  const { getStore } = await import("@edgeone/pages-blob");
  blobStore = getStore(ARTICLE_IMAGE_STORE);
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
  if (minute >= ARTICLE_IMAGE_PER_MINUTE || day >= ARTICLE_IMAGE_PER_DAY) {
    const retryAfter = minute >= ARTICLE_IMAGE_PER_MINUTE
      ? 60 - Math.floor((now / 1000) % 60)
      : 3600;
    return { ok: false, retryAfter };
  }
  await writeCount(minuteKey, minute + 1);
  await writeCount(dayKey, day + 1);
  return { ok: true, retryAfter: 0 };
}

export async function handleArticleImagePost(request) {
  try {
    const declared = Number(request.headers.get("content-length") || 0);
    if (Number.isFinite(declared) && declared > ARTICLE_IMAGE_MAX_BYTES) {
      const limited = await consumeRate(clientIp(request));
      if (!limited.ok) {
        return json(429, { ok: false, error: { code: "RATE_LIMITED", message: "图片传得太勤，过一会儿再贴。" } }, { "retry-after": String(limited.retryAfter) });
      }
      return json(413, { ok: false, error: { code: "IMAGE_TOO_LARGE", message: "这张图片太大，没有贴进文章。" } });
    }
    const bytes = new Uint8Array(await request.arrayBuffer());
    if (bytes.byteLength > ARTICLE_IMAGE_MAX_BYTES) {
      await consumeRate(clientIp(request));
      return json(413, { ok: false, error: { code: "IMAGE_TOO_LARGE", message: "这张图片太大，没有贴进文章。" } });
    }
    const limited = await consumeRate(clientIp(request));
    if (!limited.ok) {
      return json(429, { ok: false, error: { code: "RATE_LIMITED", message: "图片传得太勤，过一会儿再贴。" } }, { "retry-after": String(limited.retryAfter) });
    }
    if (!bytes.byteLength || !sniffArticleImage(bytes)) {
      return json(400, { ok: false, error: { code: "IMAGE_TYPE", message: "只能放 png、jpg、gif 或 webp。" } });
    }
    const id = randomBytes(16).toString("hex");
    await putBytes(`img/v1/${id}`, bytes);
    const src = publicArticleImageSrc(id);
    return json(200, { ok: true, path: `/api/article-images/${id}`, src });
  } catch (error) {
    console.warn("[article-image] 保存失败", error);
    return json(503, { ok: false, error: { code: "STORE_UNAVAILABLE", message: "图片暂时存不上。" } });
  }
}

export async function handleArticleImageGet(id) {
  if (!/^[a-f0-9]{32}$/.test(String(id || ""))) return new Response(null, { status: 404 });
  try {
    const bytes = await getBytes(`img/v1/${id}`);
    const type = bytes ? sniffArticleImage(bytes) : "";
    if (!bytes || !type) return new Response(null, { status: 404 });
    return new Response(bytes, {
      headers: {
        "content-type": type,
        "cache-control": "public, max-age=31536000, immutable",
        "x-content-type-options": "nosniff",
      },
    });
  } catch (error) {
    console.warn("[article-image] 读取失败", error);
    return new Response(null, { status: 503 });
  }
}
