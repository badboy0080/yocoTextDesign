import { AppError } from "../lib/deepseek-normalizer.js";
import {
  consumeMcpKeyRate,
  mcpKeyPerMinuteLimit,
  peekAccountCredits,
  peekNormalizeQuota,
  prepareCreditSpend,
  RateLimitError,
  spendCredits,
  useAccountReaderForTests,
  useCounterStoreForTests,
} from "../lib/edgeone-rate-limit.ts";
import { quotaAccountById, useAccountStoreFailureForTests } from "../lib/local-accounts.ts";

function assert(condition: unknown, message: string) {
  if (!condition) throw new Error(message);
}

function requestFrom(ip: string) {
  return new Request("https://yoooco.com/api/normalize", {
    headers: { "x-forwarded-for": ip },
  });
}

async function rejects(run: () => Promise<unknown>, code: string) {
  try {
    await run();
  } catch (error) {
    assert(error instanceof AppError && error.code === code, `应该拒绝为 ${code}`);
    return error;
  }
  throw new Error(`应该拒绝为 ${code}`);
}

const previousNodeEnv = process.env.NODE_ENV;
const previousRateFlag = process.env.RATE_LIMIT_ENABLED;
const previousMcpRate = process.env.MCP_KEY_PER_MINUTE;
process.env.NODE_ENV = "development";
delete process.env.RATE_LIMIT_ENABLED;
delete process.env.MCP_KEY_PER_MINUTE;

try {
  assert(mcpKeyPerMinuteLimit() === 30, "默认每分钟 30 次");
  process.env.MCP_KEY_PER_MINUTE = "999";
  assert(mcpKeyPerMinuteLimit() === 120, "每分钟上限是 120");
  process.env.MCP_KEY_PER_MINUTE = "0";
  assert(mcpKeyPerMinuteLimit() === 30, "配坏了仍用 30");
  process.env.MCP_KEY_PER_MINUTE = "2";
  await consumeMcpKeyRate("yk_a");
  await consumeMcpKeyRate("yk_a");
  const limited = await rejects(() => consumeMcpKeyRate("yk_a"), "RATE_LIMITED");
  assert(limited instanceof RateLimitError, "太频繁要带重试时间");
  await consumeMcpKeyRate("yk_b");

  const account = { id: 42, dailyLimit: 3 };
  const mcpRequest = requestFrom("203.0.113.40");
  for (const remaining of [2, 1, 0]) {
    const prepared = await prepareCreditSpend(mcpRequest, 1, {
      account,
      requireAccount: true,
      requireStore: true,
      skipIpMinute: true,
    });
    const spent = await spendCredits(prepared, "layout", 1);
    assert(spent.remaining === remaining, "成功要扣掉 1 积分");
    assert(spent.credits?.cost === 1, "扣费记录是 1 积分");
  }
  await rejects(
    () => prepareCreditSpend(mcpRequest, 1, {
      account,
      requireAccount: true,
      requireStore: true,
      skipIpMinute: true,
    }),
    "TRIAL_EXHAUSTED",
  );

  const fastAccount = { id: 43, dailyLimit: 10 };
  const fastRequest = requestFrom("203.0.113.41");
  for (let index = 0; index < 3; index += 1) {
    const prepared = await prepareCreditSpend(fastRequest, 1, {
      account: fastAccount,
      requireAccount: true,
      requireStore: true,
      skipIpMinute: true,
    });
    await spendCredits(prepared, "layout", 1);
  }

  const websiteAccount = { id: 44, dailyLimit: 10 };
  useAccountReaderForTests(async () => websiteAccount);
  const websiteRequest = requestFrom("203.0.113.42");
  await prepareCreditSpend(websiteRequest, 1);
  await prepareCreditSpend(websiteRequest, 1);
  await rejects(() => prepareCreditSpend(websiteRequest, 1), "RATE_LIMITED");

  useCounterStoreForTests(async () => {
    throw new Error("blob down");
  });
  await rejects(() => peekNormalizeQuota(requestFrom("203.0.113.43")), "QUOTA_UNAVAILABLE");
  await rejects(() => prepareCreditSpend(requestFrom("203.0.113.44"), 1), "QUOTA_UNAVAILABLE");
  await rejects(() => peekAccountCredits(account), "QUOTA_UNAVAILABLE");
  await rejects(
    () => prepareCreditSpend(requestFrom("203.0.113.45"), 1, {
      account,
      requireAccount: true,
      requireStore: true,
      skipIpMinute: true,
    }),
    "QUOTA_UNAVAILABLE",
  );
  useCounterStoreForTests(async () => null);
  await rejects(() => prepareCreditSpend(requestFrom("203.0.113.46"), 1), "QUOTA_UNAVAILABLE");

  process.env.RATE_LIMIT_ENABLED = "0";
  useCounterStoreForTests(null);
  useAccountReaderForTests(async () => websiteAccount);
  const skipped = await peekNormalizeQuota(requestFrom("203.0.113.47"));
  assert(skipped.enforced === false, "显式关掉全站限额时，登录账号仍可不强制");
  useAccountReaderForTests(async () => null);
  await rejects(() => peekNormalizeQuota(requestFrom("203.0.113.49")), "UNAUTHORIZED");
  await rejects(() => prepareCreditSpend(requestFrom("203.0.113.50"), 1), "UNAUTHORIZED");
  useCounterStoreForTests(async () => {
    throw new Error("blob down");
  });
  await rejects(
    () => prepareCreditSpend(requestFrom("203.0.113.48"), 1, {
      account,
      requireAccount: true,
      requireStore: true,
      skipIpMinute: true,
    }),
    "QUOTA_UNAVAILABLE",
  );

  useAccountStoreFailureForTests(true);
  process.env.NODE_ENV = "production";
  const hidden = await quotaAccountById(42);
  assert(!hidden.ok && hidden.reason === "unavailable", "正式环境账号库打不开不能当成访客");
} finally {
  useAccountReaderForTests(null);
  useCounterStoreForTests(null);
  useAccountStoreFailureForTests(false);
  if (previousNodeEnv === undefined) delete process.env.NODE_ENV;
  else process.env.NODE_ENV = previousNodeEnv;
  if (previousRateFlag === undefined) delete process.env.RATE_LIMIT_ENABLED;
  else process.env.RATE_LIMIT_ENABLED = previousRateFlag;
  if (previousMcpRate === undefined) delete process.env.MCP_KEY_PER_MINUTE;
  else process.env.MCP_KEY_PER_MINUTE = previousMcpRate;
}

console.log("mcp quota checks ok");
