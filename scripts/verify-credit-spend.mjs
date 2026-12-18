/**
 * 穷举真正的 spendCredits。
 * 承诺：成功时扣掉的积分正好等于这次的价格，先用当天额度再用邀请加成；
 * 余额不够就拒绝，当天额度和邀请加成都保持原样。
 *
 * 范围：dayCount、limit、bonus 各 0..6，cost 1..3。不算两笔同时扣，也不算存储中途坏掉。
 */
import { RateLimitError, spendCredits, useCounterStoreForTests } from "../lib/edgeone-rate-limit.ts";
import { quotaRemaining } from "../lib/invite-quota.ts";
import { peekInviteBonus, resetInviteMemory } from "../lib/invite-store.ts";

const USER_ID = 900001;
const writeWarn = console.warn.bind(console);
console.warn = (...args) => {
  const text = args.map((item) => String(item?.message || item)).join(" ");
  if (text.includes("Blob store unavailable") || text.includes("PagesBlob")) return;
  writeWarn(...args);
};
const request = new Request("https://www.yoooco.com/api/normalize");

function fail(message) {
  console.error(message);
  process.exit(1);
}

function seedBonus(bonus) {
  resetInviteMemory();
  globalThis.__yoocoInvites = {
    doc: {
      version: 1,
      codes: [],
      users: [{ userId: USER_ID, code: "ABCD23", bonusRemaining: bonus }],
    },
  };
}

function installStore(dayCount) {
  const counts = new Map();
  let dayKey = "";
  useCounterStoreForTests(async () => ({
    async read(key) {
      if (key.endsWith("/d")) {
        dayKey = key;
        if (!counts.has(key)) counts.set(key, dayCount);
      }
      return counts.get(key) || 0;
    },
    async write(key, count) {
      counts.set(key, count);
    },
  }));
  return {
    day() {
      return dayKey ? (counts.get(dayKey) ?? dayCount) : dayCount;
    },
  };
}

async function assertMemory() {
  seedBonus(4);
  const seen = await peekInviteBonus(USER_ID);
  if (seen !== 4) {
    fail("邀请加成没有落在本机内存里，检查停了，避免写到别的存储。");
  }
}

function story(input, extra) {
  return [
    `已用当天额度 ${input.dayCount}，每天上限 ${input.limit}，邀请加成 ${input.bonus}，这次要扣 ${input.cost}。`,
    extra,
  ].filter(Boolean).join("");
}

async function checkCase(input) {
  const before = quotaRemaining(input.dayCount, input.limit, input.bonus);
  seedBonus(input.bonus);
  const store = installStore(input.dayCount);
  const user = {
    request,
    unlimited: false,
    skipped: false,
    userId: USER_ID,
    limit: input.limit,
    bonus: input.bonus,
    strict: false,
  };
  try {
    const trial = await spendCredits(user, "layout", input.cost);
    const dayAfter = store.day();
    const bonusAfter = await peekInviteBonus(USER_ID);
    const spentDaily = dayAfter - input.dayCount;
    const spentBonus = input.bonus - bonusAfter;
    if (before < input.cost) {
      fail(story(input, `余额只有 ${before}，却扣成功了。`));
    }
    if (spentDaily + spentBonus !== input.cost) {
      fail(story(input, `当天扣了 ${spentDaily}，加成扣了 ${spentBonus}，加起来不是 ${input.cost}。`));
    }
    if (spentDaily < 0 || spentBonus < 0) {
      fail(story(input, "扣分之后额度变多了。"));
    }
    const dailyLeft = Math.max(0, input.limit - input.dayCount);
    if (spentDaily > dailyLeft) {
      fail(story(input, `当天只剩 ${dailyLeft}，却扣了 ${spentDaily}。`));
    }
    if (dailyLeft >= input.cost && spentBonus !== 0) {
      fail(story(input, "当天额度还够，却去扣了邀请加成。"));
    }
    const after = quotaRemaining(dayAfter, input.limit, bonusAfter);
    if (after !== before - input.cost || trial.remaining !== after || trial.bonus !== bonusAfter) {
      fail(story(input, `扣完应剩 ${before - input.cost}，实际剩 ${after}。`));
    }
  } catch (error) {
    const dayAfter = store.day();
    const bonusAfter = await peekInviteBonus(USER_ID);
    if (before >= input.cost) {
      const name = error?.code || error?.message;
      fail(story(input, `余额够（${before}），却拒绝了：${name}。`));
    }
    if (!(error instanceof RateLimitError) || error.code !== "TRIAL_EXHAUSTED") {
      const name = error?.code || error?.message;
      fail(story(input, `余额不够时应拒绝扣分，实际是：${name}。`));
    }
    if (dayAfter !== input.dayCount || bonusAfter !== input.bonus) {
      fail(story(input, `拒绝之后当天额度变成 ${dayAfter}，邀请加成变成 ${bonusAfter}。应该一次都没扣。`));
    }
  }
}

async function checkUnlimited() {
  seedBonus(3);
  const store = installStore(1);
  const trial = await spendCredits({
    request,
    unlimited: true,
    skipped: false,
    userId: USER_ID,
    limit: 3,
    bonus: 3,
    strict: false,
  }, "layout", 1);
  if (store.day() !== 1 || (await peekInviteBonus(USER_ID)) !== 3 || trial.unlimited !== true) {
    fail("不限积分的账号仍然扣了当天额度或邀请加成。");
  }
}

await assertMemory();
let count = 0;
for (let dayCount = 0; dayCount <= 6; dayCount += 1) {
  for (let limit = 0; limit <= 6; limit += 1) {
    for (let bonus = 0; bonus <= 6; bonus += 1) {
      for (let cost = 1; cost <= 3; cost += 1) {
        await checkCase({ dayCount, limit, bonus, cost });
        count += 1;
      }
    }
  }
}
await checkUnlimited();
useCounterStoreForTests(null);
resetInviteMemory();
console.log(`credit spend ok (${count} cases)`);
