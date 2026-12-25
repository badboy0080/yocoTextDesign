import { readFileSync } from "node:fs";
import { inviteShareText } from "../lib/invite-copy.ts";
import { planNormalizeSpend, quotaRemaining } from "../lib/invite-quota.ts";
import { SITE_FAQ, faqCategories } from "../lib/site-faq.ts";
import { TRIAL_LIMIT } from "../lib/trial-quota.js";
import {
  consumeInviteBonus,
  ensureInviteCode,
  inspectInviteCode,
  inviteFailureMessage,
  inviteSentence,
  INVITE_BONUS_USES,
  peekInviteBonus,
  readInviteInput,
  redeemInviteCode,
  resetInviteMemory,
} from "../lib/invite-store.ts";

function assert(condition: unknown, message: string) {
  if (!condition) throw new Error(message);
}

const expectedSentence = "你的邀请码：ABC234。好友注册成功后，双方各 +5 积分。一码最多用 5 次。";
assert(inviteSentence("ABC234") === expectedSentence, "弹窗要写双方各加 5 积分");
const expectedShare = "好文章值得好排版。\n一起来试：https://www.yoooco.com/\n邀请码：ABC234\n好友注册成功后，双方各 +5 积分。";
assert(inviteShareText("ABC234") === expectedShare, "复制模板用张默终稿");
assert(expectedShare.includes(`双方各 +${INVITE_BONUS_USES} 积分`), "复制模板的加积分要跟常量一致");
assert(expectedShare.includes("https://www.yoooco.com/"), "分享链接用正式域名");
const studioCopy = readFileSync(new URL("../public/app.js", import.meta.url), "utf8");
const registerCopy = readFileSync(new URL("../components/auth-page.tsx", import.meta.url), "utf8");
assert(studioCopy.includes("好文章值得好排版。\\n一起来试：https://www.yoooco.com/\\n邀请码：${inviteCode}\\n好友注册成功后，双方各 +5 积分。"), "工作室复制模板同一段");
assert(!studioCopy.includes("快来https://yoooco.com/"), "工作室不要留旧分享句");
assert(!studioCopy.includes("可多 5 次免费"), "工作室不要留只给好友加次的旧句");
assert(studioCopy.includes("免费积分用完了。邀请好友，双方各再得 +5 积分。"), "积分用完横幅主文案");
assert(!studioCopy.includes("留下邮箱，开放订阅我通知你"), "横幅不再把留邮箱当主句");
assert(registerCopy.includes("邀请码（选填）"), "注册页标签");
assert(registerCopy.includes("有就填，没有也能注册"), "注册页占位");
assert(registerCopy.includes("填了邀请码并注册成功，双方各 +5 积分。"), "注册页提示");
assert(!registerCopy.includes("没有也可以注册"), "注册页不要留旧占位");
assert(!registerCopy.includes("填了多 5 次免费"), "注册页不要留旧提示");
assert(SITE_FAQ.length === 9, "常见问题九条");
assert(faqCategories().join("|") === "积分|验证码|邀请", "常见问题按积分、验证码、邀请分组");
const faqPage = readFileSync(new URL("../app/faq/page.tsx", import.meta.url), "utf8");
const faqTabs = readFileSync(new URL("../components/faq-tabs-card.tsx", import.meta.url), "utf8");
const faqBrief = readFileSync(new URL("../components/home-faq.tsx", import.meta.url), "utf8");
const homeLanding = readFileSync(new URL("../app/home-landing.tsx", import.meta.url), "utf8");
assert(faqPage.includes("FaqTabsCard"), "常见问题页用分类卡片");
assert(faqTabs.includes("SITE_FAQ") && faqBrief.includes("SITE_FAQ"), "首页和常见问题读同一份问答");
assert(!faqTabs.includes("未登录每天免费") && !faqBrief.includes("未登录每天免费"), "页面不要再抄一份问答正文");
assert(homeLanding.includes("HomeFaq"), "首页底部要放简版问答");
assert(faqBrief.includes('href="/faq"'), "首页要能去完整常见问题");
const inviteModal = readFileSync(new URL("../components/invite-modal.tsx", import.meta.url), "utf8");
assert(inviteModal.includes("inviteShareText"), "复制仍用原来的整段话");
assert(inviteModal.includes("invite_share"), "打开和复制仍记 invite_share");
assert(inviteModal.includes("双方各 +5 积分"), "邀请卡写双方各加 5 积分");
assert(inviteModal.includes("邀请赢积分"), "邀请弹窗标题是邀请赢积分");
assert(!inviteModal.includes("+200") && !inviteModal.includes("flova") && !inviteModal.includes("查看邀请历史"), "邀请弹窗不抄参考站规则、域名和历史");
const studioHtml = readFileSync(new URL("../public/studio.html", import.meta.url), "utf8");
assert(studioHtml.includes("邀请好友，双方各 +5 积分"), "工作室邀请卡写双方各加 5 积分");
assert(studioHtml.includes('id="studioGift"'), "直接打开的工作台，头像上方有礼盒");
assert(studioHtml.includes('title="邀请好友，双方各 +5 积分"'), "礼盒悬停文案");
assert(studioHtml.includes(">邀请赢积分</span>"), "礼盒旁有邀请赢积分");
assert(studioHtml.includes("https://www.yoooco.com/"), "弹窗里的链接是正式站");
assert(!studioHtml.includes("+200") && !studioHtml.includes("flova") && !studioHtml.includes("查看邀请历史"), "工作室弹窗不抄参考站");
assert(!studioHtml.includes('id="studioInvite"'), "账号菜单不再放邀请好友");
assert(studioHtml.includes('id="trialInvite">邀请好友</button>'), "积分用完主按钮是邀请好友");
assert(studioHtml.includes("免费积分用完了。邀请好友，双方各再得 +5 积分。"), "积分用完横幅主文案写在页面上");
assert(studioHtml.includes('id="waitlistForm"') && studioHtml.includes('id="waitlistEmail"'), "留邮箱表单还在，只是次要");
const worksFrame = readFileSync(new URL("../components/works-frame.tsx", import.meta.url), "utf8");
const accountMenu = readFileSync(new URL("../components/account-menu.tsx", import.meta.url), "utf8");
assert(worksFrame.includes('className="invite-gift"'), "作品侧栏头像上方有礼盒");
assert(worksFrame.includes("邀请好友，双方各 +5 积分"), "侧栏礼盒悬停文案");
assert(worksFrame.includes("邀请赢积分"), "侧栏礼盒旁有短标签");
const worksCss = readFileSync(new URL("../app/works.css", import.meta.url), "utf8");
const studioUi = readFileSync(new URL("../public/studio-ui.css", import.meta.url), "utf8");
assert(worksCss.includes(".invite-gift-ribbon { fill: #e6c56b"), "作品侧栏礼盒丝带是金色");
assert(studioUi.includes(".invite-gift-ribbon { fill: #e6c56b"), "工作台礼盒丝带是金色");
assert(!worksCss.includes(".invite-gift-ribbon { fill: #ccff00") && !studioUi.includes(".invite-gift-ribbon { fill: #ccff00"), "礼盒不再用荧光绿丝带");
assert(!studioUi.includes(".invite-modal-copy") || studioUi.includes("linear-gradient(100deg, #f6e7b8"), "复制按钮是金色渐变");
assert(!worksFrame.includes(">邀请好友</button>"), "侧栏菜单不再有邀请好友");
assert(worksFrame.includes(">个人信息</button>"), "个人信息还在，不改去处");
assert(!accountMenu.includes("邀请好友"), "登录页账号菜单不再放邀请");
assert(
  SITE_FAQ.map((item) => item.title).join("|") ===
    "试用积分|当天积分用完了怎么办|积分／邀请加的额度没显示？|加分了但看不到，先对邮箱|收不到邮箱验证码|邀请好友|怎样算邀请成功|邀请码用不了|邀请码能不能挂公开群？",
  "常见问题标题里，试用改成积分，用完和邀请成功各自成题，客服周扫三条接在对应分类后面",
);
const trialFaq = SITE_FAQ.find((item) => item.id === "trial");
const creditsOutFaq = SITE_FAQ.find((item) => item.id === "credits-out");
const otpFaq = SITE_FAQ.find((item) => item.id === "otp");
const inviteFaq = SITE_FAQ.find((item) => item.id === "invite");
const inviteSuccessFaq = SITE_FAQ.find((item) => item.id === "invite-success");
const inviteFailFaq = SITE_FAQ.find((item) => item.id === "invite-fail");
assert(
  trialFaq?.body === "登录后每天免费 3 积分，当天用完第二天自动恢复。未登录不能使用免费排版。请勿重复注册刷积分。一经核实，相关积分清零。",
  "试用积分只留额度，防刷只写清零",
);
assert(trialFaq?.body.includes("请勿重复注册刷积分。一经核实，相关积分清零。"), "防刷末句写清零");
assert(!trialFaq?.body.includes("用完了") && !trialFaq?.body.includes("封号"), "试用积分不再写用完了，也不写封号");
assert(
  creditsOutFaq?.category === "积分" &&
    creditsOutFaq.body ===
      "登录后每天 3 积分，当天用完第二天自动恢复。未登录请先登录或注册。当天用完可：邀请好友加积分，或留下邮箱等订阅通知。",
  "当天用完单独一问，挂在积分",
);
assert(
  otpFaq?.body ===
    "① 别连点重发，等 1–2 分钟再试；② 查垃圾箱/广告邮件；③ 确认邮箱无误后再发一次；④ 仍没有，把注册邮箱发给客服。只有邮箱验证码。",
  "验证码说明用客服定稿",
);
assert(otpFaq?.body.endsWith("只有邮箱验证码。") && !otpFaq.body.includes("手机"), "只有邮箱验证码");
assert(
  inviteFaq?.body === "登录后，点工作台头像上方的礼包图标，复制邀请码发给朋友。未登录看不到这个入口。朋友注册时填上这个码并注册成功后，你们俩各得 +5 积分。一个码最多给 5 个朋友用；同一个账号只能核销一次。",
  "邀请说明指向头像上方礼包，并写明未登录看不到",
);
assert(
  inviteFaq && "emphasis" in inviteFaq && inviteFaq.emphasis === "未登录看不到这个入口。",
  "未登录看不到这个入口要加粗",
);
assert(
  inviteSuccessFaq?.category === "邀请" &&
    inviteSuccessFaq.body === "好友注册时填上你的邀请码，并且注册成功，才算核销。只复制码、没注册成功，双方都不得分。",
  "邀请成功要填码并且注册成功",
);
assert(
  inviteFailFaq?.body === "常见原因：码不对 / 已用满 5 次 / 该账号已领过。仍失败把邀请码截图发客服核实。",
  "邀请码失败说明用客服定稿",
);
const creditsMissingFaq = SITE_FAQ.find((item) => item.id === "credits-missing");
const creditsEmailFaq = SITE_FAQ.find((item) => item.id === "credits-email");
const invitePublicFaq = SITE_FAQ.find((item) => item.id === "invite-public");
assert(
  creditsMissingFaq?.category === "积分" &&
    creditsMissingFaq.body === "先退出账号，再用同一邮箱登录一次。多数是页面还没刷新到。仍没有，把注册邮箱发客服。",
  "额度没显示用客服周扫定稿",
);
assert(
  creditsMissingFaq && "emphasis" in creditsMissingFaq && creditsMissingFaq.emphasis === "同一邮箱",
  "同一邮箱要加粗",
);
assert(
  creditsEmailFaq?.category === "积分" &&
    creditsEmailFaq.body === "先确认登录的是填邀请码、拿积分的那个邮箱。换邮箱登录看不到另一个账号的积分。",
  "加分看不到先对邮箱",
);
assert(
  invitePublicFaq?.category === "邀请" &&
    invitePublicFaq.body === "一个码最多 5 人用，用满就失效；同一账号只能核销一次。别把码长期挂公开群让人随便领，避免被刷完你自己用不了。",
  "公开群邀请码说明用客服周扫定稿",
);
assert(invitePublicFaq?.body.includes("最多 5 人") && invitePublicFaq.body.includes("同一账号只能核销一次"), "公开群仍写 5 人和同账号一次");
assert(readInviteInput("  ").kind === "absent", "空邀请码应当没填");
assert(readInviteInput("abc234").kind === "code", "小写邀请码要能认");
assert(readInviteInput("000000").kind === "invalid", "不合法的码要拒绝");

