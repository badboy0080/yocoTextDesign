import { AppError } from "./deepseek-normalizer";
import { quotaRemaining } from "./invite-quota";
import { consumeInviteBonus, peekInviteBonus } from "./invite-store";
import { currentQuotaAccount, parseDailyLimit, type QuotaAccount } from "./local-accounts";
import { LOGIN_REQUIRED_PROMPT, TRIAL_LIMIT, UPGRADE_PROMPT } from "./trial-quota";

export { LOGIN_REQUIRED_PROMPT, TRIAL_LIMIT, UPGRADE_PROMPT };

const GLOBAL_DAILY_LIMIT = 500;
const IP_PER_MINUTE_LIMIT = 2;
const STORE_NAME = "yooco-rate-limit";
const CACHE_ORIGIN = "https://yooco-rate-limit.invalid";

export const UPGRADE_OFFER = {
  monthly: "¥9.9/月",
  yearly: "¥59.9/年",
} as const;

type Counter = { count: number };

/** 和 trial 同一套数字。旧字段留着，新客户端读 credits。1 次 = 1 积分，不换存储。 */
export type CreditSnapshot = {
  remaining: number | null;
  limit: number;
  bonus: number;
  unlimited: boolean;
  action?: string;
  cost?: number;
};

export type CreditUser = {
  request: Request;
  unlimited: boolean;
  skipped: boolean;
  userId: number | null;
  limit: number;
  bonus: number;
  /** 为 true 时，加成也读不到就拒绝，不能按 0 继续扣。 */
  strict?: boolean;
};

export type TrialQuota = {
  remaining: number | null;
  limit: number;
  enforced: boolean;
  /** 账号上还没用完的邀请加成。已经算进 remaining。访客是 0。 */
  bonus: number;
  /** 当前登录账号不限积分。为 true 时这次没有扣每日积分，也没有扣邀请加成。 */
  unlimited?: boolean;
  credits?: CreditSnapshot;
};

export class RateLimitError extends AppError {
  retryAfter: number;
  remaining: number;
  limit: number;

  bonus: number;

  constructor(
    code: string,
    message: string,
    retryAfter: number,
    remaining = 0,
    limit = TRIAL_LIMIT,
    bonus = 0,
  ) {
    super(code, message, 429);
    this.retryAfter = retryAfter;
    this.remaining = remaining;
    this.limit = limit;
    this.bonus = bonus;
  }
}

type CounterStore = {
  read(key: string): Promise<number>;
  write(key: string, count: number, ttlSeconds: number): Promise<void>;
};

function beijingDateKey(now = Date.now()): string {
  return new Date(now + 8 * 3600 * 1000).toISOString().slice(0, 10);
}

function minuteSlot(now = Date.now()): number {
  return Math.floor(now / 60_000);
}

function secondsUntilNextMinute(now = Date.now()): number {
  return 60 - Math.floor((now / 1000) % 60);
}

function secondsUntilBeijingTomorrow(now = Date.now()): number {
  const bj = new Date(now + 8 * 3600 * 1000);
  const next = Date.UTC(bj.getUTCFullYear(), bj.getUTCMonth(), bj.getUTCDate() + 1);
  return Math.max(1, Math.ceil((next - bj.getTime()) / 1000));
}

