import { createHash, randomBytes, timingSafeEqual } from "node:crypto";

const STORE_NAME = "yooco-mcp-keys";
const DOC_KEY = "keys";
const MAX_ACTIVE = 5;
const MAX_REVOKED = 20;
const NAME_LIMIT = 24;

const memory = { keys: [] };
let openerForTests = null;

/** 检查脚本用来换掉钥匙库。传入 null 恢复真实存储。 */
export function useKeyStoreForTests(opener) {
  openerForTests = opener;
}

export function resetKeyMemoryForTests() {
  memory.keys = [];
  openerForTests = null;
}

export function storedKeysForTests() {
  return JSON.parse(JSON.stringify(memory.keys));
}

function emptyDoc() {
  return { keys: [] };
}

function hashKey(secret) {
  return createHash("sha256").update(secret).digest("hex");
}

function hashesMatch(stored, actual) {
  if (typeof stored !== "string" || stored.length !== actual.length) return false;
  const left = Buffer.from(stored);
  const right = Buffer.from(actual);
  return left.length === right.length && timingSafeEqual(left, right);
}

function cleanName(name) {
  const text = String(name || "").replace(/[\u0000-\u001f]/g, "").trim().slice(0, NAME_LIMIT);
  return text || "未命名";
}

function normalizeRecord(value) {
  if (!value || typeof value !== "object") return null;
  const id = typeof value.id === "string" ? value.id : "";
  const keyHash = typeof value.keyHash === "string" ? value.keyHash : "";
  const userId = value.userId;
  if (!id || !keyHash || !Number.isInteger(userId) || userId <= 0) return null;
  return {
    id,
    userId,
    name: cleanName(value.name),
    prefix: typeof value.prefix === "string" ? value.prefix.slice(0, 16) : "",
    keyHash,
    createdAt: typeof value.createdAt === "string" ? value.createdAt : "",
    revokedAt: typeof value.revokedAt === "string" ? value.revokedAt : null,
  };
}

function normalizeDoc(value) {
  const keys = [];
  if (value && Array.isArray(value.keys)) {
    for (const item of value.keys) {
      const record = normalizeRecord(item);
      if (record) keys.push(record);
    }
  }
  return { keys };
}

function publicKey(record) {
  return {
    id: record.id,
    name: record.name,
    prefix: record.prefix,
    createdAt: record.createdAt,
    revokedAt: record.revokedAt,
  };
}

function memoryDoc() {
  return {
    doc: memory,
    async save(next) {
      memory.keys = next.keys;
    },
  };
}

async function openKeyDoc() {
  if (openerForTests) return openerForTests();
  try {
    const { getStore } = await import("@edgeone/pages-blob");
    const store = await getStore(STORE_NAME);
    const value = await store.get(DOC_KEY, { type: "json", consistency: "strong" });
    const doc = normalizeDoc(value);
    return {
      doc,
      async save(next) {
        await store.setJSON(DOC_KEY, next);
      },
    };
  } catch (error) {
    if (process.env.NODE_ENV === "production") {
      console.warn("[mcp-keys] store unavailable", error);
      const unavailable = new Error("MCP_KEY_STORE_UNAVAILABLE");
      unavailable.code = "MCP_KEY_STORE_UNAVAILABLE";
      throw unavailable;
    }
    return memoryDoc();
  }
}

function pruneRevoked(keys, userId) {
  const revoked = keys.filter((item) => item.userId === userId && item.revokedAt);
  if (revoked.length <= MAX_REVOKED) return keys;
  const drop = new Set(
    revoked
      .slice()
      .sort((left, right) => String(left.revokedAt).localeCompare(String(right.revokedAt)))
      .slice(0, revoked.length - MAX_REVOKED)
      .map((item) => item.id),
  );
  return keys.filter((item) => !drop.has(item.id));
}

export async function issueApiKey({ userId, name }) {
  if (!Number.isInteger(userId) || userId <= 0) {
    return { ok: false, status: 401, message: "请先登录。" };
  }
  const opened = await openKeyDoc();
  const active = opened.doc.keys.filter((item) => item.userId === userId && !item.revokedAt);
  if (active.length >= MAX_ACTIVE) {
    return { ok: false, status: 409, message: "最多同时留 5 把有效钥匙。先吊销一把再签发。" };
  }
  const secret = `yooco_${randomBytes(32).toString("base64url")}`;
  const record = {
    id: `yk_${randomBytes(9).toString("base64url")}`,
    userId,
    name: cleanName(name),
    prefix: secret.slice(0, 12),
    keyHash: hashKey(secret),
    createdAt: new Date().toISOString(),
    revokedAt: null,
  };
  const next = { keys: pruneRevoked(opened.doc.keys.concat(record), userId) };
  await opened.save(next);
  return { ok: true, secret, key: publicKey(record) };
}

export async function listApiKeys(userId) {
  if (!Number.isInteger(userId) || userId <= 0) return [];
  const opened = await openKeyDoc();
  return opened.doc.keys.filter((item) => item.userId === userId).map(publicKey);
}

export async function revokeApiKey({ userId, keyId }) {
  if (!Number.isInteger(userId) || userId <= 0) {
    return { ok: false, status: 401, message: "请先登录。" };
  }
  const opened = await openKeyDoc();
  const index = opened.doc.keys.findIndex((item) => item.id === keyId && item.userId === userId);
  if (index < 0) return { ok: false, status: 404, message: "没有这把钥匙。" };
  const current = opened.doc.keys[index];
  if (!current.revokedAt) {
    opened.doc.keys[index] = { ...current, revokedAt: new Date().toISOString() };
    await opened.save({ keys: pruneRevoked(opened.doc.keys, userId) });
  }
  return { ok: true, key: publicKey(opened.doc.keys[index]) };
}

export async function authenticateApiKey(token) {
  const trimmed = typeof token === "string" ? token.trim() : "";
  if (!trimmed) return { ok: false, code: "missing" };
  if (!/^yooco_[A-Za-z0-9_-]{20,}$/.test(trimmed)) return { ok: false, code: "invalid" };
  let opened;
  try {
    opened = await openKeyDoc();
  } catch {
    return { ok: false, code: "unavailable" };
  }
  const actual = hashKey(trimmed);
  let found = null;
  for (const item of opened.doc.keys) {
    if (hashesMatch(item.keyHash, actual)) found = item;
  }
  if (!found) return { ok: false, code: "invalid" };
  if (found.revokedAt) return { ok: false, code: "revoked" };
  return { ok: true, userId: found.userId, keyId: found.id, name: found.name, prefix: found.prefix };
}