assert(TRIAL_LIMIT === 3, "登录后默认每天仍是 3 次");
assert(quotaRemaining(0, TRIAL_LIMIT, 0) === 3, "没加成时剩余就是每天 3 次");
assert(quotaRemaining(0, TRIAL_LIMIT, 5) === 8, "每天 3 次加邀请 5 次");
assert(planNormalizeSpend(0, TRIAL_LIMIT, 5).action === "daily", "还有当天次数时先扣当天的");
assert(planNormalizeSpend(0, TRIAL_LIMIT, 5).remaining === 7, "扣掉 1 次当天后还剩 2 次当天加 5 次加成");
assert(planNormalizeSpend(TRIAL_LIMIT, TRIAL_LIMIT, 0).action === "exhausted", "每天用完且没有加成就停");
assert(planNormalizeSpend(TRIAL_LIMIT, TRIAL_LIMIT, 5).action === "bonus", "每天用完才扣邀请加成");
assert(planNormalizeSpend(TRIAL_LIMIT, TRIAL_LIMIT, 5).remaining === 4, "加成用掉 1 次还剩 4");

resetInviteMemory();
const owner = await ensureInviteCode(1);
assert(owner.ok, "账号要能领到邀请码");
if (!owner.ok) throw new Error("unreachable");
assert(inviteSentence(owner.card.code) === owner.card.sentence, "接口句子用同一句文案");