export function clientIp(request: Request): string {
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

function ipKeyPart(ip: string): string {
  return ip.replace(/[^a-zA-Z0-9.:]/g, "_").slice(0, 64);
}

/** Cloudflare Workers expose caches.default; EdgeOne Next cloud functions do not. */
function isCloudflareWorker(): boolean {
  return Boolean((globalThis as { caches?: { default?: unknown } }).caches?.default);
}

function isRateLimitEnabled(): boolean {
  const flag = (process.env.RATE_LIMIT_ENABLED || "").trim().toLowerCase();
  if (flag === "0" || flag === "false" || flag === "off") return false;
  if (flag === "1" || flag === "true" || flag === "on") return true;
  return true;
}

function skippedQuota(bonus = 0): TrialQuota {
  return { remaining: null, limit: TRIAL_LIMIT, enforced: false, bonus };
}

function unlimitedQuota(): TrialQuota {
  return { remaining: null, limit: TRIAL_LIMIT, enforced: false, bonus: 0, unlimited: true };
}

function presentQuota(trial: TrialQuota, extra?: { action?: string; cost?: number }): TrialQuota {
  const credits: CreditSnapshot = {
    remaining: trial.remaining,
    limit: trial.limit,
    bonus: trial.bonus,
    unlimited: trial.unlimited === true,
  };
  if (extra?.action) credits.action = extra.action;
  if (typeof extra?.cost === "number") credits.cost = extra.cost;
  return { ...trial, credits };
}

type AccountQuotaReader = (request?: Request) => Promise<Partial<QuotaAccount> | null>;

let readAccountForQuota: AccountQuotaReader = (request) => currentQuotaAccount(request);

/** 检查脚本用来换掉当前登录账号。传入 null 则恢复读真实会话。 */
export function useAccountReaderForTests(reader: AccountQuotaReader | null) {
  readAccountForQuota = reader ?? (() => currentQuotaAccount());
}

function effectiveDailyLimit(account: Partial<QuotaAccount> | null): number {
  const custom = parseDailyLimit(account?.dailyLimit);
  return custom === undefined ? TRIAL_LIMIT : custom;
}

async function readQuotaAccount(request?: Request): Promise<Partial<QuotaAccount> | null> {
  try {
    return await readAccountForQuota(request);
  } catch (error) {
    console.warn("[rate-limit] account check failed", error);
    if (process.env.AFDIAN_BINDING_SECRET || process.env.YOOCO_VOUCHER_SECRET) throw quotaUnavailable("账号额度暂时无法读取，请稍后再试。");
    return null;
  }
}

async function readBonus(userId: number | null, strict = false): Promise<number> {
  if (!userId) return 0;
  try {
    return await peekInviteBonus(userId);
  } catch (error) {
    console.warn("[rate-limit] account bonus unavailable", error);
    if (strict) throw quotaUnavailable();
    return 0;
  }
}

function quotaUnavailable(message = "这次没扣成积分，请稍后再试。"): AppError {
  return new AppError("QUOTA_UNAVAILABLE", message, 503);
}

const DEFAULT_MCP_KEY_PER_MINUTE = 30;
const MAX_MCP_KEY_PER_MINUTE = 120;

/** 同一把 API Key 每分钟最多几次。没配或配坏了用 30，上限 120。 */
export function mcpKeyPerMinuteLimit(): number {
  const raw = (process.env.MCP_KEY_PER_MINUTE || "").trim();
  if (!raw) return DEFAULT_MCP_KEY_PER_MINUTE;
  const value = Number(raw);
  if (!Number.isInteger(value) || value < 1) return DEFAULT_MCP_KEY_PER_MINUTE;
  return Math.min(value, MAX_MCP_KEY_PER_MINUTE);
}

let counterStoreForTests: (() => Promise<CounterStore | null>) | null = null;

/** 检查脚本用来换掉额度计数。传入 null 恢复真实存储。 */
export function useCounterStoreForTests(opener: (() => Promise<CounterStore | null>) | null) {
  counterStoreForTests = opener;
}

export type CreditSpendOptions = {
  /** 已经认好的登录账号。有它就不再读 Cookie，也不会落到访客额度。 */
  account?: QuotaAccount;
  /** 必须是登录账号。没有就拒绝，不能改走 IP 试用。 */
  requireAccount?: boolean;
  /** 不套「同一 IP 每分钟 2 次」。MCP 另按 API Key 限流。 */
  skipIpMinute?: boolean;
  /** 存储失败必须拒绝，不能跳过额度。 */
  requireStore?: boolean;
};

function memoryCounterStore(): CounterStore {
  const g = globalThis as typeof globalThis & { __yoocoRateLimit?: Map<string, number> };
  if (!g.__yoocoRateLimit) g.__yoocoRateLimit = new Map();
  const counts = g.__yoocoRateLimit;
  return {
    async read(key) {
      return counts.get(key) || 0;
    },
    async write(key, count) {
      counts.set(key, count);
    },
  };
}

function cacheRequest(key: string): Request {
  return new Request(`${CACHE_ORIGIN}/${encodeURIComponent(key)}`, { method: "GET" });
}

function openCacheStore(): CounterStore {
  const cache = (globalThis as unknown as { caches: { default: Cache } }).caches.default;
  return {
    async read(key) {
      const hit = await cache.match(cacheRequest(key));
      if (!hit) return 0;
      try {
        const value = (await hit.json()) as Counter;
        const count = Number(value?.count);
        return Number.isFinite(count) && count > 0 ? count : 0;
      } catch {
        return 0;
      }
    },
    async write(key, count, ttlSeconds) {
      await cache.put(
        cacheRequest(key),
        new Response(JSON.stringify({ count } satisfies Counter), {
          headers: {
            "content-type": "application/json",
            "cache-control": `max-age=${Math.max(60, ttlSeconds)}`,
          },
        }),
      );
    },
  };
}

async function getBlobStore() {
  const { getStore } = await import("@edgeone/pages-blob");
  return getStore(STORE_NAME);
}

async function openBlobStore(): Promise<CounterStore> {
  const store = await getBlobStore();
  return {
    async read(key) {
      const value = await store.get(key, { type: "json", consistency: "strong" });
      const count = Number((value as Counter | null)?.count);
      return Number.isFinite(count) && count > 0 ? count : 0;
    },
    async write(key, count) {
      await store.setJSON(key, { count } satisfies Counter);
    },
  };
}

async function openStore(): Promise<CounterStore> {
  if (counterStoreForTests) {
    try {
      const store = await counterStoreForTests();
      if (!store) throw quotaUnavailable();
      return store;
    } catch (error) {
      if (error instanceof AppError) throw error;
      console.warn("[rate-limit] store unavailable", error);
      throw quotaUnavailable();
    }
  }
  if (isCloudflareWorker()) return openCacheStore();
  try {
    return await openBlobStore();
  } catch (error) {
    console.warn("[rate-limit] Blob store unavailable", error);
    // 本机没有 Blob 时记在内存里，邀请加成才能跟每天次数加在一起验。
    // 正式环境读不到或写不了就拒绝，不能跳过额度直接排版。
    if (process.env.NODE_ENV !== "production") return memoryCounterStore();
    throw quotaUnavailable();
  }
}

function quotaKeys(request: Request, userId: number | null, now = Date.now()) {
  const day = beijingDateKey(now);
  const slot = minuteSlot(now);
  const ip = ipKeyPart(clientIp(request));
  return {
    now,
    minuteKey: `ip/${day}/${ip}/m/${slot}`,
    dayKey: userId ? `user/${day}/${userId}/d` : `ip/${day}/${ip}/d`,
    globalKey: `global/${day}`,
    dayTtl: secondsUntilBeijingTomorrow(now),
    minuteTtl: secondsUntilNextMinute(now),
  };
}

async function readQuota(store: CounterStore, request: Request, userId: number | null) {
  const keys = quotaKeys(request, userId);
  const [minuteCount, dayCount, globalCount] = await Promise.all([
    store.read(keys.minuteKey),
    store.read(keys.dayKey),
    store.read(keys.globalKey),
  ]);
  return { keys, minuteCount, dayCount, globalCount };
}

type QuotaSubject = {
  userId: number | null;
  limit: number;
  bonus: number;
};

function loginRequired(): AppError {
  return new AppError("UNAUTHORIZED", LOGIN_REQUIRED_PROMPT, 401);
}

function accountUserId(account: Partial<QuotaAccount> | null): number | null {
  return typeof account?.id === "number" && Number.isInteger(account.id) && account.id > 0 ? account.id : null;
}

/** 不限积分直接返回。已登录用账号每天额度和 userId 计数。未登录直接拒绝，不再按 IP 给免费积分。 */
async function readQuotaSubject(request?: Request): Promise<{ unlimited: true } | { unlimited: false; subject: QuotaSubject }> {
  const account = await readQuotaAccount(request);
  if (account?.unlimitedUses === true) return { unlimited: true };
  const userId = accountUserId(account);
  if (!userId) throw loginRequired();
  return {
    unlimited: false,
    subject: {
      userId,
      limit: effectiveDailyLimit(account),
      bonus: await readBonus(userId),
    },
  };
}

/**
 * Read remaining free AI-normalize uses without consuming a slot.
 * Logged-in accounts use their own daily limit and user id.
 * Guests are rejected. Free uses require a registered, logged-in account.
 * 额度存储打不开时拒绝，不再跳过。显式关掉全站限额时仍不强制。
 */
export async function peekNormalizeQuota(request: Request): Promise<TrialQuota> {
  const subject = await readQuotaSubject(request);
  if (subject.unlimited) return presentQuota(unlimitedQuota());
  if (!isRateLimitEnabled()) return presentQuota(skippedQuota());
  const { limit, bonus } = subject.subject;
  const store = await openStore();

  try {
    const { dayCount } = await readQuota(store, request, subject.subject.userId);
    return presentQuota({
      remaining: quotaRemaining(dayCount, limit, bonus),
      limit,
      enforced: true,
      bonus,
    });
  } catch (error) {
    if (error instanceof AppError) throw error;
    console.warn("[rate-limit] quota peek failed", error);
    throw quotaUnavailable();
  }
}

/** 已登录账号的积分。不读 Cookie，存储失败就拒绝。 */
export async function peekAccountCredits(account: QuotaAccount): Promise<TrialQuota> {
  if (account.unlimitedUses === true) return presentQuota(unlimitedQuota());
  const userId = account.id;
  if (!Number.isInteger(userId) || userId <= 0) {
    throw new AppError("UNAUTHORIZED", "请先登录。", 401);
  }
  const limit = effectiveDailyLimit(account);
  const bonus = await readBonus(userId, true);
  const store = await openStore();
  try {
    const request = new Request("https://yooco.invalid/mcp");
    const { dayCount } = await readQuota(store, request, userId);
    return presentQuota({
      remaining: quotaRemaining(dayCount, limit, bonus),
      limit,
      enforced: true,
      bonus,
    });
  } catch (error) {
    if (error instanceof AppError) throw error;
    console.warn("[rate-limit] account credit peek failed", error);
    throw quotaUnavailable();
  }
}

function creditUserFrom(
  request: Request,
  account: { unlimited: true } | { unlimited: false; subject: QuotaSubject },
  skipped: boolean,
  strict = false,
): CreditUser {
  if (account.unlimited) {
    return { request, unlimited: true, skipped: false, userId: null, limit: TRIAL_LIMIT, bonus: 0, strict };
  }
  return {
    request,
    unlimited: false,
    skipped,
    userId: account.subject.userId,
    limit: account.subject.limit,
    bonus: account.subject.bonus,
    strict,
  };
}

async function resolveSpendSubject(request: Request, options?: CreditSpendOptions) {
  if (options?.account || options?.requireAccount) {
    const account = options.account;
    if (!account || !Number.isInteger(account.id) || account.id <= 0) {
      throw loginRequired();
    }
    if (account.unlimitedUses === true) return { unlimited: true as const };
    return {
      unlimited: false as const,
      subject: {
        userId: account.id,
        limit: effectiveDailyLimit(account),
        bonus: await readBonus(account.id, options.requireStore === true),
      },
    };
  }
  return readQuotaSubject(request);
}

/**
 * 先看积分够不够，并记一笔限流（同一 IP 一分钟、全站当天名额）。
 * 这里不扣每日积分，也不扣邀请加成。AI 成功后再调 spendCredits。
 * 存储失败会拒绝。显式关掉全站限额时，网站仍可以跳过；MCP 传 requireStore 则不行。
 */
export async function prepareCreditSpend(
  request: Request,
  cost: number,
  options?: CreditSpendOptions,
): Promise<CreditUser> {
  if (!Number.isInteger(cost) || cost < 1) {
    throw new AppError("INVALID_INPUT", "这次扣分不对。", 400);
  }
  const strict = options?.requireStore === true;
  const subject = await resolveSpendSubject(request, options);
  if (subject.unlimited) return creditUserFrom(request, subject, false, strict);
  const { userId, limit, bonus } = subject.subject;
  if (!strict && !isRateLimitEnabled()) return creditUserFrom(request, subject, true, false);

  const store = await openStore();

  try {
    const { keys, minuteCount, dayCount, globalCount } = await readQuota(store, request, userId);
    const remaining = quotaRemaining(dayCount, limit, bonus);
    if (!options?.skipIpMinute && minuteCount >= IP_PER_MINUTE_LIMIT) {
      throw new RateLimitError(
        "RATE_LIMITED",
        "操作太频繁，请稍等一分钟再试。",
        secondsUntilNextMinute(keys.now),
        remaining,
        limit,
        bonus,
      );
    }
    if (globalCount >= GLOBAL_DAILY_LIMIT) {
      throw new RateLimitError(
        "RATE_LIMITED",
        "今天全站试用名额已满，请明天再来。",
        secondsUntilBeijingTomorrow(keys.now),
        remaining,
        limit,
        bonus,
      );
    }
    if (remaining < cost) {
      throw new RateLimitError(
        "TRIAL_EXHAUSTED",
        UPGRADE_PROMPT,
        secondsUntilBeijingTomorrow(keys.now),
        remaining,
        limit,
        bonus,
      );
    }
    const writes = [store.write(keys.globalKey, globalCount + 1, keys.dayTtl)];
    if (!options?.skipIpMinute) writes.push(store.write(keys.minuteKey, minuteCount + 1, keys.minuteTtl));
    await Promise.all(writes);
    return creditUserFrom(request, subject, false, strict);
  } catch (error) {
    if (error instanceof AppError) throw error;
    console.warn("[rate-limit] quota check failed", error);
    throw quotaUnavailable();
  }
}

/**
 * AI 成功之后才扣积分。先扣当天额度，再扣邀请加成。失败不要调这个函数。
 * user 用 prepareCreditSpend 的返回值。cost 见 lib/credits.js。
 */
export async function spendCredits(user: CreditUser, action: string, cost: number): Promise<TrialQuota> {
  const extra = { action, cost };
  if (user.unlimited) return presentQuota(unlimitedQuota(), extra);
  if (user.skipped) return presentQuota(skippedQuota(user.bonus), extra);
  if (!user.userId) throw loginRequired();
  if (!Number.isInteger(cost) || cost < 1) {
    throw new AppError("INVALID_INPUT", "这次扣分不对。", 400);
  }

  const store = await openStore();

  try {
    const { keys, dayCount } = await readQuota(store, user.request, user.userId);
    const bonus = user.userId ? await readBonus(user.userId, user.strict === true) : 0;
    const remaining = quotaRemaining(dayCount, user.limit, bonus);
    if (remaining < cost) {
      throw new RateLimitError(
        "TRIAL_EXHAUSTED",
        UPGRADE_PROMPT,
        secondsUntilBeijingTomorrow(keys.now),
        remaining,
        user.limit,
        bonus,
      );
    }
    const dailyLeft = Math.max(0, user.limit - Math.max(0, dayCount));
    const fromDaily = Math.min(cost, dailyLeft);
    const needBonus = cost - fromDaily;
    let bonusLeft = bonus;
    if (fromDaily > 0) {
      await store.write(keys.dayKey, dayCount + fromDaily, keys.dayTtl);
    }
    if (needBonus > 0) {
      if (!user.userId) {
        throw new RateLimitError(
          "TRIAL_EXHAUSTED",
          UPGRADE_PROMPT,
          secondsUntilBeijingTomorrow(keys.now),
          0,
          user.limit,
          0,
        );
      }
      for (let index = 0; index < needBonus; index += 1) {
        const spent = await consumeInviteBonus(user.userId);
        if (!spent.ok) {
          throw new AppError("QUOTA_UNAVAILABLE", "这次没扣成积分，请稍后再试。", 503);
        }
        if (!spent.spent) {
          throw new RateLimitError(
            "TRIAL_EXHAUSTED",
            UPGRADE_PROMPT,
            secondsUntilBeijingTomorrow(keys.now),
            0,
            user.limit,
            bonusLeft,
          );
        }
        bonusLeft = spent.bonusRemaining;
      }
    }
    return presentQuota(
      {
        remaining: quotaRemaining(dayCount + fromDaily, user.limit, bonusLeft),
        limit: user.limit,
        enforced: true,
        bonus: bonusLeft,
      },
      extra,
    );
  } catch (error) {
    if (error instanceof AppError) throw error;
    console.warn("[rate-limit] credit spend failed", error);
    throw quotaUnavailable();
  }
}

/** 按 API Key 记每分钟次数。存储失败就拒绝。不占用网站「同一 IP 每分钟 2 次」。 */
export async function consumeMcpKeyRate(keyId: string): Promise<void> {
  const safe = keyId.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 64);
  if (!safe) throw new AppError("UNAUTHORIZED", "API Key 无效。", 401);
  const store = await openStore();
  const now = Date.now();
  const key = `mcp/${beijingDateKey(now)}/${safe}/m/${minuteSlot(now)}`;
  try {
    const count = await store.read(key);
    const limit = mcpKeyPerMinuteLimit();
    if (count >= limit) {
      throw new RateLimitError(
        "RATE_LIMITED",
        "这把 API Key 调用太频繁，请稍等一分钟再试。",
        secondsUntilNextMinute(now),
        0,
        limit,
        0,
      );
    }
    await store.write(key, count + 1, secondsUntilNextMinute(now));
  } catch (error) {
    if (error instanceof AppError) throw error;
    console.warn("[rate-limit] mcp key rate failed", error);
    throw quotaUnavailable("服务暂时不可用，请稍后再试。");
  }
}

/** 排版仍走这一层：先限流，再扣 1 积分。检查脚本还在用它。 */
export async function consumeNormalizeQuota(request: Request): Promise<TrialQuota> {
  const user = await prepareCreditSpend(request, 1);
  return spendCredits(user, "layout", 1);
}
