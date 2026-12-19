---
name: verify-credit-spend
description: "改动碰到扣积分时用。穷举真正的 spendCredits：成功扣掉的正好是这次的价格，余额不够就一次都不扣。命令是 node --import ./scripts/verify-credit-register.mjs ./scripts/verify-credit-spend.mjs。"
---

# 验证扣积分

优化排版成功之后才会扣积分。扣多了，用户少一次能用的次数。余额不够还扣成了，等于白送，而且拒绝之后账已经变了。

## 什么时候跑

改动碰到这些地方就要跑，没碰到就不用跑：

- `lib/edgeone-rate-limit.ts` 里的 `spendCredits`
- `lib/invite-quota.ts` 里的 `quotaRemaining`
- `lib/invite-store.ts` 里的 `consumeInviteBonus`（只包括加成成功减 1 这一步）

`prepareCreditSpend`、同一 IP 每分钟次数、全站当天名额，不在这次检查里。

## 怎么跑

在仓库根目录：

```
node --import ./scripts/verify-credit-register.mjs ./scripts/verify-credit-spend.mjs
```

通过时最后一行是 `credit spend ok (1029 cases)`，退出码 0。别的输出都不是通过。

这不是 TLA+ 模型，不用 `/statechart`。

## 它在查什么

对 `dayCount`、每天上限、邀请加成各从 0 到 6，这次价格从 1 到 3，调用真正的 `spendCredits`：

- 余额够：当天额度加上邀请加成，扣掉的总数正好等于这次的价格。先用当天额度，当天还够就不会动邀请加成。扣完剩余等于扣之前减去这次的价格。
- 余额不够：抛出 `TRIAL_EXHAUSTED`。当天额度和邀请加成都保持原样。
- 不限积分的账号：不扣当天额度，也不扣邀请加成。只抽查一次。

数字来自代码里的算法，存储用检查自己的内存计数。邀请加成必须落在本机内存。若看到「邀请加成没有落在本机内存里」，这是环境问题，不是扣分算错，停下来，不要改产品代码去迎合检查。

看到「已用当天额度…」开头的句子，就是反例。按句子里的四个数字对照 `spendCredits`。这是产品行为破了承诺，不要放宽检查，也不要改检查直到它变绿，除非阿超要求改产品。

## 已经证明它能抓到破坏

拿掉 `spendCredits` 里「余额不够就拒绝」那一段之后，检查失败。反例是：已用当天额度 0，每天上限 0，邀请加成 1，这次要扣 2。拒绝之后邀请加成变成 0。那一段已经放回去，当前代码检查是通过的。

## 不在范围内

- 两笔扣分同时进行。计数是先读再整个写回，没有比较后再写。同时扣可能把额度扣穿。这次没证这一条。
- 扣到一半存储坏掉。`consumeInviteBonus` 返回失败时，前面已经写下的当天额度不会自动退回。
- `prepareCreditSpend` 先记的限流次数。
- 超过上面边界的数字，以及存储里出现负数。正式计数读出来不会是负数。

## 和代码保持同步

上次确认这段检查仍然描述代码的提交：`cc08d63c904995ee2cb8b0b25410fc47e44e8870`

只有在这个提交上重新读过上面三个函数，并确认检查仍在描述它们之后，才把这一行改成新提交。代码变了但还没重新确认，就不要改这一行。之后的对齐用 `/maintain-formal-verification-skill`。