const own = await redeemInviteCode({ code: owner.card.code, userId: 1 });
assert(!own.ok && own.reason === "own", "不能用自己的码");
assert(inviteFailureMessage("own") === "不能使用自己的邀请码。", "自己的码要说清楚");

for (let userId = 2; userId <= 6; userId += 1) {
  const redeemed = await redeemInviteCode({ code: owner.card.code, userId });
  assert(redeemed.ok && redeemed.bonusRemaining === 5, `第 ${userId - 1} 次兑换应成功`);
  assert(await peekInviteBonus(1) === (userId - 1) * 5, "每成功核销一次，邀请人再加 5 次");
}
assert(await peekInviteBonus(1) === 25, "五个人核销后，邀请人一共加 25 次");
const sixth = await redeemInviteCode({ code: owner.card.code, userId: 7 });
assert(!sixth.ok && sixth.reason === "exhausted", "第 6 次必须用满");
assert(await peekInviteBonus(1) === 25, "用满之后邀请人不再加");
assert(inviteFailureMessage("exhausted") === "这个邀请码已经用满 5 次。", "用满要说清楚");

const again = await redeemInviteCode({ code: owner.card.code, userId: 2 });
assert(!again.ok && again.reason === "already", "同一个账号不能再领一次");
assert(await peekInviteBonus(1) === 25, "同一被邀请人再核销，邀请人不能再加");
assert(await peekInviteBonus(2) === 5, "被邀请人仍是加过的那 5 次");

