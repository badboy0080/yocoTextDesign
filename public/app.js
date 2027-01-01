const TEMPLATE_DEFAULTS = {
  textColor: "#3f3f3f", accentColor: "#6e8e23", highlightColor: "#d7fa5c", highlightTextColor: "#20231f",
  cardColor: "#f0f4e5", quoteColor: "#f7f8f1", cardTitleColor: "#6e8e23", pageColor: "#ffffff",
  linkColor: "#3f6f9f", codeBackground: "#edf0e5", codeColor: "#2c4030", dividerColor: "#6e8e23",
  bodyFont: "system", headingFont: "system", textAlign: "left", textIndent: 0,
  fontSize: 16, lineHeight: 1.75, letterSpacing: 0.3, paragraphSpacing: 18, contentWidth: 620,
  // 大标题字距，单位 em。-0.04em 等于字距 -40，落在 -20～-60。正文仍用上面的 letterSpacing（px）。
  headingLetterSpacing: -0.04,
  readingDensity: "standard", titleSize: 26, headingSize: 27, subheadingSize: 23, minorHeadingSize: 20,
  headingWeight: 800, headingLineHeight: 1.35, headingSpacingBefore: 32, headingSpacingAfter: 12,
  headingStyle: "bar", cardStyle: "border", listStyle: "dot",
  // 分隔样式。line 是原来的细线。涂鸦仍是同一条分隔线，只换画法。
  dividerStyle: "line",
  highlightStyle: "background", highlightRadius: 3, highlightPadding: 2,
  listIndent: 1.5, listItemSpacing: 6, linkUnderline: true,
  quoteTitleSize: 11, cardTitleSize: 11, cardBorderWidth: 1,
  dividerThickness: 1, dividerMargin: 28, codeFontSize: 13, codeLineHeight: 1.6, captionSize: 11,
  cardRadius: 12, cardPadding: 20, imageRadius: 12,
  showQuote: true, showDivider: true, showImage: true,
  theme: "classic", articleType: "auto", showSignature: false,
  // 气质只改字号和留白，不改配色。default 跟当前主题自己的字号。
  vibe: "default",
};

// 四个旧气质现在和精选主题放在同一个「主题」列表里。点某一项，套用该方向的第一套皮肤。
const MOODS = {
  minimal: {
    label: "克制高级", hint: "冷静 · 留白", headingStyle: "line", cardStyle: "outline", listStyle: "dot",
    skins: ["ink-cream", "mist-blue", "warm-paper"],
  },
  editorial: {
    label: "杂志编辑部", hint: "编号 · 层次", headingStyle: "index", cardStyle: "band", listStyle: "circle",
    skins: ["retro-green", "brick-red", "navy-ink"],
  },
  lively: {
    label: "活泼小红书", hint: "明快 · 圆润", headingStyle: "block", cardStyle: "soft", listStyle: "check",
    skins: ["orange-pop", "lemon-fresh", "berry-soda"],
  },
  deep: {
    label: "暗黑科技", hint: "深色 · 荧光", headingStyle: "bar", cardStyle: "soft", listStyle: "ghost", dark: true,
    skins: ["deep-matrix", "cyber-blue"],
  },
};

// 每套皮肤是一组完整配色（可附带少量数值偏好），字段缺失时回落到 TEMPLATE_DEFAULTS。
const SKINS = {
  "ink-cream": { label: "墨黑米白", styleVariant: "standard", mutedColor: "#8c8a84", titleColor: "#2b2a28", borderColor: "#e3e0d8",
    textColor: "#2b2a28", accentColor: "#2b2a28", highlightColor: "#e8e5dd", highlightTextColor: "#2b2a28",
    cardColor: "#f3f1ea", quoteColor: "#f7f5ef", cardTitleColor: "#2b2a28", pageColor: "#fbfaf7",
    linkColor: "#4c6b79", codeBackground: "#f1f0ea", codeColor: "#33312c", dividerColor: "#2b2a28",
    cardRadius: 2, imageRadius: 2, showDivider: true },
  "mist-blue": { label: "雾灰蓝", styleVariant: "standard", mutedColor: "#8a98a0", titleColor: "#2f3b42", borderColor: "#dde4e8",
    textColor: "#33414a", accentColor: "#5b7a8c", highlightColor: "#dfe9ee", highlightTextColor: "#26323a",
    cardColor: "#eef3f5", quoteColor: "#f4f7f9", cardTitleColor: "#5b7a8c", pageColor: "#ffffff",
    linkColor: "#3f6f9f", codeBackground: "#eaf0f3", codeColor: "#2a3942", dividerColor: "#5b7a8c",
    cardRadius: 4, imageRadius: 4 },
  "warm-paper": { label: "暖咖纸", styleVariant: "standard", mutedColor: "#9a8c79", titleColor: "#43392f", borderColor: "#e8dfd1",
    textColor: "#43392f", accentColor: "#8a6a4a", highlightColor: "#efe4d2", highlightTextColor: "#43392f",
    cardColor: "#f5ecdf", quoteColor: "#f8f2e8", cardTitleColor: "#8a6a4a", pageColor: "#fdfbf6",
    linkColor: "#7a5a3a", codeBackground: "#f3ebdd", codeColor: "#4a3d30", dividerColor: "#8a6a4a",
    cardRadius: 6, imageRadius: 6 },
  "retro-green": { label: "复古墨绿", styleVariant: "standard", mutedColor: "#7e8f84", titleColor: "#20302a", borderColor: "#d8e2d6",
    textColor: "#20302a", accentColor: "#2f5d4f", highlightColor: "#d8e6d4", highlightTextColor: "#20302a",
    cardColor: "#edf2e8", quoteColor: "#f3f6ee", cardTitleColor: "#2f5d4f", pageColor: "#fffef9",
    linkColor: "#35604e", codeBackground: "#eaf0e8", codeColor: "#25352c", dividerColor: "#2f5d4f",
    cardRadius: 2, imageRadius: 2, headingWeight: 850 },
  "brick-red": { label: "砖红杂志", styleVariant: "standard", mutedColor: "#97837a", titleColor: "#2e2622", borderColor: "#ecdccf",
    textColor: "#2e2622", accentColor: "#b5462f", highlightColor: "#f3d9cc", highlightTextColor: "#3a211a",
    cardColor: "#f9eae1", quoteColor: "#fbf1ea", cardTitleColor: "#b5462f", pageColor: "#fffdf8",
    linkColor: "#9a3b28", codeBackground: "#f4e7de", codeColor: "#5c2e22", dividerColor: "#b5462f",
    cardRadius: 2, imageRadius: 2, headingWeight: 850 },
  "navy-ink": { label: "藏蓝油墨", styleVariant: "standard", mutedColor: "#7c8699", titleColor: "#20283a", borderColor: "#dce3ee",
    textColor: "#20283a", accentColor: "#27406b", highlightColor: "#d8e0ee", highlightTextColor: "#20283a",
    cardColor: "#eaf0f8", quoteColor: "#f2f5fa", cardTitleColor: "#27406b", pageColor: "#ffffff",
    linkColor: "#27406b", codeBackground: "#e8edf5", codeColor: "#20283a", dividerColor: "#27406b",
    cardRadius: 2, imageRadius: 2, headingWeight: 850 },
  "orange-pop": { label: "橙粉活力", styleVariant: "standard", mutedColor: "#a08a82", titleColor: "#3a2a22", borderColor: "#f6e0d4",
    textColor: "#3a3230", accentColor: "#ff6a3d", highlightColor: "#ffd9c7", highlightTextColor: "#3a2a22",
    cardColor: "#fff0e8", quoteColor: "#fff6f0", cardTitleColor: "#ff6a3d", pageColor: "#fffdfb",
    linkColor: "#d94f2b", codeBackground: "#fdeee5", codeColor: "#5c3326", dividerColor: "#ff6a3d",
    cardRadius: 16, imageRadius: 16, headingWeight: 800, lineHeight: 1.8, paragraphSpacing: 20 },
  "lemon-fresh": { label: "柠檬青绿", styleVariant: "standard", mutedColor: "#849788", titleColor: "#22301c", borderColor: "#dcefd8",
    textColor: "#28332a", accentColor: "#3ea868", highlightColor: "#e4f8a8", highlightTextColor: "#22301c",
    cardColor: "#eef8e6", quoteColor: "#f5fbf0", cardTitleColor: "#35925b", pageColor: "#fcfff9",
    linkColor: "#2f8f54", codeBackground: "#eaf5e3", codeColor: "#26372a", dividerColor: "#3ea868",
    cardRadius: 18, imageRadius: 18, headingWeight: 800, lineHeight: 1.8, paragraphSpacing: 20 },
  "berry-soda": { label: "莓果汽水", styleVariant: "standard", mutedColor: "#a1859a", titleColor: "#3d2235", borderColor: "#f2d9e8",
    textColor: "#382b36", accentColor: "#d6488f", highlightColor: "#fbd7ea", highlightTextColor: "#3d2235",
    cardColor: "#fceaf4", quoteColor: "#fef3f9", cardTitleColor: "#d6488f", pageColor: "#fffafc",
    linkColor: "#b03575", codeBackground: "#fae8f2", codeColor: "#4a2740", dividerColor: "#d6488f",
    cardRadius: 18, imageRadius: 18, headingWeight: 800, lineHeight: 1.8, paragraphSpacing: 20 },
  "deep-matrix": { label: "深空荧光", styleVariant: "deep-night", mutedColor: "#6f8a74", titleColor: "#eafff0", borderColor: "#2c3d30",
    textColor: "#c7d6c2", accentColor: "#34f07a", highlightColor: "#34f07a", highlightTextColor: "#06140b",
    cardColor: "#1a241d", quoteColor: "#172019", cardTitleColor: "#34f07a", pageColor: "#121512",
    linkColor: "#5fd9a0", codeBackground: "#16201a", codeColor: "#bfe8c8", dividerColor: "#34f07a",
    cardRadius: 14, imageRadius: 14, headingWeight: 800, lineHeight: 1.9, paragraphSpacing: 22, showDivider: false },
  "cyber-blue": { label: "赛博深蓝", styleVariant: "deep-night", mutedColor: "#6c7ea0", titleColor: "#e6efff", borderColor: "#28354f",
    textColor: "#a7b8d8", accentColor: "#4da3ff", highlightColor: "#8fc4ff", highlightTextColor: "#081426",
    cardColor: "#172033", quoteColor: "#141c2c", cardTitleColor: "#6fb4ff", pageColor: "#0e1320",
    linkColor: "#6fb4ff", codeBackground: "#151d2e", codeColor: "#cfe0f7", dividerColor: "#4da3ff",
    cardRadius: 14, imageRadius: 14, headingWeight: 800, lineHeight: 1.9, paragraphSpacing: 22, showDivider: false },
};

function skinMood(skinId) {
  return Object.keys(MOODS).find((moodId) => MOODS[moodId].skins.includes(skinId)) || "minimal";
}

const DEFAULT_MOOD = "minimal";
const DEFAULT_SKIN = "ink-cream";

function buildSkinState(skinId) {
  const moodId = skinMood(skinId);
  const mood = MOODS[moodId];
  return {
    ...TEMPLATE_DEFAULTS,
    ...SKINS[skinId],
    headingStyle: mood.headingStyle,
    cardStyle: mood.cardStyle,
    listStyle: mood.listStyle,
  };
}

const state = { ...buildSkinState(DEFAULT_SKIN) };
let currentMood = DEFAULT_MOOD;
let currentSkin = DEFAULT_SKIN;
// 用户是否已手动调过样式。调过后只重拆文字、不换主题，直到点「恢复默认」。
let styleTouched = false;
// 还没有按文章选过主题，或刚恢复默认。下一次优化按文章选题，而不是随机。
let awaitingContentPick = true;
const controls = [...document.querySelectorAll("[data-key]")];
const articlePage = document.querySelector("#articlePage");
const articleBody = document.querySelector("#articleBody");
const tokenPreview = document.querySelector("#tokenPreview");
const previewStage = document.querySelector("#previewStage");
const compliancePanel = document.querySelector("#compliancePanel");
const complianceLevel = document.querySelector("#complianceLevel");
const complianceList = document.querySelector("#complianceList");
const darkPreviewToggle = document.querySelector("#darkPreviewToggle");
const lockBrandColor = document.querySelector("#lockBrandColor");
const copyFeedback = document.querySelector("#copyFeedback");
const themeGrid = document.querySelector("#themeGrid");
const articleInput = document.querySelector("#articleInput");
const aiNormalizeButton = document.querySelector("#aiNormalizeButton");
const optimizeHint = document.querySelector("#optimizeHint");
const articleStatus = document.querySelector("#articleStatus");
const trialMeter = document.querySelector("#trialMeter");
const trialBanner = document.querySelector("#trialBanner");
const trialBannerText = document.querySelector("#trialBannerText");
const waitlistForm = document.querySelector("#waitlistForm");
const waitlistEmail = document.querySelector("#waitlistEmail");
const waitlistFeedback = document.querySelector("#waitlistFeedback");
// 与 lib/trial-quota.js 的 TRIAL_LIMIT 一致。接口返回 trial.limit 后改用接口的数字。
let trialLimit = 3;
function guestTrialLimit() {
  return trialLimit;
}
const TRIAL_STORAGE_KEY = "yooco-trial";
const WAITLIST_COPY = "免费积分用完了。邀请好友，双方各再得 +5 积分。";
const UPGRADE_PROMPT = WAITLIST_COPY;
const LOGIN_LAYOUT_COPY = "免费排版需要先登录或注册。";
const LOGIN_LAYOUT_PROMPT = "请先登录或注册后再使用免费排版。";
let serverTrialRemaining = null;
let serverTrialBonus = 0;
let serverTrialEnforced = false;
let serverTrialUnlimited = false;
let studioLoggedIn = false;
let studioSessionChecked = false;
const articleTitle = document.querySelector("#articleTitle");
const stylePane = document.querySelector("#stylePane");
const styleMount = document.querySelector("#styleMount");
let articleSource = localStorage.getItem("yooco-article-source") || "";
let articleTitleOverride = localStorage.getItem("yooco-article-title") || "";
let inferFirstLineTitle = localStorage.getItem("yooco-infer-first-line-title") !== "false";
let blockTypeOverrides = {};
let blockStyleOverrides = {};
let blockStyleSelection = null;
let blockStylePanel = null;
let markPick = null;
let stylePanelHold = 0;
let stylePointerInPanel = false;
let styleSliderDrag = false;
let lastAiResult = null;
// 点「用示例文章试一下」后，右侧先用站内静态 HTML，不走优化接口。
let sampleStaticActive = false;
let previewSyncTimer = 0;
try { localStorage.removeItem("yooco-content-components"); } catch { /* ignore private mode */ }

function setStatus(message) {
  if (articleStatus) articleStatus.textContent = message;
}

function setFeedback(message) {
  if (!copyFeedback) return;
  copyFeedback.textContent = message || "";
  if (message) copyFeedback.title = message;
  else copyFeedback.removeAttribute("title");
}

function showOptimizeHint(message) {
  if (!optimizeHint) return;
  const text = String(message || "").trim();
  optimizeHint.textContent = text;
  optimizeHint.hidden = !text;
}

function beijingDateKey(now = Date.now()) {
  return new Date(now + 8 * 3600 * 1000).toISOString().slice(0, 10);
}

function readLocalTrialUsed() {
  try {
    const raw = JSON.parse(localStorage.getItem(TRIAL_STORAGE_KEY) || "null");
    if (raw?.date === beijingDateKey()) {
      const used = Number(raw.used);
      return Number.isFinite(used) && used > 0 ? Math.min(guestTrialLimit(), used) : 0;
    }
  } catch {
    /* ignore quota / private mode */
  }
  return 0;
}

function writeLocalTrialUsed(used) {
  try {
    localStorage.setItem(TRIAL_STORAGE_KEY, JSON.stringify({
      date: beijingDateKey(),
      used: Math.max(0, Math.min(guestTrialLimit(), used)),
    }));
  } catch {
    /* ignore quota / private mode */
  }
}

function remainingTrialCount() {
  if (serverTrialUnlimited) return Number.POSITIVE_INFINITY;
  if (!studioSessionChecked || !studioLoggedIn) return 0;
  if (serverTrialRemaining !== null) return Math.max(0, serverTrialRemaining);
  return Math.max(0, guestTrialLimit() - readLocalTrialUsed());
}

function trialLoginBannerVisible() {
  return Boolean(trialBanner && trialBanner.classList.contains("is-login") && trialBanner.hidden === false);
}

function setTrialBannerMode(mode) {
  const paid = document.querySelector("#trialPaidActions");
  const loginActions = document.querySelector("#trialLoginActions");
  if (mode === "login") {
    if (trialBanner) trialBanner.classList.add("is-login");
    if (paid) paid.hidden = true;
    if (loginActions) loginActions.hidden = false;
    return;
  }
  if (trialBanner) trialBanner.classList.remove("is-login");
  if (paid) paid.hidden = false;
  if (loginActions) loginActions.hidden = true;
}

function renderTrialMeter() {
  if (serverTrialUnlimited) {
    if (trialMeter) {
      trialMeter.hidden = false;
      trialMeter.textContent = "不限积分";
      trialMeter.classList.remove("is-empty");
    }
    if (trialBanner) trialBanner.hidden = true;
    if (aiNormalizeButton && !aiNormalizeButton.dataset.busy) {
      aiNormalizeButton.disabled = false;
    }
    return;
  }
  if (!studioSessionChecked || !studioLoggedIn) {
    if (trialMeter) {
      trialMeter.hidden = false;
      trialMeter.textContent = "登录后可用";
      trialMeter.classList.remove("is-empty");
    }
    if (trialBanner && !trialLoginBannerVisible()) trialBanner.hidden = true;
    if (aiNormalizeButton && !aiNormalizeButton.dataset.busy) {
      aiNormalizeButton.disabled = false;
    }
    return;
  }
  const remaining = remainingTrialCount();
  if (trialMeter) {
    trialMeter.hidden = false;
    if (remaining <= 0) trialMeter.textContent = "积分已用完";
    else if (serverTrialBonus > 0) trialMeter.textContent = `剩余 ${remaining} 积分（含邀请加成 ${serverTrialBonus}）`;
    else trialMeter.textContent = `剩余 ${remaining} 积分`;
    trialMeter.classList.toggle("is-empty", remaining <= 0);
  }
  if (trialBanner) {
    setTrialBannerMode("paid");
    trialBanner.hidden = remaining > 0;
  }
  if (aiNormalizeButton && !aiNormalizeButton.dataset.busy) {
    aiNormalizeButton.disabled = remaining <= 0;
  }
}

function applyTrialFromServer(trial) {
  if (!trial || typeof trial !== "object") return;
  const credits = trial.credits && typeof trial.credits === "object" ? trial.credits : null;
  serverTrialUnlimited = credits ? credits.unlimited === true : trial.unlimited === true;
  if (serverTrialUnlimited) {
    serverTrialRemaining = null;
    serverTrialBonus = 0;
    renderTrialMeter();
    return;
  }
  const limit = credits && typeof credits.limit === "number" ? credits.limit : trial.limit;
  if (typeof limit === "number" && Number.isFinite(limit) && limit > 0) {
    trialLimit = Math.round(limit);
  }
  if (typeof trial.enforced === "boolean") serverTrialEnforced = trial.enforced;
  const bonus = credits && typeof credits.bonus === "number" ? credits.bonus : trial.bonus;
  serverTrialBonus = typeof bonus === "number" && Number.isFinite(bonus) ? Math.max(0, bonus) : 0;
  const remaining = credits && typeof credits.remaining === "number" ? credits.remaining : trial.remaining;
  if (typeof remaining === "number" && Number.isFinite(remaining)) {
    serverTrialRemaining = Math.max(0, remaining);
    const dailyRemaining = Math.max(0, serverTrialRemaining - serverTrialBonus);
    writeLocalTrialUsed(guestTrialLimit() - dailyRemaining);
  }
  renderTrialMeter();
}

function showUpgradePrompt(message) {
  const text = message || UPGRADE_PROMPT;
  setStatus(text);
  setFeedback("");
  if (trialBanner) {
    setTrialBannerMode("paid");
    trialBanner.hidden = false;
    if (trialBannerText) trialBannerText.textContent = WAITLIST_COPY;
  }
  renderTrialMeter();
}

function promptNeedLogin() {
  setStatus(LOGIN_LAYOUT_PROMPT);
  setFeedback("");
  showOptimizeHint("");
  if (trialBanner) {
    setTrialBannerMode("login");
    trialBanner.hidden = false;
    if (trialBannerText) trialBannerText.textContent = LOGIN_LAYOUT_COPY;
  }
  renderTrialMeter();
}

async function ensureStudioSession() {
  if (studioSessionChecked) return studioLoggedIn;
  try {
    const response = await fetch("/api/auth/me", { cache: "no-store" });
    const data = response.ok ? await response.json().catch(() => ({})) : {};
    studioLoggedIn = Boolean(data?.email);
  } catch {
    studioLoggedIn = false;
  }
  studioSessionChecked = true;
  return studioLoggedIn;
}

function validWaitlistEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function setWaitlistFeedback(message) {
  if (!waitlistFeedback) return;
  const text = message || "";
  waitlistFeedback.textContent = text;
  const saved = text === "已记下。开放订阅后通知你。";
  waitlistFeedback.classList.toggle("is-success", saved);
  if (trialBanner) trialBanner.classList.toggle("is-saved", saved);
}

if (waitlistForm) {
  waitlistForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const email = (waitlistEmail?.value || "").trim();
    const button = waitlistForm.querySelector("button");
    if (!validWaitlistEmail(email)) {
      setWaitlistFeedback("请填写有效的邮箱。");
      return;
    }
    if (button) button.disabled = true;
    setWaitlistFeedback("正在保存…");
    try {
      let deviceId = "";
      try { deviceId = localStorage.getItem("yooco-device-id") || ""; } catch { /* ignore */ }
      // 邮箱写入 /api/waitlist。服务端同时记漏斗事件 waitlist_email_submit，这里不再重复打点。
      const response = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, deviceId }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok || !payload?.ok) {
        setWaitlistFeedback(payload?.error?.message || "暂时没记下，请稍后再试。");
        return;
      }
      if (waitlistEmail) waitlistEmail.value = "";
      setWaitlistFeedback("已记下。开放订阅后通知你。");
    } catch {
      setWaitlistFeedback("暂时没记下，请稍后再试。");
    } finally {
      if (button) button.disabled = false;
    }
  });
}

// 从独立订阅页回来时只更新积分，不重载正在编辑的文章。
window.addEventListener("storage", (event) => {
  if (event.key === "yooco-membership-update" && studioLoggedIn) void refreshTrialFromServer();
});
window.addEventListener("focus", () => {
  if (studioLoggedIn && serverTrialRemaining === 0) void refreshTrialFromServer();
});

async function refreshTrialFromServer() {
  try {
    const response = await fetch("/api/normalize", {
      method: "GET",
      headers: { accept: "application/json" },
      cache: "no-store",
    });
    const payload = await response.json().catch(() => ({}));
    if (response.status === 401 || payload?.error?.code === "UNAUTHORIZED") {
      studioLoggedIn = false;
      studioSessionChecked = true;
      serverTrialRemaining = null;
      serverTrialBonus = 0;
      serverTrialUnlimited = false;
      return;
    }
    if (response.ok && payload?.ok) applyTrialFromServer(payload.trial);
  } catch {
    /* keep local remaining */
  } finally {
    renderTrialMeter();
  }
}

try {
  blockTypeOverrides = JSON.parse(localStorage.getItem("yooco-block-type-overrides") || "{}");
} catch {
  blockTypeOverrides = {};
}
try {
  const savedBlockStyles = JSON.parse(localStorage.getItem("yooco-block-styles") || "{}");
  if (savedBlockStyles && typeof savedBlockStyles === "object" && !Array.isArray(savedBlockStyles)) {
    blockStyleOverrides = savedBlockStyles;
  }
} catch {
  blockStyleOverrides = {};
}

// 参数面板放在右栏，跟随右栏独立滚动。
if (stylePane && styleMount) styleMount.appendChild(stylePane);
if (stylePane) stylePane.hidden = false;

function initParameterAccordion() {
  if (!stylePane) return;
  const groups = Array.from(stylePane.querySelectorAll("[data-accordion]"));
  groups.forEach((group) => {
    const body = group.querySelector(":scope > .group-body");
    if (body && !body.querySelector(":scope > .group-body-inner")) {
      const inner = document.createElement("div");
      inner.className = "group-body-inner";
      while (body.firstChild) inner.appendChild(body.firstChild);
      body.appendChild(inner);
    }
    const toggle = group.querySelector(":scope > .group-toggle");
    if (!toggle || toggle.dataset.bound === "1") return;
    toggle.dataset.bound = "1";
    toggle.addEventListener("click", () => {
      const willOpen = !group.classList.contains("is-open");
      const solo = !group.classList.contains("more-settings") && Boolean(group.closest(".more-settings"));
      const peers = solo
        ? Array.from(group.parentElement.querySelectorAll(":scope > [data-accordion]"))
        : [group];
      peers.forEach((other) => {
        const open = other === group && willOpen;
        other.classList.toggle("is-open", open);
        const btn = other.querySelector(":scope > .group-toggle");
        if (btn) btn.setAttribute("aria-expanded", open ? "true" : "false");
      });
    });
  });
}
initParameterAccordion();

function applySkin(skinId, { fromUser = true } = {}) {
  if (!SKINS[skinId]) return;
  const vibe = state.vibe;
  const dividerStyle = state.dividerStyle || "line";
  currentSkin = skinId;
  currentMood = skinMood(skinId);
  Object.assign(state, buildSkinState(skinId));
  state.theme = "classic";
  state.dividerStyle = dividerStyle;
  restoreVibeAfterTheme(vibe);
  const sampleSource = fromUser && isSampleTrySource();
  if (fromUser) styleTouched = true;
  syncMoodUI();
  syncVibeUI();
  syncControls();
  render();
  if (sampleSource) setFeedback("示例已更新");
}

function isTheme() {
  return Boolean(state.theme && state.theme !== "classic" && THEMES[state.theme]);
}

// 切换精选主题。旧气质不走这里，点列表里的气质项会套该方向的默认皮肤。
function applyTheme(themeId, { fromUser = true, articleType } = {}) {
  if (themeId !== "classic" && !THEMES[themeId]) return;
  const previousArticleType = state.articleType;
  const vibe = state.vibe;
  const dividerStyle = state.dividerStyle || "line";
  if (themeId === "classic") {
    Object.assign(state, buildSkinState(currentSkin));
  } else {
    Object.assign(state, buildThemeState(themeId));
  }
  // 用户此前手动指定过文章类型时，换主题不重置它（类型是对文章的判断，与主题无关）。
  if (previousArticleType && previousArticleType !== "auto") state.articleType = previousArticleType;
  if (articleType) state.articleType = articleType;
  state.dividerStyle = dividerStyle;
  restoreVibeAfterTheme(vibe);
  const sampleSource = fromUser && isSampleTrySource();
  if (fromUser) styleTouched = true;
  syncMoodUI();
  syncVibeUI();
  syncControls();
  render();
  if (sampleSource) setFeedback("示例已更新");
}

function syncMoodUI() {
  const onClassic = !isTheme();
  themeGrid?.querySelectorAll("[data-mood]").forEach((button) => {
    button.classList.toggle("is-active", onClassic && button.dataset.mood === currentMood);
  });
  themeGrid?.querySelectorAll("[data-theme]").forEach((button) => {
    button.classList.toggle("is-active", button.dataset.theme === state.theme);
  });
}

// 切换布局时锚定屏幕上的首个内容块。手机预览有自己的滚动容器。
function rememberReadingPosition() {
  if (previewStage.hidden || previewStage.classList.contains("is-normalizing")) return null;
  const scroller = rainScroller();
  const top = scroller.getBoundingClientRect().top;
  const anchor = scroller.scrollTop > 0 && Array.from(articleBody.children).find(
    (node) => node.hasAttribute("data-block-index") && node.getBoundingClientRect().bottom > top
  );
  const offset = anchor ? anchor.getBoundingClientRect().top - top : 0;
  return () => {
    if (previewStage.hidden) return;
    const target = rainScroller();
    if (!anchor) {
      target.scrollTop = 0;
      return;
    }
    const block = blockElementByKey(anchor.dataset.blockIndex);
    if (block) target.scrollTop += block.getBoundingClientRect().top - target.getBoundingClientRect().top - offset;
  };
}

for (const id of ["#phonePreviewToggle", "#previewOutlineToggle", "#propertiesToggle"]) {
  document.querySelector(id)?.addEventListener("click", () => {
    if (id === "#previewOutlineToggle" && window.matchMedia("(max-width: 823px)").matches) return;
    const restore = rememberReadingPosition();
    if (restore) window.requestAnimationFrame(restore);
  }, true);
}

// 首行从正文提取成标题后，原文的块编号会变化。按屏幕中的正文顺序定位，再核对文字。
function rememberPreviewRange(caret) {
  const { host, range } = caret;
  const blocks = () => articleBody.querySelectorAll(":scope > [data-block-index]");
  const index = host === articleTitle ? -1 : Array.from(blocks()).indexOf(host);
  const { plain, pieces } = plainPieces(host);
  const start = boundaryOffset(pieces, range.startContainer, range.startOffset);
  const end = boundaryOffset(pieces, range.endContainer, range.endOffset);
  return () => {
    const block = host === articleTitle ? articleTitle : blocks()[index];
    if (!block || start < 0 || end < start || block.dataset.type !== host.dataset.type) return null;
    const next = plainPieces(block);
    if (next.plain !== plain) return null;
    const at = (position) => next.pieces.find((p) => !p.br && position >= p.start && position <= p.start + p.text.length);
    const a = at(start);
    const b = at(end);
    if (!a || !b) return null;
    const restored = document.createRange();
    restored.setStart(a.node, start - a.start);
    restored.setEnd(b.node, end - b.start);
    return { ...caret, host: block, range: restored };
  };
}

function changeWorkspaceTheme(apply) {
  flushPendingPreviewEdits();
  const restore = rememberReadingPosition();
  const caret = !previewStage.hidden && previewCaretHost();
  const readRange = caret && rememberPreviewRange(caret);
  apply();
  const range = readRange && readRange()?.range;
  if (range) window.getSelection()?.setBaseAndExtent(range.startContainer, range.startOffset, range.endContainer, range.endOffset);
  restore?.();
}

function renderMoodUI() {
  if (!themeGrid) return;
  // 风格列表不再放「杂志编辑部」。旧稿如果存过这套，数据还在，只是选风格时看不到。
  const moodButtons = Object.entries(MOODS).filter(([id]) => id !== "editorial").map(([id, mood]) => {
    const primary = SKINS[mood.skins[0]]?.accentColor || "#71717a";
    return `<button type="button" class="theme-chip" data-mood="${id}" style="--theme-primary:${primary}" title="${mood.hint}"><b>${mood.label}</b></button>`;
  }).join("");
  const gemThemes = new Set(["nocturne", "citrus", "playful", "grunge", "flat", "newsprint", "bauhaus"]);
  const themeGem = `<svg class="theme-gem" viewBox="0 0 12 12" aria-hidden="true" focusable="false"><path fill="#6D28D9" d="M6 1.15 10.7 4.55 6 10.85 1.3 4.55Z"/><path fill="#F0C14A" d="M6 1.15 8.55 4.55 6 10.85 3.45 4.55Z"/><path fill="#DDD6FE" d="M3.35 4.55 6 1.15 8.65 4.55Z"/><path fill="none" stroke="#F8E7B0" stroke-linejoin="round" stroke-width=".55" d="M6 1.15 10.7 4.55 6 10.85 1.3 4.55Z"/><path fill="none" stroke="#F8E7B0" stroke-width=".4" d="M1.45 4.55h9.1"/></svg>`;
  const themeButtons = THEME_ORDER.map((id) => {
    const theme = THEMES[id];
    const gem = gemThemes.has(id) ? themeGem : "";
    return `<button type="button" class="theme-chip" data-theme="${id}" style="--theme-primary:${theme.primary}" title="${theme.fit}"><b>${theme.label}</b>${gem}</button>`;
  }).join("");
  themeGrid.innerHTML = moodButtons + themeButtons;
  themeGrid.querySelectorAll("[data-mood]").forEach((button) => {
    button.addEventListener("click", () => changeWorkspaceTheme(() => applySkin(MOODS[button.dataset.mood].skins[0])));
  });
  themeGrid.querySelectorAll("[data-theme]").forEach((button) => {
    button.addEventListener("click", () => changeWorkspaceTheme(() => applyTheme(button.dataset.theme)));
  });
  syncMoodUI();
}

function paintRangeFill(control) {
  const min = Number(control.min);
  const max = Number(control.max);
  const value = Number(control.value);
  const span = max - min;
  const pct = span ? Math.min(100, Math.max(0, ((value - min) / span) * 100)) : 0;
  control.style.setProperty("--range-pct", `${pct}%`);
}

function syncControls() {
  controls.forEach((control) => {
    const key = control.dataset.key;
    if (control.type === "checkbox") control.checked = Boolean(state[key]);
    else control.value = state[key];
    if (control.type === "range") paintRangeFill(control);
  });
}

function formatValue(key, value) {
  if (["fontSize", "paragraphSpacing", "contentWidth", "titleSize", "headingSize", "subheadingSize", "minorHeadingSize", "headingSpacingBefore", "headingSpacingAfter", "quoteTitleSize", "cardTitleSize", "dividerMargin", "codeFontSize", "captionSize", "cardRadius", "cardPadding", "imageRadius"].includes(key)) return `${value}px`;
  if (["textIndent", "listIndent"].includes(key)) return `${Number(value).toFixed(2)}em`;
  if (["highlightPadding", "listItemSpacing", "cardBorderWidth", "dividerThickness", "highlightRadius"].includes(key)) return `${value}px`;
  if (["lineHeight", "headingLineHeight", "codeLineHeight"].includes(key)) return Number(value).toFixed(2);
  if (key === "headingWeight") return `${value}`;
  if (key === "letterSpacing") return `${Number(value).toFixed(1)}px`;
  return value;
}

function updateOutputs() {
  document.querySelectorAll("[data-output]").forEach((output) => {
    output.textContent = formatValue(output.dataset.output, state[output.dataset.output]);
  });
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[character]));
}

/* 公众号行内冒烟样例（先长记号，再短记号，避免 ~~ 被 ~ 吃掉）：
~~删除~~ ++下划线++ ~波浪~ **加粗** *斜体* `代码` ==重点== [链接](https://yoooco.com)
*/
function holdInlineSlot(slots, html) {
  const token = `\u0000${slots.length}\u0000`;
  slots.push(html);
  return token;
}

function restoreInlineSlots(html, slots) {
  return String(html).replace(/\u0000(\d+)\u0000/g, (_, index) => restoreInlineSlots(slots[Number(index)] || "", slots));
}

function renderInline(text, slots, skipBareUrl) {
  let out = String(text);
  const protect = (pattern, build) => {
    out = out.replace(pattern, (...args) => holdInlineSlot(slots, build(args[1], args[2])));
  };
  protect(/`([^`\n]+)`/g, (code) => `<code class="inline-code">${code}</code>`);
  protect(/!\[([^\]]*)\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g, (alt, href) => {
    const url = markdownImageUrl(href);
    if (!url) return `![${alt}](${href})`;
    return inlineImageTag(url, decodeBasicEntities(alt));
  });
  protect(/\[([^\]\n]+)\]\((https?:\/\/[^\s)]+)\)/gi, (label, href) => {
    const url = absoluteHttpUrl(decodeBasicEntities(href));
    if (!url) return `[${label}](${href})`;
    return inlineLinkTag(url, renderInline(label, slots, true));
  });
  protect(/~~([^~\n]+?)~~/g, (inner) => `<del class="inline-strike">${renderInline(inner, slots)}</del>`);
  protect(/\+\+([^+\n]+?)\+\+/g, (inner) => `<u class="inline-underline">${renderInline(inner, slots)}</u>`);
  protect(/==([^=\n]+)==/g, (inner) => `<mark class="inline-highlight">${renderInline(inner, slots)}</mark>`);
  protect(/\*\*([^*\n]+)\*\*/g, (inner) => `<strong>${renderInline(inner, slots)}</strong>`);
  protect(/__([^_\n]+)__/g, (inner) => `<strong>${renderInline(inner, slots)}</strong>`);
  protect(/\*([^*\n]+)\*/g, (inner) => `<em>${renderInline(inner, slots)}</em>`);
  protect(/~([^~\n]+?)~/g, (inner) => `<span class="inline-wavy">${renderInline(inner, slots)}</span>`);
  if (!skipBareUrl) {
    protect(/(https?:\/\/[^\s<]+)/gi, (raw) => {
      const peeled = peelUrlTail(decodeBasicEntities(raw));
      const url = absoluteHttpUrl(peeled.url);
      if (!url) return raw;
      const tail = escapeHtml(peeled.tail);
      if (isDisplayImageUrl(url)) return `${inlineImageTag(url, "文章配图")}${tail}`;
      return `${inlineLinkTag(url, escapeHtml(peeled.url))}${tail}`;
    });
  }
  return out;
}

function inlineMarkdown(value) {
  const slots = [];
  const html = renderInline(escapeHtml(value), slots).replace(/\n/g, "<br />");
  return restoreInlineSlots(html, slots);
}

const EMBEDDED_IMAGE_MAX_BYTES = 2 * 1024 * 1024;

function embeddedImageUrl(value) {
  const raw = String(value || "").trim().replace(/\s/g, "");
  const match = raw.match(/^data:image\/(png|jpeg|gif|webp);base64,([a-z0-9+/=]+)$/i);
  if (!match) return "";
  const bytes = Math.floor(match[2].length * 3 / 4);
  if (!bytes || bytes > EMBEDDED_IMAGE_MAX_BYTES) return "";
  return raw;
}

function safeImageUrl(value) {
  const embedded = embeddedImageUrl(value);
  if (embedded) return embedded;
  try {
    const raw = String(value || "").trim();
    if (!raw) return "";
    const url = new URL(raw, window.location.href);
    return ["http:", "https:"].includes(url.protocol) ? url.href : "";
  } catch {
    return "";
  }
}

// 地址规则与 public/source-media.js 保持一致。blob 和外站相对地址不收。
function cleanPastedUrl(value) {
  return String(value || "").trim().replace(/^[<（(]+/, "").replace(/[>）)\]】》」』。．.，,；;：:！!？?、]+$/u, "");
}

function absoluteHttpUrl(value) {
  let raw = cleanPastedUrl(value);
  if (raw.startsWith("//")) raw = `https:${raw}`;
  if (!/^https?:\/\//i.test(raw)) return "";
  try {
    const url = new URL(raw);
    if (url.protocol !== "http:" && url.protocol !== "https:") return "";
    return url.href;
  } catch {
    return "";
  }
}

function isDisplayImageUrl(value) {
  const url = absoluteHttpUrl(value);
  if (!url) return false;
  let parsed;
  try {
    parsed = new URL(url);
  } catch {
    return false;
  }
  if (/(^|\.)(?:mmbiz\.qpic\.cn|mmbiz\.qlogo\.cn|qpic\.cn|qlogo\.cn)$/i.test(parsed.hostname)) return true;
  if (/\.(?:jpe?g|png|gif|webp)(?:!|$)/i.test(parsed.pathname)) return true;
  if (/[?&](?:wx_fmt|format|fmt)=(jpe?g|png|gif|webp)\b/i.test(parsed.search)) return true;
  return false;
}

function pastedImageUrl(value) {
  const raw = String(value || "").trim();
  return embeddedImageUrl(raw) || absoluteHttpUrl(raw) || "";
}

function decodeBasicEntities(value) {
  return String(value || "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, "\"")
    .replace(/&#39;/g, "'");
}

function peelUrlTail(value) {
  let url = String(value || "");
  let tail = "";
  while (url && /[。．.，,；;：:！!？?、）)\]】》」』]/.test(url[url.length - 1])) {
    tail = url[url.length - 1] + tail;
    url = url.slice(0, -1);
  }
  const cjk = url.match(/^(https?:\/\/.*[A-Za-z0-9/?#&=_%+.~-])([\u3400-\u9fff].*)$/i);
  if (cjk) {
    url = cjk[1];
    tail = cjk[2] + tail;
  }
  return { url, tail };
}

function loneImageUrl(line) {
  const trimmed = String(line || "").trim();
  const data = embeddedImageUrl(trimmed);
  if (data) return data;
  if (!/^https?:\/\//i.test(trimmed)) return "";
  const core = cleanPastedUrl(trimmed);
  if (!core || !trimmed.startsWith(core)) return "";
  const extra = trimmed.slice(core.length);
  if (extra && !/^[。．.，,；;：:！!？?、]+$/u.test(extra)) return "";
  const url = absoluteHttpUrl(core);
  if (!url || !isDisplayImageUrl(url)) return "";
  return url;
}

function inlineLinkTag(href, innerHtml) {
  const safeHref = escapeHtml(href).replace(/&quot;/g, "%22");
  return `<a class="inline-link" href="${safeHref}" target="_blank" rel="noreferrer" contenteditable="false">${innerHtml}</a>`;
}

function inlineImageTag(url, alt) {
  const radius = Number.isFinite(Number(state.imageRadius)) ? Number(state.imageRadius) : 12;
  const safeAlt = escapeHtml(String(alt || "").trim() || "文章配图");
  return `<img class="inline-image" src="${escapeHtml(url)}" alt="${safeAlt}" style="display:block;max-width:100%;height:auto;margin:12px auto;border-radius:${radius}px;" />`;
}

function markdownImageUrl(value) {
  const decoded = decodeBasicEntities(value);
  return embeddedImageUrl(decoded) || absoluteHttpUrl(decoded) || "";
}

function keepPlainUrls(markdown, plain) {
  const base = String(markdown || "");
  const missing = [];
  const seen = new Set();
  for (const match of String(plain || "").matchAll(/https?:\/\/[^\s<>]+/g)) {
    const url = absoluteHttpUrl(cleanPastedUrl(match[0]));
    if (!url || base.includes(url) || seen.has(url)) continue;
    seen.add(url);
    missing.push(url);
  }
  if (!missing.length) return base;
  return [base, ...missing].filter(Boolean).join("\n\n");
}

function textHasExternalImage(text) {
  const blob = String(text || "");
  if (!blob) return false;
  for (const match of blob.matchAll(/!\[[^\]]*\]\(([^)\s]+)\)/g)) {
    const url = pastedImageUrl(match[1]);
    if (url && !isWechatHostedImage(url)) return true;
  }
  for (const match of blob.matchAll(/https?:\/\/[^\s<>\])）]+/gi)) {
    const url = absoluteHttpUrl(cleanPastedUrl(match[0]));
    if (url && isDisplayImageUrl(url) && !isWechatHostedImage(url)) return true;
  }
  return false;
}

function modelHasExternalImage(model) {
  return (model?.blocks || []).some((block) => {
    if (block?.type === "image" && block.url && !isWechatHostedImage(block.url)) return true;
    if (textHasExternalImage(block?.text) || textHasExternalImage(block?.title)) return true;
    return Array.isArray(block?.items) && block.items.some((item) => textHasExternalImage(typeof item === "string" ? item : item?.text));
  });
}

function safeColor(value, fallback) {
  const color = String(value || "").trim();
  return /^#[0-9a-f]{6}$/i.test(color) ? color : fallback;
}

/** 用淡色代替 opacity，避免公众号校验/暗色模式问题 */
function colorWithAlpha(value, alpha, fallback = "#888888") {
  const hex = safeColor(value, fallback).slice(1);
  const r = Number.parseInt(hex.slice(0, 2), 16);
  const g = Number.parseInt(hex.slice(2, 4), 16);
  const b = Number.parseInt(hex.slice(4, 6), 16);
  const a = Math.min(1, Math.max(0, Number(alpha) || 0));
  return `rgba(${r},${g},${b},${a})`;
}

function hexToRgb(value) {
  const hex = safeColor(value, "#000000").slice(1);
  return [
    Number.parseInt(hex.slice(0, 2), 16),
    Number.parseInt(hex.slice(2, 4), 16),
    Number.parseInt(hex.slice(4, 6), 16),
  ];
}

function relativeLuminance(rgb) {
  const channel = (value) => {
    const s = value / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  const [r, g, b] = rgb.map(channel);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** 夜间皮肤，或页面底色很暗。复制时用来垫高炭黑块，并提示公众号后台可能仍是白壳。 */
function isDarkCopyPage() {
  if (state.styleVariant === "deep-night" || state.theme === "nocturne") return true;
  return relativeLuminance(hexToRgb(safeColor(state.pageColor, "#ffffff"))) < 0.18;
}

function contrastRatio(foreground, background) {
  const light = Math.max(relativeLuminance(hexToRgb(foreground)), relativeLuminance(hexToRgb(background)));
  const dark = Math.min(relativeLuminance(hexToRgb(foreground)), relativeLuminance(hexToRgb(background)));
  return (light + 0.05) / (dark + 0.05);
}

function getComplianceReport() {
  const model = getArticleModel();
  const items = [];
  const page = safeColor(state.pageColor, "#ffffff");
  const text = safeColor(state.textColor, "#333333");
  const highlight = safeColor(state.highlightColor, safeColor(state.accentColor, "#d7fa5c"));
  const highlightText = safeColor(state.highlightTextColor, text);
  const textRatio = contrastRatio(text, page);
  if (textRatio < 3.5) {
    items.push({
      severity: "risk",
      title: `正文与底色对比偏弱（约 ${textRatio.toFixed(1)}:1）`,
      tip: "调深文字或调浅页面底色",
      rule: "#4.1.1",
    });
  }
  if (["background", "marker"].includes(state.highlightStyle || "background")) {
    const highlightRatio = contrastRatio(highlightText, highlight);
    if (highlightRatio < 3) {
      items.push({
        severity: "warn",
        title: `重点字与重点底对比偏弱（约 ${highlightRatio.toFixed(1)}:1）`,
        tip: "调整重点文字色或重点底色",
        rule: "#4.1.1",
      });
    }
  }
  if (relativeLuminance(hexToRgb(page)) < 0.18 || currentMood === "deep") {
    items.push({
      severity: "warn",
      title: "当前偏深色皮肤",
      tip: "可点「暗色预览」看读者夜间观感；平台仍可能自动改色",
      rule: "#4 Dark Mode",
    });
  }
  if (model.blocks.some((block) => block.type === "code")) {
    items.push({
      severity: "warn",
      title: "文中含代码块",
      tip: "粘贴后请核对换行；过长建议改用截图",
      rule: "P1 代码",
    });
  }
  if (modelHasExternalImage(model)) {
    items.push({
      severity: "risk",
      title: "含非素材库外链图",
      tip: "先上传公众号素材库，再替换链接",
      rule: "图片域名",
    });
  }
  if (model.blocks.some((block) => block.type === "image" && !block.url)) {
    items.push({
      severity: "warn",
      title: "含配图占位",
      tip: "发布前请在后台换成真实图片",
      rule: "配图",
    });
  }
  const hasRisk = items.some((item) => item.severity === "risk");
  const hasWarn = items.some((item) => item.severity === "warn");
  const level = hasRisk ? "risk" : hasWarn ? "warn" : "ok";
  if (level === "ok") {
    items.push({
      severity: "ok",
      title: "基础硬伤已规避",
      tip: "无自定义字体、固定宽、半透明序号、列表 ul/ol；仍建议本机贴公众号确认",
      rule: "P0/P1",
    });
  }
  const label = level === "ok" ? "检查通过" : level === "warn" ? "发布前检查" : "需要调整";
  return { level, label, items };
}

function updateCompliancePanel() {
  if (!compliancePanel || !complianceLevel || !complianceList) return;
  const report = getComplianceReport();
  compliancePanel.hidden = false;
  complianceLevel.dataset.level = report.level;
  complianceLevel.textContent = report.label;
  complianceList.innerHTML = report.level === "ok" ? "" : report.items.map((item, index) =>
    `<li><strong>${escapeHtml(item.title)}</strong><span class="rule">${escapeHtml(item.rule)}</span><button type="button" class="compliance-help" aria-label="处理建议：${escapeHtml(item.tip)}" aria-describedby="compliance-tip-${index}">ⓘ</button><span class="compliance-tooltip" role="tooltip" id="compliance-tip-${index}">${escapeHtml(item.tip)}</span></li>`).join("");
}

/** 给带样式的节点加上 data-no-dark，减轻夜间模式改色（仅当前节点生效） */
function applyDataNoDark(html) {
  return String(html || "").replace(/<([a-zA-Z][\w:-]*)(\s[^>]*?)?(\/?)>/g, (full, tag, attrs = "", selfClose = "") => {
    if (/^(br|img|hr)$/i.test(tag)) {
      if (/^img$/i.test(tag) && !/\bdata-no-dark\b/i.test(attrs)) return `<${tag}${attrs} data-no-dark${selfClose}>`;
      return full;
    }
    if (/\bdata-no-dark\b/i.test(attrs)) return full;
    return `<${tag}${attrs} data-no-dark${selfClose}>`;
  });
}

/** 代码块：微信常吞 white-space，改成显式换行与空格 */
function formatCodeForWechat(text) {
  return escapeHtml(String(text || ""))
    .replace(/\t/g, "    ")
    .replace(/ /g, "&nbsp;")
    .replace(/\n/g, "<br>");
}

function isWechatHostedImage(url) {
  try {
    const host = new URL(String(url || "")).hostname;
    return /(^|\.)mmbiz\.qpic\.cn$/i.test(host) || /(^|\.)qlogo\.cn$/i.test(host);
  } catch {
    return false;
  }
}

/** 从预览 DOM 读取已加载图片的原始宽高，供 data-w / data-ratio */
function getCopyImageMeta(url) {
  const target = String(url || "").trim();
  if (!target || !articleBody) return null;
  const images = [...articleBody.querySelectorAll("img")];
  const match = images.find((img) => {
    const src = img.getAttribute("src") || "";
    return src === target || img.currentSrc === target || img.src === target;
  });
  const width = Number(match?.naturalWidth || match?.getAttribute("data-w") || 0);
  const height = Number(match?.naturalHeight || 0);
  if (!width) return null;
  const ratio = height > 0 ? (height / width).toFixed(4) : "";
  return { width: Math.round(width), ratio };
}

function getFontStack(value) {
  const stacks = {
    system: "-apple-system,BlinkMacSystemFont,'PingFang SC','Microsoft YaHei',sans-serif",
    serif: "'Songti SC','STSong','SimSun',serif",
    modern: "'PingFang SC','Microsoft YaHei',Arial,sans-serif",
  };
  return stacks[value] || stacks.system;
}

function getHeadingSize(level) {
  if (level <= 2) return state.headingSize;
  if (level === 3) return state.subheadingSize;
  return state.minorHeadingSize;
}

function getTemplateParams() {
  return Object.keys(TEMPLATE_DEFAULTS).reduce((params, key) => {
    params[key] = state[key];
    return params;
  }, {});
}

function clampClientNumber(value, min, max, step, fallback) {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return fallback;
  const clamped = Math.min(max, Math.max(min, numeric));
  return Number((min + Math.round((clamped - min) / step) * step).toFixed(4));
}

function normalizeTemplateParams(input, fallback = getTemplateParams()) {
  const next = { ...fallback };
  if (input && typeof input.textAlign === "string") {
    const raw = input.textAlign.trim().toLowerCase();
    if (raw === "start" || raw === "end") input = { ...input, textAlign: wechatTextAlign(raw) };
  }
  const colors = ["textColor", "accentColor", "highlightColor", "highlightTextColor", "cardColor", "quoteColor", "cardTitleColor", "pageColor", "linkColor", "codeBackground", "codeColor", "dividerColor"];
  colors.forEach((key) => { if (input?.[key] !== undefined) next[key] = safeColor(input[key], next[key]); });
  const enums = {
    bodyFont: ["system", "serif", "modern"], headingFont: ["system", "serif", "modern"],
    textAlign: ["left", "right", "center", "justify"], readingDensity: ["compact", "standard", "comfortable", "custom"],
    vibe: ["default", "swiss", "quiet", "magazine", "custom"],
    highlightStyle: ["background", "marker", "underline", "bold", "strikethrough", "text-underline", "wavy"],
    headingStyle: ["bar", "line", "index", "block", "poster", "panel", "oval", "atlas-editorial", "atlas-index", "atlas-quote", "atlas-pill", "atlas-vertical", "atlas-ticket", "atlas-marker", "atlas-shadow", "atlas-weight"],
    cardStyle: ["border", "outline", "soft", "band"],
    listStyle: ["dot", "circle", "ghost", "check"],
    dividerStyle: ["line", "coil", "parallel", "taper"],
    theme: THEME_IDS,
    articleType: ARTICLE_TYPE_IDS.concat(["auto"]),
  };
  Object.entries(enums).forEach(([key, allowed]) => { if (input?.[key] !== undefined && allowed.includes(input[key])) next[key] = input[key]; });
  const ranges = {
    textIndent: [0, 2, .25], fontSize: [14, 22, 1], lineHeight: [1.35, 2.2, .05], letterSpacing: [-.5, 2, .1], paragraphSpacing: [4, 40, 2], contentWidth: [280, 680, 10],
    titleSize: [22, 36, 1], headingSize: [20, 34, 1], subheadingSize: [18, 30, 1], minorHeadingSize: [16, 26, 1], headingWeight: [500, 900, 100], headingLineHeight: [1.1, 1.7, .05], headingSpacingBefore: [8, 48, 2], headingSpacingAfter: [4, 32, 2],
    highlightRadius: [0, 12, 1], highlightPadding: [0, 8, 1], listIndent: [1, 3, .25], listItemSpacing: [0, 20, 1], quoteTitleSize: [10, 18, 1], cardTitleSize: [10, 18, 1], cardBorderWidth: [0, 4, 1], dividerThickness: [1, 4, 1], dividerMargin: [8, 48, 2], codeFontSize: [11, 18, 1], codeLineHeight: [1.2, 2, .1], captionSize: [9, 16, 1], cardRadius: [0, 24, 1], cardPadding: [12, 32, 2], imageRadius: [0, 24, 1],
  };
  Object.entries(ranges).forEach(([key, [min, max, step]]) => { if (input?.[key] !== undefined) next[key] = clampClientNumber(input[key], min, max, step, next[key]); });
  if (input?.headingLetterSpacing !== undefined) {
    const numeric = Number(input.headingLetterSpacing);
    next.headingLetterSpacing = Number.isFinite(numeric)
      ? Number(Math.min(0.08, Math.max(-0.08, numeric)).toFixed(2))
      : next.headingLetterSpacing;
  }
  ["linkUnderline", "showQuote", "showDivider", "showImage", "showSignature"].forEach((key) => { if (typeof input?.[key] === "boolean") next[key] = input[key]; });
  ["cardStyle", "listStyle"].forEach((key) => { if (typeof input?.[key] === "string") next[key] = input[key]; });
  if (typeof input?.mood === "string") next.mood = input.mood;
  if (typeof input?.skin === "string") next.skin = input.skin;
  return next;
}

function applyReadingDensity(density) {
  const densities = {
    compact: { fontSize: 15, lineHeight: 1.58, paragraphSpacing: 12 },
    standard: { fontSize: 16, lineHeight: 1.75, paragraphSpacing: 18 },
    comfortable: { fontSize: 17, lineHeight: 1.92, paragraphSpacing: 24 },
  };
  Object.assign(state, densities[density] || densities.standard, { readingDensity: densities[density] ? density : "standard" });
}

// 主题旁边的气质。只动字号档和留白/行距，配色仍走当前主题。
const VIBE_KEYS = ["fontSize", "lineHeight", "paragraphSpacing", "contentWidth", "titleSize", "headingSize", "subheadingSize", "minorHeadingSize", "headingLineHeight", "headingSpacingBefore", "headingSpacingAfter"];
const VIBE_PRESETS = {
  swiss: {
    label: "瑞士大字",
    fontSize: 22, lineHeight: 1.4, paragraphSpacing: 28, contentWidth: 560,
    titleSize: 36, headingSize: 34, subheadingSize: 28, minorHeadingSize: 24,
    headingLineHeight: 1.15, headingSpacingBefore: 40, headingSpacingAfter: 14,
  },
  quiet: {
    label: "极简",
    fontSize: 16, lineHeight: 2.1, paragraphSpacing: 36, contentWidth: 520,
    titleSize: 28, headingSize: 24, subheadingSize: 20, minorHeadingSize: 18,
    headingLineHeight: 1.45, headingSpacingBefore: 44, headingSpacingAfter: 20,
  },
  magazine: {
    label: "杂志",
    fontSize: 15, lineHeight: 1.5, paragraphSpacing: 8, contentWidth: 640,
    titleSize: 32, headingSize: 26, subheadingSize: 22, minorHeadingSize: 18,
    headingLineHeight: 1.2, headingSpacingBefore: 16, headingSpacingAfter: 6,
  },
};

function sameMetric(left, right) {
  const a = Number(left);
  const b = Number(right);
  if (Number.isFinite(a) && Number.isFinite(b)) return Math.abs(a - b) < 0.001;
  return left === right;
}

function themeTypographyBaseline() {
  const base = isTheme() ? buildThemeState(state.theme) : buildSkinState(currentSkin);
  return VIBE_KEYS.reduce((picked, key) => {
    picked[key] = base[key];
    return picked;
  }, {});
}

function vibeMetricsMatch(source) {
  return VIBE_KEYS.every((key) => sameMetric(state[key], source[key]));
}

function reconcileVibe() {
  if (state.vibe === "custom") return;
  if (VIBE_PRESETS[state.vibe]) {
    if (!vibeMetricsMatch(VIBE_PRESETS[state.vibe])) state.vibe = "custom";
    return;
  }
  state.vibe = vibeMetricsMatch(themeTypographyBaseline()) ? "default" : "custom";
}

function restoreVibeAfterTheme(vibe) {
  if (vibe === "custom") {
    state.vibe = "custom";
    return;
  }
  if (!VIBE_PRESETS[vibe]) {
    state.vibe = "default";
    return;
  }
  Object.assign(state, VIBE_PRESETS[vibe], { vibe, readingDensity: "custom" });
}

function applyVibe(id) {
  if (id === "default") Object.assign(state, themeTypographyBaseline(), { vibe: "default", readingDensity: "custom" });
  else if (VIBE_PRESETS[id]) Object.assign(state, VIBE_PRESETS[id], { vibe: id, readingDensity: "custom" });
  else return;
  styleTouched = true;
  syncControls();
  syncVibeUI();
  render();
  setFeedback(id === "default" ? "已回到这套主题自己的字号和留白" : "气质已更新 · 不计积分");
}

function syncVibeUI() {
  document.querySelectorAll("[data-vibe]").forEach((button) => {
    button.setAttribute("aria-pressed", button.dataset.vibe === state.vibe ? "true" : "false");
  });
}

function renderVibeUI() {
  const mount = document.querySelector("#vibeChips");
  if (!mount) return;
  const items = [{ id: "default", label: "默认" }, ...Object.entries(VIBE_PRESETS).map(([id, preset]) => ({ id, label: preset.label }))];
  mount.replaceChildren();
  items.forEach((item) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "vibe-chip";
    button.dataset.vibe = item.id;
    button.textContent = item.label;
    button.addEventListener("click", () => changeWorkspaceTheme(() => applyVibe(item.id)));
    mount.append(button);
  });
  syncVibeUI();
}

function cleanMarkdown(value) {
  return globalThis.YoocoArticleGaps?.normalizeArticleSource(value) ?? String(value)
    .replace(/\u00a0/g, " ")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function htmlToMarkdown(html) {
  const prepared = globalThis.YoocoArticleTable?.htmlTablesToMarkdown(String(html)) || String(html);
  const documentFromPaste = new DOMParser().parseFromString(prepared, "text/html");
  // 行内 svg 没有能贴进公众号的位图，整段拿掉。img 和 a 单独留下。
  documentFromPaste.querySelectorAll("script,style,link,meta,iframe,object,embed,form,input,button,textarea,select,svg,canvas,video,audio").forEach((node) => node.remove());

  const childrenToMarkdown = (node) => Array.from(node.childNodes).map((child) => nodeToMarkdown(child)).join("");
  const listToMarkdown = (node, ordered) => Array.from(node.children)
    .filter((child) => child.tagName?.toLowerCase() === "li")
    .map((item, index) => {
      const copy = item.cloneNode(true);
      Array.from(copy.children).filter((child) => ["ul", "ol"].includes(child.tagName?.toLowerCase())).forEach((child) => child.remove());
      const prefix = ordered ? `${index + 1}. ` : "- ";
      const itemText = childrenToMarkdown(copy).replace(/\n+/g, " ").trim();
      return itemText ? `${prefix}${itemText}` : "";
    })
    .filter(Boolean)
    .join("\n");

  function imageMarkdown(node) {
    const candidates = [
      node.getAttribute("data-src"),
      node.getAttribute("data-original"),
      node.getAttribute("src"),
    ];
    const srcset = node.getAttribute("srcset") || "";
    if (srcset) candidates.push(srcset.split(",")[0]?.trim().split(/\s+/)[0] || "");
    let url = "";
    for (const candidate of candidates) {
      url = pastedImageUrl(candidate || "");
      if (url) break;
    }
    if (!url) return "";
    const alt = cleanMarkdown(node.getAttribute("alt") || "文章配图").replace(/[\[\]]/g, "") || "文章配图";
    return `\n\n![${alt}](${url})\n\n`;
  }

  function nodeToMarkdown(node) {
    if (node.nodeType === Node.TEXT_NODE) return node.nodeValue || "";
    if (node.nodeType !== Node.ELEMENT_NODE) return "";
    const tag = node.tagName.toLowerCase();
    if (tag === "img") return imageMarkdown(node);
    const content = childrenToMarkdown(node).trim();
    if (/^h[1-6]$/.test(tag)) {
      const text = content.replace(/\s+/g, " ").trim();
      return text ? `\n\n${"#".repeat(Number(tag.slice(1)))} ${text}\n\n` : "";
    }
    if (tag === "p") return content ? `\n\n${content}\n\n` : "";
    if (tag === "br") return "\n";
    if (tag === "blockquote") {
      const quote = content.split(/\n+/).filter(Boolean).map((line) => `> ${line.trim()}`).join("\n");
      return quote ? `\n\n${quote}\n\n` : "";
    }
    if (tag === "ul") return `\n\n${listToMarkdown(node, false)}\n\n`;
    if (tag === "ol") return `\n\n${listToMarkdown(node, true)}\n\n`;
    if (tag === "hr") return "\n\n---\n\n";
    if (tag === "pre") return `\n\n\`\`\`\n${node.textContent || ""}\n\`\`\`\n\n`;
    if (tag === "a") {
      const href = absoluteHttpUrl(node.getAttribute("href") || "");
      if (/!\[[^\]]*\]\(/.test(content)) {
        const extra = href && !isDisplayImageUrl(href) ? `\n\n[${href}](${href})` : "";
        return `\n\n${content}${extra}\n\n`;
      }
      if (!href) return content;
      const label = content.replace(/\s+/g, " ").replace(/[\[\]]/g, "").trim();
      if (!label) return "";
      return `[${label}](${href})`;
    }
    if (["section", "article", "main", "figure", "figcaption", "div", "header", "footer"].includes(tag)) return content ? `\n\n${content}\n\n` : "";
    return content;
  }

  return cleanMarkdown(childrenToMarkdown(documentFromPaste.body));
}

function insertMarkdownAtCursor(markdown, options = {}) {
  const append = options.append === true;
  if (!articleInput || append) {
    const base = articleSource.trim();
    const next = base ? `${base}\n\n${markdown}` : markdown;
    if (articleInput) {
      articleInput.value = next;
      articleInput.dispatchEvent(new Event("input", { bubbles: true }));
    } else {
      articleSource = next;
      persistArticleSource();
      render();
    }
    return;
  }
  const start = Number.isInteger(options.start) ? options.start : articleInput.selectionStart;
  const end = Number.isInteger(options.end) ? options.end : articleInput.selectionEnd;
  const before = articleInput.value.slice(0, start);
  const after = articleInput.value.slice(end);
  const lead = before.endsWith("\n\n") || !before ? "" : before.endsWith("\n") ? "\n" : "\n\n";
  const tail = after.startsWith("\n\n") || !after ? "" : after.startsWith("\n") ? "\n" : "\n\n";
  articleInput.setRangeText(`${lead}${markdown.trim()}${tail}`, start, end, "end");
  articleInput.dispatchEvent(new Event("input", { bubbles: true }));
}

function fragmentMarkdown(fragment) {
  const host = document.createElement("div");
  host.append(fragment);
  return inlineNodeToMarkdown(host).replace(/\u00a0/g, " ").trim();
}

function splitEditableMarkdown(host, range) {
  if (!host || !range) return { before: "", after: "" };
  const beforeRange = range.cloneRange();
  const afterRange = range.cloneRange();
  try {
    beforeRange.selectNodeContents(host);
    beforeRange.setEnd(range.startContainer, range.startOffset);
    afterRange.selectNodeContents(host);
    afterRange.setStart(range.endContainer, range.endOffset);
  } catch {
    return { before: "", after: "" };
  }
  return {
    before: fragmentMarkdown(beforeRange.cloneContents()),
    after: fragmentMarkdown(afterRange.cloneContents()),
  };
}

function blockAcceptsCaret(el) {
  if (!el || el.nodeType !== 1 || el.dataset?.slashSlot) return false;
  const type = el.dataset?.type || "";
  return Boolean(type) && type !== "toc" && type !== "signature";
}

function editableInside(host) {
  if (!host) return null;
  if (host.matches?.("[contenteditable='true']")) return host;
  return host.querySelector?.("[contenteditable='true']") || host;
}

function focusBlockEdge(host, atEnd) {
  const editable = editableInside(host);
  if (!editable) return false;
  const range = document.createRange();
  range.selectNodeContents(editable);
  range.collapse(!atEnd);
  const selection = window.getSelection();
  if (!selection) return false;
  selection.removeAllRanges();
  selection.addRange(range);
  editable.focus();
  return true;
}

// 点在两段之间的空白时，浏览器的选区不在任何一段里。把光标收到上一段末尾或下一段开头，图片才能插在这两段中间。
function placeArticleGapCaret(clientY) {
  if (!articleBody) return false;
  const blocks = [...articleBody.children].filter(blockAcceptsCaret);
  if (!blocks.length) return false;
  let before = null;
  let after = null;
  for (const block of blocks) {
    const rect = block.getBoundingClientRect();
    if (rect.height <= 0) continue;
    if (clientY < rect.top) {
      after = block;
      break;
    }
    if (clientY > rect.bottom) before = block;
    else return false;
  }
  if (before) return focusBlockEdge(before, true);
  if (after) return focusBlockEdge(after, false);
  return false;
}

function capturePreviewCaret() {
  const selection = window.getSelection();
  if (!selection || !selection.rangeCount || !articleBody) return null;
  const live = selection.getRangeAt(0);
  if (live.startContainer !== articleBody && !articleBody.contains(live.startContainer)) return null;
  const range = live.cloneRange();
  if (range.startContainer === articleBody) {
    const nodes = [...articleBody.childNodes];
    const index = Math.min(range.startOffset, nodes.length);
    let before = null;
    let after = null;
    for (let i = 0; i < index; i += 1) {
      if (blockAcceptsCaret(nodes[i])) before = nodes[i];
    }
    for (let i = index; i < nodes.length; i += 1) {
      if (blockAcceptsCaret(nodes[i])) {
        after = nodes[i];
        break;
      }
    }
    if (!before && !after) return null;
    return { kind: "between", before, after, range };
  }
  const node = range.startContainer.nodeType === 1 ? range.startContainer : range.startContainer.parentElement;
  if (!node?.closest) return null;
  if (node.closest("[data-slash-slot]")) return null;
  const host = [...articleBody.children].find((el) => el === node || el.contains(node));
  if (!blockAcceptsCaret(host)) return null;
  return { kind: "block", host, type: host.dataset.type || "", range };
}

function previewCaretHost() {
  const selection = window.getSelection();
  if (selection?.rangeCount && articleTitle.contains(selection.getRangeAt(0).commonAncestorContainer)) {
    return { host: articleTitle, range: selection.getRangeAt(0).cloneRange(), type: "title" };
  }
  const saved = capturePreviewCaret();
  if (!saved || saved.kind !== "block") return null;
  return { host: saved.host, range: saved.range, type: saved.type };
}

function commitArticleMarkdown(next, status, caret) {
  if (previewSyncTimer) {
    window.clearTimeout(previewSyncTimer);
    previewSyncTimer = 0;
  }
  sampleStaticActive = false;
  articleSource = globalThis.YoocoArticleGaps?.normalizeArticleSource(next) ?? String(next || "").replace(/\n{3,}/g, "\n\n").trim();
  if (articleInput) articleInput.value = articleSource;
  persistArticleSource();
  render();
  if (caret) restoreStructureCaret(caret);
  if (status) setStatus(status);
}

function markdownBeside(host, markdown) {
  if (!host) return "";
  const token = "YOCOINSERTBLOCK";
  const marked = serializePreviewToMarkdown(host, token);
  const full = serializePreviewToMarkdown();
  return globalThis.YoocoCopyImage?.insertMarkdownBeside(full, marked, token, markdown) || "";
}

function insertMarkdownAtPreviewSelection(markdown, saved) {
  const clean = String(markdown || "").trim();
  if (!clean) return;
  const located = saved || capturePreviewCaret();
  let next = "";
  let where = "文章末尾";
  if (!located) {
    flushPendingPreviewEdits();
    const base = articleSource.trim();
    next = base ? `${base}\n\n${clean}` : clean;
  } else if (located.kind === "between") {
    if (located.before) {
      next = markdownBeside(located.before, clean);
      where = "两段之间";
    } else {
      const full = serializePreviewToMarkdown();
      next = full ? `${clean}\n\n${full}` : clean;
      where = "两段之间";
    }
  } else if (located.type === "paragraph" || located.type === "lead") {
    const split = splitEditableMarkdown(located.host, located.range);
    const existing = inlineNodeToMarkdown(located.host).replace(/\u00a0/g, " ").trim();
    if (!split.before && !split.after && existing) {
      next = markdownBeside(located.host, clean);
      where = "光标后面";
    } else {
      const replacement = [split.before, clean, split.after].filter(Boolean).join("\n\n");
      next = serializePreviewToMarkdown(located.host, replacement);
      where = "光标所在位置";
    }
  } else if (located.host) {
    next = markdownBeside(located.host, clean);
    where = "光标后面";
  }
  if (!next && located?.host) {
    next = markdownBeside(located.host, clean);
    where = "光标后面";
  }
  if (!next) {
    const base = articleSource.trim();
    next = base ? `${base}\n\n${clean}` : clean;
    where = "文章末尾";
  }
  if (located && !articleTitle.hidden) articleTitleOverride = articleTitle.textContent.trim();
  commitArticleMarkdown(next, `已放到${where}。没有调用优化，也不计积分。`);
}

function splitTableRow(line) {
  let raw = String(line || "").trim();
  if (raw.startsWith("|")) raw = raw.slice(1);
  if (raw.endsWith("|")) raw = raw.slice(0, -1);
  const cells = [];
  let current = "";
  for (let index = 0; index < raw.length; index += 1) {
    const char = raw[index];
    if (char === "\\" && raw[index + 1] === "|") {
      current += "|";
      index += 1;
      continue;
    }
    if (char === "|") {
      cells.push(current.trim());
      current = "";
      continue;
    }
    current += char;
  }
  cells.push(current.trim());
  return cells;
}

function isSeparatorRow(line) {
  const cells = splitTableRow(line);
  return cells.length >= 2 && cells.every((cell) => /^:?-{3,}:?$/.test(cell));
}

function isPipeRow(line) {
  const trimmed = String(line || "").trim();
  if (!trimmed.includes("|") || isSeparatorRow(trimmed)) return false;
  return splitTableRow(trimmed).length >= 2;
}

function tableAlign(cell) {
  const text = String(cell || "");
  const left = text.startsWith(":");
  const right = text.endsWith(":");
  if (left && right) return "center";
  if (right) return "right";
  return "left";
}

function readPipeTable(lines, start) {
  if (start + 1 >= lines.length) return null;
  if (!isPipeRow(lines[start]) || !isSeparatorRow(lines[start + 1])) return null;
  const headers = splitTableRow(lines[start]);
  const separators = splitTableRow(lines[start + 1]);
  if (headers.length < 2 || headers.length !== separators.length) return null;
  const aligns = separators.map(tableAlign);
  const rows = [];
  let cursor = start + 2;
  while (cursor < lines.length && String(lines[cursor] || "").trim()) {
    if (!isPipeRow(lines[cursor])) break;
    const cells = splitTableRow(lines[cursor]);
    while (cells.length < headers.length) cells.push("");
    rows.push(cells.slice(0, headers.length));
    cursor += 1;
  }
  return { block: { type: "table", headers, aligns, rows }, next: cursor };
}

function listItemText(entry) {
  if (entry && typeof entry === "object") return String(entry.text || "");
  return String(entry || "");
}

function nestListItems(items) {
  const root = { depth: -1, children: [] };
  const stack = [root];
  (items || []).forEach((entry) => {
    const text = listItemText(entry);
    if (!text) return;
    let depth = entry && typeof entry === "object" ? Math.max(0, Math.min(1, Number(entry.depth) || 0)) : 0;
    if (depth > stack[stack.length - 1].depth + 1) depth = stack[stack.length - 1].depth + 1;
    while (stack.length > 1 && stack[stack.length - 1].depth >= depth) stack.pop();
    const node = {
      text,
      depth,
      ordered: Boolean(entry && typeof entry === "object" ? entry.ordered : false),
      children: [],
    };
    stack[stack.length - 1].children.push(node);
    stack.push(node);
  });
  return root.children;
}

function groupListChildren(children) {
  const groups = [];
  (children || []).forEach((child) => {
    const ordered = Boolean(child.ordered);
    const last = groups[groups.length - 1];
    if (!last || last.ordered !== ordered) groups.push({ ordered, nodes: [child] });
    else last.nodes.push(child);
  });
  return groups;
}

/* 块级冒烟：表格要有表头和 | --- | 分隔行；子列表缩进至少两个空格，中间不要空行。
| 名称 | 作用 |
| --- | ---: |
| 删除线 | ~~不再强调~~ |
- 先做这一步
  - 再做里面这一步
*/
function parseArticle(source) {
  const lines = String(source).replace(/\r\n?/g, "\n").split("\n");
  const blocks = [];
  let title = "";
  let titleClass = "";
  let paragraphLines = [];
  let listItems = [];
  let listOrdered = false;
  let listBaseIndent = 0;
  let codeLines = [];
  let codeLanguage = "";
  let inCode = false;
  let fenceKind = "";
  let fenceTitle = "";
  let fenceLines = [];

  const flushParagraph = () => {
    if (paragraphLines.length) {
      const text = paragraphLines.join("\n");
      const paragraphs = paragraphLines.length === 1 && text.length >= 96
        ? splitLongTextLine(text).split(/\n{2,}/).filter(Boolean)
        : [text];
      paragraphs.forEach((paragraph) => {
        const pulled = pullIslandTags(paragraph);
        const block = { type: "paragraph", text: pulled.text };
        if (pulled.tags.length) block.tags = pulled.tags;
        blocks.push(block);
      });
      paragraphLines = [];
    }
  };
  const flushList = () => {
    if (listItems.length) {
      const tags = listItems.flatMap((item) => item.tags || []);
      const block = { type: "list", items: listItems, ordered: listOrdered };
      if (tags.length) block.tags = tags;
      blocks.push(block);
      listItems = [];
      listOrdered = false;
      listBaseIndent = 0;
    }
  };
  const flushCode = () => {
    blocks.push({ type: "code", language: codeLanguage, text: codeLines.join("\n") });
    codeLines = [];
    codeLanguage = "";
  };
  const flushFence = () => {
    if (fenceKind === "card") {
      const text = fenceLines.join("\n").trim();
      if (text) {
        const pulled = pullIslandTags(text);
        const titled = splitIslandFenceTitle(fenceTitle, "重点提示");
        const block = { type: "card", title: titled.title, text: pulled.text };
        if (pulled.tags.length) block.tags = pulled.tags;
        if (titled.className) block.className = titled.className;
        blocks.push(block);
      }
    } else if (fenceKind === "steps") {
      const items = fenceLines.map(parseStepLine).filter(Boolean).slice(0, 40);
      if (items.length) blocks.push({ type: "steps", title: fenceTitle || "操作步骤", items });
    } else if (fenceKind === "stat") {
      const items = fenceLines.map(parseStatLine).filter(Boolean).slice(0, 12);
      if (items.length) blocks.push({ type: "stat", title: fenceTitle || "关键数据", items });
    } else if (fenceKind === "highlight" && globalThis.YoocoSlashCards) {
      blocks.push(globalThis.YoocoSlashCards.readHighlightFence(fenceTitle, fenceLines));
    } else if (fenceKind === "header" && globalThis.YoocoSlashCards) {
      blocks.push(globalThis.YoocoSlashCards.readHeaderFence(fenceTitle, fenceLines));
    } else if (fenceKind === "media" && globalThis.YoocoSlashCards) {
      blocks.push(globalThis.YoocoSlashCards.readMediaFence(fenceTitle, fenceLines));
    } else if (fenceKind === "points" && globalThis.YoocoSlashCards) {
      blocks.push(globalThis.YoocoSlashCards.readPointsFence(fenceTitle, fenceLines));
    }
    fenceKind = "";
    fenceTitle = "";
    fenceLines = [];
  };

  for (let lineIndex = 0; lineIndex < lines.length; lineIndex += 1) {
    const line = lines[lineIndex];
    const trimmed = line.trim();
    if (trimmed.startsWith("```")) {
      if (inCode) flushCode();
      else {
        flushParagraph();
        flushList();
        codeLanguage = trimmed.slice(3).trim();
      }
      inCode = !inCode;
      continue;
    }
    if (inCode) {
      codeLines.push(line);
      continue;
    }
    if (fenceKind) {
      if (trimmed === ":::") flushFence();
      else fenceLines.push(line);
      continue;
    }
    const fence = trimmed.match(/^:::(card|steps|stat|stats|highlight|header|media|points)(?:\s+(.+))?$/i);
    if (fence) {
      flushParagraph();
      flushList();
      const kind = fence[1].toLowerCase();
      fenceKind = kind === "stats" ? "stat" : kind;
      const explicitTitle = (fence[2] || "").trim();
      fenceTitle = explicitTitle || (
        fenceKind === "card" ? "重点提示"
          : fenceKind === "steps" ? "操作步骤"
            : fenceKind === "stat" ? "关键数据"
              : fenceKind === "highlight" ? "重点"
                : ""
      );
      continue;
    }
    if (globalThis.YoocoArticleGaps?.isBlankMarker(trimmed)) {
      flushParagraph();
      flushList();
      blocks.push({ type: "blank" });
      continue;
    }
    if (!trimmed) {
      flushParagraph();
      flushList();
      continue;
    }

    const heading = trimmed.match(/^(#{1,6})\s+(.+)$/);
    if (heading) {
      flushParagraph();
      flushList();
      const level = heading[1].length;
      const parsedHeading = splitIslandHeading(heading[2]);
      if (level === 1 && !title) {
        title = parsedHeading.text;
        titleClass = parsedHeading.className;
      } else blocks.push({ type: "heading", level, text: parsedHeading.text, className: parsedHeading.className });
      continue;
    }
    const image = trimmed.match(/^!\[([^\]]*)\]\(([^)\s]*)(?:\s+"[^"]*")?\)$/);
    if (image) {
      flushParagraph();
      flushList();
      blocks.push({ type: "image", alt: image[1] || "文章配图", url: safeImageUrl(image[2]) });
      continue;
    }
    const bareImage = loneImageUrl(trimmed);
    if (bareImage) {
      flushParagraph();
      flushList();
      blocks.push({ type: "image", alt: "文章配图", url: bareImage });
      continue;
    }
    const parsedDivider = globalThis.YoocoDoodleDivider?.parseDividerLine(trimmed);
    const divider = parsedDivider ? null : trimmed.match(/^(---+|\*\*\*+)(?:\s+(ac-divider-(?:thin|hairline|dash|wave|squiggle)))?$/);
    if (parsedDivider || divider) {
      flushParagraph();
      flushList();
      const block = { type: "divider" };
      if (parsedDivider?.className) block.className = parsedDivider.className;
      else if (divider?.[2]) block.className = `ac-divider ${divider[2]}`;
      if (parsedDivider?.doodle) block.doodle = parsedDivider.doodle;
      blocks.push(block);
      continue;
    }
    if (typeof globalThis.isEmojiRuleLine === "function" && globalThis.isEmojiRuleLine(trimmed)) {
      flushParagraph();
      flushList();
      blocks.push({ type: "divider", text: trimmed });
      continue;
    }
    const list = line.match(/^(\s*)([-*+]|\d+[.)])\s+(.+)$/);
    if (list) {
      flushParagraph();
      const indent = list[1].replace(/\t/g, "  ").length;
      const ordered = /^\d/.test(list[2]);
      let depth = listItems.length && indent - listBaseIndent >= 2 ? 1 : 0;
      if (depth === 0 && listItems.length && ordered !== listOrdered) flushList();
      if (!listItems.length) {
        listOrdered = ordered;
        listBaseIndent = indent;
        depth = 0;
      }
      const listed = pullIslandTags(list[3]);
      listItems.push({ text: listed.text, depth, ordered: depth === 0 ? listOrdered : ordered, tags: listed.tags });
      continue;
    }
    const table = readPipeTable(lines, lineIndex);
    if (table) {
      flushParagraph();
      flushList();
      blocks.push(table.block);
      lineIndex = table.next - 1;
      continue;
    }
    if (/^>\s?/.test(trimmed)) {
      flushParagraph();
      flushList();
      const quoteText = trimmed.replace(/^>\s?/, "");
      const labeledQuote = quoteText.match(/^\*\*([^*\n]+)\*\*(?:\s+\{(ac-[^{}\n]+)\})?[：:]\s*(.+)$/);
      const quoted = pullIslandTags(labeledQuote?.[3] || quoteText);
      const quoteBlock = { type: "quote", title: labeledQuote?.[1] || "引用", text: quoted.text, tags: quoted.tags };
      if (labeledQuote?.[2]) quoteBlock.className = labeledQuote[2].trim();
      blocks.push(quoteBlock);
      continue;
    }
    flushList();
    paragraphLines.push(line);
  }

  if (inCode) flushCode();
  if (fenceKind) flushFence();
  flushParagraph();
  flushList();
  return { title, titleClass, hasExplicitTitle: Boolean(title), blocks };
}

function splitIslandHeading(text) {
  const match = String(text || "").match(/^\{(ac-title\s+ac-title-(?:ribbon|layer|tab)(?:\s+ac-(?:green|yellow|peach|brown))?)}\s+(.+)$/);
  if (!match) return { text: String(text || ""), className: "" };
  return { text: match[2], className: match[1] };
}

function splitIslandFenceTitle(raw, fallback) {
  const text = String(raw || "").trim();
  const match = text.match(/^(.*?)(?:\s+\{(ac-[^{}]+)\})?$/);
  const title = (match?.[1] || "").trim() || fallback;
  const className = String(match?.[2] || "").trim();
  return { title, className };
}

function pullIslandTags(text) {
  const tags = [];
  const clean = String(text || "").replace(/\[\[ac-tag (solid|outline|soft|dashed) (green|yellow|peach|brown):([^\]\n]{1,12})\]\]/g, (_, face, color, word) => {
    const label = String(word).trim();
    if (label) tags.push({ text: label, face, color });
    return label;
  });
  return { text: clean, tags };
}

function embedIslandTags(text, tags) {
  const pending = Array.isArray(tags) ? tags : [];
  let output = String(text || "");
  const left = [];
  pending.forEach((tag) => {
    const word = String(tag?.text || "");
    const at = word ? output.indexOf(word) : -1;
    if (!word || at < 0) {
      left.push(tag);
      return;
    }
    const face = ["outline", "soft", "dashed", "solid"].includes(tag.face) ? tag.face : "soft";
    const color = ["yellow", "peach", "brown"].includes(tag.color) ? tag.color : "green";
    output = `${output.slice(0, at)}[[ac-tag ${face} ${color}:${word}]]${output.slice(at + word.length)}`;
  });
  pending.splice(0, pending.length, ...left);
  return output;
}

const STRUCTURE_TYPE_OPTIONS = [
  ["paragraph", "正文"],
  ["lead", "开场引言"],
  ["heading", "章节标题"],
  ["quote", "重点引用"],
  ["card", "内容卡片"],
  ["divider", "内容分隔"],
];

function applyStructureOverrides(parsed) {
  const blocks = parsed.blocks.map((block, index) => {
    const requestedType = blockTypeOverrides[index] ?? blockTypeOverrides[String(index)];
    let next = block;
    if (requestedType && requestedType !== block.type) {
      if (STRUCTURE_TYPE_OPTIONS.some(([type]) => type === requestedType)) {
        if (requestedType === "divider") {
          next = { type: "divider" };
        } else if (["paragraph", "lead", "heading", "quote", "card"].includes(block.type)) {
          if (requestedType === "heading") next = { ...block, type: "heading", level: 2 };
          else if (requestedType === "quote") next = { ...block, type: "quote", title: block.title || "重点提示" };
          else if (requestedType === "card") next = { ...block, type: "card", title: block.title || "重点提示" };
          else next = { ...block, type: requestedType };
        }
      }
    }
    return { ...next, sourceIndex: index };
  });
  return { ...parsed, blocks };
}

function inferTitleFromFirstBlock(parsed) {
  const firstBlock = parsed.blocks[0];
  if (!inferFirstLineTitle || parsed.hasExplicitTitle || !firstBlock || !["paragraph", "lead"].includes(firstBlock.type)) {
    return { title: "", blocks: parsed.blocks, inferred: false };
  }
  const candidate = String(firstBlock.text || "").replace(/\s+/g, " ").trim();
  const looksLikeTitle = candidate.length >= 4
    && candidate.length <= 44
    && !/[。！？!?；;]$/.test(candidate)
    && parsed.blocks.length >= 2;
  if (!looksLikeTitle) return { title: "", blocks: parsed.blocks, inferred: false };
  return { title: candidate, blocks: parsed.blocks.slice(1), inferred: true };
}

function getBlockText(block) {
  if (block.type === "list") return (block.items || []).map((entry) => listItemText(entry)).filter(Boolean).join("；");
  if (block.type === "table") {
    const head = (block.headers || []).join(" | ");
    const body = (block.rows || []).map((row) => (row || []).join(" | ")).join("；");
    return [head, body].filter(Boolean).join("；");
  }
  if (block.type === "steps") return (block.items || []).join("；");
  if (block.type === "stat") {
    return (block.items || []).map((item) => `${item.value || ""}${item.label ? ` ${item.label}` : ""}`).join("；");
  }
  if (block.type === "image") return block.alt || "文章配图";
  if (block.type === "code") return block.text;
  if (block.type === "highlightBox") return [block.title, block.text].filter(Boolean).join(" ");
  if (block.type === "header") return [block.title, block.sub].filter(Boolean).join(" ");
  if (block.type === "mediaGrid") return [block.alt, block.text].filter(Boolean).join(" ") || "双栏图文";
  if (block.type === "pointGrid") {
    const text = (block.items || []).map((item) => [item.title, item.text].filter(Boolean).join(" ")).filter(Boolean).join(" ");
    return text || "三列要点";
  }
  if (block.type === "blank") return "空行";
  return block.text || "内容分隔线";
}

function parseStatLine(line) {
  const text = String(line || "").trim()
    .replace(/^[-*+]\s+/, "")
    .replace(/^\d+[.)]\s+/, "");
  if (!text) return null;
  const parts = text.split(/\s*[|｜／/]\s+/);
  if (parts.length >= 2) {
    return { value: parts[0].trim(), label: parts.slice(1).join(" ").trim() };
  }
  const dash = text.split(/\s+[—–-]\s+/);
  if (dash.length >= 2) {
    return { value: dash[0].trim(), label: dash.slice(1).join(" ").trim() };
  }
  const spaced = text.match(/^(\S+)\s+(.+)$/);
  if (spaced) return { value: spaced[1], label: spaced[2] };
  return { value: text, label: "" };
}

function parseStepLine(line) {
  return String(line || "").trim()
    .replace(/^[-*+]\s+/, "")
    .replace(/^\d+[.)]\s+/, "")
    .trim();
}

function renderStructureEditor() {
  return;
}

function polishArticleText(value) {
  if (typeof value !== "string") return value;
  if (typeof polishTypesetText !== "function") return value;
  return polishTypesetText(value);
}

function polishArticleBlock(block) {
  if (!block || block.type === "code") return block;
  const next = { ...block };
  if (typeof next.text === "string") next.text = polishArticleText(next.text);
  if (typeof next.title === "string") next.title = polishArticleText(next.title);
  if (typeof next.alt === "string") next.alt = polishArticleText(next.alt);
  if (typeof next.sub === "string") next.sub = polishArticleText(next.sub);
  if (Array.isArray(next.items)) {
    next.items = next.items.map((item) => {
      if (typeof item === "string") return polishArticleText(item);
      if (!item || typeof item !== "object") return item;
      const copy = { ...item };
      if (typeof copy.text === "string") copy.text = polishArticleText(copy.text);
      if (typeof copy.title === "string") copy.title = polishArticleText(copy.title);
      if (typeof copy.value === "string") copy.value = polishArticleText(copy.value);
      if (typeof copy.label === "string") copy.label = polishArticleText(copy.label);
      return copy;
    });
  }
  if (Array.isArray(next.headers)) next.headers = next.headers.map((cell) => polishArticleText(cell));
  if (Array.isArray(next.rows)) {
    next.rows = next.rows.map((row) => (Array.isArray(row) ? row.map((cell) => polishArticleText(cell)) : row));
  }
  return next;
}

function polishArticleModel(model) {
  if (!model) return model;
  return {
    ...model,
    title: polishArticleText(model.title || ""),
    blocks: (model.blocks || []).map(polishArticleBlock),
  };
}

function headingLetterSpacingCss() {
  const numeric = Number(state.headingLetterSpacing);
  const em = Number.isFinite(numeric) ? numeric : -0.04;
  return `${em}em`;
}

function getArticleModel() {
  if (!articleSource.trim()) {
    return { title: "", blocks: [], isSample: true };
  }
  const parsed = applyStructureOverrides(parseArticle(articleSource));
  const inferred = articleTitleOverride.trim()
    ? { title: "", blocks: parsed.blocks, inferred: false }
    : inferTitleFromFirstBlock(parsed);
  const model = polishArticleModel({
    ...parsed,
    title: articleTitleOverride.trim() || parsed.title || inferred.title || "",
    blocks: inferred.blocks,
    isSample: false,
  });
  if (state.theme === "emoji" && typeof globalThis.applyEmojiTheme === "function") {
    return globalThis.applyEmojiTheme(model);
  }
  return model;
}

function blockIndexAttr(item, index) {
  const sourceIndex = item.sourceIndex ?? index;
  return `data-block-index="${sourceIndex}"`;
}

/** 标题可写成「中文 | ENGLISH」，供叠号双语 / 序号黑卡使用 */
function splitHeadingCaption(text) {
  const raw = String(text || "").replace(/\s+/g, " ").trim();
  const paired = raw.match(/^(.+?)\s*[|｜/／]\s*([A-Za-z][A-Za-z0-9 ._-]{1,40})$/);
  if (paired) {
    return {
      title: paired[1].replace(/#+\s*$/, "").trim(),
      sub: paired[2].trim().toUpperCase(),
    };
  }
  return {
    title: raw.replace(/#+\s*$/, "").trim(),
    sub: "",
  };
}

const ATLAS_HEADING_STYLES = ["atlas-editorial", "atlas-index", "atlas-quote", "atlas-pill", "atlas-vertical", "atlas-ticket", "atlas-marker", "atlas-shadow", "atlas-weight"];

function splitAtlasHeadingLines(text) {
  const raw = String(text || "");
  if (/[*_`\[\]]/.test(raw)) return [raw, ""];
  const punctuation = raw.match(/^(.+?[，,：:；;！？!?])\s*(.+)$/);
  if (punctuation) return [punctuation[1], punctuation[2]];
  const chars = Array.from(raw);
  if (chars.length < 4) return [raw, ""];
  const middle = Math.ceil(chars.length / 2);
  return [chars.slice(0, middle).join(""), chars.slice(middle).join("")];
}

function renderAtlasHeading(item, idx, editable, kind, parts) {
  const [first, second] = ["atlas-marker", "atlas-weight"].includes(kind)
    ? splitAtlasHeadingLines(parts.title) : [parts.title, ""];
  const main = `<span class="heading-atlas-main" contenteditable="${editable}"><span class="heading-atlas-first">${inlineMarkdown(first)}</span>${second ? `<span class="heading-atlas-second">${inlineMarkdown(second)}</span>` : ""}</span>`;
  const subText = parts.sub || ({ "atlas-editorial": "章节 / SECTION", "atlas-quote": "观点 / QUOTE", "atlas-pill": "专栏 / COLUMN", "atlas-vertical": "FIELD NOTES", "atlas-ticket": "A STORY WORTH READING" }[kind] || "");
  const sub = subText ? `<span class="heading-atlas-label${parts.sub ? " heading-atlas-sub" : ""}" contenteditable="${parts.sub ? editable : "false"}">${escapeHtml(subText)}</span>` : "";
  const number = `<span class="heading-atlas-number" aria-hidden="true" contenteditable="false"></span>`;
  const after = kind === "atlas-ticket" ? `<span class="heading-atlas-ticket-foot" aria-hidden="true" contenteditable="false">ADMIT ONE<span>VOL. 01</span></span>` : "";
  const before = kind === "atlas-index" ? `${number}` : kind === "atlas-quote" ? `<span class="heading-atlas-quote-mark" aria-hidden="true" contenteditable="false">“</span>` : "";
  return `<h3 class="section-title level-2 heading-atlas ${kind}" data-type="heading" data-level="2" ${idx} contenteditable="false">${before}${sub}${main}${after}</h3>`;
}

function isTextureTheme() {
  return state.theme === "texture";
}

function textureQuoteSource(title) {
  const value = String(title || "").trim();
  if (!value || value === "引用" || value === "金句") return "";
  return value;
}

function renderTextureHeading(item, idx, editable, sectionNumber) {
  const parts = splitHeadingCaption(item.text);
  const kicker = parts.sub
    ? `<span class="texture-kicker" contenteditable="${editable}">${escapeHtml(parts.sub)}</span>`
    : "";
  return `<h3 class="section-title level-2 texture-heading" data-type="heading" data-level="2" ${idx} contenteditable="false"><span class="texture-numline" contenteditable="false"><span class="texture-num" aria-hidden="true" contenteditable="false">${sectionNumber}</span>${kicker}</span><span class="texture-title" contenteditable="${editable}">${inlineMarkdown(parts.title)}</span><span class="texture-rule" aria-hidden="true" contenteditable="false"><span class="texture-rule-line"></span><span class="texture-rule-dot"></span></span></h3>`;
}

function renderTextureSubheading(item, idx, editable) {
  return `<h3 class="section-title level-3 texture-h3" data-type="heading" data-level="3" ${idx} contenteditable="false"><span class="texture-h3-bar" aria-hidden="true" contenteditable="false"></span><span class="texture-title" contenteditable="${editable}">${inlineMarkdown(item.text)}</span></h3>`;
}

function renderTextureQuote(item, idx, editable) {
  const source = textureQuoteSource(item.title);
  const sourceHtml = source
    ? `<p class="texture-quote-source" contenteditable="${editable}">${escapeHtml(source)}</p>`
    : "";
  return `<aside class="quote-card texture-quote" data-type="quote" ${idx} contenteditable="false"><span class="texture-quote-mark" aria-hidden="true" contenteditable="false">“</span><p class="texture-quote-text" contenteditable="${editable}">${inlineMarkdown(item.text)}</p><span class="texture-rule" aria-hidden="true" contenteditable="false"><span class="texture-rule-line"></span><span class="texture-rule-dot"></span></span>${sourceHtml}</aside>`;
}

function renderTextureDivider(idx) {
  return `<div class="article-divider texture-divider" data-type="divider" role="separator" ${idx} contenteditable="false"><span class="texture-div-line texture-div-line-left"></span><span class="texture-div-sq texture-div-sq-line"></span><span class="texture-div-sq texture-div-sq-ink"></span><span class="texture-div-sq texture-div-sq-line"></span><span class="texture-div-line texture-div-line-right"></span></div>`;
}

const ISLAND_COLORS = {
  green: { fill: "#6fba2c", edge: "#4f8f1e", ink: "#fffdf5", soft: "#f3fbe8" },
  yellow: { fill: "#f5c31c", edge: "#c4920a", ink: "#794f27", soft: "#fff6d4" },
  peach: { fill: "#f7b7a3", edge: "#d9897a", ink: "#794f27", soft: "#fff1ec" },
  brown: { fill: "#8d6e4c", edge: "#5c4630", ink: "#fffdf5", soft: "#f6efe6" },
};

function islandPalette(color) {
  return ISLAND_COLORS[color] || ISLAND_COLORS.green;
}

function islandDecor(className, fallbackShape) {
  const value = String(className || "");
  const shape = /ac-title-ribbon/.test(value) ? "ribbon" : /ac-title-layer/.test(value) ? "layer" : /ac-title-tab/.test(value) ? "tab" : fallbackShape;
  const color = /ac-yellow/.test(value) ? "yellow" : /ac-peach/.test(value) ? "peach" : /ac-brown/.test(value) ? "brown" : "green";
  return { shape, color };
}

function islandDividerKind(className) {
  const value = String(className || "");
  if (/ac-divider-hairline/.test(value)) return "hairline";
  if (/ac-divider-dash/.test(value)) return "dash";
  if (/ac-divider-wave/.test(value)) return "wave";
  if (/ac-divider-squiggle/.test(value)) return "squiggle";
  return "thin";
}

function islandTagFace(tag) {
  if (tag?.face === "outline") return "outline";
  if (tag?.face === "dashed") return "dashed";
  if (tag?.face === "solid") return "solid";
  return "soft";
}

function islandSurface(className) {
  const value = ` ${String(className || "")} `;
  if (value.includes(" ac-callout-warn ")) return { kind: "callout", tone: "warn" };
  if (value.includes(" ac-callout-tip ")) return { kind: "callout", tone: "tip" };
  if (value.includes(" ac-callout-ok ")) return { kind: "callout", tone: "ok" };
  const dashed = value.includes(" ac-card-dash ");
  let color = "";
  if (value.includes(" ac-card-soft ")) {
    if (value.includes(" ac-yellow ")) color = "yellow";
    else if (value.includes(" ac-peach ")) color = "peach";
    else if (value.includes(" ac-brown ")) color = "brown";
    else if (value.includes(" ac-green ")) color = "green";
  }
  return { kind: "card", dashed, color };
}

function islandBlockClass(base, className) {
  const surface = islandSurface(className);
  if (surface.kind === "callout") return `ac-callout ac-callout-${surface.tone}`;
  const names = [base, "ac-card"];
  if (surface.dashed) names.push("ac-card-dash");
  if (surface.color) names.push("ac-card-soft", `ac-${surface.color}`);
  return names.join(" ");
}

function islandMarkdownClass(className) {
  const surface = islandSurface(className);
  if (surface.kind === "callout") return `ac-callout ac-callout-${surface.tone}`;
  const names = [];
  if (surface.dashed) names.push("ac-card", "ac-card-dash");
  if (surface.color) names.push("ac-card", "ac-card-soft", `ac-${surface.color}`);
  return [...new Set(names)].join(" ");
}

function islandHeadingDecor(item) {
  const level = Number(item?.level) || 2;
  return islandDecor(item?.className, level >= 3 ? "tab" : "layer");
}

function islandMarkedText(text, pool) {
  const slots = [];
  let next = String(text || "");
  if (state.theme !== "island" || !Array.isArray(pool)) return { text: next, slots };
  for (let index = 0; index < pool.length && slots.length < 4; index += 1) {
    const tag = pool[index];
    const word = String(tag?.text || "");
    const at = word ? next.indexOf(word) : -1;
    if (at < 0) continue;
    slots.push(tag);
    pool.splice(index, 1);
    index -= 1;
    next = `${next.slice(0, at)}\u0001${slots.length - 1}\u0001${next.slice(at + word.length)}`;
  }
  return { text: next, slots };
}

function islandTagHtml(tag, inline) {
  const color = ISLAND_COLORS[tag?.color] ? tag.color : "green";
  const palette = islandPalette(color);
  const word = escapeHtml(tag?.text || "");
  const face = islandTagFace(tag);
  const faceClass = face === "outline" ? "ac-tag-outline" : face === "dashed" ? "ac-tag-dashed" : face === "solid" ? "ac-tag-solid" : "ac-tag-soft";
  if (!inline) {
    return `<span class="ac-tag ${faceClass} ac-${color}">${word}</span>`;
  }
  const common = "display:inline-block;margin:0 6px 4px 0;padding:1px 10px;border-radius:999px;font-size:13px;font-weight:700;line-height:1.6;text-align:center;";
  const style = face === "outline"
    ? `${common}border:2px solid ${palette.fill};background-color:transparent;color:${palette.edge};`
    : face === "dashed"
      ? `${common}border:2px dashed ${palette.fill};background-color:transparent;color:${palette.edge};`
      : face === "soft"
        ? `${common}background-color:${palette.soft};color:${palette.edge};`
        : `${common}background-color:${palette.fill};color:${palette.ink};`;
  return `<span style="${style}">${word}</span>`;
}

function islandFillTags(html, slots, inline) {
  return String(html).replace(/\u0001(\d+)\u0001/g, (_, index) => {
    const tag = slots[Number(index)];
    return tag ? islandTagHtml(tag, inline) : "";
  });
}

function islandShapeHtml(shape, color, html, inline, editable) {
  const palette = islandPalette(color);
  const edit = editable ? "true" : "false";
  if (shape === "layer") {
    if (!inline) {
      return `<span class="ac-layer"><span class="ac-layer-sheet" aria-hidden="true"></span><span class="ac-layer-label" contenteditable="${edit}">${html}</span></span>`;
    }
    return `<span style="display:inline-block;max-width:100%;padding:0 12px 10px 0;text-align:left;"><span style="display:block;margin:0 -12px -46px 12px;padding:8px 16px 18px;border:2px solid #c4b89e;border-radius:16px;background-color:#f0e8d8;color:#f0e8d8;font-size:22px;font-weight:800;line-height:1.4;text-align:left;">${html}</span><span style="display:inline-block;max-width:100%;padding:8px 16px;border:2px solid ${palette.fill};border-radius:16px;background-color:#fffdf6;color:#794f27;font-size:22px;font-weight:800;line-height:1.4;text-align:left;">${html}</span></span>`;
  }
  if (shape === "tab") {
    if (!inline) {
      return `<span class="ac-tab"><span class="ac-tab-fold" aria-hidden="true"></span><span class="ac-tab-label" contenteditable="${edit}">${html}</span></span>`;
    }
    return `<span style="display:inline-block;max-width:100%;border:2px solid ${palette.edge};border-radius:4px 16px 16px 16px;background-color:${palette.soft};font-size:0;line-height:0;text-align:left;"><span style="display:inline-block;width:0;height:0;border-style:solid;border-width:0 14px 14px 0;border-color:${palette.fill} #ffffff ${palette.fill} ${palette.fill};vertical-align:top;"></span><span style="display:inline-block;padding:6px 14px 8px 4px;color:#794f27;font-size:16px;font-weight:800;line-height:1.45;vertical-align:top;text-align:left;">${html}</span></span>`;
  }
  if (!inline) {
    return `<span class="ac-ribbon-row"><span class="ac-notch ac-notch-left" aria-hidden="true"></span><span class="ac-ribbon-label" contenteditable="${edit}">${html}</span><span class="ac-notch ac-notch-right" aria-hidden="true"></span></span><span class="ac-ribbon-fold" aria-hidden="true"><span class="ac-fold ac-fold-left"></span><span class="ac-fold ac-fold-mid"></span><span class="ac-fold ac-fold-right"></span></span>`;
  }
  return `<span style="display:inline-block;max-width:100%;font-size:0;line-height:0;text-align:center;"><span style="display:inline-block;width:0;height:0;border-style:solid;border-width:26px 14px 26px 0;border-color:transparent ${palette.edge} transparent transparent;vertical-align:middle;"></span><span style="display:inline-block;max-width:16em;padding:8px 18px;background-color:${palette.fill};color:${palette.ink};font-size:28px;font-weight:800;line-height:1.35;vertical-align:middle;text-align:center;">${html}</span><span style="display:inline-block;width:0;height:0;border-style:solid;border-width:26px 0 26px 14px;border-color:transparent transparent transparent ${palette.edge};vertical-align:middle;"></span></span><span style="display:block;font-size:0;line-height:0;text-align:center;"><span style="display:inline-block;width:0;height:0;border-style:solid;border-width:0 12px 10px 0;border-color:transparent ${palette.edge} transparent transparent;vertical-align:top;"></span><span style="display:inline-block;width:40px;height:10px;background-color:${palette.edge};vertical-align:top;"></span><span style="display:inline-block;width:0;height:0;border-style:solid;border-width:10px 12px 0 0;border-color:${palette.edge} transparent transparent transparent;vertical-align:top;"></span></span>`;
}

function islandDividerHtml(kind, inline) {
  if (!inline) {
    if (kind === "hairline") return `<span class="ac-divider-rule ac-divider-rule-hairline"></span>`;
    if (kind === "dash") return `<span class="ac-divider-rule ac-divider-rule-dash"></span>`;
    if (kind === "wave") return `<span class="ac-divider-wave">～～～～～～～～</span>`;
    if (kind === "squiggle") return `<span class="ac-divider-squiggle"></span>`;
    return `<span class="ac-divider-rule ac-divider-rule-thin"></span>`;
  }
  if (kind === "hairline") return `<span style="display:block;height:0;border-top:1px dashed #e6dfd2;font-size:0;line-height:0;"></span>`;
  if (kind === "dash") return `<span style="display:block;height:0;border-top:2px dashed #9f927d;font-size:0;line-height:0;"></span>`;
  if (kind === "wave") return `<span style="display:block;color:#f5c31c;font-size:20px;font-weight:700;line-height:1;letter-spacing:2px;text-align:center;">～～～～～～～～</span>`;
  if (kind === "squiggle") return `<span style="display:block;width:120px;height:14px;margin:0 auto;border-bottom:3px solid #19c8b9;border-radius:0 0 80px 80px;font-size:0;line-height:0;"></span>`;
  return `<span style="display:block;height:0;border-top:1px solid #dcd8d1;font-size:0;line-height:0;"></span>`;
}

function islandCopySurfaceStyle(className, role) {
  const surface = islandSurface(className);
  const typeSize = `color:#794f27;font-size:${Math.max(12, state.fontSize - 1)}px;line-height:${state.lineHeight};text-align:left;`;
  if (surface.kind === "callout") {
    const tone = surface.tone === "warn"
      ? { edge: "#f5c31c", bg: "#fdf6d9" }
      : surface.tone === "ok"
        ? { edge: "#6fba2c", bg: "#f5fae9" }
        : { edge: "#19c8b9", bg: "#ecf9f6" };
    return `margin:18px 0 22px;padding:12px 16px 14px 14px;border:2px solid ${tone.edge};border-left-width:6px;border-radius:16px;background-color:${tone.bg};${typeSize}`;
  }
  const bg = surface.color ? islandPalette(surface.color).soft : (role === "quote" ? "#f8f8f0" : "#f0e8d8");
  const borderStyle = surface.dashed ? "dashed" : "solid";
  return `margin:18px 0 22px;padding:${state.cardPadding}px;border:2px ${borderStyle} #e8e2d6;border-radius:24px;background-color:${bg};box-shadow:0 3px 10px 0 rgba(61,52,40,0.1);${typeSize}`;
}

function renderHeadingBlock(item, index, editable, textureSection = 0) {
  const level = Math.min(6, Math.max(2, Number(item.level) || 2));
  const idx = blockIndexAttr(item, index);
  if (state.theme === "island") {
    const decor = islandHeadingDecor(item);
    const inner = islandShapeHtml(decor.shape, decor.color, inlineMarkdown(item.text), false, editable === "true");
    return `<h3 class="section-title level-${level} ac-title ac-title-${decor.shape} ac-${decor.color}" data-type="heading" data-level="${level}" ${idx} contenteditable="false">${inner}</h3>`;
  }
  if (isTextureTheme() && level === 2) return renderTextureHeading(item, idx, editable, String(textureSection).padStart(2, "0"));
  if (isTextureTheme() && level === 3) return renderTextureSubheading(item, idx, editable);
  const kind = state.headingStyle || "bar";
  const parts = splitHeadingCaption(item.text);
  const sub = parts.sub || "SECTION";
  const subAttr = ` data-sub="${escapeHtml(sub)}"`;

  if (level === 2 && ATLAS_HEADING_STYLES.includes(kind)) return renderAtlasHeading(item, idx, editable, kind, parts);

  if (level === 2 && kind === "poster") {
    const shown = `${parts.title}${parts.title.endsWith("#") ? "" : "#"}`;
    return `<h3 class="section-title level-2" data-type="heading" data-level="2" ${idx}${subAttr} contenteditable="${editable}">${inlineMarkdown(shown)}</h3>`;
  }
  if (level === 2 && kind === "panel") {
    return `<h3 class="section-title level-2 heading-panel" data-type="heading" data-level="2" ${idx}${subAttr} contenteditable="false"><span class="heading-panel-body"><span class="heading-panel-main" contenteditable="${editable}">${inlineMarkdown(parts.title)}</span><span class="heading-panel-sub" contenteditable="${editable}">${escapeHtml(sub)}</span></span></h3>`;
  }
  if (level === 2 && kind === "oval") {
    return `<h3 class="section-title level-2 heading-oval" data-type="heading" data-level="2" ${idx} contenteditable="false"><span class="heading-oval-badge" aria-hidden="true"><span class="heading-oval-num"></span></span><span class="heading-oval-text" contenteditable="${editable}">${inlineMarkdown(parts.title)}</span></h3>`;
  }
  return `<h3 class="section-title level-${level}" data-type="heading" data-level="${level}" ${idx} contenteditable="${editable}">${inlineMarkdown(item.text)}</h3>`;
}

function renderListMarkup(nodes, ordered, { root = false, idx = "", editable = "true", tags = null } = {}) {
  const tag = ordered ? "ol" : "ul";
  const rootAttr = root ? ` data-type="list" ${idx}` : "";
  const body = (nodes || []).map((node) => {
    const nested = groupListChildren(node.children).map((group) => renderListMarkup(group.nodes, group.ordered, { editable, tags })).join("");
    const marked = islandMarkedText(node.text, tags);
    const html = islandFillTags(inlineMarkdown(marked.text), marked.slots, false);
    if (nested) {
      return `<li><span class="list-item-text" contenteditable="${editable}">${html}</span>${nested}</li>`;
    }
    return `<li contenteditable="${editable}">${html}</li>`;
  }).join("");
  return `<${tag} class="article-list" data-ordered="${ordered ? "true" : "false"}"${rootAttr}>${body}</${tag}>`;
}

function renderTableMarkup(item, idx, editable) {
  const headers = item.headers || [];
  const aligns = item.aligns || [];
  const head = headers.map((cell, cellIndex) => {
    const textAlign = aligns[cellIndex] === "center" || aligns[cellIndex] === "right" ? aligns[cellIndex] : "left";
    return `<th contenteditable="${editable}" style="text-align:${textAlign}">${inlineMarkdown(cell)}</th>`;
  }).join("");
  const body = (item.rows || []).map((row) => `<tr>${(row || []).map((cell, cellIndex) => {
    const textAlign = aligns[cellIndex] === "center" || aligns[cellIndex] === "right" ? aligns[cellIndex] : "left";
    return `<td contenteditable="${editable}" style="text-align:${textAlign}">${inlineMarkdown(cell)}</td>`;
  }).join("")}</tr>`).join("");
  return `<table class="article-table" data-type="table" ${idx}><thead><tr>${head}</tr></thead>${body ? `<tbody>${body}</tbody>` : ""}</table>`;
}

function syncPreviewEmpty(isEmpty) {
  previewStage?.classList.toggle("is-source-empty", isEmpty);
  const empty = document.querySelector("#previewEmpty");
  if (empty) empty.hidden = !isEmpty;
}

function sampleTryRecord() {
  const sample = window.YOOCO_SAMPLE_TRY;
  if (!sample || typeof sample.source !== "string" || typeof sample.html !== "string" || !sample.html.trim()) return null;
  return sample;
}

function isSampleTrySource() {
  const sample = sampleTryRecord();
  return Boolean(sample && articleSource.trim() === sample.source.trim());
}

function sampleTryCanStayStatic() {
  if (state.showSignature || state.theme === "island") return false;
  return ["bar", "line", "index", "block"].includes(state.headingStyle || "bar");
}

function paintArticleTitle(titleText, titleClass) {
  if (!articleTitle) return;
  const text = String(titleText || "").trim();
  articleTitle.className = "";
  articleTitle.hidden = !text;
  if (!text) {
    articleTitle.textContent = "";
    articleTitle.contentEditable = "false";
    articleTitle.setAttribute("aria-hidden", "true");
    return;
  }
  articleTitle.removeAttribute("aria-hidden");
  if (state.theme === "island") {
    const decor = islandDecor(titleClass, "ribbon");
    articleTitle.className = `ac-title ac-title-ribbon ac-${decor.color}`;
    articleTitle.contentEditable = "false";
    articleTitle.innerHTML = islandShapeHtml("ribbon", decor.color, escapeHtml(text), false, true);
    return;
  }
  articleTitle.textContent = text;
  articleTitle.contentEditable = "true";
}

function paintSampleTry() {
  const sample = sampleTryRecord();
  syncPreviewEmpty(false);
  const titleText = String(sample?.title || "").trim();
  paintArticleTitle(titleText, "");
  if (articleBody) articleBody.innerHTML = sample.html;
  mountSlashSlot();
}

function loadSampleTry() {
  const sample = sampleTryRecord();
  if (!sample) {
    setFeedback("示例暂时打不开。");
    return;
  }
  // 只填原文并展示预制 HTML，不请求 /api/normalize，不计积分，不写历史。
  const stayStatic = sampleTryCanStayStatic();
  sampleStaticActive = stayStatic;
  if (previewSyncTimer) {
    window.clearTimeout(previewSyncTimer);
    previewSyncTimer = 0;
  }
  articleTitleOverride = "";
  blockTypeOverrides = {};
  clearBlockStyles();
  lastAiResult = null;
  articleSource = sample.source.trim();
  if (articleInput) articleInput.value = articleSource;
  persistArticleSource();
  showOptimizeHint("");
  selectEditorView(0);
  render({ keepSample: stayStatic });
  setStatus("示例文章 · 不计积分");
  setFeedback("");
}

function mountSlashSlot() {
  if (!articleBody || !articleSource.trim()) return;
  if (articleBody.querySelector("[data-slash-slot]")) return;
  const slot = document.createElement("p");
  slot.className = "slash-slot is-blank";
  slot.dataset.slashSlot = "1";
  slot.contentEditable = "true";
  slot.spellcheck = false;
  slot.setAttribute("data-placeholder", "空行敲 / 插入");
  slot.setAttribute("aria-label", "空行，敲斜杠插入排版块");
  articleBody.append(slot);
}

function renderMediaGridBlock(item, idx) {
  const url = safeImageUrl(item.url);
  const alt = String(item.alt || "").trim();
  const text = String(item.text || "");
  const textClass = text.trim() ? "smart-grid-copy" : "smart-grid-copy is-empty";
  let figure = `<button type="button" class="smart-grid-empty" data-media-action="pick">点这里放图</button>`;
  if (url) {
    figure = `<img class="smart-grid-img" src="${escapeHtml(url)}" alt="${escapeHtml(alt || "配图")}" />`;
  } else if (alt) {
    figure = `<div class="fake-image smart-grid-photo" data-media-alt contenteditable="true">${escapeHtml(alt)}</div>`;
  }
  const swap = url || alt ? `<button type="button" class="smart-grid-swap" data-media-action="pick">换图</button>` : "";
  return `<section class="smart-grid smart-grid-media" data-type="mediaGrid" data-url="${escapeHtml(url)}" ${idx} contenteditable="false"><div class="smart-grid-figure">${figure}${swap}</div><p class="${textClass}" data-media-text data-placeholder="在这里写说明" contenteditable="true">${text.trim() ? inlineMarkdown(text) : ""}</p></section>`;
}

function renderPointGridBlock(item, idx) {
  const cells = (item.items || []).slice(0, 3);
  while (cells.length < 3) cells.push({ title: "", text: "" });
  const html = cells.map((cell) => {
    const title = String(cell.title || "").trim();
    const text = String(cell.text || "").trim();
    const empty = title || text ? "" : " is-empty";
    return `<div class="smart-grid-point${empty}" data-point-cell><p class="smart-grid-point-title" data-point-title data-placeholder="小标题" contenteditable="true">${title ? inlineMarkdown(title) : ""}</p><p class="smart-grid-point-body" data-point-body data-placeholder="一两句说明" contenteditable="true">${text ? inlineMarkdown(text) : ""}</p></div>`;
  }).join("");
  return `<section class="smart-grid smart-grid-points" data-type="pointGrid" ${idx} contenteditable="false">${html}</section>`;
}

function emojiDividerText(text) {
  const raw = String(text || "").trim();
  if (typeof globalThis.isEmojiRuleLine === "function" && globalThis.isEmojiRuleLine(raw)) return raw;
  return "✦──────✦";
}

function dividerDoodleLook(item) {
  const api = globalThis.YoocoDoodleDivider;
  if (!api) return "";
  return api.doodleStyle(item?.doodle) || api.doodleStyle(state.dividerStyle);
}

function renderDoodleDivider(item, look, idx) {
  const api = globalThis.YoocoDoodleDivider;
  const img = api.doodlePreviewInner(look, isDarkCopyPage());
  const pinned = api.doodleStyle(item?.doodle);
  const data = pinned ? ` data-doodle="${pinned}"` : "";
  if (state.theme === "island" && !pinned) {
    const kind = islandDividerKind(item.className);
    return `<div class="article-divider doodle-divider ac-divider ac-divider-${kind}" data-type="divider" role="separator"${data} ${idx} contenteditable="false">${img}</div>`;
  }
  if (state.theme === "emoji" && !pinned) {
    const rule = escapeHtml(emojiDividerText(item.text));
    return `<p class="emoji-rule doodle-divider" data-type="divider" role="separator"${data} ${idx} contenteditable="false">${img}<span class="doodle-source">${rule}</span></p>`;
  }
  return `<div class="article-divider doodle-divider" data-type="divider" role="separator"${data} ${idx} contenteditable="false">${img}</div>`;
}

function renderBody() {
  settleNormalizeRain();
  if (sampleStaticActive && isSampleTrySource()) {
    paintSampleTry();
    finishBlockStyles();
    return;
  }
  sampleStaticActive = false;
  const model = getArticleModel();
  if (model.isSample) {
    if (articleBody) articleBody.innerHTML = "";
    paintArticleTitle("", "");
    syncPreviewEmpty(true);
    hideBlockStylePanel(true);
    return;
  }
  syncPreviewEmpty(false);
  const editable = "true";
  let textureSection = 0;
  let parts = model.blocks.map((item, index) => {
    const idx = blockIndexAttr(item, index);
    if (item.type === "lead") return `<p class="lead" data-type="lead" ${idx} contenteditable="${editable}">${inlineMarkdown(item.text)}</p>`;
    if (item.type === "highlight" && state.styleVariant === "deep-night") return `<p class="highlight-line" data-type="highlight" ${idx} contenteditable="${editable}"><mark>${item.text}</mark></p>`;
    if (item.type === "heading") {
      const level = Math.min(6, Math.max(2, Number(item.level) || 2));
      if (isTextureTheme() && level === 2) textureSection += 1;
      return renderHeadingBlock(item, index, editable, textureSection);
    }
    if (item.type === "quote") {
      if (state.showQuote && isTextureTheme()) return renderTextureQuote(item, idx, editable);
      const quotePool = (item.tags || []).map((tag) => ({ ...tag }));
      const quoteMarked = islandMarkedText(item.text, quotePool);
      const quoteHtml = islandFillTags(inlineMarkdown(quoteMarked.text), quoteMarked.slots, false);
      const quoteClass = state.theme === "island" ? islandBlockClass("quote-card", item.className) : "quote-card";
      if (state.showQuote) return `<aside class="${quoteClass}" data-type="quote" ${idx} contenteditable="false"><strong contenteditable="${editable}">${escapeHtml(item.title || "引用")}</strong><span class="block-text" contenteditable="${editable}">${quoteHtml}</span></aside>`;
      return `<p class="plain-quote" data-type="quote" ${idx} contenteditable="false"><span class="block-text" contenteditable="${editable}">${quoteHtml}</span></p>`;
    }
    if (item.type === "card") {
      const cardPool = (item.tags || []).map((tag) => ({ ...tag }));
      const cardMarked = islandMarkedText(item.text, cardPool);
      const cardHtml = islandFillTags(inlineMarkdown(cardMarked.text), cardMarked.slots, false);
      const cardClass = state.theme === "island" ? islandBlockClass("content-card", item.className) : "content-card";
      return `<aside class="${cardClass}" data-type="card" ${idx} contenteditable="false"><strong contenteditable="${editable}">${escapeHtml(item.title || "重点提示")}</strong><span class="block-text" contenteditable="${editable}">${cardHtml}</span></aside>`;
    }
    if (item.type === "highlightBox") return `<aside class="content-card highlight-box" data-type="highlightBox" ${idx} contenteditable="false"><strong contenteditable="${editable}">${escapeHtml(item.title || "重点")}</strong><span class="block-text" contenteditable="${editable}">${inlineMarkdown(item.text)}</span></aside>`;
    if (item.type === "header") {
      const title = escapeHtml(item.title || "标题");
      const sub = escapeHtml(item.sub || "");
      return `<header class="article-masthead" data-type="header" ${idx} contenteditable="false"><h3 class="article-masthead-title" data-header-title contenteditable="${editable}">${title}</h3><p class="article-masthead-sub" data-header-sub data-placeholder="副题，不需要可留空" contenteditable="${editable}">${sub}</p><div class="fake-image article-masthead-slot" contenteditable="false">头图</div></header>`;
    }
    if (item.type === "mediaGrid") return renderMediaGridBlock(item, idx);
    if (item.type === "pointGrid") return renderPointGridBlock(item, idx);
    if (item.type === "steps") {
      const title = escapeHtml(item.title || "操作步骤");
      const rows = (item.items || []).map((entry, stepIndex) =>
        `<p class="steps-item" data-step="${stepIndex + 1}" contenteditable="${editable}"><span class="steps-index" contenteditable="false">${String(stepIndex + 1).padStart(2, "0")}</span><span class="steps-text">${inlineMarkdown(entry)}</span></p>`).join("");
      return `<section class="steps-block" data-type="steps" ${idx}><strong contenteditable="${editable}">${title}</strong><div class="steps-items">${rows}</div></section>`;
    }
    if (item.type === "stat") {
      const title = escapeHtml(item.title || "关键数据");
      const cells = (item.items || []).map((entry) =>
        `<div class="stat-item"><b contenteditable="${editable}">${escapeHtml(entry.value || "")}</b><span contenteditable="${editable}">${escapeHtml(entry.label || "")}</span></div>`).join("");
      return `<section class="stat-block" data-type="stat" ${idx}><strong contenteditable="${editable}">${title}</strong><div class="stat-grid">${cells}</div></section>`;
    }
    if (item.type === "divider" && state.showDivider) {
      const doodle = dividerDoodleLook(item);
      if (doodle) return renderDoodleDivider(item, doodle, idx);
      if (state.theme === "island") {
        const kind = islandDividerKind(item.className);
        return `<div class="article-divider ac-divider ac-divider-${kind}" data-type="divider" role="separator" ${idx}>${islandDividerHtml(kind, false)}</div>`;
      }
      if (state.theme === "emoji") {
        const rule = escapeHtml(emojiDividerText(item.text));
        return `<p class="emoji-rule" data-type="divider" ${idx} contenteditable="false">${rule}</p>`;
      }
      if (isTextureTheme()) return renderTextureDivider(idx);
      return `<div class="article-divider" data-type="divider" role="separator" ${idx} contenteditable="false"></div>`;
    }
    if (item.type === "image") {
      if (item.url) return `<figure class="article-image" data-type="image" data-url="${escapeHtml(item.url)}" ${idx}><img src="${escapeHtml(item.url)}" alt="${escapeHtml(item.alt)}" loading="lazy" /><figcaption contenteditable="${editable}">${escapeHtml(item.alt || "文章配图")}</figcaption></figure>`;
      if (state.showImage) return `<div class="fake-image" data-type="image" role="img" aria-label="文章配图占位" ${idx} contenteditable="${editable}">${escapeHtml(item.alt || "文章配图占位")}</div>`;
      return `<p class="image-note" data-type="image" ${idx} contenteditable="${editable}">[图片：${escapeHtml(item.alt || "文章配图")}]</p>`;
    }
    if (item.type === "list") {
      const listTags = (item.tags || []).map((tag) => ({ ...tag }));
      return renderListMarkup(nestListItems(item.items), Boolean(item.ordered), { root: true, idx, editable, tags: listTags });
    }
    if (item.type === "table") return renderTableMarkup(item, idx, editable);
    if (item.type === "code") return `<pre class="article-code" data-type="code" data-language="${escapeHtml(item.language || "code")}" ${idx}><code contenteditable="${editable}">${escapeHtml(item.text)}</code></pre>`;
    if (item.type === "blank") {
      return `<p class="slash-slot is-blank" data-slash-slot="1" data-blank="1" data-type="blank" ${idx} contenteditable="${editable}" spellcheck="false" data-placeholder="空行敲 / 插入" aria-label="空行，敲斜杠插入排版块"></p>`;
    }
    if (item.type === "paragraph") {
      const paragraphTags = (item.tags || []).map((tag) => ({ ...tag }));
      const marked = islandMarkedText(item.text, paragraphTags);
      return `<p data-type="paragraph" ${idx} contenteditable="${editable}">${islandFillTags(inlineMarkdown(marked.text), marked.slots, false)}</p>`;
    }
    return "";
  });
  // 精选主题：自动目录（取前 3 个二级标题，纯导航，不写回原文）。
  // 质感的二级标题已经有大编号，再叠这份目录会出现两套 01。
  if (isTheme() && !isTextureTheme()) {
    const tocItems = model.blocks
      .filter((block) => block.type === "heading" && Number(block.level || 2) === 2)
      .slice(0, 3);
    if (tocItems.length >= 2) {
      const tocHtml = `<section class="toc-card" data-type="toc" contenteditable="false"><p class="toc-title">本文脉络</p><div class="toc-list">${tocItems.map((block, tocIndex) =>
        `<p><b>${String(tocIndex + 1).padStart(2, "0")}</b><span>${escapeHtml(block.text)}</span></p>`).join("")}</div></section>`;
      const leadIndex = parts.findIndex((html) => html.includes('<p class="lead"'));
      parts.splice(leadIndex >= 0 ? leadIndex + 1 : 0, 0, tocHtml);
    }
    // 可选结尾签名区（默认关；内容可编辑，但不写回原文）。
    if (state.showSignature) {
      parts.push(`<section class="signature-card" data-type="signature" contenteditable="true"><p class="signature-name">—— {{作者名}}</p></section>`);
    }
  }
  articleBody.innerHTML = parts.join("");
  mountSlashSlot();
  const titleText = String(model.title || "").trim();
  paintArticleTitle(titleText, model.titleClass);
  finishBlockStyles();
}

function inlineNodeToMarkdown(node) {
  if (!node) return "";
  if (node.nodeType === 3) return node.textContent || "";
  if (node.nodeType !== 1) return "";
  const tag = node.tagName;
  if (tag === "BR") return "\n";
  const inner = [...node.childNodes].map(inlineNodeToMarkdown).join("");
  if (tag === "STRONG" || tag === "B") return `**${inner}**`;
  if (tag === "EM" || tag === "I") return `*${inner}*`;
  if (tag === "MARK") return `==${inner}==`;
  if (tag === "DEL" || tag === "S" || node.classList?.contains("inline-strike")) return `~~${inner}~~`;
  if (tag === "U" || node.classList?.contains("inline-underline")) return `++${inner}++`;
  if (node.classList?.contains("inline-wavy")) return `~${inner}~`;
  if (tag === "CODE") return `\`${inner}\``;
  if (tag === "IMG") {
    const src = pastedImageUrl(node.getAttribute("src") || node.getAttribute("data-src") || "");
    if (!src) return "";
    const alt = String(node.getAttribute("alt") || "文章配图").replace(/[\[\]]/g, "").replace(/\s+/g, " ").trim() || "文章配图";
    return `![${alt}](${src})`;
  }
  if (tag === "A") return `[${inner}](${node.getAttribute("href") || ""})`;
  if (node.classList?.contains("ac-tag")) {
    const face = node.classList.contains("ac-tag-outline")
      ? "outline"
      : node.classList.contains("ac-tag-dashed")
        ? "dashed"
        : node.classList.contains("ac-tag-solid")
          ? "solid"
          : node.classList.contains("ac-tag-soft")
            ? "soft"
            : "soft";
    const color = node.classList.contains("ac-yellow")
      ? "yellow"
      : node.classList.contains("ac-peach")
        ? "peach"
        : node.classList.contains("ac-brown")
          ? "brown"
          : "green";
    const word = inner.replace(/\s+/g, "");
    return word ? `[[ac-tag ${face} ${color}:${word}]]` : "";
  }
  return inner;
}

function serializeListElement(el, depth = 0) {
  const ordered = el.dataset.ordered === "true" || el.tagName === "OL";
  const items = [...el.children].filter((node) => node.tagName === "LI");
  return items.map((li, index) => {
    const nested = [...li.children].filter((node) => node.tagName === "UL" || node.tagName === "OL");
    const clone = li.cloneNode(true);
    [...clone.children].forEach((node) => {
      if (node.tagName === "UL" || node.tagName === "OL") node.remove();
    });
    const text = inlineNodeToMarkdown(clone).replace(/\u00a0/g, " ").trim();
    const indent = "  ".repeat(depth);
    const marker = ordered ? `${index + 1}.` : "-";
    const lines = [`${indent}${marker} ${text}`];
    nested.forEach((list) => {
      const child = serializeListElement(list, depth + 1);
      if (child) lines.push(child);
    });
    return lines.join("\n");
  }).join("\n");
}

function serializeTableElement(el) {
  const rows = [...el.querySelectorAll("tr")];
  if (!rows.length) return "";
  const cellsOf = (row) => [...row.children]
    .filter((cell) => cell.tagName === "TH" || cell.tagName === "TD")
    .map((cell) => inlineNodeToMarkdown(cell).replace(/\u00a0/g, " ").trim().replace(/\|/g, "\\|"));
  const header = cellsOf(rows[0]);
  if (header.length < 2) return "";
  const separator = header.map((_, index) => {
    const sample = rows[0].children[index];
    const align = sample?.style?.textAlign || "";
    if (align === "center") return ":---:";
    if (align === "right") return "---:";
    return "---";
  });
  const body = rows.slice(1).map((row) => {
    const cells = cellsOf(row);
    while (cells.length < header.length) cells.push("");
    return `| ${cells.slice(0, header.length).join(" | ")} |`;
  });
  return [`| ${header.join(" | ")} |`, `| ${separator.join(" | ")} |`, ...body].join("\n");
}

function serializePreviewToMarkdown(replaceEl, replacement) {
  const htmlToMd = (node) => inlineNodeToMarkdown(node).replace(/\u00a0/g, " ").trim();
  const parts = [];
  [...articleBody.children].forEach((el) => {
    if (el.dataset.blank || el.dataset.type === "blank") {
      const marker = globalThis.YoocoArticleGaps?.blankMarker() || "<br>";
      if (replaceEl && el === replaceEl) {
        if (replacement) parts.push(replacement);
        return;
      }
      const typed = (el.innerText || "").replace(/\u00a0/g, " ").replace(/\n/g, "").trim();
      const query = globalThis.YoocoSlashCards?.lineSlashQuery(typed);
      if (typed && query == null) parts.push(typed);
      else parts.push(marker);
      return;
    }
    if (el.dataset.transientEmpty) {
      const typed = htmlToMd(el);
      if (typed) parts.push(typed);
      return;
    }
    if (el.dataset.slashSlot) return;
    if (replaceEl && el === replaceEl) {
      if (replacement) parts.push(replacement);
      return;
    }
    const type = el.dataset.type || "";
    // 目录与签名是精选主题的派生装饰，不写回原文。
    if (type === "toc" || type === "signature") return;
    if (type === "heading") {
      const level = Math.min(6, Math.max(2, Number(el.dataset.level) || 2));
      const islandLabel = el.querySelector(".ac-ribbon-label, .ac-layer-label, .ac-tab-label");
      if (islandLabel) {
        const shape = el.classList.contains("ac-title-tab")
          ? "ac-title-tab"
          : el.classList.contains("ac-title-ribbon")
            ? "ac-title-ribbon"
            : "ac-title-layer";
        const color = el.classList.contains("ac-yellow")
          ? "ac-yellow"
          : el.classList.contains("ac-peach")
            ? "ac-peach"
            : el.classList.contains("ac-brown")
              ? "ac-brown"
              : "ac-green";
        parts.push(`${"#".repeat(level)} {ac-title ${shape} ${color}} ${htmlToMd(islandLabel)}`);
        return;
      }
      const textureTitle = el.querySelector(".texture-title");
      if (textureTitle) {
        let text = htmlToMd(textureTitle);
        const kicker = (el.querySelector(".texture-kicker") ? htmlToMd(el.querySelector(".texture-kicker")) : "").trim();
        if (kicker) text = `${text} | ${kicker}`;
        parts.push(`${"#".repeat(level)} ${text}`);
        return;
      }
      const main = el.querySelector(".heading-panel-main, .heading-oval-text, .heading-atlas-main");
      const sub = el.querySelector(".heading-panel-sub, .heading-atlas-sub");
      let text;
      if (main) {
        text = htmlToMd(main);
        const subText = (sub ? htmlToMd(sub) : "").trim();
        if (subText) text = `${text} | ${subText}`;
      } else {
        text = htmlToMd(el).replace(/#+\s*$/, "").trim();
        const dataSub = (el.getAttribute("data-sub") || "").trim();
        if (dataSub && dataSub !== "SECTION" && state.headingStyle === "poster") {
          text = `${text} | ${dataSub}`;
        }
      }
      parts.push(`${"#".repeat(level)} ${text}`);
      return;
    }
    if (type === "quote") {
      if (el.classList.contains("texture-quote")) {
        const text = htmlToMd(el.querySelector(".texture-quote-text") || el);
        const source = (el.querySelector(".texture-quote-source")?.textContent || "").replace(/\u00a0/g, " ").trim();
        parts.push(source ? `> **${source}**：${text}` : `> ${text}`);
        return;
      }
      const title = el.querySelector("strong")?.textContent.trim() || "引用";
      const clone = el.cloneNode(true);
      clone.querySelector("strong")?.remove();
      const quoteMark = islandMarkdownClass(el.className);
      parts.push(`> **${title}**${quoteMark ? ` {${quoteMark}}` : ""}：${htmlToMd(clone)}`);
      return;
    }
    if (type === "card") {
      const title = el.querySelector("strong")?.textContent.trim() || "重点提示";
      const clone = el.cloneNode(true);
      clone.querySelector("strong")?.remove();
      const cardMark = islandMarkdownClass(el.className);
      parts.push(`:::card ${title}${cardMark ? ` {${cardMark}}` : ""}\n${htmlToMd(clone)}\n:::`);
      return;
    }
    if (type === "highlightBox") {
      const title = el.querySelector("strong")?.textContent.trim() || "重点";
      const clone = el.cloneNode(true);
      clone.querySelector("strong")?.remove();
      parts.push(`:::highlight ${title}\n${htmlToMd(clone)}\n:::`);
      return;
    }
    if (type === "header") {
      const title = (el.querySelector("[data-header-title]")?.innerText || "标题").replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim() || "标题";
      const sub = (el.querySelector("[data-header-sub]")?.innerText || "").replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim();
      parts.push(sub ? `:::header\n${title}\n${sub}\n:::` : `:::header\n${title}\n:::`);
      return;
    }
    if (type === "mediaGrid" && globalThis.YoocoSlashCards) {
      const alt = (el.querySelector("[data-media-alt]")?.innerText || el.querySelector("img")?.getAttribute("alt") || "").replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim();
      const url = el.dataset.url || "";
      const textNode = el.querySelector("[data-media-text]");
      const text = textNode ? inlineNodeToMarkdown(textNode).replace(/\u00a0/g, " ").trim() : "";
      parts.push(globalThis.YoocoSlashCards.mediaMarkdown({ alt, url, text }));
      return;
    }
    if (type === "pointGrid" && globalThis.YoocoSlashCards) {
      const items = [...el.querySelectorAll("[data-point-cell]")].slice(0, 3).map((cell) => {
        const titleNode = cell.querySelector("[data-point-title]");
        const bodyNode = cell.querySelector("[data-point-body]");
        const title = titleNode ? inlineNodeToMarkdown(titleNode).replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim() : "";
        const text = bodyNode ? inlineNodeToMarkdown(bodyNode).replace(/\u00a0/g, " ").trim() : "";
        return { title, text };
      });
      parts.push(globalThis.YoocoSlashCards.pointsMarkdown(items));
      return;
    }
    if (type === "steps") {
      const title = el.querySelector(":scope > strong")?.textContent.trim() || "操作步骤";
      const items = [...el.querySelectorAll(".steps-item")].map((node) => {
        const textNode = node.querySelector(".steps-text");
        return htmlToMd(textNode || node);
      }).filter(Boolean);
      if (items.length) parts.push(`:::steps ${title}\n${items.map((item, index) => `${index + 1}. ${item}`).join("\n")}\n:::`);
      return;
    }
    if (type === "stat") {
      const title = el.querySelector(":scope > strong")?.textContent.trim() || "关键数据";
      const items = [...el.querySelectorAll(".stat-item")].map((node) => {
        const value = node.querySelector("b")?.textContent.trim() || "";
        const label = node.querySelector("span")?.textContent.trim() || "";
        return label ? `${value} | ${label}` : value;
      }).filter(Boolean);
      if (items.length) parts.push(`:::stat ${title}\n${items.join("\n")}\n:::`);
      return;
    }
    if (type === "divider") {
      const doodle = el.dataset.doodle;
      if (doodle === "coil" || doodle === "parallel" || doodle === "taper") {
        parts.push(`--- doodle-${doodle}`);
        return;
      }
      const text = el.textContent.replace(/\u00a0/g, " ").trim();
      if (state.theme === "emoji") {
        parts.push(emojiDividerText(text));
        return;
      }
      const kind = ["hairline", "dash", "wave", "squiggle"].find((name) => el.classList.contains(`ac-divider-${name}`));
      parts.push(typeof globalThis.isEmojiRuleLine === "function" && globalThis.isEmojiRuleLine(text) ? text : (kind ? `--- ac-divider-${kind}` : "---"));
      return;
    }
    if (type === "image") {
      const alt = el.querySelector("figcaption")?.textContent.trim() || htmlToMd(el).replace(/^\[图片：|\]$/g, "") || "文章配图";
      const url = el.dataset.url || el.querySelector("img")?.getAttribute("src") || "";
      parts.push(url ? `![${alt}](${url})` : `![${alt}]()`);
      return;
    }
    if (type === "list") {
      const markdown = serializeListElement(el);
      if (markdown) parts.push(markdown);
      return;
    }
    if (type === "table") {
      const markdown = serializeTableElement(el);
      if (markdown) parts.push(markdown);
      return;
    }
    if (type === "code") {
      const language = el.dataset.language || "";
      parts.push(`\`\`\`${language}\n${el.innerText.trim()}\n\`\`\``);
      return;
    }
    const text = htmlToMd(el);
    if (text) parts.push(text);
  });
  return parts.join("\n\n").trim();
}

function syncPreviewEdits() {
  articleTitleOverride = (articleTitle?.innerText || "").trim();
  const markdown = serializePreviewToMarkdown();
  articleSource = markdown;
  if (articleInput && document.activeElement !== articleInput) articleInput.value = markdown;
  persistArticleSource();
  setStatus("已在预览中修改文字");
}

function flushPendingPreviewEdits() {
  if (!previewSyncTimer) return;
  window.clearTimeout(previewSyncTimer);
  previewSyncTimer = 0;
  syncPreviewEdits();
}

function applyStyleVars() {
  articlePage.dataset.style = state.styleVariant || "standard";
  articlePage.style.setProperty("--text-color", state.textColor);
  articlePage.style.setProperty("--accent-color", state.accentColor);
  articlePage.style.setProperty("--card-color", state.cardColor);
  articlePage.style.setProperty("--quote-color", state.quoteColor || state.cardColor);
  articlePage.style.setProperty("--card-title-color", state.cardTitleColor || state.accentColor);
  articlePage.style.setProperty("--highlight-text-color", state.highlightTextColor || state.textColor);
  articlePage.style.setProperty("--link-color", state.linkColor || state.accentColor);
  articlePage.style.setProperty("--code-background", state.codeBackground || state.cardColor);
  articlePage.style.setProperty("--code-color", state.codeColor || state.textColor);
  articlePage.style.setProperty("--divider-color", state.dividerColor || state.accentColor);
  articlePage.style.setProperty("--muted-color", state.mutedColor || "#8e9389");
  articlePage.style.setProperty("--title-color", state.titleColor || state.textColor);
  articlePage.style.setProperty("--border-color", state.borderColor || "#dedfd8");
  articlePage.style.setProperty("--highlight-color", state.highlightColor || state.accentColor);
  articlePage.style.setProperty("--body-font", getFontStack(state.bodyFont));
  articlePage.style.setProperty("--heading-font", getFontStack(state.headingFont));
  articlePage.style.setProperty("--page-color", state.pageColor);
  articlePage.style.setProperty("--font-size", `${state.fontSize}px`);
  articlePage.style.setProperty("--line-height", state.lineHeight);
  articlePage.style.setProperty("--letter-spacing", `${state.letterSpacing}px`);
  articlePage.style.setProperty("--heading-letter-spacing", headingLetterSpacingCss());
  articlePage.style.setProperty("--paragraph-spacing", `${state.paragraphSpacing}px`);
  articlePage.style.setProperty("--text-align", wechatTextAlign(state.textAlign));
  articlePage.style.setProperty("--text-indent", `${state.textIndent}em`);
  articlePage.style.setProperty("--title-size", `${state.titleSize}px`);
  articlePage.style.setProperty("--heading-size", `${state.headingSize}px`);
  articlePage.style.setProperty("--subheading-size", `${state.subheadingSize}px`);
  articlePage.style.setProperty("--minor-heading-size", `${state.minorHeadingSize}px`);
  articlePage.style.setProperty("--heading-weight", state.headingWeight);
  articlePage.style.setProperty("--heading-line-height", state.headingLineHeight);
  articlePage.style.setProperty("--heading-before", `${state.headingSpacingBefore}px`);
  articlePage.style.setProperty("--heading-after", `${state.headingSpacingAfter}px`);
  articlePage.style.setProperty("--highlight-radius", `${state.highlightRadius}px`);
  articlePage.style.setProperty("--highlight-padding", `${state.highlightPadding}px`);
  articlePage.style.setProperty("--list-indent", `${state.listIndent}em`);
  articlePage.style.setProperty("--list-item-spacing", `${state.listItemSpacing}px`);
  articlePage.style.setProperty("--quote-title-size", `${state.quoteTitleSize}px`);
  articlePage.style.setProperty("--card-title-size", `${state.cardTitleSize}px`);
  articlePage.style.setProperty("--card-border-width", `${state.cardBorderWidth}px`);
  articlePage.style.setProperty("--divider-thickness", `${state.dividerThickness}px`);
  articlePage.style.setProperty("--divider-margin", `${state.dividerMargin}px`);
  articlePage.style.setProperty("--code-font-size", `${state.codeFontSize}px`);
  articlePage.style.setProperty("--code-line-height", state.codeLineHeight);
  articlePage.style.setProperty("--caption-size", `${state.captionSize}px`);
  articlePage.dataset.highlightStyle = state.highlightStyle || "background";
  articlePage.dataset.linkUnderline = String(Boolean(state.linkUnderline));
  articlePage.style.setProperty("--card-radius", `${state.cardRadius}px`);
  articlePage.style.setProperty("--card-padding", `${state.cardPadding}px`);
  articlePage.style.setProperty("--image-radius", `${state.imageRadius}px`);
  articlePage.style.setProperty("--content-width", `${state.contentWidth}px`);
  previewStage?.style.setProperty("--workspace-text-width", `${state.contentWidth}px`);
  articlePage.dataset.headingStyle = state.headingStyle || "bar";
  articlePage.dataset.cardStyle = state.cardStyle || "border";
  articlePage.dataset.listStyle = state.listStyle || "dot";
  articlePage.dataset.dividerStyle = state.dividerStyle || "line";
  syncDividerStyleUI();
  if (isTheme()) articlePage.dataset.theme = state.theme;
  else delete articlePage.dataset.theme;
  if (isHardEdgeTheme(state.theme)) articlePage.dataset.hardEdge = "1";
  else delete articlePage.dataset.hardEdge;
  articlePage.style.backgroundColor = state.pageColor;
  previewStage?.style.setProperty("--preview-page-color", state.pageColor);
  articleBody.style.maxWidth = `${state.contentWidth}px`;
  updateOutputs();
  updateCompliancePanel();
  const currentTemplate = { type: "universal", name: isTheme()
    ? `精选主题 · ${THEMES[state.theme].label}`
    : `${MOODS[currentMood].label} · ${SKINS[currentSkin].label}`, params: getTemplateParams() };
  if (tokenPreview) tokenPreview.textContent = JSON.stringify(lastAiResult ? { ...lastAiResult, template: { ...lastAiResult.template, ...currentTemplate } } : { version: 2, template: currentTemplate }, null, 2);
  localStorage.setItem("wechat-style-lab-config", JSON.stringify(state));
  localStorage.setItem("yooco-style-mood", JSON.stringify({ mood: currentMood, skin: currentSkin }));
}

function render(options = {}) {
  if (!options.keepSample) sampleStaticActive = false;
  applyStyleVars();
  if (options.body !== false) {
    renderBody();
    renderStructureEditor();
  }
}

function applyMarksToMarkdown(text, marks) {
  let output = String(text || "").trim();
  if (!Array.isArray(marks)) return output;
  marks.forEach((mark) => {
    if (!mark?.text || !["bold", "highlight"].includes(mark.type)) return;
    const index = output.indexOf(mark.text);
    if (index < 0) return;
    const formatted = mark.type === "bold" ? `**${mark.text}**` : `==${mark.text}==`;
    output = `${output.slice(0, index)}${formatted}${output.slice(index + mark.text.length)}`;
  });
  return output;
}

function fallbackTableMarkdown(block) {
  const headers = Array.isArray(block?.headers) ? block.headers : [];
  if (headers.length < 2) return "";
  const line = (cells) => `| ${cells.map((cell) => String(cell ?? "").replace(/\|/g, "\\|")).join(" | ")} |`;
  const aligns = Array.isArray(block?.aligns) ? block.aligns : [];
  const separator = headers.map((_, index) => (aligns[index] === "center" ? ":---:" : aligns[index] === "right" ? "---:" : "---"));
  const rows = (Array.isArray(block?.rows) ? block.rows : []).map((row) => {
    const cells = (Array.isArray(row) ? row : []).slice(0, headers.length);
    while (cells.length < headers.length) cells.push("");
    return line(cells);
  });
  return [line(headers), line(separator), ...rows].join("\n");
}

function structuredDocumentToMarkdown(document) {
  if (!document || !Array.isArray(document.blocks)) return "";
  const lines = [];
  const title = String(document.title || "").trim();
  if (title) {
    const decor = String(document.decor || "").trim();
    const prefix = /^ac-title\s+ac-title-ribbon(?:\s+ac-(?:green|yellow|peach|brown))?$/.test(decor) ? `{${decor}} ` : "";
    lines.push(`# ${prefix}${title}`);
  }
  document.blocks.forEach((block) => {
    const type = block?.type;
    if (type === "divider") {
      const text = String(block.text || "").trim();
      const doodle = globalThis.YoocoDoodleDivider?.doodleStyle(block.doodle);
      if (doodle) {
        lines.push(`--- doodle-${doodle}`);
        return;
      }
      if (state.theme === "emoji") {
        lines.push(emojiDividerText(text));
        return;
      }
      const kind = String(block.className || "").match(/ac-divider-(hairline|dash|wave|squiggle)/);
      lines.push(typeof globalThis.isEmojiRuleLine === "function" && globalThis.isEmojiRuleLine(text) ? text : (kind ? `--- ac-divider-${kind[1]}` : "---"));
      return;
    }
    if (type === "image") {
      const url = safeImageUrl(block.url);
      const alt = String(block.alt || block.placementHint || "文章配图").replace(/[\[\]]/g, "");
      lines.push(`![${alt}](${url})`);
      return;
    }
    if (type === "table") {
      const markdown = globalThis.YoocoArticleTable?.tableBlockToMarkdown(block) || fallbackTableMarkdown(block);
      if (markdown) lines.push(markdown);
      return;
    }
    if (type === "list" && Array.isArray(block.items)) {
      const tags = (block.tags || []).slice();
      let rootIndex = 0;
      const list = block.items.map((item) => {
        const raw = typeof item === "string" ? item : String(item?.text || "");
        const depth = item && typeof item === "object" ? Math.max(0, Number(item.depth) || 0) : 0;
        const nested = depth > 0 || /^\s{2,}/.test(raw);
        const body = embedIslandTags(raw.trim().replace(/^(?:[-*+]|\d+[.)])\s+/, ""), tags);
        if (!body) return "";
        if (nested) return `  - ${body}`;
        rootIndex += 1;
        return `${block.ordered ? `${rootIndex}. ` : "- "}${body}`;
      }).filter(Boolean);
      if (list.length) lines.push(list.join("\n"));
      return;
    }
    if (type === "steps" && Array.isArray(block.items)) {
      const items = block.items.map((item) => String(item || "").trim()).filter(Boolean);
      if (items.length) {
        lines.push(`:::steps ${String(block.title || "操作步骤").trim()}\n${items.map((item, index) => `${index + 1}. ${item}`).join("\n")}\n:::`);
      }
      return;
    }
    if (type === "stat" && Array.isArray(block.items)) {
      const items = block.items.map((item) => {
        if (item && typeof item === "object") {
          const value = String(item.value || "").trim();
          const label = String(item.label || "").trim();
          return label ? `${value} | ${label}` : value;
        }
        return String(item || "").trim();
      }).filter(Boolean);
      if (items.length) lines.push(`:::stat ${String(block.title || "关键数据").trim()}\n${items.join("\n")}\n:::`);
      return;
    }
    const tags = (block.tags || []).slice();
    const text = embedIslandTags(applyMarksToMarkdown(block?.text, block?.marks), tags);
    if (!text) return;
    if (type === "heading") {
      const level = Math.min(6, Math.max(2, Number(block.level) || 2));
      const decor = String(block.className || "").trim();
      const prefix = /^ac-title\s+ac-title-(?:ribbon|layer|tab)(?:\s+ac-(?:green|yellow|peach|brown))?$/.test(decor) ? `{${decor}} ` : "";
      lines.push(`${"#".repeat(level)} ${prefix}${text}`);
    } else if (type === "quote") {
      const quoteTitle = String(block.title || "").trim();
      const generic = !quoteTitle || quoteTitle === "引用" || quoteTitle === "金句";
      const quoteMark = islandMarkdownClass(block.className);
      if (state.theme === "texture" && generic) lines.push(`> ${text}`);
      else lines.push(`> **${quoteTitle || "引用"}**${quoteMark ? ` {${quoteMark}}` : ""}：${text}`);
    } else if (type === "card") {
      const cardMark = islandMarkdownClass(block.className);
      lines.push(`:::card ${String(block.title || "重点提示").trim()}${cardMark ? ` {${cardMark}}` : ""}\n${text}\n:::`);
    } else if (type === "code") {
      lines.push(`\`\`\`${String(block.language || "").trim()}\n${block.text}\n\`\`\``);
    } else {
      lines.push(text);
    }
  });
  return lines.join("\n\n").trim();
}

function nextNormalizeAssignment() {
  if (styleTouched) {
    const theme = THEMES[state.theme] ? state.theme : "classic";
    if (theme === "classic") return { mode: "fixed", theme, mood: currentMood, skin: currentSkin };
    return { mode: "fixed", theme };
  }
  if (awaitingContentPick) return { mode: "choose" };
  const pool = typeof THEME_IDS !== "undefined"
    ? THEME_IDS
    : ["fresh", "mono", "serene", "stub", "editorial", "nocturne", "citrus", "playful", "grunge", "flat", "newsprint", "bauhaus", "emoji", "texture", "island", "business", "classic"];
  const theme = pool[Math.floor(Math.random() * pool.length)];
  return { mode: "fixed", theme };
}

function applyAiLook(aiParams, assignment) {
  if (styleTouched) return;
  const vibe = state.vibe;
  const requested = assignment?.mode === "fixed" ? assignment.theme : "";
  const aiTheme = THEMES[aiParams.theme] ? aiParams.theme : "";
  const theme = requested && requested !== "classic" ? requested : (!requested ? aiTheme : "");
  if (theme) {
    Object.assign(state, buildThemeState(theme));
    if (aiParams.articleType && aiParams.articleType !== "auto") state.articleType = aiParams.articleType;
    restoreVibeAfterTheme(vibe);
    return;
  }
  state.theme = "classic";
  const lockedSkin = assignment?.skin && SKINS[assignment.skin] ? assignment.skin : "";
  const aiSkin = lockedSkin || (SKINS[aiParams.skin] ? aiParams.skin : "");
  const aiMood = MOODS[assignment?.mood] ? assignment.mood : (MOODS[aiParams.mood] ? aiParams.mood : "");
  const skin = aiSkin || (aiMood ? MOODS[aiMood].skins[0] : "");
  if (skin) {
    currentSkin = skin;
    currentMood = skinMood(skin);
    Object.assign(state, buildSkinState(skin));
  }
  if (aiParams.articleType && aiParams.articleType !== "auto") state.articleType = aiParams.articleType;
  state.theme = "classic";
  state.styleVariant = SKINS[currentSkin]?.styleVariant || "standard";
  state.mutedColor = SKINS[currentSkin]?.mutedColor || state.mutedColor;
  state.titleColor = SKINS[currentSkin]?.titleColor || state.textColor;
  state.borderColor = SKINS[currentSkin]?.borderColor || "#dedfd8";
  restoreVibeAfterTheme(vibe);
}

const NORMALIZE_ERROR_FALLBACK = "网络异常，请再试一次！";
const NORMALIZE_PLAIN_MESSAGES = new Set([
  "网络异常，请再试一次！",
  "您的文章可能过长了，缩短一点再试一次吧！",
  "网站处理业务过多，请再试一次！",
]);

function formatNormalizeError(payload) {
  const code = typeof payload?.error?.code === "string" ? payload.error.code.trim() : "";
  const message = typeof payload?.error?.message === "string" ? payload.error.message.trim() : "";
  if (message && (NORMALIZE_PLAIN_MESSAGES.has(message) || code.startsWith("DEEPSEEK_"))) return message;
  if (code && message) return `${code}：${message}`;
  if (message) return message;
  if (code.startsWith("DEEPSEEK_")) return NORMALIZE_ERROR_FALLBACK;
  if (code) return `${code}：${NORMALIZE_ERROR_FALLBACK}`;
  return NORMALIZE_ERROR_FALLBACK;
}

let groundAiDocumentFn = null;

function fallbackGroundAiDocument(document, source) {
  if (!document || typeof document !== "object") return document;
  const compact = (value) => String(value || "").toLowerCase().replace(/[\s\u00a0\u3000「」『』“”"'‘’《》〈〉（）()【】\[\]{}：:，,。．.！!？?；;、·…—–\-_~～|/／\\#*`=+]+/g, "");
  const grounded = (candidate) => {
    const needle = compact(candidate);
    return needle.length >= 2 && compact(source).includes(needle);
  };
  const blocks = Array.isArray(document.blocks) ? document.blocks.slice() : [];
  const rawTitle = typeof document.title === "string" ? document.title.trim() : "";
  while (blocks.length && blocks[0]?.type === "heading" && !grounded(blocks[0].text)) blocks.shift();
  return { ...document, title: grounded(rawTitle) ? rawTitle : "", blocks };
}

async function groundReturnedDocument(document, source) {
  try {
    if (!groundAiDocumentFn) {
      const mod = await import("/ground-title.js");
      groundAiDocumentFn = mod.groundAiDocument;
    }
    return groundAiDocumentFn(document, source);
  } catch {
    return fallbackGroundAiDocument(document, source);
  }
}

async function applyAiNormalization(data, assignment, source) {
  let document = await groundReturnedDocument(data?.document, source);
  try {
    const mod = await import("/source-media.js?v=paste-media-v1");
    document = mod.restoreSourceMedia(document, source);
  } catch {
    /* 服务端已经补过的图和链接，这里失败也不影响预览 */
  }
  const markdown = structuredDocumentToMarkdown(document);
  if (!markdown) throw new Error("DeepSeek 没有返回可编辑的文章内容，请重试。");
  const aiParams = normalizeTemplateParams(data?.template?.params || data?.params || {});
  applyAiLook(aiParams, assignment);
  syncMoodUI();
  syncVibeUI();
  articleTitleOverride = "";
  blockTypeOverrides = {};
  clearBlockStyles();
  lastAiResult = { ...data, document };
  if (articleInput) articleInput.value = markdown;
  else articleSource = markdown;
  syncControls();
  applyArticleSource(false);
  const blockCountFromAi = Array.isArray(document?.blocks) ? document.blocks.length : 0;
  setStatus(`已优化 ${blockCountFromAi} 个内容块`);
  setFeedback("排版已更新");
}

const NORMALIZE_LOADING_PHRASES = [
  "加载文字中...",
  "正在查看精彩段落....",
  "正在标注重点文字...",
];
const RAIN_BATCH_CHARS = 100;
const RAIN_BATCH_GAP_MS = 1000;
const RAIN_CHAR_STAGGER_MS = 8;
const RAIN_FLY_MS = 720;
const RAIN_DECOR_SELECTOR = [
  ".texture-num",
  ".texture-rule",
  ".texture-quote-mark",
  ".texture-div-line",
  ".texture-div-sq",
  ".heading-atlas-number",
  ".heading-atlas-quote-mark",
  ".heading-oval-badge",
  ".steps-index",
  ".toc-list b",
  ".article-divider",
  ".emoji-rule",
  "hr",
  ".ac-notch",
  ".ac-ribbon-fold",
  ".ac-layer-sheet",
  ".ac-tab-fold",
  "img",
].join(",");
const RAIN_WHOLE_SELECTOR = ".ac-tag, .fake-image";

function focusHanCount(text) {
  let count = 0;
  for (const ch of String(text || "")) {
    if (/\p{Script=Han}/u.test(ch)) count += 1;
  }
  return count;
}

function focusIsSpace(text) {
  return /^\s+$/u.test(text);
}

function focusShouldJoin(prev, piece) {
  if (!prev || focusIsSpace(prev) || !piece || focusIsSpace(piece)) return false;
  if (/^[\p{P}\p{S}]+$/u.test(piece)) return true;
  if (/^https?:\/\/\S*$/i.test(prev) && !/\s/u.test(piece) && focusHanCount(piece) === 0) return true;
  if (/^https?:?$/i.test(prev) && /^[/:]+$/u.test(piece)) return true;
  if ([...piece].length === 1 && /\p{Script=Han}/u.test(piece) && !/[\p{P}\p{S}]$/u.test(prev)) {
    const prevHan = focusHanCount(prev);
    if (prevHan > 0 && prevHan < 4) return true;
  }
  return false;
}

function packFocusUnits(text) {
  const source = String(text || "");
  if (!source) return [];
  let parts = [];
  try {
    const segmenter = new Intl.Segmenter("zh-Hans", { granularity: "word" });
    parts = [...segmenter.segment(source)].map((part) => part.segment);
  } catch {
    parts = source.match(/\s+|[A-Za-z0-9]+(?:[./:#_+-][A-Za-z0-9]+)*|[\u3400-\u9fff]{1,4}|[^\s]/g) || [source];
  }
  const units = [];
  for (const piece of parts) {
    if (!piece) continue;
    const prev = units.length ? units[units.length - 1] : "";
    if (focusShouldJoin(prev, piece)) units[units.length - 1] = prev + piece;
    else units.push(piece);
  }
  return units;
}

function rainDelayMs(charIndex) {
  const batch = Math.floor(charIndex / RAIN_BATCH_CHARS);
  const slot = charIndex - batch * RAIN_BATCH_CHARS;
  return batch * RAIN_BATCH_GAP_MS + slot * RAIN_CHAR_STAGGER_MS;
}

function rainScroller() {
  if (previewStage?.classList.contains("is-phone-preview")) {
    return previewStage.querySelector(".web-preview") || previewStage;
  }
  return previewStage;
}

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function visibleCharCount(text) {
  let count = 0;
  for (const ch of String(text || "")) {
    if (!/\s/.test(ch)) count += 1;
  }
  return count;
}

let normalizeLoadingHome = null;
let normalizePhraseTimer = 0;
let normalizePhraseIndex = 0;
let rainToken = 0;
let rainTimer = 0;
const rainLayout = new WeakMap();
let rainMotion = false;
let rainFollow = false;
let rainPlannedScroll = null;
let rainAnchor = null;
let rainScrollUnbind = null;
let rainFollowFrame = 0;
let rainStartedAt = 0;

function normalizeLoadingEl() {
  return document.querySelector("#normalizeLoading");
}

function stopNormalizeMotionTimers() {
  if (normalizePhraseTimer) window.clearTimeout(normalizePhraseTimer);
  normalizePhraseTimer = 0;
}

function paintNormalizePhrase(phrase, leaving) {
  const box = document.querySelector("#normalizeLoadingPhrase");
  const live = document.querySelector("#normalizeLoadingLive");
  if (live && !leaving) live.textContent = phrase;
  if (!box) return;
  box.classList.toggle("is-leaving", Boolean(leaving));
  if (leaving) return;
  const chars = [...phrase];
  if (prefersReducedMotion()) {
    box.textContent = phrase;
    return;
  }
  box.replaceChildren();
  chars.forEach((ch, index) => {
    const span = document.createElement("span");
    span.className = "normalize-loading-char";
    span.style.setProperty("--char-i", String(index));
    span.textContent = ch;
    box.append(span);
  });
  const shine = document.createElement("span");
  shine.className = "normalize-loading-shine";
  shine.setAttribute("aria-hidden", "true");
  shine.style.setProperty("--shine-delay", `${chars.length * 25 + 200}ms`);
  shine.textContent = phrase;
  box.append(shine);
}

function startNormalizePhrases() {
  normalizePhraseIndex = 0;
  const show = () => {
    const phrase = NORMALIZE_LOADING_PHRASES[normalizePhraseIndex % NORMALIZE_LOADING_PHRASES.length];
    paintNormalizePhrase(phrase, false);
  };
  show();
  const tick = () => {
    if (prefersReducedMotion()) {
      normalizePhraseIndex = (normalizePhraseIndex + 1) % NORMALIZE_LOADING_PHRASES.length;
      show();
      normalizePhraseTimer = window.setTimeout(tick, 1800);
      return;
    }
    const phrase = NORMALIZE_LOADING_PHRASES[normalizePhraseIndex % NORMALIZE_LOADING_PHRASES.length];
    paintNormalizePhrase(phrase, true);
    normalizePhraseTimer = window.setTimeout(() => {
      normalizePhraseIndex = (normalizePhraseIndex + 1) % NORMALIZE_LOADING_PHRASES.length;
      show();
      normalizePhraseTimer = window.setTimeout(tick, 1800);
    }, 150);
  };
  normalizePhraseTimer = window.setTimeout(tick, 1800);
}

function beginNormalizeLoading() {
  settleNormalizeRain();
  const loading = normalizeLoadingEl();
  const stage = previewStage;
  if (!loading || !stage) return;
  if (!normalizeLoadingHome) normalizeLoadingHome = loading.parentElement;
  const host = stage.classList.contains("is-phone-preview") ? stage.querySelector(".web-preview") : stage;
  if (host && loading.parentElement !== host) host.append(loading);
  stage.classList.add("is-normalizing");
  stage.setAttribute("aria-busy", "true");
  loading.hidden = false;
  stopNormalizeMotionTimers();
  startNormalizePhrases();
}

function endNormalizeLoading() {
  stopNormalizeMotionTimers();
  const loading = normalizeLoadingEl();
  const stage = previewStage;
  stage?.classList.remove("is-normalizing");
  stage?.removeAttribute("aria-busy");
  if (!loading) return;
  loading.hidden = true;
  if (normalizeLoadingHome && loading.parentElement !== normalizeLoadingHome) normalizeLoadingHome.prepend(loading);
}

function tagRain(el, index, kind) {
  const at = Math.max(0, index);
  el.dataset.rainIndex = String(at);
  el.style.setProperty("--rain-delay", `${rainDelayMs(at)}ms`);
  el.classList.add(kind === "decor" ? "rain-decor" : "rain-piece");
}

function rememberSprayLayout(scroller) {
  const host = scroller.getBoundingClientRect();
  articlePage.querySelectorAll("[data-rain-index]").forEach((el) => {
    const box = el.getBoundingClientRect();
    if (box.width < 0.5 && box.height < 0.5) return;
    rainLayout.set(el, {
      x: box.left - host.left + scroller.scrollLeft + box.width / 2,
      y: box.top - host.top + scroller.scrollTop + box.height / 2,
    });
  });
}

function releaseRainFollow() {
  rainFollow = false;
  rainPlannedScroll = null;
  rainAnchor = null;
  if (rainScrollUnbind) {
    rainScrollUnbind();
    rainScrollUnbind = null;
  }
}

function stopRainMotion() {
  rainMotion = false;
  releaseRainFollow();
  if (rainFollowFrame) {
    window.cancelAnimationFrame(rainFollowFrame);
    rainFollowFrame = 0;
  }
  if (rainTimer) {
    window.clearTimeout(rainTimer);
    rainTimer = 0;
  }
}

function bindRainScroll(scroller) {
  if (rainScrollUnbind) releaseRainFollow();
  rainFollow = true;
  const baseTop = scroller.scrollTop;
  const onScroll = () => {
    if (!rainFollow) return;
    const expected = rainPlannedScroll != null ? rainPlannedScroll : rainAnchor;
    if (expected != null && Math.abs(scroller.scrollTop - expected) <= 4) {
      rainPlannedScroll = null;
      return;
    }
    if (expected == null && Math.abs(scroller.scrollTop - baseTop) <= 4) return;
    releaseRainFollow();
  };
  const onWheel = () => releaseRainFollow();
  const onTouch = () => releaseRainFollow();
  const onPointer = (event) => {
    const gutter = scroller.offsetWidth - scroller.clientWidth;
    if (gutter <= 2) return;
    const rect = scroller.getBoundingClientRect();
    if (event.clientX >= rect.right - gutter) releaseRainFollow();
  };
  const onKey = (event) => {
    const keys = ["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End", " "];
    if (!keys.includes(event.key)) return;
    if (event.target && scroller.contains(event.target)) releaseRainFollow();
  };
  scroller.addEventListener("scroll", onScroll, { passive: true });
  scroller.addEventListener("wheel", onWheel, { passive: true, capture: true });
  scroller.addEventListener("touchmove", onTouch, { passive: true, capture: true });
  scroller.addEventListener("pointerdown", onPointer, true);
  scroller.addEventListener("keydown", onKey);
  rainScrollUnbind = () => {
    scroller.removeEventListener("scroll", onScroll);
    scroller.removeEventListener("wheel", onWheel, { capture: true });
    scroller.removeEventListener("touchmove", onTouch, { capture: true });
    scroller.removeEventListener("pointerdown", onPointer, true);
    scroller.removeEventListener("keydown", onKey);
  };
}

function followNormalizeStack(token, scroller, total) {
  if (!rainMotion || token !== rainToken || !articlePage) return;
  if (rainFollow && rainAnchor != null && Math.abs(scroller.scrollTop - rainAnchor) > 4) {
    releaseRainFollow();
  }
  const elapsed = performance.now() - rainStartedAt;
  const motionEnd = (total > 0 ? rainDelayMs(Math.max(0, total - 1)) : 0) + RAIN_FLY_MS;
  let leading = null;
  articlePage.querySelectorAll("[data-rain-index]").forEach((el) => {
    const index = Number(el.dataset.rainIndex);
    if (!Number.isFinite(index)) return;
    if (!rainLayout.has(el)) return;
    if (rainDelayMs(index) > elapsed) return;
    if (!el.classList.contains("rain-piece")) return;
    const point = rainLayout.get(el);
    if (!leading || index >= leading.index) leading = { index, y: point.y };
  });
  if (rainFollow && leading) {
    const viewH = scroller.clientHeight || 1;
    const intoView = leading.y - scroller.scrollTop;
    if (intoView < viewH * 0.16 || intoView > viewH * 0.58) {
      const max = Math.max(0, scroller.scrollHeight - viewH);
      const next = Math.max(0, Math.min(max, leading.y - viewH * 0.36));
      if (Math.abs(scroller.scrollTop - next) >= 8) {
        rainPlannedScroll = next;
        rainAnchor = next;
        scroller.scrollTop = next;
      }
    }
  }
  if (elapsed < motionEnd) {
    rainFollowFrame = window.requestAnimationFrame(() => followNormalizeStack(token, scroller, total));
    return;
  }
  releaseRainFollow();
}

function clearRainPaint(el) {
  el.style.removeProperty("--rain-x");
  el.style.removeProperty("--rain-y");
  el.style.removeProperty("--rain-delay");
  delete el.dataset.rainIndex;
  el.classList.remove("rain-piece", "rain-decor", "rain-mark");
}

function settleNormalizeRain() {
  rainToken += 1;
  stopRainMotion();
  if (!articlePage) return;
  const raining = articlePage.classList.contains("is-raining")
    || articlePage.classList.contains("is-rain-soft")
    || articlePage.classList.contains("is-rain-measuring")
    || articlePage.querySelector(".rain-char, .rain-piece, .rain-mark-chip, .rain-decor");
  articlePage.classList.remove("is-raining", "is-rain-soft", "is-rain-measuring");
  articlePage.style.removeProperty("--rain-fly");
  if (!raining) return;
  articlePage.querySelectorAll(".rain-mark-chip").forEach((chip) => chip.remove());
  articlePage.querySelectorAll(".rain-char").forEach((span) => {
    span.replaceWith(document.createTextNode(span.textContent || ""));
  });
  articlePage.querySelectorAll(".rain-piece, .rain-decor, .rain-mark").forEach(clearRainPaint);
  articlePage.normalize();
}

function armNormalizeRain() {
  if (!articlePage || previewStage?.hidden) return;
  settleNormalizeRain();
  if (prefersReducedMotion()) return;
  const scroller = rainScroller();
  if (!scroller) return;
  const token = rainToken;
  let charIndex = 0;

  function walk(node) {
    if (!node) return;
    if (node.nodeType === 3) {
      const text = node.textContent || "";
      if (!text || !node.parentNode) return;
      const units = packFocusUnits(text);
      if (!units.some((unit) => visibleCharCount(unit) > 0)) return;
      const frag = document.createDocumentFragment();
      let changed = false;
      for (const unit of units) {
        if (!visibleCharCount(unit)) {
          frag.append(document.createTextNode(unit));
          continue;
        }
        const span = document.createElement("span");
        span.className = "rain-char";
        span.textContent = unit;
        tagRain(span, charIndex, "piece");
        charIndex += visibleCharCount(unit);
        frag.append(span);
        changed = true;
      }
      if (changed) node.parentNode.replaceChild(frag, node);
      return;
    }
    if (node.nodeType !== 1) return;
    if (node.matches("[data-slash-slot], .rain-mark-chip")) return;
    if (node.matches(RAIN_DECOR_SELECTOR)) {
      tagRain(node, charIndex, "piece");
      return;
    }
    if (node.matches(RAIN_WHOLE_SELECTOR)) {
      tagRain(node, charIndex, "piece");
      charIndex += visibleCharCount(node.textContent);
      return;
    }
    if (node.matches("mark.inline-highlight")) {
      const style = window.getComputedStyle(node);
      const bg = style.backgroundColor;
      if (bg && bg !== "transparent" && bg !== "rgba(0, 0, 0, 0)") {
        const chip = document.createElement("span");
        chip.className = "rain-mark-chip";
        chip.setAttribute("aria-hidden", "true");
        chip.style.backgroundColor = bg;
        chip.style.borderRadius = style.borderRadius;
        tagRain(chip, charIndex, "piece");
        node.classList.add("rain-mark");
        node.insertBefore(chip, node.firstChild);
      }
    }
    if (node.matches(".section-title, #articleTitle")) tagRain(node, charIndex, "decor");
    [...node.childNodes].forEach((kid) => {
      if (kid.nodeType === 1 && kid.classList.contains("rain-mark-chip")) return;
      walk(kid);
    });
  }

  if (articleTitle && !articleTitle.hidden) walk(articleTitle);
  if (articleBody) walk(articleBody);
  articlePage.style.setProperty("--rain-fly", `${RAIN_FLY_MS}ms`);
  articlePage.classList.add("is-raining", "is-rain-measuring");
  rememberSprayLayout(scroller);
  articlePage.classList.remove("is-rain-measuring");
  rainStartedAt = performance.now();
  rainMotion = true;
  bindRainScroll(scroller);
  const total = charIndex;
  const end = (total > 0 ? rainDelayMs(total - 1) : 0) + RAIN_FLY_MS + 80;
  rainFollowFrame = window.requestAnimationFrame(() => followNormalizeStack(token, scroller, total));
  rainTimer = window.setTimeout(() => {
    if (token !== rainToken) return;
    settleNormalizeRain();
  }, end);
}

async function normalizeWithDeepSeek() {
  flushPendingPreviewEdits();
  const source = (articleInput ? articleInput.value : articleSource).trim();
  if (!source) {
    showOptimizeHint("请先添加文章内容");
    return;
  }
  showOptimizeHint("");
  if (!(await ensureStudioSession())) {
    promptNeedLogin();
    return;
  }
  if (remainingTrialCount() <= 0) {
    showUpgradePrompt(UPGRADE_PROMPT);
    return;
  }
  const originalLabel = aiNormalizeButton ? aiNormalizeButton.textContent : "";
  if (aiNormalizeButton) {
    aiNormalizeButton.dataset.busy = "1";
    aiNormalizeButton.disabled = true;
    aiNormalizeButton.textContent = "优化中…";
  }
  setStatus("正在优化排版…");
  if (articleInput) applyArticleSource(false);
  else {
    trimInvalidOverrides();
    persistArticleSource();
    render();
  }
  let rainAfter = false;
  try {
    if (previewStage?.hidden) selectEditorView(0);
    beginNormalizeLoading();
    const assignment = nextNormalizeAssignment();
    const response = await fetch("/api/normalize", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ source, assignment }),
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok || !payload?.ok) {
      if (response.status === 504 && !payload?.error?.message) {
        throw new Error("您的文章可能过长了，缩短一点再试一次吧！");
      }
      const message = formatNormalizeError(payload);
      if (response.status === 401 || payload?.error?.code === "UNAUTHORIZED") {
        studioLoggedIn = false;
        studioSessionChecked = true;
        promptNeedLogin();
        return;
      }
      if (payload?.error?.code === "TRIAL_EXHAUSTED" || payload?.error?.remaining === 0) {
        serverTrialUnlimited = false;
        serverTrialRemaining = 0;
        serverTrialBonus = 0;
        writeLocalTrialUsed(guestTrialLimit());
        showUpgradePrompt();
        return;
      }
      if (response.status === 429) {
        if (typeof payload?.error?.bonus === "number") serverTrialBonus = Math.max(0, payload.error.bonus);
        if (typeof payload?.error?.remaining === "number") {
          serverTrialRemaining = payload.error.remaining;
          renderTrialMeter();
        }
        setStatus("本次未调用 AI。");
        setFeedback(message);
        return;
      }
      throw new Error(message);
    }
    if (payload.trial) applyTrialFromServer(payload.trial);
    else if (!serverTrialEnforced) {
      writeLocalTrialUsed(readLocalTrialUsed() + 1);
      renderTrialMeter();
    }
    await applyAiNormalization(payload.data, assignment, source);
    rainAfter = previewStage?.hidden !== true;
    awaitingContentPick = false;
    try {
      if (typeof window.yoocoTrack === "function") window.yoocoTrack("optimize_ok");
    } catch {
      /* analytics must never break typesetting */
    }
    void rememberLayoutHistory(source);
  } catch (error) {
    rainAfter = false;
    setStatus("已套用本地排版");
    setFeedback(error instanceof Error && error.message ? error.message : NORMALIZE_ERROR_FALLBACK);
  } finally {
    try {
      if (rainAfter) armNormalizeRain();
    } finally {
      endNormalizeLoading();
    }
    if (aiNormalizeButton) {
      delete aiNormalizeButton.dataset.busy;
      aiNormalizeButton.textContent = originalLabel;
      renderTrialMeter();
    }
  }
}

/** 微信 §2.6 只认 left / right / center / justify。从左到右阅读时 start 当 left，end 当 right。 */
function wechatTextAlign(value, fallback = "left") {
  const pick = (raw) => {
    const token = String(raw ?? "").trim().toLowerCase();
    if (token === "start") return "left";
    if (token === "end") return "right";
    if (token === "left" || token === "right" || token === "center" || token === "justify") return token;
    return "";
  };
  return pick(value) || pick(fallback) || "left";
}

function stripLogicalTextAlign(html) {
  return String(html || "").replace(/text-align\s*:\s*(start|end)\b/gi, (_full, value) => (
    `text-align:${String(value).toLowerCase() === "end" ? "right" : "left"}`
  ));
}

function isHardEdgeTheme(themeId) {
  return themeId === "citrus" || themeId === "playful" || themeId === "grunge" || themeId === "newsprint" || themeId === "bauhaus";
}

function hardEdgePaperInk(themeId) {
  return themeId === "playful" || themeId === "grunge" || themeId === "bauhaus";
}

function sixThemeHighlightInline(highlightColor, highlightTextColor) {
  const ink = highlightTextColor;
  if (state.theme === "citrus") return `padding:0;background-color:transparent;color:${ink};font-weight:800;border-bottom:6px solid ${highlightColor};`;
  if (state.theme === "playful") return `padding:1px 8px;border-radius:12px;background-color:${highlightColor};color:${ink};font-weight:800;`;
  if (state.theme === "grunge") return `padding:0 3px;border-radius:2px;background-color:${highlightColor};color:${ink};font-weight:800;`;
  if (state.theme === "flat") return `padding:0;background-color:transparent;color:${state.accentColor};font-weight:800;`;
  if (state.theme === "newsprint") return `padding:0;background-color:transparent;color:${ink};font-weight:700;border-bottom:2px solid ${state.accentColor};`;
  if (state.theme === "bauhaus") return `padding:0 3px;border-radius:0;background-color:${highlightColor};color:${ink};font-weight:800;border-bottom:2px solid ${state.borderColor};`;
  return "";
}

function sixThemeTitleInline(base) {
  if (state.theme === "citrus") return `${base}display:inline-block;max-width:100%;box-sizing:border-box;padding:0 0 4px;border-bottom:8px solid ${state.highlightColor};`;
  if (state.theme === "playful") return `${base}color:${state.accentColor};`;
  if (state.theme === "grunge") return `${base}padding-left:14px;border-left:8px solid ${state.accentColor};`;
  if (state.theme === "flat") return `${base}color:${state.accentColor};font-weight:700;`;
  if (state.theme === "newsprint") return `${base}display:block;padding-bottom:8px;margin:0 0 26px;border-bottom:3px solid ${state.borderColor};box-shadow:0 5px 0 ${state.accentColor};`;
  if (state.theme === "bauhaus") return `${base}display:inline-block;max-width:100%;box-sizing:border-box;margin:0 0 22px;padding:8px 14px;border:2px solid ${state.borderColor};border-radius:0;background-color:${state.accentColor};color:${state.pageColor};box-shadow:4px 4px 0 ${state.borderColor};`;
  return base;
}

function copyGridFrameStyle(filled) {
  const border = state.borderColor || "#dedfd8";
  const radius = state.cardRadius;
  if (!filled) return `min-height:112px;padding:14px 12px;border:1px dashed ${border};border-radius:${radius}px;background-color:transparent;text-align:left;`;
  if (isHardEdgeTheme(state.theme)) return `min-height:112px;padding:14px 12px;border:2px solid ${border};border-radius:${radius}px;background-color:${state.cardColor};box-shadow:4px 4px 0 ${border};text-align:left;`;
  return `min-height:112px;padding:14px 12px;border:1px solid ${border};border-radius:${radius}px;background-color:${state.cardColor};text-align:left;`;
}

function copyGridImageHtml(item) {
  const alt = escapeHtml(item.alt || "配图");
  const url = safeImageUrl(item.url);
  if (url) {
    return `<img src="${escapeHtml(url)}" alt="${alt}" style="display:block;width:100%;max-width:100%;height:auto;border-radius:${state.imageRadius}px;" />`;
  }
  if (!item.alt) {
    const border = state.borderColor || "#dedfd8";
    const muted = state.mutedColor || "#8e9389";
    return `<section style="min-height:148px;padding:36px 12px;text-align:center;border:1px dashed ${border};border-radius:${state.imageRadius}px;color:${muted};font-size:13px;"><p style="margin:0;color:inherit;text-align:center;">图片格</p></section>`;
  }
  const titleColor = state.titleColor || state.textColor;
  const muted = state.mutedColor || "#8e9389";
  const hard = isHardEdgeTheme(state.theme);
  const deep = state.styleVariant === "deep-night" || state.theme === "nocturne";
  const fill = hard ? (state.theme === "bauhaus" ? "#F0C020" : state.highlightColor) : deep ? state.pageColor : state.accentColor;
  const ink = hard ? titleColor : deep ? muted : "#ffffff";
  const edge = hard || deep ? `border:2px solid ${state.borderColor};${hard ? `box-shadow:4px 4px 0 ${state.borderColor};` : ""}` : "";
  return `<section style="min-height:148px;padding:36px 12px;text-align:center;${edge}border-radius:${state.imageRadius}px;background-color:${fill};color:${ink};font-size:13px;font-weight:800;letter-spacing:.06em;"><p style="margin:0;color:inherit;text-align:center;">${alt}</p></section>`;
}

function copyGridTable(cells) {
  const count = cells.length;
  const width = count === 2 ? "50%" : "33.33%";
  const tds = cells.map((html, index) => {
    const padRight = index === count - 1 ? "0" : "7px";
    const padLeft = index === 0 ? "0" : "7px";
    return `<td style="width:${width};vertical-align:top;padding:0 ${padRight} 0 ${padLeft};">${html}</td>`;
  }).join("");
  return `<table style="width:100%;border-collapse:collapse;margin:18px 0 22px;"><tbody><tr>${tds}</tr></tbody></table>`;
}

function copyGridBlockHtml(item, copyInline) {
  const titleColor = state.titleColor || state.textColor;
  const muted = state.mutedColor || "#8e9389";
  if (item.type === "mediaGrid") {
    const text = String(item.text || "").trim();
    const copy = text
      ? `<section style="${copyGridFrameStyle(true)}"><p style="margin:0;padding:0;color:${state.textColor};font-size:${state.fontSize}px;line-height:${state.lineHeight};text-align:left;">${copyInline(text)}</p></section>`
      : `<section style="${copyGridFrameStyle(false)}"><p style="margin:0;padding:0;color:${muted};font-size:${state.fontSize}px;line-height:${state.lineHeight};text-align:left;">说明</p></section>`;
    return copyGridTable([copyGridImageHtml(item), copy]);
  }
  if (item.type === "pointGrid") {
    const cells = (item.items || []).slice(0, 3);
    while (cells.length < 3) cells.push({ title: "", text: "" });
    return copyGridTable(cells.map((cell) => {
      const title = String(cell.title || "").trim();
      const text = String(cell.text || "").trim();
      if (!title && !text) {
        return `<section style="${copyGridFrameStyle(false)}"><p style="margin:0;padding:0;color:${muted};font-size:13px;line-height:1.6;text-align:left;">要点</p></section>`;
      }
      const titleHtml = title ? `<p style="margin:0 0 6px;padding:0;color:${titleColor};font-size:${Math.max(14, state.fontSize)}px;font-weight:${state.headingWeight};line-height:1.35;text-align:left;">${copyInline(title)}</p>` : "";
      const bodyHtml = text ? `<p style="margin:0;padding:0;color:${state.textColor};font-size:${Math.max(13, state.fontSize - 1)}px;line-height:${state.lineHeight};text-align:left;">${copyInline(text)}</p>` : "";
      return `<section style="${copyGridFrameStyle(true)}">${titleHtml}${bodyHtml}</section>`;
    }));
  }
  return "";
}

function buildCopyHtml() {
  const isDeepNight = state.styleVariant === "deep-night";
  const mutedColor = state.mutedColor || "#8e9389";
  const titleColor = state.titleColor || state.textColor;
  const highlightColor = safeColor(state.highlightColor, safeColor(state.accentColor, "#d7fa5c"));
  const highlightTextColor = safeColor(state.highlightTextColor, state.textColor);
  const highlightStyle = state.highlightStyle || "background";
  // 旧夜间皮肤仍用写死的代码色。深空青按主题参数走，深底浅绿字。
  const useRegisteredCode = !isDeepNight || state.theme === "nocturne";
  const codeBackground = useRegisteredCode ? state.codeBackground : "#202727";
  const codeColor = useRegisteredCode ? state.codeColor : "#d7e0f2";
  const highlightPlain = `padding:0;background-color:transparent;color:${highlightTextColor};font-weight:700;`;
  const themedHighlight = sixThemeHighlightInline(highlightColor, highlightTextColor);
  const textureHighlightCss = `padding:0;border:0;border-radius:0;background-color:transparent;color:${state.textColor};font-weight:800;`;
  const islandHighlightCss = "padding:1px 8px;border-radius:999px;background-color:#f5c31c;color:#794f27;font-weight:700;";
  const highlightCss = state.theme === "texture"
    ? textureHighlightCss
    : state.theme === "island"
      ? islandHighlightCss
      : themedHighlight || (highlightStyle === "underline"
    ? `${highlightPlain}border-bottom:3px solid ${highlightColor};`
    : highlightStyle === "bold"
      ? `padding:0;background-color:transparent;color:${state.theme === "bauhaus" ? state.linkColor : highlightTextColor};font-weight:800;`
      : highlightStyle === "strikethrough"
        ? `${highlightPlain}text-decoration:line-through;text-decoration-color:${highlightColor};`
        : highlightStyle === "text-underline"
          ? `${highlightPlain}text-decoration:underline;text-underline-offset:.14em;text-decoration-color:${highlightColor};`
          : highlightStyle === "wavy"
            ? `${highlightPlain}text-decoration:underline;text-decoration-style:wavy;text-underline-offset:.16em;text-decoration-color:${highlightColor};`
            : `padding:0 ${state.highlightPadding}px;border-radius:${state.highlightRadius}px;background-color:${highlightColor};color:${highlightTextColor};font-weight:700;`);
  const linkCss = `color:${state.linkColor};${state.linkUnderline ? "text-decoration:underline;" : "text-decoration:none;"}`;
  const inlineCodeCss = `padding:0 .28em;border-radius:4px;background-color:${codeBackground};color:${codeColor};font-size:${state.codeFontSize}px;`;
  const underlineCss = (state.theme === "citrus" || state.theme === "newsprint") && themedHighlight
    ? themedHighlight
    : highlightStyle === "underline"
      ? `padding:0;background-color:transparent;color:${highlightTextColor};font-weight:700;text-decoration:none;border-bottom:3px solid ${highlightColor};`
      : "text-decoration:underline;text-underline-offset:.14em;";
  const wavyCss = `text-decoration:underline;text-decoration-style:wavy;text-underline-offset:.16em;text-decoration-color:${state.accentColor};`;
  const copyInlineMarkdown = (value) => {
    let html = inlineMarkdown(value).replace(
      /<span class="inline-wavy">([\s\S]*?)<\/span>/g,
      `<span style="${wavyCss}">$1</span>`,
    ).replace(
      /<del class="inline-strike">([\s\S]*?)<\/del>/g,
      `<span style="text-decoration:line-through;">$1</span>`,
    ).replace(
      /<u class="inline-underline">([\s\S]*?)<\/u>/g,
      `<span style="${underlineCss}">$1</span>`,
    ).replace(
      /<mark class="inline-highlight">([\s\S]*?)<\/mark>/g,
      `<span style="${highlightCss}">$1</span>`,
    ).replace(
      /<a class="inline-link" href="([^"]+)" target="_blank" rel="noreferrer"(?: contenteditable="false")?>([\s\S]*?)<\/a>/g,
      `<a href="$1" style="${linkCss}" target="_blank">$2</a>`,
    ).replace(
      /<code class="inline-code">([\s\S]*?)<\/code>/g,
      `<code style="${inlineCodeCss}">$1</code>`,
    );
    if (state.theme === "nocturne") {
      html = html.replace(/<strong>/g, `<strong style="color:${state.accentColor};font-weight:700;">`);
    }
    if (state.theme === "bauhaus") {
      html = html.replace(/<strong>/g, `<strong style="color:${state.linkColor};font-weight:700;">`);
    }
    if (state.theme === "texture") {
      html = html.replace(/<strong>/g, '<strong style="font-weight:800;color:#111827;background-color:#F3E0B0;background-image:linear-gradient(100deg,#F3E0B0,#E0EAE2);padding:2px 6px;border-radius:4px;">');
    }
    return html;
  };
  const model = getArticleModel();
  const headingKind = state.headingStyle || "bar";
  const cardKind = state.cardStyle || "border";
  const listKind = state.listStyle || "dot";
  let sectionCounter = 0;
  // 复制 HTML 按公众号规范：不写 font-family；宽度用 100%；不用 opacity / 过小行高藏分隔线；text-align 不用 start/end
  const softAccent = colorWithAlpha(state.accentColor, 0.55);
  const ghostAccent = colorWithAlpha(state.accentColor, 0.38);
  const bodyAlign = wechatTextAlign(state.textAlign);
  const textStyle = `margin:0 0 ${state.paragraphSpacing}px;color:${state.textColor};font-size:${state.fontSize}px;line-height:${state.lineHeight};letter-spacing:${state.letterSpacing}px;text-align:${bodyAlign};text-indent:${state.textIndent}em;`;
  const headingStyle = (level) => {
    const size = getHeadingSize(level);
    const headingInk = state.theme === "nocturne" || state.theme === "business" ? titleColor : state.textColor;
    const nightItalic = isDeepNight && state.theme !== "nocturne" ? "font-style:italic;" : "";
    const base = `margin:${state.headingSpacingBefore}px 0 ${state.headingSpacingAfter}px;color:${headingInk};font-size:${size}px;line-height:${state.headingLineHeight};font-weight:${state.headingWeight};letter-spacing:${headingLetterSpacingCss()};${nightItalic}`;
    let style = `${base}padding-left:12px;border-left:4px solid ${state.accentColor};`;
    if (state.theme === "business") style = base;
    else if (headingKind === "line") {
      const rule = state.theme === "newsprint" ? `3px solid ${state.borderColor}` : `1px solid ${state.accentColor}`;
      style = `${base}padding-bottom:8px;border-bottom:${rule};`;
    }
    else if (headingKind === "block" && level === 2 && isHardEdgeTheme(state.theme)) {
      const ink = hardEdgePaperInk(state.theme) ? state.pageColor : titleColor;
      style = `${base}display:inline-block;max-width:100%;box-sizing:border-box;padding:6px 14px;border:2px solid ${state.borderColor};border-radius:${state.cardRadius}px;background-color:${state.accentColor};color:${ink};box-shadow:4px 4px 0 ${state.borderColor};`;
    }
    else if (headingKind === "block" && level === 2) style = `${base}display:inline-block;padding:6px 14px;border-radius:8px;background-color:${state.accentColor};color:${state.pageColor};`;
    else if (headingKind === "index" && level === 2) style = base;
    else if (headingKind === "poster" && level === 2) style = `${base}padding:0;border:0;`;
    else if (headingKind === "panel" && level === 2) style = `${base}padding:0;border:0;`;
    else if (headingKind === "oval" && level === 2) style = `${base}padding:0;border:0;`;
    else if (ATLAS_HEADING_STYLES.includes(headingKind) && level === 2) style = `${base}padding:0;border:0;overflow-wrap:anywhere;`;
    const align = headingKind === "oval" && level === 2 ? "center" : "left";
    return `${style}text-align:${align};`;
  };
  const headingPrefix = (level) => {
    if (level !== 2) return "";
    if (headingKind === "index" || headingKind === "poster" || headingKind === "panel" || headingKind === "oval") {
      sectionCounter += 1;
      const num = String(sectionCounter).padStart(2, "0");
      if (headingKind === "index") {
        const numColor = state.theme === "nocturne" ? state.accentColor : softAccent;
        return `<span style="display:inline-block;margin-right:12px;color:${numColor};font-size:1.35em;font-weight:${state.headingWeight};">${num}</span>`;
      }
      if (headingKind === "poster") {
        return `<span style="display:block;margin:0 0 6px;color:${state.textColor};font-size:1.75em;font-weight:800;line-height:1;letter-spacing:0;">${num}</span>`;
      }
      if (headingKind === "panel") {
        return `<span style="display:inline-block;margin-right:14px;color:${state.textColor};font-size:2.2em;font-weight:900;line-height:1;vertical-align:middle;">${num}</span>`;
      }
      if (headingKind === "oval") {
        return `<span style="display:inline-block;margin:0 auto 10px;padding:10px 18px;border-radius:999px;background-color:#ffe566;box-shadow:3px 2px 0 ${state.textColor};color:${state.textColor};font-size:1.45em;font-weight:900;line-height:1;transform:rotate(-12deg);">${num}</span><br/>`;
      }
    }
    return "";
  };
  const atlasCopyHeading = (item) => {
    sectionCounter += 1;
    const number = String(sectionCounter).padStart(2, "0");
    const parts = splitHeadingCaption(item.text);
    const [first, second] = ["atlas-marker", "atlas-weight"].includes(headingKind)
      ? splitAtlasHeadingLines(parts.title) : [parts.title, ""];
    const main = copyInlineMarkdown(parts.title);
    const sub = parts.sub || ({ "atlas-editorial": "章节 / SECTION", "atlas-pill": "专栏 / COLUMN", "atlas-vertical": "FIELD NOTES", "atlas-ticket": "A STORY WORTH READING" }[headingKind] || "");
    const label = escapeHtml(sub);
    const base = headingStyle(2);
    const quiet = `color:${mutedColor};font-size:11px;font-weight:600;line-height:1.6;letter-spacing:.1em;`;
    if (headingKind === "atlas-editorial") return `<h3 style="${base}font-weight:500;letter-spacing:.04em;line-height:1.48;"><span style="display:block;margin-bottom:15px;padding-bottom:10px;border-bottom:1px solid ${state.dividerColor};${quiet}">${label}</span><span style="display:block;">${main}</span></h3>`;
    if (headingKind === "atlas-index") return `<h3 style="${base}"><span style="display:inline-block;position:relative;z-index:1;margin:0 0 -8px 14px;padding:0 8px;background-color:${state.pageColor};color:${state.textColor};font-size:11px;font-weight:600;letter-spacing:.06em;">INDEX / ${number}</span><span style="display:block;padding:18px 18px 15px;border:1px solid ${state.textColor};">${main}</span>${sub ? `<span style="display:block;margin-top:8px;${quiet}">${label}</span>` : ""}</h3>`;
    if (headingKind === "atlas-quote") return `<h3 style="${base}font-weight:500;line-height:1.5;"><span style="display:block;color:${state.accentColor};font-size:72px;line-height:.8;">“</span><span style="display:block;">${main}</span><span style="display:block;margin-top:15px;padding-top:9px;border-top:1px solid ${state.dividerColor};${quiet}">${label || "观点 / QUOTE"}</span></h3>`;
    if (headingKind === "atlas-pill") return `<h3 style="${base}"><span style="display:inline-block;margin-bottom:14px;padding:4px 12px;border-radius:999px;background-color:${state.accentColor};color:${state.textColor};font-size:10px;font-weight:700;line-height:1.6;letter-spacing:.04em;">${label}</span><span style="display:block;">${main}</span></h3>`;
    if (headingKind === "atlas-vertical") return `<h3 style="${base}font-weight:500;"><span style="display:table;width:100%;table-layout:fixed;"><span style="display:table-cell;width:28px;vertical-align:top;writing-mode:vertical-rl;padding-right:8px;border-right:1px solid ${state.dividerColor};${quiet}">${label}</span><span style="display:table-cell;vertical-align:top;padding-left:18px;">${main}</span></span></h3>`;
    if (headingKind === "atlas-ticket") return `<h3 style="${base}padding:17px 18px;border:0;background-color:${state.textColor};color:${state.pageColor};font-weight:500;"><span style="display:block;margin-bottom:12px;color:${state.pageColor};font-size:10px;line-height:1.6;letter-spacing:.1em;">${label}</span><span style="display:block;">${main}</span><span style="display:block;margin-top:24px;padding-top:9px;border-top:1px dashed ${state.pageColor};color:${state.pageColor};font-size:10px;line-height:1.4;letter-spacing:.06em;">ADMIT ONE &nbsp;&nbsp; VOL. 01</span></h3>`;
    if (headingKind === "atlas-marker") return `<h3 style="${base}"><span style="display:block;">${copyInlineMarkdown(first)}</span>${second ? `<span style="display:table;padding:0 3px;box-shadow:inset 0 -.6em 0 ${highlightColor};">${copyInlineMarkdown(second)}</span>` : ""}${sub ? `<span style="display:block;margin-top:12px;${quiet}">${label}</span>` : ""}</h3>`;
    if (headingKind === "atlas-shadow") return `<h3 style="${base}font-weight:900;"><span style="display:block;padding:0 5px 5px 0;text-shadow:2px 2px 0 ${state.pageColor},4px 4px 0 ${ghostAccent};">${main}</span>${sub ? `<span style="display:block;margin-top:12px;${quiet}">${label}</span>` : ""}</h3>`;
    return `<h3 style="${base}"><span style="display:block;font-weight:900;">${copyInlineMarkdown(first)}</span>${second ? `<span style="display:block;font-weight:300;letter-spacing:.1em;">${copyInlineMarkdown(second)}</span>` : ""}${sub ? `<span style="display:block;margin-top:12px;${quiet}">${label}</span>` : ""}</h3>`;
  };
  const cardBoxStyle = (kind, bgColor) => {
    const base = `margin:18px 0 22px;color:${state.textColor};font-size:${Math.max(12, state.fontSize - 1)}px;line-height:${state.lineHeight};text-align:${bodyAlign};`;
    if (state.theme === "island") {
      return `${base}padding:${state.cardPadding}px;border:2px solid #e8e2d6;border-radius:24px;background-color:${bgColor};box-shadow:0 3px 10px 0 rgba(61,52,40,0.1);`;
    }
    if (isHardEdgeTheme(state.theme)) {
      const fill = bgColor && bgColor !== "transparent" ? bgColor : state.cardColor;
      return `${base}padding:${state.cardPadding}px;border:2px solid ${state.borderColor};border-radius:${state.cardRadius}px;background-color:${fill};box-shadow:4px 4px 0 ${state.borderColor};`;
    }
    if (kind === "outline") return `${base}padding:${state.cardPadding}px;border:${state.cardBorderWidth}px solid ${state.accentColor};border-radius:${state.cardRadius}px;background-color:transparent;`;
    if (kind === "soft") {
      const edge = state.theme === "nocturne" || state.theme === "business" ? `border:1px solid ${state.borderColor};` : "border:0;";
      return `${base}padding:${state.cardPadding}px;${edge}border-radius:${state.cardRadius}px;background-color:${bgColor};`;
    }
    if (kind === "band") return `${base}padding:0 0 ${state.cardPadding}px;border:0;border-radius:${state.cardRadius}px;overflow:hidden;background-color:${bgColor};`;
    return `${base}padding:${state.cardPadding}px;border:0;border-left:${Math.max(3, state.cardBorderWidth + 2)}px solid ${state.accentColor};border-radius:0 ${state.cardRadius}px ${state.cardRadius}px 0;background-color:${bgColor};`;
  };
  const cardTitleStyle = (kind, size) => {
    if (kind === "band") return `display:block;margin:0 0 12px;padding:10px ${state.cardPadding}px;background-color:${state.accentColor};color:${state.pageColor};font-size:${size}px;letter-spacing:.1em;`;
    return `display:block;margin:0 0 7px;color:${state.cardTitleColor};font-size:${size}px;font-weight:700;letter-spacing:.1em;`;
  };
  const quoteStyle = cardBoxStyle(cardKind, state.quoteColor);
  const cardStyle = cardBoxStyle(cardKind, state.cardColor);
  const quoteTitleStyle = cardTitleStyle(cardKind, state.quoteTitleSize);
  const contentCardTitleStyle = cardTitleStyle(cardKind, state.cardTitleSize);
  const titleStyle = sixThemeTitleInline(`margin:0 0 18px;color:${titleColor};font-size:${state.titleSize}px;line-height:${state.headingLineHeight};font-weight:${state.headingWeight};letter-spacing:${headingLetterSpacingCss()};text-align:left;`);
  const hardEdgeImageFill = state.theme === "bauhaus" ? "#F0C020" : state.highlightColor;
  const imageBoxStyle = state.theme === "island"
    ? `margin:22px 0 26px;padding:48px 12px;text-align:center;border:2px solid #e8e2d6;border-radius:${state.imageRadius}px;background-color:#e6f9f6;box-shadow:0 3px 10px 0 rgba(61,52,40,0.1);color:#794f27;font-size:11px;font-weight:800;letter-spacing:.13em;`
    : isHardEdgeTheme(state.theme)
    ? `margin:22px 0 26px;padding:48px 12px;text-align:center;border:2px solid ${state.borderColor};border-radius:${state.imageRadius}px;background-color:${hardEdgeImageFill};box-shadow:4px 4px 0 ${state.borderColor};color:${titleColor};font-size:11px;font-weight:800;letter-spacing:.13em;`
    : isDeepNight
    ? `margin:22px 0 26px;padding:48px 12px;text-align:center;border:2px solid ${state.borderColor};border-radius:${state.imageRadius}px;background-color:${state.pageColor};color:${mutedColor};font-size:11px;font-weight:800;letter-spacing:.13em;`
    : `margin:22px 0 26px;padding:48px 12px;text-align:center;border-radius:${state.imageRadius}px;background-color:${state.accentColor};color:#ffffff;font-size:11px;font-weight:800;letter-spacing:.13em;`;
  const codeStyle = isHardEdgeTheme(state.theme)
    ? `margin:22px 0 26px;padding:${state.cardPadding}px;border:2px solid ${state.borderColor};border-radius:${state.cardRadius}px;background-color:${codeBackground};color:${codeColor};box-shadow:4px 4px 0 ${state.borderColor};font-size:${state.codeFontSize}px;line-height:${state.codeLineHeight};word-wrap:break-word;text-align:left;`
    : `margin:22px 0 26px;padding:${state.cardPadding}px;border-radius:${state.cardRadius}px;background-color:${codeBackground};color:${codeColor};font-size:${state.codeFontSize}px;line-height:${state.codeLineHeight};word-wrap:break-word;text-align:left;`;
  const listBase = Math.max(1, Number(state.listIndent) || 1.5);
  // 精选主题复制版：自动目录（取前 3 个二级标题，纯派生）。
  const tocHeadings = model.blocks
    .filter((block) => block.type === "heading" && Number(block.level || 2) === 2)
    .slice(0, 3);
  const tocFrame = state.theme === "island"
    ? "border:2px solid #e8e2d6;border-radius:24px;box-shadow:0 3px 10px 0 rgba(61,52,40,0.1);"
    : isHardEdgeTheme(state.theme)
    ? `border:2px solid ${state.borderColor};border-radius:${state.cardRadius}px;box-shadow:4px 4px 0 ${state.borderColor};`
    : "border:1px solid " + state.borderColor + ";border-radius:10px;";
  const tocHtmlBlock = isTheme() && state.theme !== "texture" && tocHeadings.length >= 2
    ? `<section style="margin:0 0 30px;padding:16px 18px;${tocFrame}background-color:${state.cardColor};text-align:left;"><p style="margin:0 0 10px;color:${mutedColor};font-size:10px;font-weight:800;letter-spacing:.25em;text-align:left;">本文脉络</p>${tocHeadings.map((block, index) =>
      `<p style="margin:0 0 8px;text-align:left;"><span style="display:inline-block;min-width:24px;color:${state.accentColor};font-size:12px;font-weight:800;">${String(index + 1).padStart(2, "0")}</span><span style="color:${titleColor};font-size:13px;font-weight:600;">${escapeHtml(block.text)}</span></p>`).join("")}</section>`
    : "";
  const signatureHtmlBlock = isTheme() && state.showSignature
    ? `<section style="margin:28px 0 0;padding:20px 0 0;border-top:1px solid ${state.dividerColor};text-align:right;"><p style="margin:0;color:${titleColor};font-size:14px;font-weight:700;text-align:right;">—— {{作者名}}</p></section>`
    : "";
  // 精选主题的引导段（引言卡）内联版，与 styles.css 的 data-theme 盖层保持一致。
  const themeLeadStyle = (baseTextStyle) => {
    const t = isTheme() ? state.theme : "classic";
    const base = `${baseTextStyle}text-indent:0;`;
    if (t === "fresh") return `${base}padding:20px 22px;margin-bottom:26px;border:1.5px solid ${colorWithAlpha(state.accentColor, 0.18)};border-radius:16px;background-color:${state.cardColor};color:${titleColor};font-weight:650;`;
    if (t === "mono") return `${base}padding:0 0 18px;margin-bottom:24px;border-bottom:1px solid ${state.dividerColor};color:${titleColor};font-weight:600;`;
    if (t === "serene") return `${base.replace(/text-align\s*:\s*[^;]+;?/gi, "")}padding:34px 16px;margin:8px 0 44px;border-top:1px solid ${state.dividerColor};border-bottom:1px solid ${state.dividerColor};text-align:center;color:${titleColor};font-size:${Math.round(state.headingSize * 0.72)}px;font-weight:600;line-height:1.85;`;
    if (t === "stub") return `${base}padding:20px 22px;margin-bottom:26px;border:1.5px solid ${state.accentColor};border-radius:12px;background-color:${state.pageColor};box-shadow:0 6px 18px -8px ${colorWithAlpha(state.accentColor, 0.55)};color:${titleColor};font-weight:700;`;
    if (t === "editorial") return `${base}padding:16px 18px;margin-bottom:22px;border-left:4px solid #1e1f23;border-radius:0 6px 6px 0;background-color:${state.cardColor};color:${titleColor};font-weight:650;`;
    if (t === "nocturne") return `${base}margin-bottom:22px;color:${state.accentColor};font-weight:700;`;
    if (t === "island") return `${base}padding:16px 18px;margin-bottom:26px;border:2px solid #e8e2d6;border-radius:24px;background-color:#f0e8d8;box-shadow:0 3px 10px 0 rgba(61,52,40,0.1);color:${titleColor};font-weight:700;`;
    if (isHardEdgeTheme(t)) {
      const leadFill = t === "grunge" ? state.cardColor : t === "newsprint" ? state.quoteColor : t === "bauhaus" ? "#F0C020" : state.highlightColor;
      return `${base}padding:16px 18px;margin-bottom:26px;border:2px solid ${state.borderColor};border-radius:${state.cardRadius}px;background-color:${leadFill};box-shadow:4px 4px 0 ${state.borderColor};color:${titleColor};font-weight:800;`;
    }
    return `${baseTextStyle}color:${state.accentColor};font-weight:750;`;
  };
  // 精选主题分隔线：票据卡用虚线装订，静山加大留白，其余沿用通用分隔线。
  const themeDividerHtml = () => {
    const t = isTheme() ? state.theme : "classic";
    if (t === "stub") return `<section style="margin:34px 0 30px;border-top:2px dashed ${state.dividerColor};text-align:left;"></section>`;
    if (t === "citrus") return `<section style="margin:32px 0 28px;border-top:2px solid ${state.borderColor};text-align:left;"></section>`;
    if (t === "serene") return `<section style="margin:56px 0;border-top:1px solid ${state.dividerColor};text-align:left;"></section>`;
    if (t === "island") return `<section style="margin:18px 0;text-align:center;line-height:1;">${islandDividerHtml("thin", true)}</section>`;
    return `<section style="margin:${state.dividerMargin}px 0;border-top:${state.dividerThickness}px solid ${state.dividerColor};text-align:left;"></section>`;
  };
  let body = model.blocks.map((item) => paintCopyWithBlockStyle((() => {
    if (item.type === "lead") {
      return `<p data-yooco-lead="1" style="${themeLeadStyle(textStyle)}">${copyInlineMarkdown(item.text)}</p>`;
    }
    if (item.type === "highlight" && isDeepNight) return `<p style="${textStyle}"><span style="${highlightCss}">${copyInlineMarkdown(item.text)}</span></p>`;
    if (item.type === "heading") {
      const level = Number(item.level) || 2;
      if (state.theme === "island") {
        const decor = islandHeadingDecor(item);
        const inner = islandShapeHtml(decor.shape, decor.color, copyInlineMarkdown(item.text), true, false);
        return `<section style="margin:22px 0 12px;text-align:left;">${inner}</section>`;
      }
      if (state.theme === "texture" && level === 2) {
        sectionCounter += 1;
        const parts = splitHeadingCaption(item.text);
        const num = String(sectionCounter).padStart(2, "0");
        const kicker = parts.sub
          ? `<span style="display:inline-block;margin-left:14px;color:#184731;font-size:11px;font-weight:800;letter-spacing:3px;line-height:1.4;vertical-align:30px;">${escapeHtml(parts.sub)}</span>`
          : "";
        const rule = `<span style="display:inline-block;width:72px;height:6px;border-radius:3px;background-color:#184731;background-image:linear-gradient(90deg,#184731,#CAAD71);vertical-align:middle;"></span><span style="display:inline-block;width:6px;height:6px;margin-left:5px;border-radius:3px;background-color:#111827;vertical-align:middle;"></span>`;
        return `<section style="margin:56px 0 30px;text-align:left;"><section style="margin:0 0 0 -3px;height:70px;overflow:hidden;line-height:0.82;white-space:nowrap;"><span style="display:inline-block;color:#E0EAE2;font-size:92px;font-style:italic;font-weight:900;letter-spacing:-3px;line-height:0.82;vertical-align:top;">${num}</span>${kicker}</section><section style="margin:-20px 0 0 10px;"><p style="margin:0;padding:0;color:#111827;font-size:23px;font-weight:900;line-height:1.4;text-align:left;">${copyInlineMarkdown(parts.title)}</p><p style="margin:12px 0 0;padding:0;line-height:0;">${rule}</p></section></section>`;
      }
      if (state.theme === "texture" && level === 3) {
        return `<p style="margin:34px 0 14px;padding:0;text-align:left;"><span style="display:inline-block;width:18px;height:3px;margin-right:10px;border-radius:2px;background-color:#184731;vertical-align:middle;"></span><span style="color:#111827;font-size:18px;font-weight:900;line-height:1.5;vertical-align:middle;">${copyInlineMarkdown(item.text)}</span></p>`;
      }
      const parts = splitHeadingCaption(item.text);
      const sub = parts.sub || "SECTION";
      if (level === 2 && ATLAS_HEADING_STYLES.includes(headingKind)) return atlasCopyHeading(item);
      if (level === 2 && headingKind === "poster") {
        const prefix = headingPrefix(level);
        const title = `${parts.title}${parts.title.endsWith("#") ? "" : "#"}`;
        return `<h3 style="${headingStyle(level)}">${prefix}<span style="display:block;margin:0 0 4px;">${copyInlineMarkdown(title)}</span><span style="display:block;color:${state.textColor};font-size:${Math.max(12, Math.round(getHeadingSize(2) * 0.42))}px;font-weight:700;letter-spacing:.12em;">${escapeHtml(sub)}</span></h3>`;
      }
      if (level === 2 && headingKind === "panel") {
        const prefix = headingPrefix(level);
        return `<h3 style="${headingStyle(level)}">${prefix}<span style="display:inline-block;vertical-align:middle;"><span style="display:inline-block;padding:6px 12px;background-color:${state.textColor};color:${state.pageColor};font-size:${Math.max(14, Math.round(getHeadingSize(2) * 0.72))}px;font-weight:800;line-height:1.25;">${copyInlineMarkdown(parts.title)}</span><br/><span style="display:inline-block;margin-top:6px;color:${state.textColor};font-size:${Math.max(11, Math.round(getHeadingSize(2) * 0.38))}px;font-weight:700;letter-spacing:.14em;">${escapeHtml(sub)}</span></span></h3>`;
      }
      if (level === 2 && headingKind === "oval") {
        return `<h3 style="${headingStyle(level)}">${headingPrefix(level)}<span style="display:block;">${copyInlineMarkdown(parts.title)}</span></h3>`;
      }
      return `<h3 style="${headingStyle(level)}">${headingPrefix(level)}${copyInlineMarkdown(item.text)}</h3>`;
    }
    if (item.type === "blank") {
      return globalThis.YoocoArticleGaps?.blankCopyHtml(textStyle) || `<p style="${textStyle}"><br></p>`;
    }
    if (item.type === "paragraph") {
      const paragraphTags = (item.tags || []).map((tag) => ({ ...tag }));
      const marked = islandMarkedText(item.text, paragraphTags);
      return `<p style="${textStyle}">${islandFillTags(copyInlineMarkdown(marked.text), marked.slots, true)}</p>`;
    }
    if (item.type === "quote") {
      if (state.showQuote && state.theme === "texture") {
        const source = textureQuoteSource(item.title);
        const sourceHtml = source
          ? `<p style="margin:10px 0 0;padding:0;color:#94A3B8;font-size:12px;font-weight:600;letter-spacing:0.5px;line-height:1.6;text-align:left;">${escapeHtml(source)}</p>`
          : "";
        const rule = `<span style="display:inline-block;width:56px;height:5px;border-radius:3px;background-color:#184731;background-image:linear-gradient(90deg,#184731,#CAAD71);vertical-align:middle;"></span><span style="display:inline-block;width:5px;height:5px;margin-left:5px;border-radius:3px;background-color:#111827;vertical-align:middle;"></span>`;
        return `<section style="margin:40px 0;padding:8px 28px 30px;border-radius:22px;background-color:#F5F8F6;overflow:hidden;text-align:left;"><p style="margin:18px 0 4px -2px;padding:0;color:#E2D6BA;font-size:96px;font-weight:700;line-height:0.72;text-align:left;">“</p><p style="margin:0;padding:0;color:#111827;font-size:22px;font-weight:900;line-height:1.7;letter-spacing:0.5px;text-align:left;">${copyInlineMarkdown(item.text)}</p><p style="margin:18px 0 0;padding:0;line-height:0;">${rule}</p>${sourceHtml}</section>`;
      }
      const quoteTags = (item.tags || []).map((tag) => ({ ...tag }));
      const quoteMarked = islandMarkedText(item.text, quoteTags);
      const quoteHtml = islandFillTags(copyInlineMarkdown(quoteMarked.text), quoteMarked.slots, true);
      const quoteClass = state.theme === "island" ? ` class="${islandBlockClass("ac-card", item.className)}"` : "";
      const quoteBox = state.theme === "island" ? islandCopySurfaceStyle(item.className, "quote") : quoteStyle;
      if (state.showQuote) return `<section${quoteClass} style="${quoteBox}"><p style="margin:0 0 7px;padding:0;text-align:${bodyAlign};${quoteTitleStyle}">${escapeHtml(item.title || "引用")}</p><p style="margin:0;padding:${cardKind === "band" ? `0 ${state.cardPadding}px` : "0"};color:${state.textColor};text-align:${bodyAlign};">${quoteHtml}</p></section>`;
      return `<p style="${textStyle}font-style:italic;">${quoteHtml}</p>`;
    }
    if (item.type === "card") {
      const cardTags = (item.tags || []).map((tag) => ({ ...tag }));
      const cardMarked = islandMarkedText(item.text, cardTags);
      const cardHtml = islandFillTags(copyInlineMarkdown(cardMarked.text), cardMarked.slots, true);
      const cardClass = state.theme === "island" ? ` class="${islandBlockClass("ac-card", item.className)}"` : "";
      const cardBox = state.theme === "island" ? islandCopySurfaceStyle(item.className, "card") : cardStyle;
      return `<section${cardClass} style="${cardBox}"><p style="margin:0 0 7px;padding:0;text-align:${bodyAlign};${contentCardTitleStyle}">${escapeHtml(item.title || "重点提示")}</p><p style="margin:0;padding:${cardKind === "band" ? `0 ${state.cardPadding}px` : "0"};color:${state.textColor};text-align:${bodyAlign};">${cardHtml}</p></section>`;
    }
    if (item.type === "highlightBox") {
      const highlightBoxStyle = `margin:18px 0 22px;padding:${state.cardPadding}px;border-radius:${state.cardRadius}px;background-color:${highlightColor};color:${highlightTextColor};font-size:${Math.max(12, state.fontSize - 1)}px;line-height:${state.lineHeight};text-align:${bodyAlign};`;
      return `<section style="${highlightBoxStyle}"><p style="margin:0 0 7px;padding:0;color:${highlightTextColor};font-size:${state.cardTitleSize}px;font-weight:800;letter-spacing:.1em;text-align:${bodyAlign};">${escapeHtml(item.title || "重点")}</p><p style="margin:0;padding:0;color:${highlightTextColor};font-weight:700;text-align:${bodyAlign};">${copyInlineMarkdown(item.text)}</p></section>`;
    }
    if (item.type === "header") {
      const sub = item.sub
        ? `<p style="margin:0 0 14px;padding:0;color:${mutedColor};font-size:${Math.max(13, state.fontSize - 1)}px;line-height:1.6;text-align:left;">${escapeHtml(item.sub)}</p>`
        : "";
      const slot = `<section style="${imageBoxStyle}"><p style="margin:0;color:inherit;text-align:center;">头图</p></section>`;
      return `<section style="margin:0 0 8px;text-align:left;"><h3 style="${headingStyle(2)}">${escapeHtml(item.title || "标题")}</h3>${sub}${slot}</section>`;
    }
    if (item.type === "mediaGrid" || item.type === "pointGrid") return copyGridBlockHtml(item, copyInlineMarkdown);
    if (item.type === "steps") {
      const title = escapeHtml(item.title || "操作步骤");
      const rows = (item.items || []).map((entry, index) => {
        const n = index + 1;
        const badge = `<span style="display:inline-block;min-width:28px;margin-right:10px;color:${softAccent};font-size:${Math.round(state.fontSize * 1.15)}px;font-weight:${state.headingWeight};">${String(n).padStart(2, "0")}</span>`;
        return `<p style="margin:0 0 ${state.listItemSpacing}px;padding:0;color:${state.textColor};font-size:${state.fontSize}px;line-height:${state.lineHeight};text-align:${bodyAlign};">${badge}<span>${copyInlineMarkdown(entry)}</span></p>`;
      }).join("");
      return `<section style="${cardBoxStyle("soft", state.cardColor)}"><p style="margin:0 0 12px;padding:0;text-align:${bodyAlign};${contentCardTitleStyle}">${title}</p>${rows}</section>`;
    }
    if (item.type === "stat") {
      const title = escapeHtml(item.title || "关键数据");
      const cells = (item.items || []).map((entry) => {
        const value = escapeHtml(entry.value || "");
        const label = escapeHtml(entry.label || "");
        const statInk = state.theme === "bauhaus" ? state.linkColor : state.accentColor;
        return `<section style="display:inline-block;width:46%;margin:6px 2% 8px 0;vertical-align:top;text-align:center;"><p style="margin:0;padding:0;color:${statInk};font-size:${Math.max(22, state.headingSize - 2)}px;font-weight:${state.headingWeight};line-height:1.2;text-align:center;">${value}</p><p style="margin:4px 0 0;padding:0;color:${mutedColor};font-size:${Math.max(11, state.captionSize)}px;line-height:1.5;text-align:center;">${label}</p></section>`;
      }).join("");
      return `<section style="${cardBoxStyle("outline", state.cardColor)}"><p style="margin:0 0 12px;padding:0;text-align:${bodyAlign};${contentCardTitleStyle}">${title}</p><section style="margin:0;padding:0;text-align:left;">${cells}</section></section>`;
    }
    if (item.type === "divider" && state.showDivider) {
      const doodle = dividerDoodleLook(item);
      if (doodle && globalThis.YoocoDoodleDivider) {
        return globalThis.YoocoDoodleDivider.doodleCopyHtml(doodle, state.dividerMargin, isDarkCopyPage());
      }
      if (state.theme === "island") {
        const kind = islandDividerKind(item.className);
        return `<section style="margin:18px 0;text-align:center;line-height:1;">${islandDividerHtml(kind, true)}</section>`;
      }
      if (state.theme === "emoji") {
        const rule = escapeHtml(emojiDividerText(item.text));
        return `<p style="margin:28px 0;padding:0;text-align:center;color:${mutedColor};font-size:15px;line-height:1.6;letter-spacing:.08em;">${rule}</p>`;
      }
      if (state.theme === "texture") {
        const line = (direction) => `<span style="display:inline-block;width:70px;height:3px;border-radius:2px;background-color:#184731;background-image:linear-gradient(90deg,${direction});vertical-align:middle;"></span>`;
        const square = (color) => `<span style="display:inline-block;width:8px;height:8px;margin:0 4px;border-radius:2px;background-color:${color};vertical-align:middle;"></span>`;
        return `<section style="margin:40px 0;text-align:center;line-height:1;">${line("#FFFFFF,#184731")}${square("#CAAD71")}${square("#111827")}${square("#CAAD71")}${line("#184731,#FFFFFF")}</section>`;
      }
      return themeDividerHtml();
    }
    if (item.type === "image") {
      if (item.url) {
        const meta = getCopyImageMeta(item.url);
        const dataAttrs = meta
          ? ` data-w="${meta.width}"${meta.ratio ? ` data-ratio="${meta.ratio}"` : ""}`
          : "";
        const captionAlign = state.theme === "business" ? "left" : "center";
        return `<section style="margin:22px 0 26px;text-align:${captionAlign};"><img src="${escapeHtml(item.url)}" alt="${escapeHtml(item.alt)}"${dataAttrs} style="display:block;width:100%;max-width:100%;height:auto;margin:0 auto;border-radius:${state.imageRadius}px;" /><p style="margin:7px 0 0;color:${mutedColor};font-size:${state.captionSize}px;line-height:1.6;text-align:${captionAlign};">${escapeHtml(item.alt || "文章配图")}</p></section>`;
      }
      if (state.showImage) {
        return `<section style="${imageBoxStyle}"><p style="margin:0;color:inherit;text-align:center;">${escapeHtml(item.alt || "图片待补")}</p></section>`;
      }
      return `<p style="${textStyle}color:${mutedColor};">[图片：${escapeHtml(item.alt || "待补")}]</p>`;
    }
    if (item.type === "list") {
      const marker = (ordered, index) => {
        const n = index + 1;
        if (ordered) {
          if (state.theme === "emoji") {
            return `<span style="display:inline-block;min-width:1.4em;margin-right:6px;color:${mutedColor};font-size:${state.fontSize}px;font-weight:650;line-height:${state.lineHeight};vertical-align:baseline;">${n}.</span>`;
          }
          if (listKind === "circle") {
            const circleInk = state.theme === "citrus" ? titleColor : state.pageColor;
            const circleFill = state.theme === "bauhaus" ? state.linkColor : state.accentColor;
            const circleEdge = isHardEdgeTheme(state.theme) ? `border:2px solid ${state.borderColor};` : "";
            return `<span style="display:inline-block;box-sizing:border-box;width:22px;height:22px;line-height:18px;text-align:center;border-radius:50%;background-color:${circleFill};${circleEdge}color:${circleInk};font-size:${Math.max(11, state.fontSize - 4)}px;font-weight:800;margin-right:8px;">${n}</span>`;
          }
          if (listKind === "ghost") return `<span style="display:inline-block;min-width:30px;color:${ghostAccent};font-size:${Math.round(state.fontSize * 1.4)}px;font-weight:${state.headingWeight};vertical-align:-2px;margin-right:6px;">${String(n).padStart(2, "0")}</span>`;
          if (listKind === "check") return `<span style="color:${state.accentColor};font-weight:800;margin-right:8px;">→</span>`;
          return `<span style="color:${state.accentColor};font-weight:700;margin-right:6px;">${n}.</span>`;
        }
        if (state.theme === "emoji") return "";
        if (listKind === "circle") return `<span style="display:inline-block;width:8px;height:8px;border-radius:50%;background-color:${state.accentColor};margin:0 10px 2px 2px;vertical-align:middle;"></span>`;
        if (listKind === "ghost") return `<span style="color:${ghostAccent};margin-right:8px;">—</span>`;
        if (listKind === "check") return `<span style="color:${state.accentColor};font-weight:800;margin-right:8px;">✓</span>`;
        return `<span style="color:${state.accentColor};margin-right:6px;">•</span>`;
      };
      const itemStyleFor = (depth, ordered) => {
        const emojiPlain = state.theme === "emoji" && !ordered;
        const pad = emojiPlain
          ? (depth ? (depth * 1.25).toFixed(2) : "0")
          : (depth ? (listBase + depth * 1.25).toFixed(2) : listBase);
        return `margin:0 0 ${state.listItemSpacing}px;padding-left:${pad}em;color:${state.textColor};font-size:${state.fontSize}px;line-height:${state.lineHeight};letter-spacing:${state.letterSpacing}px;text-align:left;text-indent:0;`;
      };
      const listTags = (item.tags || []).map((tag) => ({ ...tag }));
      const renderNodes = (nodes, ordered, depth) => (nodes || []).map((node, index) => {
        const nested = groupListChildren(node.children).map((group) => renderNodes(group.nodes, group.ordered, depth + 1)).join("");
        const marked = islandMarkedText(node.text, listTags);
        return `<p style="${itemStyleFor(depth, ordered)}">${marker(ordered, index)}<span>${islandFillTags(copyInlineMarkdown(marked.text), marked.slots, true)}</span></p>${nested}`;
      }).join("");
      const itemsHtml = renderNodes(nestListItems(item.items), Boolean(item.ordered), 0);
      return `<section style="margin:0 0 ${state.paragraphSpacing}px;text-align:left;">${itemsHtml}</section>`;
    }
    if (item.type === "table") {
      const writer = globalThis.YoocoArticleTable?.tableCopyHtml;
      if (writer) {
        return writer(item, {
          border: state.dividerColor || state.borderColor || "#dedfd8",
          textColor: state.textColor,
          titleColor,
          pageColor: state.pageColor,
          cardColor: state.cardColor,
          fontSize: state.fontSize,
          lineHeight: state.lineHeight,
          paragraphSpacing: state.paragraphSpacing,
          renderCell: (cell) => copyInlineMarkdown(cell),
        });
      }
      const border = state.dividerColor || state.borderColor || "#dedfd8";
      const tableStyle = `width:100%;border-collapse:collapse;margin:0 0 ${state.paragraphSpacing}px;color:${state.textColor};font-size:${state.fontSize}px;line-height:${state.lineHeight};text-align:left;`;
      const cellBase = `border:1px solid ${border};padding:8px 10px;line-height:${state.lineHeight};font-size:${state.fontSize}px;letter-spacing:0;`;
      const headers = item.headers || [];
      const aligns = item.aligns || [];
      const alignOf = (index) => (aligns[index] === "center" || aligns[index] === "right" ? aligns[index] : "left");
      const head = headers.map((cell, index) => `<th style="${cellBase}background-color:${state.cardColor};color:${titleColor};font-weight:700;text-align:${alignOf(index)};">${copyInlineMarkdown(cell)}</th>`).join("");
      const rows = (item.rows || []).map((row) => `<tr>${(row || []).map((cell, index) => `<td style="${cellBase}background-color:${state.pageColor};color:${state.textColor};font-weight:400;text-align:${alignOf(index)};">${copyInlineMarkdown(cell)}</td>`).join("")}</tr>`).join("");
      return `<table style="${tableStyle}"><thead><tr>${head}</tr></thead>${rows ? `<tbody>${rows}</tbody>` : ""}</table>`;
    }
    if (item.type === "code") {
      return `<section style="${codeStyle}"><p style="margin:0;padding:0;color:${codeColor};font-size:${state.codeFontSize}px;line-height:${state.codeLineHeight};text-align:left;">${formatCodeForWechat(item.text)}</p></section>`;
    }
    return "";
  })(), String(item.sourceIndex ?? "")));
  if (tocHtmlBlock) {
    const leadIndex = body.findIndex((part) => part.includes('data-yooco-lead="1"'));
    body.splice(leadIndex >= 0 ? leadIndex + 1 : 0, 0, tocHtmlBlock);
  }
  body = body.map((part) => part.replace(' data-yooco-lead="1"', ""));
  if (signatureHtmlBlock) body.push(signatureHtmlBlock);
  const bodyHtml = body.join("");
  const titleHtml = model.title
    ? (state.theme === "island"
      ? (() => {
        const decor = islandDecor(model.titleClass, "ribbon");
        return paintCopyWithBlockStyle(`<section style="margin:4px 0 18px;text-align:center;">${islandShapeHtml("ribbon", decor.color, escapeHtml(model.title), true, false)}</section>`, "title");
      })()
      : paintCopyWithBlockStyle(`<h2 style="${titleStyle}">${escapeHtml(model.title)}</h2>`, "title"))
    : "";
  // 微信阅读页自己会留左右大约 16–20px。再写 32px 会叠成手机上左右各约 50px 的白边。
  // 左右只留 4px，让硬边主题右侧 4px 投影还留在这一圈里；上下仍是 40px。
  // 外层宽度 100%，并按边框盒计算，避免左右内边距把盒子撑出屏幕。不用固定宽，也不居中。
  // 深色底色画在这一层上，收左右距不会把底色收成窄条。对齐仍写 left，不用 start/end。
  const frameStyle = isDarkCopyPage() ? "padding:40px 4px;min-height:240px;" : "padding:40px 4px;";
  let html = `<section style="box-sizing:border-box;width:100%;max-width:100%;margin:0;${frameStyle}background-color:${state.pageColor};color:${state.textColor};font-size:${state.fontSize}px;line-height:${state.lineHeight};text-align:left;">${titleHtml}${bodyHtml}</section>`;
  if (lockBrandColor?.checked) html = applyDataNoDark(html);
  html = stripLogicalTextAlign(html);
  const copyImage = globalThis.YoocoCopyImage;
  if (!copyImage) {
    lastCopyLocalImages = 0;
    return html;
  }
  const rewritten = copyImage.rewriteCopyHtmlImages(html);
  lastCopyLocalImages = rewritten.localCount;
  return rewritten.html;
}

function darkCopyHint() {
  if (!isDarkCopyPage()) return "";
  const brand = lockBrandColor && !lockBrandColor.checked ? "建议勾选「保留品牌色」。" : "";
  return `后台预览区可能仍白底，以正文炭黑块为准。${brand}`;
}

function buildCopyPlain(html) {
  const model = getArticleModel();
  const blocks = model.blocks.map((item) => {
    if (item.type === "list") return (item.items || []).map((entry) => `${entry && typeof entry === "object" && entry.depth ? "  " : ""}${listItemText(entry)}`).filter((line) => line.trim()).join("\n");
    if (item.type === "table") {
      const head = (item.headers || []).join(" | ");
      const rows = (item.rows || []).map((row) => (row || []).join(" | "));
      return [head, ...rows].filter(Boolean).join("\n");
    }
    if (item.type === "steps") return [item.title, ...(item.items || [])].filter(Boolean).join("\n");
    if (item.type === "stat") return [item.title, ...(item.items || []).map((entry) => `${entry.value || ""}${entry.label ? ` ${entry.label}` : ""}`)].filter(Boolean).join("\n");
    if (item.type === "divider") return item.text || "——";
    if (item.type === "image") {
      const copyImage = globalThis.YoocoCopyImage;
      return copyImage ? copyImage.plainImageLine(item.url, item.alt) : (item.alt || "文章配图");
    }
    if (["quote", "card", "highlightBox"].includes(item.type)) return [item.title, item.text].filter(Boolean).join("：");
    if (item.type === "header") return [item.title, item.sub, "头图"].filter(Boolean).join("\n");
    if (item.type === "mediaGrid") return [item.alt || "图片格", item.text].filter(Boolean).join("\n");
    if (item.type === "pointGrid") return (item.items || []).map((entry) => [entry.title, entry.text].filter(Boolean).join("：")).filter(Boolean).join("\n");
    if (item.type === "blank") return "\n";
    return item.text || "";
  }).filter(Boolean);
  const plain = [model.title, ...blocks].filter(Boolean).join("\n\n") || html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  return globalThis.YoocoCopyImage?.scrubCopyPlain(plain) || plain;
}

function copyHtmlWithExecCommand(html, plain) {
  const safeHtml = stripLogicalTextAlign(html);
  const holder = document.createElement("section");
  holder.contentEditable = "true";
  holder.innerHTML = safeHtml;
  holder.style.cssText = "position:fixed;left:-10000px;top:0;width:640px;height:auto;opacity:0;";
  document.body.appendChild(holder);
  holder.focus();
  const selection = window.getSelection();
  const range = document.createRange();
  range.selectNodeContents(holder);
  selection.removeAllRanges();
  selection.addRange(range);
  // 浏览器复制时会把没写对齐的块算成 text-align:start。这里改用我们自己的 HTML。
  const onCopy = (event) => {
    if (!event.clipboardData) return;
    event.preventDefault();
    event.clipboardData.setData("text/html", safeHtml);
    event.clipboardData.setData("text/plain", plain || "");
  };
  document.addEventListener("copy", onCopy, true);
  let copied = false;
  try {
    copied = document.execCommand("copy");
  } finally {
    document.removeEventListener("copy", onCopy, true);
    selection.removeAllRanges();
    holder.remove();
  }
  return copied;
}

async function copyRichText() {
  if (!articleSource.trim()) {
    setFeedback("还没有可复制的排版");
    return;
  }
  flushPendingPreviewEdits();
  const stored = await replaceDataImages(articleSource);
  if (!stored.ok) {
    setFeedback("图片没存上");
    setStatus("有图片没存上，这次没有复制。没有调用优化，也不计积分。");
    return;
  }
  if (stored.markdown !== articleSource) commitArticleMarkdown(stored.markdown);
  updateCompliancePanel();
  const report = getComplianceReport();
  const html = buildCopyHtml();
  if (lastCopyLocalImages) {
    setFeedback("图片没存上");
    setStatus("有图片还是本机地址，这次没有复制。没有调用优化，也不计积分。");
    return;
  }
  const plain = buildCopyPlain(html);
  const tips = report.items
    .filter((item) => item.severity === "risk" || item.severity === "warn")
    .slice(0, 3)
    .map((item) => item.title);
  try {
    const copied = copyHtmlWithExecCommand(html, plain);
    if (!copied) {
      if (!window.ClipboardItem || !navigator.clipboard?.write) throw new Error("copy-unsupported");
      const safeHtml = stripLogicalTextAlign(html);
      await navigator.clipboard.write([new ClipboardItem({ "text/html": new Blob([safeHtml], { type: "text/html" }), "text/plain": new Blob([plain], { type: "text/plain" }) })]);
    }
    const darkHint = darkCopyHint();
    let copiedMessage = tips.length ? "已复制 · 发布前请检查提醒" : "已复制";
    if (darkHint) {
      copiedMessage = tips.length
        ? `已复制。${darkHint}发布前请检查提醒。`
        : `已复制。${darkHint}`;
    }
    setFeedback(copiedMessage);
    setStatus("文章已复制，可粘贴到公众号发布页。");
  } catch {
    setFeedback("复制失败，请检查剪贴板权限");
  }
  window.setTimeout(() => { setFeedback(""); }, (tips.length || isDarkCopyPage()) ? 8000 : 5000);
}

function exportConfig() {
  flushPendingPreviewEdits();
  const payload = {
    version: 3,
    updatedAt: new Date().toISOString(),
    template: { type: "universal", name: isTheme()
      ? `精选主题 · ${THEMES[state.theme].label}`
      : `${MOODS[currentMood].label} · ${SKINS[currentSkin].label}`, params: { ...getTemplateParams(), mood: currentMood, skin: currentSkin } },
    article: { source: articleSource, title: articleTitleOverride },
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = articleSource ? "yooco-article-layout.json" : "wechat-style-template.json";
  anchor.click();
  URL.revokeObjectURL(url);
}

function applyStoredParams(incoming) {
  const allowed = Object.keys(TEMPLATE_DEFAULTS);
  const normalized = normalizeTemplateParams(incoming);
  const importedTheme = THEMES[normalized.theme] ? normalized.theme : "";
  const retiredTheme = Boolean(incoming?.theme && incoming.theme !== "classic" && !THEMES[incoming.theme]);
  if (retiredTheme) {
    currentSkin = DEFAULT_SKIN;
    currentMood = DEFAULT_MOOD;
    Object.assign(state, buildSkinState(DEFAULT_SKIN));
  } else if (importedTheme) {
    Object.assign(state, buildThemeState(importedTheme));
    allowed.forEach((key) => { if (incoming[key] !== undefined) state[key] = normalized[key]; });
    state.theme = importedTheme;
  } else {
    const importedSkin = SKINS[normalized.skin] ? normalized.skin
      : SKINS[incoming?.skin] ? incoming.skin : "";
    if (importedSkin) {
      currentSkin = importedSkin;
      currentMood = skinMood(importedSkin);
      Object.assign(state, buildSkinState(importedSkin));
    }
    state.theme = "classic";
    allowed.forEach((key) => { if (incoming[key] !== undefined) state[key] = normalized[key]; });
  }
  reconcileVibe();
  return retiredTheme;
}

function importConfig(file) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const payload = JSON.parse(String(reader.result));
      const incoming = payload.template?.params || payload.params || payload;
      const retiredTheme = applyStoredParams(incoming);
      if (typeof payload.article?.source === "string") {
        articleSource = payload.article.source;
        articleTitleOverride = typeof payload.article.title === "string" ? payload.article.title : "";
        blockTypeOverrides = {};
        clearBlockStyles();
        if (articleInput) articleInput.value = articleSource;
        persistArticleSource();
      }
      styleTouched = true;
      syncMoodUI();
      syncVibeUI();
      syncControls();
      render();
    copyFeedback.textContent = retiredTheme ? "原主题已移除，已切换为经典主题。" : "配置已导入。";
    } catch {
      copyFeedback.textContent = "配置文件无法读取，请检查 JSON 格式。";
    }
  };
  reader.readAsText(file);
}

function persistArticleSource() {
  try {
    if (articleSource) localStorage.setItem("yooco-article-source", articleSource);
    else localStorage.removeItem("yooco-article-source");
    if (articleTitleOverride) localStorage.setItem("yooco-article-title", articleTitleOverride);
    else localStorage.removeItem("yooco-article-title");
    localStorage.setItem("yooco-infer-first-line-title", String(inferFirstLineTitle));
    localStorage.setItem("yooco-block-type-overrides", JSON.stringify(blockTypeOverrides));
  } catch {
    if (copyFeedback) copyFeedback.textContent = "图片已显示。文章太大，刷新后可能丢失。";
  }
}

function trimInvalidOverrides() {
  const blockLength = parseArticle(articleSource).blocks.length;
  Object.keys(blockTypeOverrides).forEach((index) => {
    if (Number(index) >= blockLength) delete blockTypeOverrides[index];
  });
}

function applyArticleSource(showStatus = true) {
  if (articleInput) {
    const incoming = articleInput.value.trim();
    if (incoming !== articleSource) articleSource = incoming;
  }
  trimInvalidOverrides();
  persistArticleSource();
  if (articleSource) {
    const model = parseArticle(articleSource);
    setStatus(`已更新 ${model.blocks.length} 个内容块`);
    showOptimizeHint("");
  } else {
    setStatus("");
  }
  if (showStatus) setFeedback(articleSource ? "预览已更新" : "");
  render();
}

function clearArticleSource() {
  if (articleInput) articleInput.value = "";
  articleSource = "";
  articleTitleOverride = "";
  blockTypeOverrides = {};
  clearBlockStyles();
  lastAiResult = null;
  persistArticleSource();
  setStatus("");
  setFeedback("");
  render();
}

function splitLongTextLine(line) {
  const held = [];
  line = String(line).replace(/!\[[^\]]*\]\([^)\s]+(?:\s+"[^"]*")?\)|\[[^\]]+\]\(https?:\/\/[^)\s]+\)|https?:\/\/[^\s<>\])）]+/gi, (token) => {
    const mark = String.fromCharCode(0xE000 + held.length);
    held.push(token);
    return mark;
  });
  const sentenceCandidates = line.match(/[^。！？!?；;]+[。！？!?；;]?/g) || [line];
  const sentences = sentenceCandidates.flatMap((sentence) => {
    if (sentence.length <= 108) return [sentence];
    const pieces = [];
    let remaining = sentence;
    while (remaining.length > 108) {
      const windowText = remaining.slice(0, 96);
      const separator = Math.max(windowText.lastIndexOf("，"), windowText.lastIndexOf(","), windowText.lastIndexOf("、"), windowText.lastIndexOf("："), windowText.lastIndexOf(":"));
      const cutAt = separator >= 52 ? separator + 1 : 88;
      pieces.push(remaining.slice(0, cutAt));
      remaining = remaining.slice(cutAt);
    }
    if (remaining) pieces.push(remaining);
    return pieces;
  });
  const segments = [];
  let current = "";
  sentences.forEach((sentence) => {
    const candidate = `${current}${sentence}`;
    if (current && candidate.length > 96 && current.length >= 46) {
      segments.push(current.trim());
      current = sentence;
    } else {
      current = candidate;
    }
  });
  if (current.trim()) segments.push(current.trim());
  return segments.join("\n\n").replace(/[\uE000-\uF8FF]/g, (ch) => held[ch.charCodeAt(0) - 0xE000] ?? ch);
}

function autoSegmentArticle() {
  const raw = (articleInput ? articleInput.value : articleSource).trim();
  if (!raw) {
    copyFeedback.textContent = "请先粘贴文章，再使用智能分段。";
    return;
  }
  let inCode = false;
  const structured = raw.replace(/\r\n?/g, "\n").split("\n").map((line) => {
    const trimmed = line.trim();
    if (trimmed.startsWith("```")) {
      inCode = !inCode;
      return line;
    }
    const isMarkdownBlock = /^(#{1,6}\s|>\s?|[-*+]\s+|!\[|---+$|\*\*\*+$)/.test(trimmed);
    if (inCode || isMarkdownBlock || line.length < 96) return line;
    return splitLongTextLine(line);
  }).join("\n");
  if (articleInput) articleInput.value = structured;
  else articleSource = structured;
  blockTypeOverrides = {};
  clearBlockStyles();
  lastAiResult = null;
  applyArticleSource(false);
  copyFeedback.textContent = "已分段";
}

function clipboardImageFiles(data) {
  const allowed = new Set(["image/png", "image/jpeg", "image/gif", "image/webp"]);
  const fromItems = Array.from(data?.items || [])
    .filter((item) => item.kind === "file" && allowed.has(item.type))
    .map((item) => item.getAsFile())
    .filter(Boolean);
  if (fromItems.length) return fromItems;
  return Array.from(data?.files || []).filter((file) => allowed.has(file.type));
}

function imageUploadStatus(status) {
  if (status === 413) return "这张图片太大，没有贴进文章";
  if (status === 429) return "图片传得太勤，过一会儿再贴。没有调用优化，也不计积分。";
  return "这张图没存上，没有放进文章。没有调用优化，也不计积分。";
}

async function uploadArticleImageBlob(blob, type) {
  if (!blob || blob.size > EMBEDDED_IMAGE_MAX_BYTES) return { ok: false, status: 413 };
  let response;
  try {
    response = await fetch("/api/article-images", {
      method: "POST",
      headers: { "content-type": type || blob.type || "application/octet-stream" },
      body: blob,
    });
  } catch {
    return { ok: false, status: 503 };
  }
  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }
  const imagePath = payload && payload.path;
  if (!response.ok || !payload?.ok || !/^\/api\/article-images\/[a-f0-9]{32}$/.test(imagePath || "")) {
    return { ok: false, status: response.status || 503 };
  }
  return { ok: true, path: imagePath };
}

async function uploadDataUrl(dataUrl) {
  const match = String(dataUrl || "").match(/^data:(image\/(?:png|jpeg|gif|webp));base64,([a-z0-9+/=]+)$/i);
  if (!match) return { ok: false, status: 400 };
  const binary = atob(match[2]);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
  return uploadArticleImageBlob(new Blob([bytes], { type: match[1].toLowerCase() }), match[1].toLowerCase());
}

async function replaceDataImages(markdown) {
  const source = String(markdown || "");
  if (/!\[[^\]]*\]\(blob:/i.test(source)) return { ok: false, status: 400, markdown: source };
  const found = [...new Set(source.match(/data:image\/(?:png|jpeg|gif|webp);base64,[a-z0-9+/=]+/gi) || [])];
  if (!found.length) return { ok: true, markdown: source };
  let next = source;
  let failed = false;
  let status = 0;
  for (const dataUrl of found) {
    const uploaded = await uploadDataUrl(dataUrl);
    if (!uploaded.ok) {
      failed = true;
      status = uploaded.status;
      next = next.split(dataUrl).join("");
      continue;
    }
    next = next.split(dataUrl).join(uploaded.path);
  }
  next = next.replace(/!\[[^\]]*\]\(\s*\)/g, "").replace(/\n{3,}/g, "\n\n").trim();
  return { ok: !failed, status, markdown: next };
}

async function handleRichTextPaste(event) {
  const data = event.clipboardData;
  const files = clipboardImageFiles(data);
  const target = event.target?.nodeType === 1 ? event.target : event.target?.parentElement;
  const inSource = Boolean(articleInput && target && (target === articleInput || articleInput.contains(target)));
  // 上传会等网络。选区必须在等待之前记下，否则回来时光标可能已经不在原来的段落里。
  let previewCaret = inSource ? null : capturePreviewCaret();
  const inPreview = !inSource && Boolean(articleBody && target && (target === articleBody || articleBody.contains(target) || previewCaret));
  const html = data?.getData("text/html") || "";
  const hasHtml = Boolean(html && /<[a-z][\s\S]*>/i.test(html));
  const htmlHasImage = /<img\b/i.test(html);
  if (inPreview && !files.length && !htmlHasImage) return;
  if (!files.length && !hasHtml) return;
  if (inPreview) flushPendingPreviewEdits();
  const initialSource = articleSource;
  const initialTitle = articleTitleOverride;
  const readRange = previewCaret?.kind === "block" && rememberPreviewRange(previewCaret);
  const sourceCaret = inSource
    ? { start: articleInput.selectionStart ?? 0, end: articleInput.selectionEnd ?? 0 }
    : null;
  event.preventDefault();
  const pieces = [];
  let markdown = "";
  if (hasHtml) {
    const plain = (data?.getData("text/plain") || "").trim();
    markdown = keepPlainUrls(htmlToMarkdown(html), plain);
    if (markdown) pieces.push(markdown);
    else if (plain) pieces.push(plain);
  } else {
    const plain = (data?.getData("text/plain") || "").trim();
    if (plain) pieces.push(plain);
  }
  const htmlAlreadyHasImage = /!\[[^\]]*\]\((https?:\/\/|data:image\/|\/api\/article-images\/)/.test(markdown);
  let pastedImage = false;
  let uploadStatus = 0;
  if (!htmlAlreadyHasImage) {
    for (const file of files) {
      if (file.size > EMBEDDED_IMAGE_MAX_BYTES) {
        copyFeedback.textContent = "这张图片太大，没有贴进文章";
        uploadStatus = 413;
        continue;
      }
      const uploaded = await uploadArticleImageBlob(file, file.type);
      if (!uploaded.ok) {
        uploadStatus = uploaded.status;
        continue;
      }
      pieces.push(`![文章配图](${uploaded.path})`);
      pastedImage = true;
    }
  }
  if (!pieces.length) {
    if (uploadStatus) setStatus(imageUploadStatus(uploadStatus));
    return;
  }
  const stored = await replaceDataImages(pieces.join("\n\n"));
  if (!stored.markdown.trim()) {
    setStatus(imageUploadStatus(stored.status || uploadStatus || 503));
    return;
  }
  // 上传期间可能已经换稿或重绘。不能把失效的选区当成文末。
  if (inPreview) {
    flushPendingPreviewEdits();
    const retry = () => setFeedback("文章或光标位置已变化，请重新粘贴图片。");
    if (articleSource !== initialSource || articleTitleOverride !== initialTitle) return retry();
    if (previewCaret?.kind === "between") {
      for (const side of ["before", "after"]) {
        const old = previewCaret[side];
        if (!old || old.isConnected) continue;
        const current = blockElementByKey(old.dataset.blockIndex);
        if (!current || current.dataset.type !== old.dataset.type || current.textContent !== old.textContent) return retry();
        previewCaret[side] = current;
      }
    } else if (readRange && !previewCaret.host.isConnected) {
      previewCaret = readRange();
      if (!previewCaret) return retry();
    }
  }
  if (inPreview) insertMarkdownAtPreviewSelection(stored.markdown, previewCaret);
  else insertMarkdownAtCursor(stored.markdown, sourceCaret || {});
  if (!stored.ok || uploadStatus) setStatus(imageUploadStatus(stored.status || uploadStatus));
  copyFeedback.textContent = pastedImage ? "已贴入图片" : "已转换";
}

controls.forEach((control) => {
  const updateControl = () => {
    const key = control.dataset.key;
    state[key] = control.type === "checkbox" ? control.checked : control.type === "range" ? Number(control.value) : control.value;
    if (key === "readingDensity" && state.readingDensity !== "custom") {
      applyReadingDensity(state.readingDensity);
      state.vibe = "custom";
    } else if (["fontSize", "lineHeight", "paragraphSpacing"].includes(key)) state.readingDensity = "custom";
    if (VIBE_KEYS.includes(key)) state.vibe = "custom";
    styleTouched = true;
    syncControls();
    syncVibeUI();
    const rebuild = ["showQuote", "showDivider", "showImage", "showSignature", "highlightStyle", "headingStyle", "cardStyle", "listStyle", "bodyFont", "headingFont"].includes(key);
    if (rebuild) changeWorkspaceTheme(() => render());
    else render({ body: false });
  };
  control.addEventListener("input", updateControl);
  if (control.tagName === "SELECT") control.addEventListener("change", updateControl);
});

function syncDividerStyleUI() {
  const current = state.dividerStyle || "line";
  document.querySelectorAll("[data-divider-style]").forEach((button) => {
    const on = button.dataset.dividerStyle === current;
    button.setAttribute("aria-pressed", on ? "true" : "false");
    button.classList.toggle("is-active", on);
  });
}

function syncDividerStyleFromSource() {
  const api = globalThis.YoocoDoodleDivider;
  if (!api || !articleSource) return;
  const found = api.doodleMarks(articleSource);
  if (found.length === 1) state.dividerStyle = found[0];
}

function applyDividerStyle(style) {
  const api = globalThis.YoocoDoodleDivider;
  const next = style === "line" ? "line" : (api?.doodleStyle(style) || "");
  if (!next) return;
  state.dividerStyle = next;
  if (api) {
    const rewritten = api.rewriteDividerLines(articleSource, next);
    if (rewritten !== articleSource) {
      articleSource = rewritten;
      if (articleInput) articleInput.value = articleSource;
      persistArticleSource();
    }
  }
  styleTouched = true;
  syncDividerStyleUI();
  render();
}

document.querySelectorAll("[data-divider-style]").forEach((button) => {
  button.addEventListener("click", () => changeWorkspaceTheme(() => applyDividerStyle(button.dataset.dividerStyle)));
});
document.querySelector("#resetButton").addEventListener("click", () => changeWorkspaceTheme(() => {
  Object.assign(state, buildSkinState(DEFAULT_SKIN));
  state.theme = "classic";
  state.articleType = "auto";
  currentMood = DEFAULT_MOOD;
  currentSkin = DEFAULT_SKIN;
  styleTouched = false;
  awaitingContentPick = true;
  syncMoodUI();
  syncVibeUI();
  syncControls();
  render();
  setFeedback("已恢复默认");
}));
document.querySelector("#copyButton").addEventListener("click", copyRichText);
document.querySelector("#exportButton").addEventListener("click", exportConfig);
document.querySelector("#importInput").addEventListener("change", (event) => importConfig(event.target.files?.[0]));
darkPreviewToggle?.addEventListener("change", () => {
  previewStage?.classList.toggle("is-dark-preview", Boolean(darkPreviewToggle.checked));
  updateCompliancePanel();
});
lockBrandColor?.addEventListener("change", () => {
  localStorage.setItem("yooco-lock-brand-color", lockBrandColor.checked ? "1" : "0");
  updateCompliancePanel();
});
if (lockBrandColor) lockBrandColor.checked = localStorage.getItem("yooco-lock-brand-color") === "1";
aiNormalizeButton?.addEventListener("click", normalizeWithDeepSeek);
document.querySelector("#sampleTryButton")?.addEventListener("click", loadSampleTry);
articleInput?.addEventListener("paste", handleRichTextPaste);
articleBody?.addEventListener("paste", handleRichTextPaste);
articlePage?.addEventListener("mousedown", (event) => {
  if (event.button !== 0 || event.shiftKey || event.metaKey || event.ctrlKey || event.altKey) return;
  if (!articlePage.contains(event.target)) return;
  if (event.target.closest("a, button, input, textarea, label, summary")) return;
  if (event.target.closest("[contenteditable='true']")) return;
  if (!placeArticleGapCaret(event.clientY)) return;
  event.preventDefault();
});
document.addEventListener("paste", (event) => {
  const node = event.target?.nodeType === 1 ? event.target : event.target?.parentElement;
  if (!node || !articleBody) return;
  if (articleInput && (node === articleInput || articleInput.contains(node))) return;
  if (node === articleBody || articleBody.contains(node)) return;
  if (node.closest?.("input, textarea")) return;
  if (!capturePreviewCaret()) return;
  handleRichTextPaste(event);
});
articleInput?.addEventListener("input", () => {
  articleTitleOverride = "";
  applyArticleSource(false);
  syncSlashMenuFromTextarea();
});
articleInput?.addEventListener("keyup", syncSlashMenuFromTextarea);
articleInput?.addEventListener("click", syncSlashMenuFromTextarea);
articleInput?.addEventListener("keydown", (event) => {
  slashMenuKeydown(event);
});

const editorViewTabs = [document.querySelector("#resultViewTab"), document.querySelector("#sourceViewTab")];
function selectEditorView(index) {
  if (index !== 0) settleNormalizeRain();
  flushPendingPreviewEdits();
  hideSlashMenu();
  hideMediaMenu();
  const showSource = index === 1;
  if (showSource && articleInput && articleInput.value.trim() !== articleSource) articleInput.value = articleSource;
  document.querySelector("#sourcePanel").hidden = !showSource;
  previewStage.hidden = showSource;
  if (showSource) hideBlockStylePanel(true);
  editorViewTabs.forEach((tab, tabIndex) => {
    tab.setAttribute("aria-selected", String(tabIndex === index));
    tab.tabIndex = tabIndex === index ? 0 : -1;
  });
  scheduleHumanizeFloat();
  window.requestAnimationFrame(fitMobileStudio);
}
document.querySelector("#previewOutlineNav")?.addEventListener("click", (event) => {
  if (event.target.closest(".preview-outline-item") && window.matchMedia("(max-width: 823px)").matches) {
    document.querySelector("#previewOutlineToggle")?.click();
  }
});
document.querySelector("#startWriting")?.addEventListener("click", () => {
  if (!previewStage.hidden) selectEditorView(1);
  articleInput?.focus();
});
document.querySelector("#propertiesToggle")?.addEventListener("click", (event) => {
  const toggle = event.currentTarget;
  const open = toggle.getAttribute("aria-expanded") !== "true";
  document.querySelector("#styleMount").hidden = !open;
  toggle.setAttribute("aria-expanded", String(open));
  toggle.title = open ? "收起文章属性" : "展开文章属性";
  toggle.setAttribute("aria-label", toggle.title);
});
editorViewTabs.forEach((tab, index) => {
  tab?.addEventListener("click", () => selectEditorView(index));
  tab?.addEventListener("keydown", (event) => {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const next = event.key === "Home" ? 0 : event.key === "End" ? 1 : 1 - index;
    selectEditorView(next);
    editorViewTabs[next].focus();
  });
});
articleTitle.addEventListener("keydown", (event) => {
  if (event.key === "Enter") event.preventDefault();
});
articleTitle.addEventListener("input", () => {
  window.clearTimeout(previewSyncTimer);
  previewSyncTimer = window.setTimeout(() => { previewSyncTimer = 0; syncPreviewEdits(); }, 200);
});
articleBody.addEventListener("input", (event) => {
  refreshSmartGridEmpty(event.target);
  if (!event.target?.closest?.("[data-slash-slot]")) disarmStructureUndo();
  if (handleSlashInput(event)) return;
  window.clearTimeout(previewSyncTimer);
  previewSyncTimer = window.setTimeout(() => { previewSyncTimer = 0; syncPreviewEdits(); }, 200);
});
articleBody.addEventListener("keydown", (event) => {
  if (slashMenuKeydown(event)) return;
  if (event.key === "Enter") handlePreviewEnter(event);
});
articleBody.addEventListener("mousedown", handleAtomMouseDown, true);
articleBody.addEventListener("click", handleAtomClick, true);
articleBody.addEventListener("focusout", (event) => {
  const field = event.target.closest?.("[data-media-text], [data-point-title], [data-point-body], [data-media-alt]");
  if (field && !editablePlain(field)) field.innerHTML = "";
  refreshSmartGridEmpty(event.target);
  const slot = event.target.closest?.("[data-slash-slot]");
  if (!slot) return;
  window.setTimeout(() => {
    if (!slot.isConnected) return;
    if (slashMenu && !slashMenu.hidden) return;
    if (document.activeElement && slot.contains(document.activeElement)) return;
    const text = slotPlainText(slot);
    const api = globalThis.YoocoSlashCards;
    if (!text || !api || api.lineSlashQuery(text) != null) return;
    commitSlotParagraph(text);
  }, 0);
});
articleBody.addEventListener("click", (event) => {
  const pick = event.target.closest?.("[data-media-action='pick']");
  if (pick && articleBody.contains(pick)) {
    event.preventDefault();
    const block = pick.closest("[data-type='mediaGrid']");
    if (block) showMediaMenu(pick, block);
    return;
  }
  const cell = event.target.closest?.("[data-point-cell]");
  if (!cell || !articleBody.contains(cell)) return;
  if (event.target.closest?.("[contenteditable='true']")) return;
  cell.querySelector("[data-point-title]")?.focus();
});
const STRUCTURE_MENU_TYPES = new Set(["paragraph", "lead", "heading", "quote", "card", "divider"]);
let blockTypeMenu = null;
let blockTypeMenuIndex = null;

function ensureBlockTypeMenu() {
  if (blockTypeMenu) return blockTypeMenu;
  const menu = document.createElement("div");
  menu.id = "blockTypeMenu";
  menu.className = "block-type-menu";
  menu.hidden = true;
  menu.setAttribute("role", "menu");
  menu.innerHTML = [
    `<p class="block-type-menu-label">改为</p>`,
    ...STRUCTURE_TYPE_OPTIONS.map(([type, label]) =>
      `<button type="button" class="block-type-menu-item" role="menuitem" data-type="${type}">${label}</button>`),
  ].join("");
  document.body.appendChild(menu);
  menu.addEventListener("click", (event) => {
    const button = event.target.closest("[data-type]");
    if (!button || blockTypeMenuIndex == null) return;
    applyBlockTypeFromMenu(blockTypeMenuIndex, button.dataset.type);
  });
  blockTypeMenu = menu;
  return menu;
}

function hideBlockTypeMenu() {
  if (!blockTypeMenu) return;
  blockTypeMenu.hidden = true;
  blockTypeMenuIndex = null;
  articleBody?.querySelector(".is-block-menu-target")?.classList.remove("is-block-menu-target");
}

function showBlockTypeMenu(clientX, clientY, blockEl) {
  const menu = ensureBlockTypeMenu();
  const currentType = blockEl.dataset.type || "";
  blockTypeMenuIndex = Number(blockEl.dataset.blockIndex);
  articleBody.querySelectorAll(".is-block-menu-target").forEach((el) => el.classList.remove("is-block-menu-target"));
  blockEl.classList.add("is-block-menu-target");
  menu.querySelectorAll(".block-type-menu-item").forEach((button) => {
    const active = button.dataset.type === currentType;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-current", active ? "true" : "false");
  });
  menu.hidden = false;
  const pad = 8;
  const rect = menu.getBoundingClientRect();
  const left = Math.min(clientX, window.innerWidth - rect.width - pad);
  const top = Math.min(clientY, window.innerHeight - rect.height - pad);
  menu.style.left = `${Math.max(pad, left)}px`;
  menu.style.top = `${Math.max(pad, top)}px`;
}

function applyBlockTypeFromMenu(sourceIndex, type) {
  hideBlockTypeMenu();
  if (!STRUCTURE_TYPE_OPTIONS.some(([option]) => option === type)) return;
  const label = STRUCTURE_TYPE_OPTIONS.find(([option]) => option === type)?.[1] || type;
  blockTypeOverrides[sourceIndex] = type;
  persistArticleSource();
  render();
  syncPreviewEdits();
  blockTypeOverrides = {};
  persistArticleSource();
  setStatus(`已改为「${label}」`);
}

articleBody.addEventListener("contextmenu", (event) => {
  const blockEl = event.target.closest("[data-block-index][data-type]");
  if (!blockEl || !articleBody.contains(blockEl)) return;
  if (!STRUCTURE_MENU_TYPES.has(blockEl.dataset.type)) return;
  event.preventDefault();
  showBlockTypeMenu(event.clientX, event.clientY, blockEl);
});

document.addEventListener("pointerdown", (event) => {
  if (blockTypeMenu && !blockTypeMenu.hidden && !blockTypeMenu.contains(event.target)) hideBlockTypeMenu();
  if (slashMenu && !slashMenu.hidden && !slashMenu.contains(event.target)) hideSlashMenu();
  if (mediaMenu && !mediaMenu.hidden && !mediaMenu.contains(event.target) && !event.target.closest?.("[data-media-action='pick']")) hideMediaMenu();
  const selected = articleBody?.querySelector(".is-atom-selected");
  if (selected && !selected.contains(event.target)) clearAtomSelection();
});

document.addEventListener("keydown", (event) => {
  if (handleStructureUndo(event)) return;
  if (handleAtomDelete(event)) return;
  if (event.key === "Escape") {
    clearAtomSelection();
    hideBlockTypeMenu();
    hideBlockStylePanel(true);
    hideSlashMenu();
    hideMediaMenu();
  }
});

previewStage?.addEventListener("scroll", hideBlockTypeMenu, { passive: true });
window.addEventListener("resize", hideBlockTypeMenu);
previewStage?.addEventListener("scroll", hideSlashMenu, { passive: true });
window.addEventListener("resize", hideSlashMenu);
previewStage?.addEventListener("scroll", hideMediaMenu, { passive: true });
window.addEventListener("resize", hideMediaMenu);

let slashMenu = null;
let slashMenuState = null;
let pendingSlashInsert = null;
let slashLinkEditing = false;
let slashImageInput = null;
let lastCopyLocalImages = 0;

function slotPlainText(slot) {
  return (slot?.innerText || "").replace(/\u00a0/g, " ").replace(/\n/g, "").trim();
}

function refreshSlashSlot(slot) {
  if (!slot) return;
  slot.classList.toggle("is-blank", !slotPlainText(slot));
}

function hideSlashMenu() {
  if (slashMenu) slashMenu.hidden = true;
  slashMenuState = null;
  slashLinkEditing = false;
}

function ensureSlashMenu() {
  if (slashMenu) return slashMenu;
  const menu = document.createElement("div");
  menu.id = "slashCardMenu";
  menu.className = "block-type-menu slash-card-menu";
  menu.hidden = true;
  menu.setAttribute("role", "menu");
  menu.setAttribute("aria-label", "插入排版块");
  document.body.appendChild(menu);
  menu.addEventListener("click", (event) => {
    const button = event.target.closest("[data-card]");
    if (!button) return;
    event.preventDefault();
    insertSlashCard(button.dataset.card);
  });
  menu.addEventListener("mousemove", (event) => {
    const button = event.target.closest("[data-card]");
    if (!button || !slashMenuState) return;
    const buttons = [...menu.querySelectorAll("[data-card]")];
    const index = buttons.indexOf(button);
    if (index < 0 || index === slashMenuState.active) return;
    slashMenuState.active = index;
    buttons.forEach((el, itemIndex) => {
      el.classList.toggle("is-active", itemIndex === index);
      if (itemIndex === index) el.setAttribute("aria-current", "true");
      else el.removeAttribute("aria-current");
    });
  });
  slashMenu = menu;
  return menu;
}

function placeSlashMenu(anchor) {
  const menu = slashMenu;
  if (!menu || !anchor) return;
  const rect = anchor.getBoundingClientRect();
  const box = menu.getBoundingClientRect();
  const pad = 8;
  let left = rect.left;
  let top = rect.bottom + 6;
  if (top + box.height > window.innerHeight - pad) top = Math.max(pad, rect.top - box.height - 6);
  if (left + box.width > window.innerWidth - pad) left = window.innerWidth - box.width - pad;
  menu.style.left = `${Math.max(pad, left)}px`;
  menu.style.top = `${Math.max(pad, top)}px`;
}

function showSlashMenu(next) {
  if (slashLinkEditing) return;
  const api = globalThis.YoocoSlashCards;
  if (!api) return;
  const cards = api.filterSlashCards(next.query);
  const menu = ensureSlashMenu();
  const active = cards.length ? Math.min(next.active || 0, cards.length - 1) : 0;
  slashMenuState = { ...next, cards, active };
  let lastGroup = "";
  const items = cards.map((card, index) => {
    const current = index === active ? ' aria-current="true"' : "";
    const group = card.group && card.group !== lastGroup
      ? `<p class="block-type-menu-label slash-card-group">${escapeHtml(card.group)}</p>`
      : "";
    lastGroup = card.group || "";
    return `${group}<button type="button" class="block-type-menu-item${index === active ? " is-active" : ""}" role="menuitem" data-card="${card.id}"${current}>${escapeHtml(card.label)}<span class="slash-card-hint">${escapeHtml(card.hint)}</span></button>`;
  }).join("");
  menu.innerHTML = `<p class="block-type-menu-label">插入</p>${items || `<p class="slash-card-empty">没有这种块</p>`}`;
  menu.hidden = false;
  placeSlashMenu(next.anchor);
}

function slashMenuKeydown(event) {
  if (!slashMenuState || slashMenu?.hidden) return false;
  if (event.key === "ArrowDown" || event.key === "ArrowUp") {
    event.preventDefault();
    const count = slashMenuState.cards.length;
    if (!count) return true;
    const delta = event.key === "ArrowDown" ? 1 : -1;
    const active = (slashMenuState.active + delta + count) % count;
    showSlashMenu({ ...slashMenuState, active });
    return true;
  }
  if (event.key === "Enter" || event.key === "Tab") {
    event.preventDefault();
    const card = slashMenuState.cards[slashMenuState.active];
    if (card) insertSlashCard(card.id);
    return true;
  }
  if (event.key === "Escape") {
    event.preventDefault();
    hideSlashMenu();
    return true;
  }
  return false;
}

function textareaCaretRect(textarea) {
  const start = textarea.selectionStart ?? 0;
  const style = getComputedStyle(textarea);
  const mirror = document.createElement("div");
  mirror.setAttribute("aria-hidden", "true");
  ["boxSizing", "width", "paddingTop", "paddingRight", "paddingBottom", "paddingLeft", "borderTopWidth", "borderRightWidth", "borderBottomWidth", "borderLeftWidth", "fontStyle", "fontWeight", "fontSize", "fontFamily", "lineHeight", "letterSpacing", "textIndent", "textAlign"].forEach((prop) => {
    mirror.style[prop] = style[prop];
  });
  mirror.style.position = "fixed";
  mirror.style.left = "0";
  mirror.style.top = "0";
  mirror.style.visibility = "hidden";
  mirror.style.whiteSpace = "pre-wrap";
  mirror.style.wordWrap = "break-word";
  mirror.style.overflow = "hidden";
  const value = textarea.value;
  mirror.append(document.createTextNode(value.slice(0, start)));
  const mark = document.createElement("span");
  mark.textContent = "\u200b";
  mirror.append(mark);
  document.body.append(mirror);
  const markRect = mark.getBoundingClientRect();
  const mirrorRect = mirror.getBoundingClientRect();
  const host = textarea.getBoundingClientRect();
  const dx = host.left - textarea.scrollLeft - mirrorRect.left;
  const dy = host.top - textarea.scrollTop - mirrorRect.top;
  mirror.remove();
  const top = markRect.top + dy;
  const left = markRect.left + dx;
  const height = markRect.height || 20;
  return { top, left, right: left + 2, bottom: top + height, width: 2, height };
}

function syncSlashMenuFromTextarea() {
  const api = globalThis.YoocoSlashCards;
  if (!api || !articleInput || document.activeElement !== articleInput) {
    if (slashMenuState?.mode === "textarea") hideSlashMenu();
    return;
  }
  const caret = articleInput.selectionStart ?? 0;
  const found = api.slashQueryAt(articleInput.value, caret);
  if (!found) {
    if (slashMenuState?.mode === "textarea") hideSlashMenu();
    return;
  }
  const keep = slashMenuState?.mode === "textarea" && slashMenuState.query === found.query ? slashMenuState.active : 0;
  const rect = textareaCaretRect(articleInput);
  showSlashMenu({
    mode: "textarea",
    query: found.query,
    caret,
    anchor: { getBoundingClientRect: () => rect },
    active: keep,
  });
}

function handleSlashInput(event) {
  const api = globalThis.YoocoSlashCards;
  if (!api || !articleBody) return false;
  const slot = event.target.closest?.("[data-slash-slot]");
  if (slot && articleBody.contains(slot)) {
    refreshSlashSlot(slot);
    const text = slotPlainText(slot);
    const query = api.lineSlashQuery(text);
    const mode = slot.dataset.blank ? "replace" : "append";
    if (query == null) {
      if (slashMenuState?.mode === "append" || (slashMenuState?.mode === "replace" && slashMenuState.block === slot)) hideSlashMenu();
      return true;
    }
    const keep = slashMenuState?.mode === mode && slashMenuState.query === query && (mode === "append" || slashMenuState.block === slot)
      ? slashMenuState.active
      : 0;
    showSlashMenu({ mode, query, anchor: slot, block: slot.dataset.blank ? slot : null, active: keep });
    return true;
  }
  const block = event.target.closest?.("[data-type='paragraph']");
  if (block && articleBody.contains(block)) {
    const text = (block.innerText || "").replace(/\u00a0/g, " ").replace(/\n/g, "").trim();
    const query = api.lineSlashQuery(text);
    if (query != null) {
      if (previewSyncTimer) {
        window.clearTimeout(previewSyncTimer);
        previewSyncTimer = 0;
      }
      const keep = slashMenuState?.mode === "replace" && slashMenuState.block === block && slashMenuState.query === query ? slashMenuState.active : 0;
      showSlashMenu({ mode: "replace", query, anchor: block, block, active: keep });
      return true;
    }
    if (slashMenuState?.mode === "replace" && slashMenuState.block === block) hideSlashMenu();
  }
  return false;
}

function gapsApi() {
  return globalThis.YoocoArticleGaps;
}

function previewBlocks() {
  if (!articleBody) return [];
  return [...articleBody.children].filter((el) => {
    if (el.dataset.slashSlot && !el.dataset.blank) return false;
    if (el.dataset.type === "toc" || el.dataset.type === "signature") return false;
    return Boolean(el.dataset.type || el.dataset.blank);
  });
}

function focusAtTextOffset(el, offset) {
  const editable = editableInside(el);
  if (!editable) return;
  const walker = document.createTreeWalker(editable, NodeFilter.SHOW_TEXT);
  let remaining = Math.max(0, offset);
  let node = walker.nextNode();
  while (node) {
    const len = (node.textContent || "").length;
    if (remaining <= len) {
      const range = document.createRange();
      range.setStart(node, remaining);
      range.collapse(true);
      const selection = window.getSelection();
      if (!selection) return;
      selection.removeAllRanges();
      selection.addRange(range);
      editable.focus();
      return;
    }
    remaining -= len;
    node = walker.nextNode();
  }
  focusBlockEdge(editable, true);
}

function restoreStructureCaret(caret) {
  if (!caret || caret.blockIndex == null || !articleBody) return;
  const blocks = previewBlocks();
  const el = blocks[caret.blockIndex] || blocks[blocks.length - 1];
  if (!el) return;
  if (Number.isInteger(caret.textOffset)) {
    focusAtTextOffset(el, caret.textOffset);
    return;
  }
  const editable = editableInside(el);
  if (editable?.matches?.("[contenteditable='true']")) {
    focusBlockEdge(el, Boolean(caret.atEnd));
    return;
  }
  if (!el.hasAttribute("tabindex")) el.tabIndex = -1;
  el.focus();
}

let structurePast = [];
let structureFuture = [];
let structureUndoArmed = false;

function rememberStructure() {
  structurePast.push(articleSource);
  if (structurePast.length > 40) structurePast.shift();
  structureFuture = [];
  structureUndoArmed = true;
}

function disarmStructureUndo() {
  structureUndoArmed = false;
  structurePast = [];
  structureFuture = [];
}

function handleStructureUndo(event) {
  if (!(event.metaKey || event.ctrlKey) || event.altKey) return false;
  const key = event.key.toLowerCase();
  const redo = (key === "z" && event.shiftKey) || key === "y";
  const undo = key === "z" && !event.shiftKey;
  if (!undo && !redo) return false;
  if (!structureUndoArmed) return false;
  if (event.target?.closest?.("textarea, input")) return false;
  if (undo) {
    if (!structurePast.length) return false;
    event.preventDefault();
    const current = articleSource;
    const previous = structurePast.pop();
    structureFuture.push(current);
    commitArticleMarkdown(previous, "已撤销。");
    structureUndoArmed = structurePast.length > 0;
    return true;
  }
  if (!structureFuture.length) return false;
  event.preventDefault();
  const current = articleSource;
  const next = structureFuture.pop();
  structurePast.push(current);
  commitArticleMarkdown(next, "已重做。");
  structureUndoArmed = true;
  return true;
}

function clearAtomSelection() {
  articleBody?.querySelectorAll(".is-atom-selected").forEach((el) => el.classList.remove("is-atom-selected"));
}

function selectAtom(el) {
  if (!el) return;
  clearAtomSelection();
  el.classList.add("is-atom-selected");
  if (!el.hasAttribute("tabindex")) el.tabIndex = -1;
  window.getSelection()?.removeAllRanges();
  el.focus();
}

function linkIsAlone(link) {
  const block = link.closest("[data-type='paragraph'], [data-type='lead']");
  if (!block) return false;
  const clone = block.cloneNode(true);
  clone.querySelectorAll("a.inline-link").forEach((node) => node.remove());
  return !(clone.innerText || "").replace(/\u00a0/g, " ").trim();
}

function removePreviewBlock(block, key) {
  if (!block || !articleBody?.contains(block)) return;
  const blocks = previewBlocks();
  const index = blocks.indexOf(block);
  const hasPrev = index > 0;
  const hasNext = index >= 0 && index < blocks.length - 1;
  const place = gapsApi()?.caretAfterRemoval(key, hasPrev, hasNext) || "start-next";
  const caret = place === "end-prev"
    ? { blockIndex: Math.max(0, index - 1), atEnd: true }
    : place === "start-next"
      ? { blockIndex: Math.max(0, index), atEnd: false }
      : null;
  articleSource = gapsApi()?.normalizeArticleSource(serializePreviewToMarkdown()) || serializePreviewToMarkdown();
  rememberStructure();
  clearAtomSelection();
  commitArticleMarkdown(serializePreviewToMarkdown(block, ""), "已删除。没有调用优化，也不计积分。", caret);
}

function removeInlineLink(link) {
  const block = link.closest("[data-type]");
  if (!block) return;
  const index = Math.max(0, previewBlocks().indexOf(block));
  const range = document.createRange();
  range.selectNodeContents(block);
  range.setEndBefore(link);
  const offset = range.toString().replace(/\u00a0/g, " ").replace(/\n/g, "").length;
  articleSource = gapsApi()?.normalizeArticleSource(serializePreviewToMarkdown()) || serializePreviewToMarkdown();
  rememberStructure();
  clearAtomSelection();
  link.remove();
  commitArticleMarkdown(serializePreviewToMarkdown(), "已删除链接。没有调用优化，也不计积分。", {
    blockIndex: index,
    textOffset: offset,
  });
}

function handleAtomDelete(event) {
  const key = event.key;
  if (key !== "Delete" && key !== "Backspace") return false;
  if (event.metaKey || event.ctrlKey || event.altKey) return false;
  if (event.target?.closest?.("textarea, input")) return false;
  const selected = articleBody?.querySelector(".is-atom-selected");
  if (selected && articleBody.contains(selected)) {
    const link = selected.matches("a.inline-link") ? selected : null;
    const block = link ? link.closest("[data-type]") : selected;
    const decision = gapsApi()?.deleteAction({
      key,
      selected: link
        ? { kind: "link", alone: linkIsAlone(link) }
        : { kind: "block", type: block?.dataset.type || "" },
    });
    if (!decision || decision.action === "text" || decision.action === "none") return false;
    event.preventDefault();
    if (decision.action === "remove-link") removeInlineLink(link);
    else removePreviewBlock(decision.action === "remove-line" ? link.closest("[data-type]") : block, key);
    return true;
  }
  const slot = event.target?.closest?.("[data-blank]");
  if (slot && articleBody.contains(slot) && !slotPlainText(slot)) {
    const selection = window.getSelection();
    if (selection && !selection.isCollapsed) return false;
    event.preventDefault();
    removePreviewBlock(slot, key);
    return true;
  }
  const transient = event.target?.closest?.("[data-transient-empty]");
  if (transient && articleBody.contains(transient) && !(transient.innerText || "").replace(/\u00a0/g, " ").trim()) {
    event.preventDefault();
    const blocks = previewBlocks();
    const index = blocks.indexOf(transient);
    const previous = blocks[index - 1];
    transient.remove();
    if (previous) focusBlockEdge(previous, true);
    return true;
  }
  return false;
}

function blockLooksEmpty(el) {
  return !(el?.innerText || "").replace(/\u00a0/g, " ").trim();
}

function insertStoredBlank(el) {
  const marker = gapsApi()?.blankMarker() || "<br>";
  let markdown = "";
  let caretIndex = 0;
  if (el?.dataset.blank || el?.dataset.type === "blank") {
    const index = previewBlocks().indexOf(el);
    articleSource = gapsApi()?.normalizeArticleSource(serializePreviewToMarkdown()) || serializePreviewToMarkdown();
    rememberStructure();
    markdown = serializePreviewToMarkdown(el, `${marker}\n\n${marker}`);
    caretIndex = index + 1;
  } else if (el?.dataset.transientEmpty || ((el?.dataset.type === "paragraph" || el?.dataset.type === "lead") && blockLooksEmpty(el))) {
    const index = previewBlocks().indexOf(el);
    articleSource = gapsApi()?.normalizeArticleSource(serializePreviewToMarkdown()) || serializePreviewToMarkdown();
    rememberStructure();
    el.dataset.blank = "1";
    el.dataset.type = "blank";
    delete el.dataset.transientEmpty;
    markdown = serializePreviewToMarkdown();
    caretIndex = Math.max(0, index);
  } else if (el?.dataset.slashSlot) {
    const base = gapsApi()?.normalizeArticleSource(serializePreviewToMarkdown()) || serializePreviewToMarkdown();
    articleSource = base;
    rememberStructure();
    markdown = base ? `${base}\n\n${marker}` : marker;
    caretIndex = previewBlocks().length;
  } else {
    return;
  }
  commitArticleMarkdown(markdown, "已插入空行。没有调用优化，也不计积分。", { blockIndex: caretIndex, atEnd: false });
}

function splitParagraphOnEnter(block) {
  const selection = window.getSelection();
  if (!selection?.rangeCount || !block.contains(selection.getRangeAt(0).startContainer)) return false;
  const split = splitEditableMarkdown(block, selection.getRangeAt(0));
  const left = split.before.trim();
  const right = split.after.trim();
  if (left && right) {
    const index = previewBlocks().indexOf(block);
    const live = gapsApi()?.normalizeArticleSource(serializePreviewToMarkdown()) || serializePreviewToMarkdown();
    articleSource = live;
    rememberStructure();
    commitArticleMarkdown(
      serializePreviewToMarkdown(block, `${left}\n\n${right}`),
      "已分段。没有调用优化，也不计积分。",
      { blockIndex: index + 1, atEnd: false },
    );
    return true;
  }
  const empty = document.createElement("p");
  empty.dataset.type = block.dataset.type === "lead" ? "lead" : "paragraph";
  empty.dataset.transientEmpty = "1";
  empty.contentEditable = "true";
  empty.spellcheck = false;
  if (!left) block.before(empty);
  else block.after(empty);
  focusBlockEdge(empty, false);
  return true;
}

function handlePreviewEnter(event) {
  if (event.key !== "Enter" || event.shiftKey || event.altKey || event.metaKey || event.ctrlKey) return false;
  if (event.isComposing || event.keyCode === 229) return false;
  const gaps = gapsApi();
  if (!gaps || !articleBody) return false;
  const slot = event.target?.closest?.("[data-slash-slot]");
  if (slot && articleBody.contains(slot)) {
    const text = slotPlainText(slot);
    const query = globalThis.YoocoSlashCards?.lineSlashQuery(text);
    const action = gaps.enterAction({ kind: slot.dataset.blank ? "blank" : "slot", text, slashQuery: query });
    if (action === "ignore") {
      event.preventDefault();
      return true;
    }
    if (action === "commit-text") {
      event.preventDefault();
      if (slot.dataset.blank) {
        rememberStructure();
        commitArticleMarkdown(serializePreviewToMarkdown(slot, text), "已在预览里加上一段。没有调用优化，也不计积分。");
      } else commitSlotParagraph(text);
      return true;
    }
    if (action === "insert-blank") {
      event.preventDefault();
      insertStoredBlank(slot);
      return true;
    }
  }
  const block = event.target?.closest?.("[data-type='paragraph'], [data-type='lead']");
  if (!block || !articleBody.contains(block)) return false;
  const text = (block.innerText || "").replace(/\u00a0/g, " ").replace(/\n/g, "").trim();
  const action = gaps.enterAction({ kind: block.dataset.type === "lead" ? "lead" : "paragraph", text });
  if (previewSyncTimer) {
    window.clearTimeout(previewSyncTimer);
    previewSyncTimer = 0;
  }
  if (action === "split") {
    event.preventDefault();
    splitParagraphOnEnter(block);
    return true;
  }
  if (action === "insert-blank") {
    event.preventDefault();
    insertStoredBlank(block);
    return true;
  }
  return false;
}

let atomPickedOnPointer = false;

function atomTargetFromEvent(event) {
  if (!articleBody || event.button !== 0) return null;
  if (event.shiftKey || event.metaKey || event.ctrlKey || event.altKey) return null;
  const link = event.target?.closest?.("a.inline-link");
  if (link && articleBody.contains(link)) return { kind: "link", el: link };
  if (event.target?.closest?.("button, input, textarea, label")) return null;
  const block = event.target?.closest?.("[data-type]");
  if (!block || !articleBody.contains(block) || !gapsApi()?.isAtomType(block.dataset.type)) return null;
  return { kind: "block", el: block };
}

function handleAtomMouseDown(event) {
  const hit = atomTargetFromEvent(event);
  if (!hit) return;
  const onText = Boolean(event.target?.closest?.("[contenteditable='true']"));
  if (hit.el.classList.contains("is-atom-selected") && onText) {
    clearAtomSelection();
    return;
  }
  event.preventDefault();
  event.stopPropagation();
  atomPickedOnPointer = true;
  selectAtom(hit.el);
}

function handleAtomClick(event) {
  const hit = atomTargetFromEvent(event);
  if (!hit) {
    if (!event.target?.closest?.(".is-atom-selected")) clearAtomSelection();
    return;
  }
  if (atomPickedOnPointer) {
    atomPickedOnPointer = false;
    event.preventDefault();
    event.stopPropagation();
    return;
  }
  const onText = Boolean(event.target?.closest?.("[contenteditable='true']"));
  if (hit.kind === "link" && hit.el.classList.contains("is-atom-selected")) {
    const picked = window.getSelection();
    if (picked && !picked.isCollapsed && hit.el.contains(picked.anchorNode)) return;
    event.preventDefault();
    event.stopPropagation();
    const href = absoluteHttpUrl(hit.el.getAttribute("href") || "");
    if (href) window.open(href, "_blank", "noopener,noreferrer");
    return;
  }
  if (hit.el.classList.contains("is-atom-selected") && onText) {
    clearAtomSelection();
    return;
  }
  event.preventDefault();
  event.stopPropagation();
  selectAtom(hit.el);
}

function commitSlotParagraph(text) {
  const clean = String(text || "").trim();
  if (!clean) return;
  flushPendingPreviewEdits();
  rememberStructure();
  const base = articleSource.trim();
  articleSource = globalThis.YoocoArticleGaps?.normalizeArticleSource(base ? `${base}\n\n${clean}` : clean) || (base ? `${base}\n\n${clean}` : clean);
  if (articleInput) articleInput.value = articleSource;
  if (previewSyncTimer) {
    window.clearTimeout(previewSyncTimer);
    previewSyncTimer = 0;
  }
  sampleStaticActive = false;
  persistArticleSource();
  render();
  setStatus("已在预览里加上一段。没有调用优化，也不计积分。");
}

function applySlashMarkdown(pending, markdown, status) {
  const api = globalThis.YoocoSlashCards;
  if (!pending || !markdown) return;
  const mode = pending.mode;
  const block = pending.block;
  const caret = pending.caret;
  hideSlashMenu();
  let next = "";
  if (mode === "textarea" && articleInput) {
    const text = articleInput.value;
    const pos = caret ?? articleInput.selectionStart ?? text.length;
    const found = api?.slashQueryAt(text, pos);
    if (!found) return;
    next = text.slice(0, found.lineStart) + markdown + text.slice(found.lineEnd);
  } else if (mode === "replace" && block && articleBody?.contains(block)) {
    next = serializePreviewToMarkdown(block, markdown);
  } else {
    flushPendingPreviewEdits();
    const base = articleSource.trim();
    next = base ? `${base}\n\n${markdown}` : markdown;
  }
  if (previewSyncTimer) {
    window.clearTimeout(previewSyncTimer);
    previewSyncTimer = 0;
  }
  sampleStaticActive = false;
  rememberStructure();
  articleSource = globalThis.YoocoArticleGaps?.normalizeArticleSource(next) || String(next || "").trim();
  if (articleInput) articleInput.value = articleSource;
  persistArticleSource();
  selectEditorView(0);
  render();
  if (status) setStatus(status);
}

function ensureSlashImageInput() {
  if (slashImageInput) return slashImageInput;
  const input = document.createElement("input");
  input.type = "file";
  input.accept = "image/png,image/jpeg,image/gif,image/webp";
  input.hidden = true;
  input.addEventListener("change", () => {
    const file = input.files?.[0];
    const pending = pendingSlashInsert;
    input.value = "";
    if (!file || !pending) return;
    if (!/^image\/(png|jpeg|gif|webp)$/.test(file.type)) {
      setStatus("只能放 png、jpg、gif 或 webp。没有调用优化，也不计积分。");
      return;
    }
    if (file.size > EMBEDDED_IMAGE_MAX_BYTES) {
      copyFeedback.textContent = "这张图片太大，没有贴进文章";
      return;
    }
    uploadArticleImageBlob(file, file.type).then((uploaded) => {
      if (!uploaded.ok) {
        setStatus(imageUploadStatus(uploaded.status));
        return;
      }
      const alt = file.name.replace(/\.[^.]+$/, "").replace(/[\[\]]/g, "").replace(/\s+/g, " ").trim().slice(0, 40) || "文章配图";
      const api = globalThis.YoocoSlashCards;
      const markdown = api ? api.imageMarkdown(alt, uploaded.path) : `![${alt}](${uploaded.path})`;
      applySlashMarkdown(pending, markdown, "已插入图片。没有调用优化，也不计积分。");
      const nodes = articleBody?.querySelectorAll("[data-type='image']");
      nodes?.[nodes.length - 1]?.scrollIntoView({ block: "nearest" });
    }).catch(() => {
      setStatus("这张图读不出来。没有调用优化，也不计积分。");
    });
  });
  document.body.appendChild(input);
  slashImageInput = input;
  return input;
}

function showSlashLinkForm() {
  if (!slashMenuState) return;
  pendingSlashInsert = {
    mode: slashMenuState.mode,
    block: slashMenuState.block,
    caret: slashMenuState.caret,
  };
  const anchor = slashMenuState.anchor;
  slashLinkEditing = true;
  const menu = ensureSlashMenu();
  menu.innerHTML = [
    `<p class="block-type-menu-label">插入链接</p>`,
    `<form class="slash-link-form" id="slashLinkForm">`,
    `<label class="slash-link-label">显示文字<input name="label" type="text" autocomplete="off" placeholder="例如：小市笔记" /></label>`,
    `<label class="slash-link-label">网址<input name="href" type="text" inputmode="url" autocomplete="off" placeholder="https://" required /></label>`,
    `<button type="submit" class="block-type-menu-item is-active">插入这个链接</button>`,
    `</form>`,
  ].join("");
  menu.hidden = false;
  placeSlashMenu(anchor);
  menu.querySelector("input[name='label']")?.focus();
  menu.querySelector("#slashLinkForm")?.addEventListener("submit", (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    commitSlashLink(form.elements.label.value, form.elements.href.value);
  });
}

function commitSlashLink(label, href) {
  const url = absoluteHttpUrl(href);
  if (!url) {
    setStatus("请填写以 http 或 https 开头的网址。没有调用优化，也不计积分。");
    return;
  }
  const api = globalThis.YoocoSlashCards;
  const markdown = api ? api.linkMarkdown(label, url) : `[${String(label || url).trim()}](${url})`;
  const pending = pendingSlashInsert;
  slashLinkEditing = false;
  applySlashMarkdown(pending, markdown, "已插入链接。没有调用优化，也不计积分。");
}

function insertSlashCard(id) {
  const api = globalThis.YoocoSlashCards;
  const pending = slashMenuState;
  if (!api || !pending) return;
  if (id === "image") {
    pendingSlashInsert = { mode: pending.mode, block: pending.block, caret: pending.caret };
    hideSlashMenu();
    ensureSlashImageInput().click();
    return;
  }
  if (id === "link") {
    showSlashLinkForm();
    return;
  }
  let markdown = api.slashCardMarkdown(id);
  if (id === "divider") {
    const doodle = globalThis.YoocoDoodleDivider?.doodleStyle(state.dividerStyle);
    if (doodle) markdown = `--- doodle-${doodle}`;
  }
  if (!markdown) return;
  applySlashMarkdown(
    { mode: pending.mode, block: pending.block, caret: pending.caret },
    markdown,
    `已插入「${api.SLASH_CARDS.find((card) => card.id === id)?.label || "排版块"}」。没有调用优化，也不计积分。`,
  );
  const nodes = articleBody?.querySelectorAll(`[data-type="${api.cardDomType(id)}"]`);
  nodes?.[nodes.length - 1]?.scrollIntoView({ block: "nearest" });
}

function editablePlain(el) {
  return (el?.innerText || "").replace(/\u00a0/g, " ").trim();
}

function refreshSmartGridEmpty(target) {
  const el = target?.nodeType === 1 ? target : target?.parentElement;
  if (!el) return;
  const point = el.closest?.("[data-point-cell]");
  if (point) {
    const title = editablePlain(point.querySelector("[data-point-title]"));
    const body = editablePlain(point.querySelector("[data-point-body]"));
    point.classList.toggle("is-empty", !title && !body);
    return;
  }
  const copy = el.closest?.("[data-media-text]");
  if (copy) copy.classList.toggle("is-empty", !editablePlain(copy));
}

function currentMediaFields(blockEl) {
  const alt = (blockEl.querySelector("[data-media-alt]")?.innerText || blockEl.querySelector("img")?.getAttribute("alt") || "").replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim();
  const url = blockEl.dataset.url || "";
  const textNode = blockEl.querySelector("[data-media-text]");
  const text = textNode ? inlineNodeToMarkdown(textNode).replace(/\u00a0/g, " ").trim() : "";
  return { alt, url, text };
}

function commitBlockMarkdown(blockEl, markdown) {
  if (previewSyncTimer) {
    window.clearTimeout(previewSyncTimer);
    previewSyncTimer = 0;
  }
  const next = serializePreviewToMarkdown(blockEl, markdown);
  sampleStaticActive = false;
  rememberStructure();
  articleSource = globalThis.YoocoArticleGaps?.normalizeArticleSource(next) || String(next || "").trim();
  if (articleInput) articleInput.value = articleSource;
  persistArticleSource();
  render();
}

let mediaMenu = null;
let mediaPickBlock = null;
let mediaFileInput = null;

function hideMediaMenu() {
  if (mediaMenu) mediaMenu.hidden = true;
}

function ensureMediaFileInput() {
  if (mediaFileInput) return mediaFileInput;
  const input = document.createElement("input");
  input.type = "file";
  input.accept = "image/png,image/jpeg,image/gif,image/webp";
  input.hidden = true;
  input.addEventListener("change", () => {
    const file = input.files?.[0];
    const block = mediaPickBlock;
    input.value = "";
    if (!file || !block?.isConnected) return;
    if (!/^image\/(png|jpeg|gif|webp)$/.test(file.type)) {
      setStatus("只能放 png、jpg、gif 或 webp。");
      return;
    }
    if (file.size > EMBEDDED_IMAGE_MAX_BYTES) {
      setStatus("这张图超过 2MB，先换小一点的。没有调用优化，也不计积分。");
      return;
    }
    uploadArticleImageBlob(file, file.type).then((uploaded) => {
      if (!block.isConnected) return;
      if (!uploaded.ok) {
        setStatus(imageUploadStatus(uploaded.status));
        return;
      }
      const fields = currentMediaFields(block);
      const alt = fields.alt || file.name.replace(/\.[^.]+$/, "").slice(0, 18) || "配图";
      const api = globalThis.YoocoSlashCards;
      if (!api) return;
      commitBlockMarkdown(block, api.mediaMarkdown({ ...fields, alt, url: uploaded.path }));
      setStatus("已换上这张图。没有调用优化，也不计积分。");
    });
  });
  document.body.appendChild(input);
  mediaFileInput = input;
  return input;
}

function applyMediaChoice(choice) {
  const block = mediaPickBlock;
  hideMediaMenu();
  if (!block?.isConnected) return;
  const api = globalThis.YoocoSlashCards;
  if (!api) return;
  const fields = currentMediaFields(block);
  if (choice === "file") {
    ensureMediaFileInput().click();
    return;
  }
  if (choice === "clear") {
    commitBlockMarkdown(block, api.mediaMarkdown({ alt: "", url: "", text: fields.text }));
    setStatus("已清空图片格。没有调用优化，也不计积分。");
    return;
  }
  commitBlockMarkdown(block, api.mediaMarkdown({ alt: fields.alt || "配图", url: "", text: fields.text }));
  setStatus("已放上占位图。没有调用优化，也不计积分。");
}

function ensureMediaMenu() {
  if (mediaMenu) return mediaMenu;
  const menu = document.createElement("div");
  menu.id = "mediaGridMenu";
  menu.className = "block-type-menu slash-card-menu";
  menu.hidden = true;
  menu.setAttribute("role", "menu");
  menu.setAttribute("aria-label", "图片格");
  menu.innerHTML = [
    `<p class="block-type-menu-label">图片格</p>`,
    `<button type="button" class="block-type-menu-item" role="menuitem" data-media-choice="placeholder">用占位图</button>`,
    `<button type="button" class="block-type-menu-item" role="menuitem" data-media-choice="file">从本机换图</button>`,
    `<button type="button" class="block-type-menu-item" role="menuitem" data-media-choice="clear">清空格子</button>`,
  ].join("");
  menu.addEventListener("click", (event) => {
    const button = event.target.closest("[data-media-choice]");
    if (!button) return;
    event.preventDefault();
    applyMediaChoice(button.dataset.mediaChoice);
  });
  document.body.appendChild(menu);
  mediaMenu = menu;
  return menu;
}

function showMediaMenu(anchor, block) {
  const menu = ensureMediaMenu();
  mediaPickBlock = block;
  menu.hidden = false;
  const rect = anchor.getBoundingClientRect();
  const box = menu.getBoundingClientRect();
  const pad = 8;
  let left = rect.left;
  let top = rect.bottom + 6;
  if (top + box.height > window.innerHeight - pad) top = Math.max(pad, rect.top - box.height - 6);
  if (left + box.width > window.innerWidth - pad) left = window.innerWidth - box.width - pad;
  menu.style.left = `${Math.max(pad, left)}px`;
  menu.style.top = `${Math.max(pad, top)}px`;
}

const TEXT_COLOR_SWATCHES = ["#1A1A1A", "#5C4033", "#1040C0", "#C23B3B", "#3E7A2C", "#7A4E9A"];
const HEADING_LEVELS = [2, 3, 4, 5, 6];

function persistBlockStyles() {
  try {
    if (Object.keys(blockStyleOverrides).length) localStorage.setItem("yooco-block-styles", JSON.stringify(blockStyleOverrides));
    else localStorage.removeItem("yooco-block-styles");
  } catch { /* 存不下就只留在这一次打开里 */ }
}

function clearBlockStyles() {
  blockStyleOverrides = {};
  blockStyleSelection = null;
  try { localStorage.removeItem("yooco-block-styles"); } catch { /* ignore */ }
  hideBlockStylePanel(true);
}

function paintCopyWithBlockStyle(html, key) {
  const api = globalThis.YoocoBlockStyle;
  if (!api || !html) return html;
  return api.paintBlockStyleHtml(html, api.blockStyleCss(blockStyleOverrides[key], state.borderColor));
}

function blockElementByKey(key) {
  if (key === "title") return articleTitle && !articleTitle.hidden ? articleTitle : null;
  if (!articleBody || key == null || key === "") return null;
  return articleBody.querySelector(`[data-block-index="${CSS.escape(String(key))}"]`);
}

function applyBlockStyleToElement(el, override) {
  const api = globalThis.YoocoBlockStyle;
  if (!el || !api) return;
  const spec = api.blockStyleDeclarations(override, state.borderColor);
  el.style.fontSize = spec.fontSize;
  el.style.color = spec.color;
  el.style.padding = spec.padding;
  el.style.backgroundColor = spec.backgroundColor;
  el.style.borderRadius = spec.borderRadius;
  el.style.border = spec.border;
  el.style.boxSizing = spec.padding || spec.border ? "border-box" : "";
}

function applyBlockStyleOverrides() {
  const api = globalThis.YoocoBlockStyle;
  if (!api || !articleBody) return;
  articleBody.querySelectorAll("[data-block-index]").forEach((el) => {
    if (!api.BLOCK_STYLE_KINDS[el.dataset.type]) return;
    applyBlockStyleToElement(el, blockStyleOverrides[el.dataset.blockIndex]);
  });
  if (articleTitle) applyBlockStyleToElement(articleTitle, blockStyleOverrides.title);
}

function markBlockStyleTarget(el) {
  articlePage?.querySelectorAll(".is-block-style-target").forEach((node) => node.classList.remove("is-block-style-target"));
  el?.classList.add("is-block-style-target");
}

function hideBlockStylePanel(forget) {
  if (blockStylePanel) blockStylePanel.hidden = true;
  articlePage?.querySelectorAll(".is-block-style-target").forEach((node) => node.classList.remove("is-block-style-target"));
  if (forget) {
    blockStyleSelection = null;
    markPick = null;
  }
}

function blockStyleAnchorRect() {
  const range = markPick?.range;
  if (range?.startContainer?.isConnected) {
    const rect = range.getBoundingClientRect();
    if (rect.width || rect.height) return rect;
  }
  const el = blockStyleSelection ? blockElementByKey(blockStyleSelection.key) : null;
  return el?.getBoundingClientRect?.() || null;
}

function placeBlockStylePanel() {
  const track = globalThis.YoocoBlockStyle?.selectionPopupTracksSelection;
  if (typeof track === "function" && !track(styleSliderDrag)) return;
  if (!blockStylePanel || blockStylePanel.hidden) return;
  const rect = blockStyleAnchorRect();
  const margin = 8;
  const width = Math.min(blockStylePanel.offsetWidth || 248, window.innerWidth - margin * 2);
  // 工具条上的手机预览与复制在划词时仍要能点到。
  const topEdge = Math.max(margin, Math.min(previewStage.getBoundingClientRect().top + margin, window.innerHeight - 160 - margin));
  const maxHeight = Math.max(160, window.innerHeight - topEdge - margin);
  blockStylePanel.style.maxHeight = `${Math.round(maxHeight)}px`;
  const height = Math.min(blockStylePanel.offsetHeight || 280, maxHeight);
  let left = rect ? rect.left + rect.width / 2 - width / 2 : margin;
  left = Math.max(margin, Math.min(left, window.innerWidth - width - margin));
  let top = topEdge;
  if (rect) {
    top = rect.top - height - 10;
    if (top < topEdge) top = rect.bottom + 10;
  }
  if (top + height > window.innerHeight - margin) top = window.innerHeight - height - margin;
  if (top < margin) top = margin;
  blockStylePanel.style.left = `${Math.round(left)}px`;
  blockStylePanel.style.top = `${Math.round(top)}px`;
}

function syncBlockStylePanel(el, pick) {
  if (!blockStylePanel || !el || !blockStyleSelection) return;
  const saved = blockStyleOverrides[blockStyleSelection.key] || {};
  const computed = getComputedStyle(el);
  const fontSize = saved.fontSize ?? Math.round(parseFloat(computed.fontSize) || 16);
  const mode = blockStyleSelection.mode || "body";
  const isTitle = Boolean(blockStyleSelection.isTitle);
  blockStylePanel.dataset.mode = mode;
  blockStylePanel.querySelector("[data-block-style-kind]").textContent = blockStyleSelection.kind || "这段";
  blockStylePanel.querySelectorAll("[data-style-section]").forEach((node) => {
    const section = node.dataset.styleSection;
    const visible = section === "size"
      || (section === "color" && mode === "body")
      || (section === "mark" && mode === "body")
      || (section === "level" && mode === "heading" && !isTitle);
    node.hidden = !visible;
  });
  const sizeInput = blockStylePanel.querySelector("[data-block-style='fontSize']");
  if (sizeInput && !styleSliderDrag) sizeInput.value = String(fontSize);
  const sizeOut = blockStylePanel.querySelector("[data-block-style-out='fontSize']");
  if (sizeOut) sizeOut.textContent = `${fontSize} px`;
  const savedColor = String(saved.color || "");
  const colorInput = blockStylePanel.querySelector("[data-block-style='color']");
  if (colorInput) colorInput.value = savedColor || "#1a1a1a";
  const hex = blockStylePanel.querySelector("[data-block-style-hex]");
  if (hex) hex.textContent = savedColor || "跟随主题";
  blockStylePanel.querySelectorAll("[data-color-swatch]").forEach((button) => {
    button.classList.toggle("is-active", (button.dataset.colorSwatch || "").toLowerCase() === savedColor.toLowerCase());
  });
  const level = Number(pick?.level || el.dataset.level) || 0;
  blockStylePanel.querySelectorAll("[data-heading-level]").forEach((button) => {
    button.classList.toggle("is-active", Number(button.dataset.headingLevel) === level);
  });
  const current = pick || markPick;
  const add = blockStylePanel.querySelector("[data-mark-action='add']");
  const clear = blockStylePanel.querySelector("[data-mark-action='clear']");
  if (add) {
    add.disabled = !(current?.canMark) || Boolean(current?.highlighted);
    add.title = current?.highlighted ? "这段已经是重点" : (current?.canMark ? "把选中的字标为重点" : "请选同一块里还没标过的连续文字");
  }
  if (clear) {
    clear.disabled = !current?.highlighted;
    clear.classList.toggle("is-active", Boolean(current?.highlighted));
    clear.title = current?.highlighted ? "取消包住这段的重点" : "这段还不是重点";
  }
  const reset = blockStylePanel.querySelector("[data-block-style-reset]");
  if (reset) reset.textContent = mode === "body" ? "恢复字号颜色" : "恢复字号";
}

function showSelectionStylePanel(pick) {
  const el = pick?.host;
  if (!blockStylePanel || !el) return;
  blockStyleSelection = {
    key: el.id === "articleTitle" ? "title" : el.dataset.blockIndex,
    kind: pick.kindLabel,
    mode: pick.mode,
    isTitle: el.id === "articleTitle",
  };
  markPick = pick;
  markBlockStyleTarget(el);
  blockStylePanel.hidden = false;
  syncBlockStylePanel(el, pick);
  placeBlockStylePanel();
}

function updateBlockStyle(key, field, value) {
  const current = { ...(blockStyleOverrides[key] || {}) };
  if (value == null || value === "") delete current[field];
  else current[field] = value;
  if (Object.keys(current).length) blockStyleOverrides[key] = current;
  else delete blockStyleOverrides[key];
  applyBlockStyleToElement(blockElementByKey(key), blockStyleOverrides[key]);
  persistBlockStyles();
  const el = blockElementByKey(key);
  if (el) syncBlockStylePanel(el);
  placeBlockStylePanel();
}

function resetSelectionStyleFields() {
  if (!blockStyleSelection) return;
  const key = blockStyleSelection.key;
  const current = { ...(blockStyleOverrides[key] || {}) };
  delete current.fontSize;
  delete current.color;
  if (Object.keys(current).length) blockStyleOverrides[key] = current;
  else delete blockStyleOverrides[key];
  persistBlockStyles();
  const el = blockElementByKey(key);
  applyBlockStyleToElement(el, blockStyleOverrides[key]);
  if (el) syncBlockStylePanel(el, markPick);
}

function selectHostText(el) {
  const target = el?.querySelector?.(".heading-panel-main, .heading-oval-text, .heading-atlas-main") || el;
  if (!target) return;
  const range = document.createRange();
  range.selectNodeContents(target);
  const selection = window.getSelection();
  if (!selection) return;
  selection.removeAllRanges();
  selection.addRange(range);
}

function applyHeadingLevel(level) {
  const el = blockElementByKey(blockStyleSelection?.key);
  if (!el || el.dataset.type !== "heading") return;
  const next = Math.min(6, Math.max(2, Number(level) || 2));
  if (Number(el.dataset.level) === next) return;
  el.dataset.level = String(next);
  sampleStaticActive = false;
  const key = blockStyleSelection.key;
  syncPreviewEdits();
  render();
  const fresh = blockElementByKey(key);
  if (!fresh) {
    hideBlockStylePanel(true);
    return;
  }
  selectHostText(fresh);
  setStatus("已改标题级别。没有调用优化，也不计积分。");
}

function finishBlockStyles() {
  applyBlockStyleOverrides();
}

function ensureBlockStylePanel() {
  if (blockStylePanel || !globalThis.YoocoBlockStyle) return;
  const panel = document.createElement("div");
  panel.id = "blockStylePanel";
  panel.className = "block-style-panel";
  panel.hidden = true;
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-label", "划选样式");
  const swatches = [`<button type="button" class="block-style-swatch is-none" data-color-swatch="" title="跟随主题" aria-label="字体颜色跟随主题"></button>`]
    .concat(TEXT_COLOR_SWATCHES.map((color) => `<button type="button" class="block-style-swatch" data-color-swatch="${color}" title="${color}" aria-label="字体颜色 ${color}" style="background:${color}"></button>`))
    .join("");
  const levels = HEADING_LEVELS.map((level) => `<button type="button" data-heading-level="${level}" aria-label="${level}级标题">${["", "", "二", "三", "四", "五", "六"][level]}级</button>`).join("");
  panel.innerHTML = `
    <div class="block-style-head">
      <p class="block-style-kicker">划选</p>
      <strong data-block-style-kind>段落</strong>
      <button type="button" class="block-style-close" data-block-style-close aria-label="关闭">×</button>
    </div>
    <label class="block-style-row" data-style-section="size">字号 <output data-block-style-out="fontSize"></output>
      <input type="range" min="12" max="48" step="1" data-block-style="fontSize" aria-label="字号" />
    </label>
    <section class="block-style-section" data-style-section="color">
      <p>字体颜色</p>
      <div class="block-style-swatches">${swatches}<input class="block-style-color" type="color" value="#1a1a1a" data-block-style="color" aria-label="自选字体颜色" /></div>
      <span class="block-style-hex" data-block-style-hex>跟随主题</span>
    </section>
    <section class="block-style-section" data-style-section="mark">
      <p>重点样式</p>
      <div class="block-style-actions">
        <button type="button" data-mark-action="add">标重点</button>
        <button type="button" data-mark-action="clear">取消重点</button>
        <button type="button" data-mark-action="copy">复制</button>
      </div>
    </section>
    <section class="block-style-section" data-style-section="level">
      <p>标题级别</p>
      <div class="block-style-levels" role="group" aria-label="标题级别">${levels}</div>
    </section>
    <button type="button" class="block-style-reset" data-block-style-reset>恢复字号颜色</button>`;
  document.body.appendChild(panel);
  panel.addEventListener("mousedown", (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    if (target.closest("input[type='range'], input[type='color']")) return;
    event.preventDefault();
  });
  panel.addEventListener("pointerdown", (event) => event.stopPropagation());
  panel.addEventListener("click", (event) => event.stopPropagation());
  panel.addEventListener("input", (event) => {
    if (!blockStyleSelection) return;
    const field = event.target.dataset.blockStyle;
    if (field !== "fontSize" && field !== "color") return;
    const value = field === "color" ? event.target.value : Number(event.target.value);
    updateBlockStyle(blockStyleSelection.key, field, value);
  });
  panel.addEventListener("click", (event) => {
    const swatch = event.target.closest("[data-color-swatch]");
    if (swatch && blockStyleSelection) {
      updateBlockStyle(blockStyleSelection.key, "color", swatch.dataset.colorSwatch || "");
      return;
    }
    const levelButton = event.target.closest("[data-heading-level]");
    if (levelButton) {
      applyHeadingLevel(levelButton.dataset.headingLevel);
      return;
    }
    const action = event.target.closest("[data-mark-action]");
    if (action) {
      const name = action.dataset.markAction;
      if (name === "add") applyPreviewHighlight();
      else if (name === "clear") clearPreviewHighlight();
      else if (name === "copy") void copyPreviewHighlight();
      return;
    }
    if (event.target.closest("[data-block-style-close]")) {
      window.getSelection()?.removeAllRanges();
      hideBlockStylePanel(true);
      return;
    }
    if (event.target.closest("[data-block-style-reset]")) resetSelectionStyleFields();
  });
  blockStylePanel = panel;
}

function setupBlockStyleUi() {
  if (!previewStage || !globalThis.YoocoBlockStyle) return;
  ensureBlockStylePanel();
  document.addEventListener("pointerdown", (event) => {
    const inside = Boolean(blockStylePanel && event.target instanceof Element && blockStylePanel.contains(event.target));
    stylePointerInPanel = inside;
    if (inside) stylePanelHold += 1;
    if (inside && event.target instanceof Element && event.target.closest("input[type='range']")) styleSliderDrag = true;
  }, true);
  const releaseStylePanelHold = () => {
    if (stylePanelHold) stylePanelHold -= 1;
    if (!styleSliderDrag) return;
    styleSliderDrag = false;
    placeBlockStylePanel();
  };
  document.addEventListener("pointerup", releaseStylePanelHold, true);
  document.addEventListener("pointercancel", releaseStylePanelHold, true);
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || !blockStylePanel || blockStylePanel.hidden) return;
    window.getSelection()?.removeAllRanges();
    hideBlockStylePanel(true);
  });
  previewStage.addEventListener("scroll", placeBlockStylePanel, { passive: true });
  window.addEventListener("resize", placeBlockStylePanel);
}

setupBlockStyleUi();

const saved = localStorage.getItem("wechat-style-lab-config");
if (saved) {
  try {
    const stored = JSON.parse(saved);
    const storedTheme = THEMES[stored.theme] ? stored.theme : "";
    if (stored.theme && stored.theme !== "classic" && !THEMES[stored.theme]) {
      // 已下线的精选主题不恢复旧配色；首次渲染会将默认经典主题写回本地。
      Object.assign(state, buildSkinState(DEFAULT_SKIN));
    } else if (storedTheme) {
      // 精选主题：恢复整套主题参数 + 用户微调。
      Object.assign(state, buildThemeState(storedTheme));
      Object.assign(state, normalizeTemplateParams(stored, state));
      state.theme = storedTheme;
      styleTouched = true;
    } else {
      let storedSkin = SKINS[stored.skin] ? stored.skin : "";
      if (!storedSkin) {
        try {
          const moodSaved = JSON.parse(localStorage.getItem("yooco-style-mood") || "{}");
          if (SKINS[moodSaved.skin]) storedSkin = moodSaved.skin;
        } catch { /* no mood record */ }
      }
      if (storedSkin) {
        // 新版：皮肤 + 用户微调都恢复，并视为用户已手动定调。
        currentSkin = storedSkin;
        currentMood = skinMood(storedSkin);
        Object.assign(state, buildSkinState(storedSkin));
        Object.assign(state, normalizeTemplateParams(stored, state));
        styleTouched = true;
      } else {
        // 旧版配置（无皮肤记录）：颜色作废，只保留字号等非颜色阅读偏好。
        const legacy = normalizeTemplateParams(stored, state);
        ["fontSize", "lineHeight", "letterSpacing", "paragraphSpacing", "contentWidth",
          "titleSize", "headingSize", "subheadingSize", "minorHeadingSize", "headingWeight",
          "headingLineHeight", "headingSpacingBefore", "headingSpacingAfter",
          "bodyFont", "headingFont", "textAlign", "textIndent", "readingDensity"].forEach((key) => {
          if (stored[key] !== undefined) state[key] = legacy[key];
        });
      }
      state.theme = "classic";
    }
    syncMoodUI();
  } catch { /* ignore stale local config */ }
}
import("/emoji-theme.js?v=emoji-ordered-v1").then((mod) => {
  globalThis.applyEmojiTheme = mod.applyEmojiTheme;
  globalThis.isEmojiRuleLine = mod.isEmojiRuleLine;
}).catch(() => { /* 图标模块没加载到时，整理结果里已经写好的图标仍能显示 */ }).finally(() => {
  reconcileVibe();
  syncDividerStyleFromSource();
  if (articleInput) articleInput.value = articleSource;
  if (articleSource) setStatus(`已载入上次文章：${parseArticle(articleSource).blocks.length} 个内容块`);
  renderMoodUI();
  renderVibeUI();
  syncControls();
  render();
  if (!articleSource.trim()) {
    selectEditorView(1);
    if (window.matchMedia("(pointer: fine)").matches && document.activeElement === document.body) {
      articleInput?.focus({ preventScroll: true });
    }
  }

  try {
    if (localStorage.getItem("yooco-auto-optimize") === "1") {
      localStorage.removeItem("yooco-auto-optimize");
      if (articleSource.trim()) {
        queueMicrotask(() => {
          normalizeWithDeepSeek();
        });
      }
    }
  } catch { /* ignore */ }

  renderTrialMeter();
  void (async () => {
    await ensureStudioSession();
    await refreshTrialFromServer();
    renderTrialMeter();
  })();
  showLocalAccount();
});

function historyThemeLabel() {
  if (isTheme() && THEMES[state.theme]) return THEMES[state.theme].label;
  return MOODS[currentMood]?.label || "经典";
}

function formatHistoryTime(iso) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("zh-CN", {
    timeZone: "Asia/Shanghai",
    month: "numeric",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(date);
}

function oneLineExcerpt(text) {
  return String(text || "").replace(/\s+/g, " ").trim().slice(0, 80);
}

async function rememberLayoutHistory(originalSource) {
  const source = (articleInput ? articleInput.value : articleSource).trim().slice(0, 40000);
  if (!source) return;
  await ensureStudioSession();
  // 没登录不记历史。未登录再打这个接口，浏览器控制台会留下 401。
  if (!studioLoggedIn) return;
  try {
    const response = await fetch("/api/history", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        source,
        excerpt: oneLineExcerpt(originalSource),
        theme: state.theme || "classic",
        themeLabel: historyThemeLabel(),
        params: { ...getTemplateParams(), mood: currentMood, skin: currentSkin },
      }),
    });
    if (response.status === 401) return;
    if (!response.ok) setFeedback("排版好了，但这条没能记进历史。");
    else void refreshHistoryList();
  } catch {
    /* 记历史失败不能打断排版 */
  }
}

let historyUiReady = false;
let historyCurrentId = "";

function setHistoryStatus(message) {
  const status = document.querySelector("#historyStatus");
  if (status) status.textContent = message || "";
}

function setHistoryFallback(open) {
  const pop = document.querySelector("#historyPopover");
  const opener = document.querySelector("#historyOpen");
  if (pop) pop.hidden = !open;
  if (opener) opener.setAttribute("aria-expanded", open ? "true" : "false");
}

function renderHistoryMessage(text) {
  const list = document.querySelector("#historyList");
  if (!list) return;
  list.replaceChildren();
  const empty = document.createElement("li");
  empty.className = "history-empty";
  empty.textContent = text;
  list.append(empty);
}

function renderHistoryList(items) {
  const list = document.querySelector("#historyList");
  if (!list) return;
  list.replaceChildren();
  if (!items.length) {
    renderHistoryMessage("还没有排版记录。");
    return;
  }
  items.forEach((item) => {
    const row = document.createElement("li");
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.id = item.id || "";
    if (item.id && item.id === historyCurrentId) button.classList.add("is-current");
    const title = document.createElement("strong");
    title.textContent = item.title || "未命名";
    const meta = document.createElement("span");
    meta.textContent = [item.themeLabel, formatHistoryTime(item.createdAt)].filter(Boolean).join(" · ");
    const excerpt = document.createElement("p");
    excerpt.textContent = item.excerpt || "";
    button.append(title, meta, excerpt);
    button.addEventListener("click", () => { void loadHistoryItem(item.id); });
    row.append(button);
    list.append(row);
  });
}

async function refreshHistoryList() {
  setHistoryStatus("正在读取…");
  try {
    const response = await fetch("/api/history", { cache: "no-store" });
    const data = await response.json().catch(() => ({}));
    if (response.status === 401) {
      setHistoryStatus("");
      renderHistoryMessage("登录后可看排版历史。");
      const fallback = document.querySelector("#historyFallback");
      if (fallback) fallback.hidden = true;
      setHistoryFallback(false);
      return;
    }
    if (!response.ok || !Array.isArray(data.items)) {
      setHistoryStatus(data.message || "历史暂时读不出来。");
      return;
    }
    setHistoryStatus("");
    renderHistoryList(data.items);
  } catch {
    setHistoryStatus("历史暂时读不出来。");
  }
}

function applyHistoryRecord(item) {
  const retiredTheme = applyStoredParams(item.params || {});
  articleSource = typeof item.source === "string" ? item.source : "";
  articleTitleOverride = "";
  blockTypeOverrides = {};
  clearBlockStyles();
  if (articleInput) articleInput.value = articleSource;
  persistArticleSource();
  styleTouched = true;
  syncMoodUI();
  syncVibeUI();
  syncControls();
  render();
  selectEditorView(0);
  setStatus("已载入这条历史，可以继续改。");
  setFeedback(retiredTheme ? "原主题已移除，已切换为经典主题。" : "");
}

async function loadHistoryItem(id) {
  setHistoryStatus("正在打开…");
  try {
    const response = await fetch(`/api/history/${encodeURIComponent(id)}`, { cache: "no-store" });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.item?.source) {
      setHistoryStatus(data.message || "这条暂时打不开。");
      return;
    }
    applyHistoryRecord(data.item);
    historyCurrentId = id;
    document.querySelectorAll("#historyList button").forEach((button) => {
      button.classList.toggle("is-current", button.dataset.id === id);
    });
    setHistoryStatus("");
    setHistoryFallback(false);
  } catch {
    setHistoryStatus("这条暂时打不开。");
  }
}

function setupHistoryUi() {
  if (historyUiReady) return;
  historyUiReady = true;
  document.querySelector("#historyOpen")?.addEventListener("click", (event) => {
    event.stopPropagation();
    const pop = document.querySelector("#historyPopover");
    const willOpen = pop?.hidden !== false;
    setHistoryFallback(willOpen);
    if (willOpen) void refreshHistoryList();
  });
  document.addEventListener("click", (event) => {
    if (!(event.target instanceof Element) || event.target.closest("#historyFallback")) return;
    setHistoryFallback(false);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") setHistoryFallback(false);
  });
}

async function showLocalAccount() {
  const account = document.querySelector("#studioAccount");
  const login = document.querySelector("#studioLogin");
  const logout = document.querySelector("#studioLogout");
  const more = document.querySelector("#studioAccountMore");
  const popover = document.querySelector("#studioAccountPopover");
  const closeMenu = () => {
    if (!popover || !more) return;
    popover.hidden = true;
    more.setAttribute("aria-expanded", "false");
  };
  more?.addEventListener("click", (event) => {
    event.stopPropagation();
    const open = popover?.hidden !== false;
    if (popover) popover.hidden = !open;
    more.setAttribute("aria-expanded", open ? "true" : "false");
  });
  document.querySelector("#studioProfile")?.addEventListener("click", closeMenu);
  document.querySelector("#studioMembership")?.addEventListener("click", () => {
    closeMenu();
    window.open("/subscribe", "_blank", "noopener");
  });
  document.querySelector("#studioApiKeys")?.addEventListener("click", () => {
    closeMenu();
    const url = "/account";
    try {
      if (window.top && window.top !== window) {
        window.top.location.assign(url);
        return;
      }
    } catch {
      /* 顶层打不开就在当前页走 */
    }
    location.assign(url);
  });
  const goToLogin = () => {
    const url = "/login";
    try {
      if (window.top && window.top !== window) {
        window.top.location.assign(url);
        return;
      }
    } catch {
      /* 顶层打不开就在当前页走 */
    }
    location.assign(url);
  };
  const inviteModal = document.querySelector("#inviteModal");
  const inviteBody = document.querySelector("#inviteModalBody");
  const inviteCodeText = document.querySelector("#inviteCodeText");
  const inviteStatus = document.querySelector("#inviteModalStatus");
  const inviteCopy = document.querySelector("#inviteCopy");
  let inviteCode = "";
  const closeInvite = () => {
    if (!inviteModal) return;
    inviteModal.hidden = true;
  };
  const openInvite = async () => {
    closeMenu();
    if (!inviteModal || !inviteBody) return;
    inviteCode = "";
    if (inviteCopy) inviteCopy.disabled = true;
    if (inviteStatus) inviteStatus.textContent = "";
    if (inviteCodeText) inviteCodeText.textContent = "邀请码";
    inviteBody.textContent = "正在取出邀请码…";
    inviteModal.hidden = false;
    inviteModal.querySelector(".invite-modal-card")?.focus();
    try {
      const response = await fetch("/api/invite", { cache: "no-store" });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data?.code || !data?.sentence) {
        inviteBody.textContent = data?.message || "暂时取不出邀请码，请稍后再试。";
        return;
      }
      inviteCode = data.code;
      inviteBody.textContent = "";
      if (inviteCodeText) inviteCodeText.textContent = data.code;
      if (inviteCopy) inviteCopy.disabled = false;
      if (typeof window.yoocoTrack === "function") window.yoocoTrack("invite_share");
    } catch {
      inviteBody.textContent = "暂时取不出邀请码，请稍后再试。";
    }
  };
  document.querySelector("#studioGift")?.addEventListener("click", openInvite);
  document.querySelector("#trialInvite")?.addEventListener("click", async () => {
    if (!studioLoggedIn) {
      try {
        const response = await fetch("/api/auth/me", { cache: "no-store" });
        const data = response.ok ? await response.json().catch(() => ({})) : {};
        studioLoggedIn = Boolean(data?.email);
      } catch {
        studioLoggedIn = false;
      }
    }
    if (!studioLoggedIn) {
      goToLogin();
      return;
    }
    openInvite();
  });
  document.querySelector("#inviteClose")?.addEventListener("click", closeInvite);
  inviteModal?.addEventListener("click", (event) => {
    if (event.target === inviteModal) closeInvite();
  });
  inviteCopy?.addEventListener("click", async () => {
    if (!inviteCode) return;
    try {
      await navigator.clipboard.writeText(`好文章值得好排版。\n一起来试：https://www.yoooco.com/\n邀请码：${inviteCode}\n好友注册成功后，双方各 +5 积分。`);
      if (inviteStatus) inviteStatus.textContent = "已复制。";
    } catch {
      if (inviteStatus) inviteStatus.textContent = "复制没成功，请手动选中邀请码。";
    }
    if (typeof window.yoocoTrack === "function") window.yoocoTrack("invite_share");
  });
  document.addEventListener("click", (event) => {
    if (popover?.hidden !== false) return;
    if (event.target instanceof Element && event.target.closest(".studio-account-menu")) return;
    closeMenu();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    if (inviteModal && !inviteModal.hidden) closeInvite();
    else closeMenu();
  });
  logout?.addEventListener("click", async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    location.href = "/login";
  });
  if (!account) return;
  try {
    const response = await fetch("/api/auth/me", { cache: "no-store" });
    studioSessionChecked = true;
    if (!response.ok) {
      studioLoggedIn = false;
      if (login) login.hidden = false;
      renderTrialMeter();
      return;
    }
    const data = await response.json();
    if (!data?.email) {
      studioLoggedIn = false;
      if (login) login.hidden = false;
      renderTrialMeter();
      return;
    }
    studioLoggedIn = true;
    account.hidden = false;
    if (login) login.hidden = true;
    setupHistoryUi();
    const fallback = document.querySelector("#historyFallback");
    if (fallback) fallback.hidden = false;
    void refreshHistoryList();
    const name = document.querySelector("#studioAccountName");
    if (name) {
      name.textContent = data.name || data.email;
      name.title = data.email;
    }
    const avatar = document.querySelector("#studioAvatar");
    if (avatar) {
      const colors = ["#5c8a22", "#3d6cb5", "#c47a24", "#c45c78", "#2f8f86", "#7a52b8"];
      const sum = [...data.email].reduce((total, char) => total + char.charCodeAt(0), 0);
      avatar.style.setProperty("--avatar-color", colors[sum % colors.length]);
      avatar.innerHTML = `<svg viewBox="0 0 160 120" aria-hidden="true"><path d="M16 57C16 24 41 11 78 11C118 11 143 23 143 57C143 82 128 101 103 112C96 115 93 113 96 105C100 92 90 93 77 94C39 98 16 84 16 57Z" fill="currentColor"/><g fill="#20251F"><ellipse cx="61" cy="57" rx="7.5" ry="14"/><ellipse cx="97" cy="57" rx="7.5" ry="14"/></g></svg>`;
    }
    renderTrialMeter();
  } catch {
    studioLoggedIn = false;
    studioSessionChecked = true;
    renderTrialMeter();
  }
}

// 工具箱。以后加工具，只往这个数组里加一项。价格要和 lib/credits.js 一致。
const STUDIO_TOOLS = [
  {
    id: "humanize",
    label: "更具有人味",
    hint: "去掉 AI 腔，读起来像人写的",
    cost: 1,
  },
];
const TOOL_MAX_CHARS = 3000;
const HUMANIZE_MIN_CHARS = 2;
let toolSession = null;
let toolRequest = 0;
let toolController = null;
let humanizeLayer = null;
let humanizeButton = null;
let humanizePick = null;
let humanizeRemembered = null;
let humanizePointerActive = false;
let humanizeFrame = 0;

function textUnits(value) {
  return Array.from(String(value || "")).length;
}

function trackTool(event) {
  try {
    if (typeof window.yoocoTrack === "function") window.yoocoTrack(event);
  } catch {
    /* 埋点不能挡住改写 */
  }
}

function studioIsLoggedIn() {
  const account = document.querySelector("#studioAccount");
  return Boolean(account && account.hidden === false);
}

function promptNeedCredits() {
  showUpgradePrompt();
  if (studioIsLoggedIn()) document.querySelector("#studioGift")?.click();
}

function showToolHint(message) {
  const hint = document.querySelector("#toolHint");
  if (!hint) return;
  const text = String(message || "").trim();
  hint.textContent = text;
  hint.hidden = !text;
}

function normalizeSelectedText(value) {
  return String(value || "").replace(/\u00a0/g, " ");
}

function selectionShowsHumanize(value) {
  return normalizeSelectedText(value).trim().length >= HUMANIZE_MIN_CHARS;
}

function selectedSourceRange() {
  if (!articleInput) return null;
  const start = articleInput.selectionStart ?? 0;
  const end = articleInput.selectionEnd ?? 0;
  if (!(end > start)) return null;
  const selected = articleInput.value.slice(start, end);
  if (!selected.trim()) return null;
  return { kind: "source", start, end, selected, value: articleInput.value };
}

function activeEditorKind() {
  const source = document.querySelector("#sourcePanel");
  if (source && source.hidden === false) return "source";
  if (previewStage && previewStage.hidden === false) return "preview";
  return null;
}

function editableHost(node) {
  const el = node?.nodeType === 1 ? node : node?.parentElement;
  return el?.closest?.("[contenteditable='true']") || null;
}

function inspectPreviewSelection() {
  const selection = window.getSelection();
  if (!selection || selection.rangeCount === 0 || !articleBody) return { kind: "none" };
  const range = selection.getRangeAt(0);
  if (!articleBody.contains(range.commonAncestorContainer)) return { kind: "outside" };
  if (selection.isCollapsed) return { kind: "collapsed" };
  const startHost = editableHost(range.startContainer);
  const endHost = editableHost(range.endContainer);
  if (!startHost || !articleBody.contains(startHost) || !endHost || !articleBody.contains(endHost)) return { kind: "locked" };
  const selected = normalizeSelectedText(selection.toString());
  if (!selectionShowsHumanize(selected)) return { kind: "short" };
  return {
    kind: "text",
    pick: { kind: "preview", range: range.cloneRange(), selected, start: 0, end: 0, value: "" },
  };
}

function readPreviewSelection() {
  const state = inspectPreviewSelection();
  return state.kind === "text" ? state.pick : null;
}

function rememberedPreview() {
  const pick = humanizeRemembered;
  if (!pick?.range || !pick.range.startContainer?.isConnected) return null;
  const live = normalizeSelectedText(pick.range.toString());
  if (live !== pick.selected || !selectionShowsHumanize(live)) return null;
  return pick;
}

function currentToolSelection() {
  if (activeEditorKind() === "source") return selectedSourceRange();
  return readPreviewSelection() || rememberedPreview();
}

function closeToolMenu() {
  const menu = document.querySelector("#toolMenu");
  const button = document.querySelector("#toolMenuButton");
  if (menu) menu.hidden = true;
  if (button) button.setAttribute("aria-expanded", "false");
}

function openToolMenu() {
  const menu = document.querySelector("#toolMenu");
  const button = document.querySelector("#toolMenuButton");
  if (!menu || !button) return;
  const willOpen = menu.hidden !== false;
  menu.hidden = !willOpen;
  button.setAttribute("aria-expanded", willOpen ? "true" : "false");
  if (willOpen) trackTool("tool_open");
}

function setToolError(message) {
  const node = document.querySelector("#toolCompareError");
  if (!node) return;
  const text = String(message || "").trim();
  node.textContent = text;
  node.hidden = !text;
}

function setToolBusy(busy) {
  const accept = document.querySelector("#toolAccept");
  const regen = document.querySelector("#toolRegen");
  const loading = document.querySelector("#toolCompareLoading");
  const result = document.querySelector("#toolCompareResult");
  const ready = Boolean(toolSession?.result);
  if (accept) accept.disabled = busy || !ready;
  if (regen) regen.disabled = busy;
  if (loading) loading.hidden = !busy;
  if (result) result.hidden = busy || !ready;
}

function openToolCompare(tool, picked) {
  const modal = document.querySelector("#toolCompare");
  const title = document.querySelector("#toolCompareTitle");
  const note = document.querySelector("#toolCompareNote");
  const source = document.querySelector("#toolCompareSource");
  const result = document.querySelector("#toolCompareResult");
  if (title) title.textContent = tool.label;
  if (note) note.textContent = tool.hint;
  if (source) source.textContent = picked.selected;
  if (result) result.textContent = "";
  setToolError("");
  setToolBusy(true);
  if (modal) {
    modal.hidden = false;
    modal.querySelector(".tool-compare-card")?.focus();
  }
}

function closeToolCompare() {
  const modal = document.querySelector("#toolCompare");
  if (modal) modal.hidden = true;
}

async function beginTool(tool, picked) {
  showToolHint("");
  const chosen = picked || currentToolSelection();
  if (!chosen) {
    selectEditorView(1);
    showToolHint("先在原文里选中要改的段落");
    setStatus("先在原文里选中要改的段落");
    articleInput?.focus();
    return;
  }
  if (textUnits(chosen.selected) > TOOL_MAX_CHARS) {
    const message = `单次最多 ${TOOL_MAX_CHARS} 字，请少选一点。`;
    showToolHint(message);
    setStatus(message);
    return;
  }
  if (!(await ensureStudioSession())) {
    promptNeedLogin();
    return;
  }
  if (remainingTrialCount() < tool.cost) {
    promptNeedCredits();
    return;
  }
  hideHumanizeLayer();
  toolSession = {
    tool,
    kind: chosen.kind || "source",
    start: chosen.start ?? 0,
    end: chosen.end ?? 0,
    selected: chosen.selected,
    value: chosen.kind === "preview" ? "" : (chosen.value ?? articleInput?.value ?? ""),
    range: chosen.range ? chosen.range.cloneRange() : null,
    result: "",
  };
  openToolCompare(tool, chosen);
  void runTool();
}

async function runTool() {
  if (!toolSession) return;
  const requestId = ++toolRequest;
  toolController?.abort();
  const controller = new AbortController();
  toolController = controller;
  const previous = toolSession.result;
  toolSession.result = "";
  setToolError("");
  setToolBusy(true);
  const timeout = window.setTimeout(() => controller.abort(), 35000);
  trackTool("tool_run");
  try {
    const response = await fetch("/api/tools", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ tool: toolSession.tool.id, text: toolSession.selected }),
      signal: controller.signal,
    });
    const payload = await response.json().catch(() => ({}));
    if (requestId !== toolRequest) return;
    if (payload?.trial) applyTrialFromServer(payload.trial);
    else if (payload?.credits) applyTrialFromServer({ credits: payload.credits, enforced: true });
    if (!response.ok || !payload?.ok || typeof payload.text !== "string") {
      toolSession.result = previous;
      const code = payload?.error?.code || "";
      const message = payload?.error?.message || "这次没改写完，请稍后再试。";
      if (response.status === 401 || code === "UNAUTHORIZED") {
        studioLoggedIn = false;
        studioSessionChecked = true;
        promptNeedLogin();
        setToolError(LOGIN_LAYOUT_PROMPT);
        return;
      }
      if (code === "TRIAL_EXHAUSTED" || payload?.error?.remaining === 0) {
        serverTrialUnlimited = false;
        if (typeof payload?.credits?.remaining === "number") serverTrialRemaining = Math.max(0, payload.credits.remaining);
        else if (typeof payload?.error?.remaining === "number") serverTrialRemaining = Math.max(0, payload.error.remaining);
        else serverTrialRemaining = 0;
        renderTrialMeter();
        setToolError(message);
        promptNeedCredits();
        return;
      }
      setToolError(message);
      return;
    }
    toolSession.result = payload.text;
    const result = document.querySelector("#toolCompareResult");
    if (result) result.textContent = payload.text;
  } catch (error) {
    if (requestId !== toolRequest || !toolSession) return;
    toolSession.result = previous;
    const aborted = (error instanceof DOMException && error.name === "AbortError") || (error && error.name === "AbortError");
    setToolError(aborted ? "改写超过 30 秒还没回来，请少选一点再试。" : "暂时连不上改写服务，请稍后再试。");
  } finally {
    window.clearTimeout(timeout);
    if (requestId === toolRequest) setToolBusy(false);
  }
}

function acceptPreviewRewrite() {
  const range = toolSession.range;
  const live = range?.startContainer?.isConnected ? normalizeSelectedText(range.toString()) : "";
  if (!range || live !== toolSession.selected) {
    setToolError("原文已经变了，请重新选中。");
    return;
  }
  range.deleteContents();
  const fragment = document.createDocumentFragment();
  const lines = String(toolSession.result).replace(/\r\n?/g, "\n").split("\n");
  lines.forEach((line, index) => {
    fragment.append(document.createTextNode(line));
    if (index < lines.length - 1) fragment.append(document.createElement("br"));
  });
  const marker = document.createTextNode("");
  fragment.append(marker);
  range.insertNode(fragment);
  marker.remove();
  sampleStaticActive = false;
  humanizeRemembered = null;
  syncPreviewEdits();
  closeToolCompare();
  trackTool("tool_accept");
  setFeedback("原文和排版都已更新");
  showToolHint("");
}

function acceptToolRewrite() {
  if (!toolSession?.result) return;
  if (toolSession.kind === "preview") {
    acceptPreviewRewrite();
    return;
  }
  if (!articleInput) return;
  const { value, start, end, selected, result } = toolSession;
  const current = articleInput.value;
  let next = "";
  if (current === value) next = `${current.slice(0, start)}${result}${current.slice(end)}`;
  else {
    const at = current.indexOf(selected);
    if (at < 0) {
      setToolError("原文已经变了，请重新选中。");
      return;
    }
    next = `${current.slice(0, at)}${result}${current.slice(at + selected.length)}`;
  }
  articleInput.value = next;
  articleTitleOverride = "";
  applyArticleSource(false);
  closeToolCompare();
  trackTool("tool_accept");
  setFeedback("原文和排版都已更新");
  showToolHint("");
}

function renderToolMenu() {
  const menu = document.querySelector("#toolMenu");
  if (!menu) return;
  menu.replaceChildren();
  // 「更具有人味」改放在排版结果顶栏，不再进这个菜单。
  STUDIO_TOOLS.filter((tool) => tool.id !== "humanize").forEach((tool) => {
    const item = document.createElement("button");
    item.type = "button";
    item.className = "tool-menu-item";
    item.setAttribute("role", "menuitem");
    const copy = document.createElement("span");
    copy.className = "tool-menu-copy";
    const title = document.createElement("span");
    title.textContent = tool.label;
    const hint = document.createElement("small");
    hint.textContent = tool.hint;
    copy.append(title, hint);
    const cost = document.createElement("span");
    cost.className = "tool-menu-cost";
    cost.textContent = `${tool.cost} 积分`;
    item.append(copy, cost);
    item.addEventListener("click", () => {
      closeToolMenu();
      beginTool(tool);
    });
    menu.append(item);
  });
}

function cancelToolRewrite() {
  toolRequest += 1;
  toolController?.abort();
  closeToolCompare();
  showToolHint("");
  void refreshTrialFromServer();
}

function humanizeDialogOpen() {
  return ["#toolCompare", "#inviteModal", "#historyPopover"].some((id) => {
    const node = document.querySelector(id);
    return node && node.hidden === false;
  });
}

function hideHumanizeLayer() {
  humanizePick = null;
  if (!humanizeLayer) return;
  humanizeLayer.hidden = true;
  humanizeLayer.querySelectorAll(".humanize-selection-frame").forEach((node) => node.remove());
}

function ensureHumanizeLayer() {
  if (humanizeLayer) return;
  humanizeLayer = document.createElement("div");
  humanizeLayer.id = "humanizeSelectionLayer";
  humanizeLayer.hidden = true;
  humanizeButton = document.createElement("button");
  humanizeButton.type = "button";
  humanizeButton.className = "humanize-float";
  humanizeButton.textContent = "去AI味";
  humanizeButton.addEventListener("mousedown", (event) => {
    event.preventDefault();
    event.stopPropagation();
  });
  humanizeButton.addEventListener("click", (event) => {
    event.preventDefault();
    event.stopPropagation();
    const tool = STUDIO_TOOLS.find((item) => item.id === "humanize");
    const picked = humanizePick;
    if (!tool || !picked) return;
    closeToolMenu();
    beginTool(tool, picked);
  });
  humanizeLayer.append(humanizeButton);
  document.body.append(humanizeLayer);
}

function mergeSelectionRects(rects) {
  const items = [];
  for (const rect of rects) {
    if (!rect || rect.width < 0.5 || rect.height < 0.5) continue;
    items.push({ top: rect.top, left: rect.left, right: rect.right, bottom: rect.bottom });
  }
  items.sort((a, b) => a.top - b.top || a.left - b.left);
  const lines = [];
  items.forEach((rect) => {
    const line = lines.find((item) => rect.top < item.bottom - 1 && rect.bottom > item.top + 1);
    if (!line) {
      lines.push({ ...rect });
      return;
    }
    line.top = Math.min(line.top, rect.top);
    line.left = Math.min(line.left, rect.left);
    line.right = Math.max(line.right, rect.right);
    line.bottom = Math.max(line.bottom, rect.bottom);
  });
  return lines;
}

function clipToBox(rect, box) {
  if (!box) return null;
  const top = Math.max(rect.top, box.top + 1);
  const left = Math.max(rect.left, box.left + 1);
  const right = Math.min(rect.right, box.right - 1);
  const bottom = Math.min(rect.bottom, box.bottom - 1);
  if (right - left < 1 || bottom - top < 1) return null;
  return { top, left, right, bottom };
}

function textareaSelectionRects(textarea, start, end) {
  const style = getComputedStyle(textarea);
  const mirror = document.createElement("div");
  mirror.setAttribute("aria-hidden", "true");
  ["boxSizing", "width", "paddingTop", "paddingRight", "paddingBottom", "paddingLeft", "borderTopWidth", "borderRightWidth", "borderBottomWidth", "borderLeftWidth", "borderTopStyle", "borderRightStyle", "borderBottomStyle", "borderLeftStyle", "fontStyle", "fontWeight", "fontSize", "fontFamily", "lineHeight", "letterSpacing", "wordSpacing", "textIndent", "textTransform", "textAlign", "tabSize"].forEach((prop) => {
    mirror.style[prop] = style[prop];
  });
  const scrollbar = Math.max(0, textarea.offsetWidth - textarea.clientWidth);
  if (scrollbar) mirror.style.width = `${Math.max(0, parseFloat(style.width) - scrollbar)}px`;
  mirror.style.position = "fixed";
  mirror.style.left = "0";
  mirror.style.top = "0";
  mirror.style.margin = "0";
  mirror.style.visibility = "hidden";
  mirror.style.pointerEvents = "none";
  mirror.style.whiteSpace = "pre-wrap";
  mirror.style.wordWrap = "break-word";
  mirror.style.overflowWrap = "break-word";
  mirror.style.overflow = "hidden";
  mirror.style.height = "auto";
  const value = textarea.value;
  mirror.append(document.createTextNode(value.slice(0, start)));
  const span = document.createElement("span");
  span.textContent = value.slice(start, end);
  mirror.append(span, document.createTextNode(value.slice(end)));
  document.body.append(mirror);
  const mirrorRect = mirror.getBoundingClientRect();
  const raw = [...span.getClientRects()];
  mirror.remove();
  const host = textarea.getBoundingClientRect();
  const dx = host.left - textarea.scrollLeft - mirrorRect.left;
  const dy = host.top - textarea.scrollTop - mirrorRect.top;
  return raw.map((rect) => ({
    top: rect.top + dy,
    left: rect.left + dx,
    right: rect.right + dx,
    bottom: rect.bottom + dy,
  }));
}

function placeHumanizeButton(rect, box) {
  const width = humanizeButton.offsetWidth || 72;
  const height = humanizeButton.offsetHeight || 28;
  const gap = 4;
  let left = rect.right - width;
  let top = rect.top - height - gap;
  const maxLeft = window.innerWidth - width - 8;
  const maxTop = window.innerHeight - height - 8;
  if (top < 8 || (box && top < box.top + 2)) top = rect.bottom + gap;
  if (left < 8) left = rect.left;
  humanizeButton.style.left = `${Math.round(Math.max(8, Math.min(left, maxLeft)))}px`;
  humanizeButton.style.top = `${Math.round(Math.max(8, Math.min(top, maxTop)))}px`;
}

function paintHumanizeFrames(lines) {
  humanizeLayer.querySelectorAll(".humanize-selection-frame").forEach((node) => node.remove());
  const pad = 2;
  lines.forEach((rect) => {
    const frame = document.createElement("div");
    frame.className = "humanize-selection-frame";
    frame.style.left = `${rect.left - pad}px`;
    frame.style.top = `${rect.top - pad}px`;
    frame.style.width = `${rect.right - rect.left + pad * 2}px`;
    frame.style.height = `${rect.bottom - rect.top + pad * 2}px`;
    humanizeLayer.insertBefore(frame, humanizeButton);
  });
}

function paintHumanizeFloat() {
  ensureHumanizeLayer();
  if (humanizeDialogOpen()) {
    hideHumanizeLayer();
    return;
  }
  const kind = activeEditorKind();
  let pick = null;
  let rects = [];
  let box = null;
  if (kind === "preview") {
    const state = inspectPreviewSelection();
    const focused = Boolean(document.activeElement && articleBody.contains(document.activeElement));
    if (focused && state.kind === "text") humanizeRemembered = state.pick;
    else if (focused && (state.kind === "short" || state.kind === "locked")) humanizeRemembered = null;
    hideHumanizeLayer();
    return;
  }
  if (kind === "source" && articleInput && document.activeElement === articleInput) {
    const sourcePick = selectedSourceRange();
    if (sourcePick && selectionShowsHumanize(sourcePick.selected)) {
      pick = sourcePick;
      rects = textareaSelectionRects(articleInput, sourcePick.start, sourcePick.end);
      box = articleInput.getBoundingClientRect();
    }
  }
  const rawLines = mergeSelectionRects(rects);
  const lines = rawLines.map((rect) => clipToBox(rect, box)).filter(Boolean);
  if (!pick || !lines.length) {
    hideHumanizeLayer();
    return;
  }
  humanizePick = pick;
  humanizeLayer.hidden = false;
  paintHumanizeFrames(lines);
  const lastVisible = clipToBox(rawLines[rawLines.length - 1], box);
  humanizeButton.hidden = !lastVisible;
  if (lastVisible) placeHumanizeButton(lastVisible, box);
  humanizeButton.style.pointerEvents = humanizePointerActive ? "none" : "auto";
}

function scheduleHumanizeFloat() {
  if (humanizeFrame) return;
  humanizeFrame = window.requestAnimationFrame(() => {
    humanizeFrame = 0;
    paintHumanizeFloat();
  });
}

function setupHumanizeFloat() {
  ensureHumanizeLayer();
  document.addEventListener("selectionchange", scheduleHumanizeFloat);
  document.addEventListener("scroll", scheduleHumanizeFloat, true);
  window.addEventListener("resize", scheduleHumanizeFloat);
  window.addEventListener("blur", hideHumanizeLayer);
  window.addEventListener("focus", scheduleHumanizeFloat);
  articleInput?.addEventListener("scroll", scheduleHumanizeFloat, { passive: true });
  articleInput?.addEventListener("keyup", scheduleHumanizeFloat);
  articleInput?.addEventListener("mouseup", scheduleHumanizeFloat);
  articleInput?.addEventListener("blur", scheduleHumanizeFloat);
  articleBody?.addEventListener("focusout", scheduleHumanizeFloat);
  articleBody?.addEventListener("keyup", scheduleHumanizeFloat);
  articleBody?.addEventListener("input", () => {
    humanizeRemembered = null;
  });
  articleInput?.addEventListener("input", () => {
    humanizeRemembered = null;
  });
  document.addEventListener("pointerdown", (event) => {
    humanizePointerActive = true;
    const target = event.target;
    if (!(target instanceof Element)) return;
    if (target === humanizeButton || humanizeButton?.contains(target)) return;
    if (target.closest(".tool-menu-wrap, #humanizeToolButton")) return;
    humanizeRemembered = null;
  });
  document.addEventListener("pointerup", () => {
    humanizePointerActive = false;
    scheduleHumanizeFloat();
  });
  document.addEventListener("pointercancel", () => {
    humanizePointerActive = false;
    scheduleHumanizeFloat();
  });
}

const MARK_HOST_TYPES = new Set(["paragraph", "lead", "quote", "card"]);

function markHostFromNode(node) {
  const el = node?.nodeType === 1 ? node : node?.parentElement;
  const host = el?.closest?.("[data-type]");
  if (!host || !articleBody?.contains(host)) return null;
  if (!MARK_HOST_TYPES.has(host.dataset.type)) return null;
  return host;
}

function markTitleNode(host) {
  if (host.dataset.type !== "quote" && host.dataset.type !== "card") return null;
  return host.querySelector(":scope > strong");
}

function plainPieces(host) {
  const title = markTitleNode(host);
  const pieces = [];
  const walk = (node) => {
    if (title && node === title) return;
    if (node.nodeType === 3) {
      pieces.push({ node, text: (node.textContent || "").replace(/\u00a0/g, " ") });
      return;
    }
    if (node.nodeName === "BR") {
      pieces.push({ node, text: "\n", br: true });
      return;
    }
    if (node.nodeType === 1) node.childNodes.forEach(walk);
  };
  walk(host);
  let cursor = 0;
  pieces.forEach((piece) => {
    piece.start = cursor;
    cursor += piece.text.length;
  });
  return { pieces, plain: pieces.map((piece) => piece.text).join("") };
}

function boundaryOffset(pieces, container, offset) {
  if (!container) return -1;
  if (container.nodeType === 3) {
    const piece = pieces.find((item) => item.node === container);
    if (!piece) return -1;
    return piece.start + Math.max(0, Math.min(offset, piece.text.length));
  }
  if (container.nodeType !== 1) return -1;
  if (offset >= container.childNodes.length) {
    const inside = pieces.filter((item) => item.node && container.contains(item.node));
    const last = inside[inside.length - 1];
    return last ? last.start + last.text.length : -1;
  }
  const child = container.childNodes[offset];
  if (!child) return -1;
  const next = pieces.find((item) => item.node === child || (item.node && child.contains?.(item.node)));
  return next ? next.start : -1;
}

function styleHostFromNode(node) {
  const el = node?.nodeType === 1 ? node : node?.parentElement;
  if (!el) return null;
  const title = el.closest?.("#articleTitle");
  if (title && articlePage?.contains(title) && !title.hidden) return title;
  const heading = el.closest?.("[data-type='heading']");
  if (heading && articleBody?.contains(heading)) return heading;
  return markHostFromNode(node);
}

function styleKindLabel(host) {
  if (host?.id === "articleTitle") return "大标题";
  if (host?.dataset.type === "heading") return "标题";
  if (host?.dataset.type === "quote") return "引用";
  if (host?.dataset.type === "card") return "卡片";
  return "段落";
}

function inspectStyleSelection() {
  const selection = window.getSelection();
  if (!selection || selection.rangeCount === 0 || selection.isCollapsed) return null;
  if (!normalizeSelectedText(selection.toString()).trim()) return null;
  const range = selection.getRangeAt(0);
  const root = articlePage || articleBody;
  if (!root?.contains(range.commonAncestorContainer)) return null;
  const host = styleHostFromNode(range.commonAncestorContainer);
  if (!host) return null;
  const startHost = styleHostFromNode(range.startContainer);
  const endHost = styleHostFromNode(range.endContainer);
  if (startHost !== host || endHost !== host) return null;
  const mode = host.id === "articleTitle" || host.dataset.type === "heading" ? "heading" : "body";
  const base = {
    range: range.cloneRange(),
    host,
    mode,
    kindLabel: styleKindLabel(host),
    level: host.dataset.type === "heading" ? Number(host.dataset.level) || 2 : 0,
    fragment: normalizeSelectedText(selection.toString()),
    hostPlain: "",
    highlighted: false,
    overlaps: false,
    canMark: false,
  };
  if (mode === "heading") return base;
  const title = markTitleNode(host);
  const touchesTitle = Boolean(title && (title.contains(range.startContainer) || title.contains(range.endContainer)));
  const { pieces, plain } = plainPieces(host);
  const start = boundaryOffset(pieces, range.startContainer, range.startOffset);
  const end = boundaryOffset(pieces, range.endContainer, range.endOffset);
  if (start < 0 || end <= start || end > plain.length) return base.fragment.trim() ? base : null;
  const fragment = plain.slice(start, end);
  const slice = pieces.filter((piece) => piece.start < end && piece.start + piece.text.length > start);
  const inCode = slice.some((piece) => piece.node?.parentElement?.closest("code"));
  const highlighted = slice.length > 0 && slice.every((piece) => piece.node?.parentElement?.closest("mark.inline-highlight"));
  const overlaps = slice.some((piece) => piece.node?.parentElement?.closest("mark.inline-highlight"));
  const clean = Boolean(fragment.trim()) && !fragment.includes("\n") && !fragment.includes("=") && plain.includes(fragment);
  return {
    ...base,
    fragment,
    hostPlain: plain,
    highlighted,
    overlaps,
    canMark: clean && !touchesTitle && !inCode && !overlaps,
  };
}

function appendHighlightMark(doc, fragment, hostPlain) {
  const blocks = doc?.blocks;
  if (!Array.isArray(blocks)) return false;
  const needle = String(fragment || "");
  const plain = String(hostPlain || "");
  if (!needle || !plain.includes(needle)) return false;
  const candidates = blocks.filter((block) => {
    if (!block || !["paragraph", "quote", "card"].includes(block.type) || !Array.isArray(block.marks)) return false;
    return String(block.text).includes(needle);
  });
  const exact = candidates.filter((block) => String(block.text) === plain);
  const pool = exact.length ? exact : candidates;
  if (pool.length !== 1) return false;
  const block = pool[0];
  if (block.marks.some((mark) => mark?.type === "highlight" && mark.text === needle)) return true;
  block.marks.push({ text: needle, type: "highlight" });
  return true;
}

function appendHighlightToDocument(fragment, hostPlain) {
  if (!lastAiResult?.document) return false;
  return appendHighlightMark(lastAiResult.document, fragment, hostPlain);
}

function removeHighlightFromDocument(fragment) {
  const blocks = lastAiResult?.document?.blocks;
  if (!Array.isArray(blocks)) return;
  const needle = String(fragment || "");
  if (!needle) return;
  blocks.forEach((block) => {
    if (!Array.isArray(block.marks)) return;
    block.marks = block.marks.filter((mark) => !(mark?.type === "highlight" && mark.text === needle));
  });
}

function highlightMarksTouching(host, range) {
  if (!host || !range) return [];
  return [...host.querySelectorAll("mark.inline-highlight")].filter((mark) => {
    try { return range.intersectsNode(mark); } catch { return false; }
  });
}

function wrapRangeWithHighlight(range) {
  const mark = document.createElement("mark");
  mark.className = "inline-highlight";
  const contents = range.extractContents();
  if (!contents || !contents.textContent) return false;
  mark.append(contents);
  range.insertNode(mark);
  return true;
}

function applyPreviewHighlight() {
  const pick = markPick;
  if (!pick?.range || !pick.range.startContainer?.isConnected) {
    hideBlockStylePanel(true);
    return;
  }
  const live = normalizeSelectedText(pick.range.toString());
  if (live !== pick.fragment) {
    setFeedback("选区已经变了，请重新划一段。");
    hideBlockStylePanel(true);
    return;
  }
  if (pick.highlighted) {
    setFeedback("这段已经是重点。");
    return;
  }
  if (pick.overlaps) {
    setFeedback("请选还没标过的连续文字。");
    return;
  }
  if (!wrapRangeWithHighlight(pick.range)) {
    setFeedback("这段标不上重点。");
    return;
  }
  sampleStaticActive = false;
  const before = articleSource;
  syncPreviewEdits();
  const saved = articleSource.includes(`==${pick.fragment}==`);
  if (!saved) {
    articleSource = before;
    if (articleInput && document.activeElement !== articleInput) articleInput.value = before;
    persistArticleSource();
    render();
    setFeedback("这段标不上重点。");
    hideBlockStylePanel(true);
    return;
  }
  appendHighlightToDocument(pick.fragment, pick.hostPlain);
  render();
  window.getSelection()?.removeAllRanges();
  hideBlockStylePanel(true);
  setFeedback("已标为重点。换主题也会留着。");
}

function clearPreviewHighlight() {
  const pick = markPick;
  const host = pick?.host;
  const range = pick?.range;
  if (!host?.isConnected || !range?.startContainer?.isConnected) {
    setFeedback("选区已经变了，请重新划一段。");
    hideBlockStylePanel(true);
    return;
  }
  const marks = highlightMarksTouching(host, range);
  if (!marks.length) {
    setFeedback("这段还不是重点。");
    return;
  }
  const texts = [];
  marks.forEach((mark) => {
    const text = normalizeSelectedText(mark.textContent || "").replace(/\n/g, "");
    if (text) texts.push(text);
    const parent = mark.parentNode;
    if (!parent) return;
    while (mark.firstChild) parent.insertBefore(mark.firstChild, mark);
    mark.remove();
    parent.normalize?.();
  });
  sampleStaticActive = false;
  const before = articleSource;
  syncPreviewEdits();
  const kept = texts.every((text) => !articleSource.includes(`==${text}==`));
  if (!kept) {
    articleSource = before;
    if (articleInput && document.activeElement !== articleInput) articleInput.value = before;
    persistArticleSource();
    render();
    hideBlockStylePanel(true);
    setFeedback("这段取消不了。");
    return;
  }
  texts.forEach((text) => removeHighlightFromDocument(text));
  render();
  window.getSelection()?.removeAllRanges();
  hideBlockStylePanel(true);
  setFeedback("已取消重点。");
}

async function copyPreviewHighlight() {
  const text = markPick?.fragment || "";
  if (!text) return;
  try {
    await navigator.clipboard.writeText(text);
    setFeedback("已复制这段文字。");
  } catch {
    setFeedback("复制失败，请检查剪贴板权限。");
  }
}

function paintSelectionStyle() {
  ensureBlockStylePanel();
  const track = globalThis.YoocoBlockStyle?.selectionPopupTracksSelection;
  if (typeof track === "function" && !track(styleSliderDrag)) return;
  if (humanizeDialogOpen() || activeEditorKind() !== "preview") {
    hideBlockStylePanel(true);
    return;
  }
  if (stylePanelHold > 0) {
    placeBlockStylePanel();
    return;
  }
  const pick = inspectStyleSelection();
  if (!pick) {
    if (stylePointerInPanel && blockStylePanel && !blockStylePanel.hidden) return;
    hideBlockStylePanel(true);
    return;
  }
  showSelectionStylePanel(pick);
}

function scheduleSelectionStyle() {
  window.requestAnimationFrame(() => paintSelectionStyle());
}

function setupHighlightFloat() {
  ensureBlockStylePanel();
  document.addEventListener("selectionchange", scheduleSelectionStyle);
  document.addEventListener("scroll", scheduleSelectionStyle, true);
  window.addEventListener("resize", scheduleSelectionStyle);
  previewStage?.addEventListener("scroll", scheduleSelectionStyle, { passive: true });
}

function setupStudioTools() {
  renderToolMenu();
  setupHumanizeFloat();
  setupHighlightFloat();
  document.querySelector("#humanizeToolButton")?.addEventListener("click", () => {
    const tool = STUDIO_TOOLS.find((item) => item.id === "humanize");
    if (!tool) return;
    closeToolMenu();
    beginTool(tool);
  });
  document.querySelector("#toolMenuButton")?.addEventListener("click", (event) => {
    event.stopPropagation();
    openToolMenu();
  });
  document.querySelector("#toolAccept")?.addEventListener("click", acceptToolRewrite);
  document.querySelector("#toolRegen")?.addEventListener("click", async () => {
    if (!toolSession) return;
    if (!(await ensureStudioSession())) {
      promptNeedLogin();
      setToolError(LOGIN_LAYOUT_PROMPT);
      return;
    }
    if (remainingTrialCount() < toolSession.tool.cost) {
      promptNeedCredits();
      return;
    }
    void runTool();
  });
  document.querySelector("#toolCancel")?.addEventListener("click", cancelToolRewrite);
  document.querySelector("#toolCompare")?.addEventListener("click", (event) => {
    if (event.target === document.querySelector("#toolCompare")) cancelToolRewrite();
  });
  document.addEventListener("click", (event) => {
    if (!(event.target instanceof Element) || event.target.closest(".tool-menu-wrap")) return;
    closeToolMenu();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    const modal = document.querySelector("#toolCompare");
    if (modal && modal.hidden === false) {
      event.stopPropagation();
      cancelToolRewrite();
      return;
    }
    closeToolMenu();
  });
}

function fitMobileStudio() {
  const narrow = window.matchMedia("(max-width: 823px)").matches;
  const visibleHeight = window.visualViewport?.height || window.innerHeight;
  const docTop = (el) => el.getBoundingClientRect().top + window.scrollY;
  const writeMax = (el, value) => {
    if (el.style.maxHeight !== value) el.style.maxHeight = value;
  };
  if (previewStage) {
    if (!narrow || previewStage.hidden) writeMax(previewStage, "");
    else {
      const room = Math.round(visibleHeight - docTop(previewStage) - 12);
      writeMax(previewStage, `${Math.max(220, room)}px`);
    }
  }
  if (articleInput) {
    const source = document.querySelector("#sourcePanel");
    if (!narrow || !source || source.hidden) writeMax(articleInput, "");
    else {
      const room = Math.round(visibleHeight - docTop(articleInput) - 16);
      writeMax(articleInput, `${Math.max(180, room)}px`);
    }
  }
}

setupStudioTools();
fitMobileStudio();
window.addEventListener("resize", fitMobileStudio);
window.addEventListener("load", fitMobileStudio);
window.visualViewport?.addEventListener("resize", fitMobileStudio);
if (window.ResizeObserver) {
  const fitHost = document.querySelector(".studio-main");
  if (fitHost) new ResizeObserver(() => fitMobileStudio()).observe(fitHost);
}