const missing = await inspectInviteCode("ABCDEF");
assert(!missing.ok && missing.reason === "invalid", "不存在的码要说不对");

const friend = await ensureInviteCode(2);
assert(friend.ok, "被邀请的人自己也有码");
if (!friend.ok) throw new Error("unreachable");
const nested = await redeemInviteCode({ code: friend.card.code, userId: 8 });
assert(nested.ok && nested.bonusRemaining === 5, "好友可以再邀请别人，但每张码仍然最多 5 次");
assert(await peekInviteBonus(2) === 10, "被邀请人自己再邀到人时，在原来的 5 次上再加 5 次");

const other = await ensureInviteCode(9);
assert(other.ok, "另一张码要能生成");
if (!other.ok) throw new Error("unreachable");
const repeatOther = await redeemInviteCode({ code: other.card.code, userId: 2 });
assert(!repeatOther.ok && repeatOther.reason === "already", "已经领过的人不能再用另一张码");
assert(await peekInviteBonus(2) === 10, "失败的第二次核销不能再给这个人加次");
assert(await peekInviteBonus(9) === 0, "没核销成功时，这张码的邀请人不能加次");

let left = 5;
for (let i = 0; i < 5; i += 1) {
  const spent = await consumeInviteBonus(8);
  assert(spent.ok && spent.spent, "加成要能一次次扣掉");
  if (spent.ok) left = spent.bonusRemaining;
}
assert(left === 0, "5 次加成用完就是 0");
const extra = await consumeInviteBonus(8);
assert(extra.ok && extra.spent === false, "没有加成时不能再扣");

const host = await ensureInviteCode(40);
assert(host.ok, "另一位邀请人要能领码");
if (!host.ok) throw new Error("unreachable");
const firstGuest = await redeemInviteCode({ code: host.card.code, userId: 41 });
assert(firstGuest.ok && (await peekInviteBonus(40)) === 5, "第一位好友注册成功，邀请人加 5 次");
const spentOwner = await consumeInviteBonus(40);
assert(spentOwner.ok && spentOwner.spent && spentOwner.bonusRemaining === 4, "邀请人用掉 1 次后剩 4");
const secondGuest = await redeemInviteCode({ code: host.card.code, userId: 42 });
assert(secondGuest.ok && (await peekInviteBonus(40)) === 9, "再用掉之后的新核销，是在剩下的次数上加 5，不是封回 5");
const sameGuest = await redeemInviteCode({ code: host.card.code, userId: 41 });
assert(!sameGuest.ok && sameGuest.reason === "already", "同一对被邀请人不能再给邀请人加一次");
assert(await peekInviteBonus(40) === 9, "重复核销后邀请人次数不变");

console.log("invite checks ok");
