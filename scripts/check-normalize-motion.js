import { readFileSync } from "node:fs";
import vm from "node:vm";

function fail(message) {
  console.error(message);
  process.exit(1);
}

const app = readFileSync(new URL("../public/app.js", import.meta.url), "utf8");
const css = readFileSync(new URL("../public/studio-ui.css", import.meta.url), "utf8");
const html = readFileSync(new URL("../public/studio.html", import.meta.url), "utf8");
const changelog = readFileSync(new URL("../lib/changelog.ts", import.meta.url), "utf8");

const phrases = [
  "加载文字中...",
  "正在查看精彩段落....",
  "正在标注重点文字...",
];
const start = app.indexOf("const NORMALIZE_LOADING_PHRASES = [");
const end = app.indexOf("];", start);
if (start < 0 || end < 0) fail("缺等待文案");
const block = app.slice(start, end);
const quoted = [...block.matchAll(/"([^"]*)"/g)].map((match) => match[1]);
if (quoted.length !== phrases.length || quoted.some((item, index) => item !== phrases[index])) {
  fail(`等待文案要按顺序一字不差，现在是：${quoted.join(" / ")}`);
}

function num(name) {
  const match = app.match(new RegExp(`const ${name} = (\\d+)`));
  if (!match) fail(`缺 ${name}`);
  return Number(match[1]);
}

const chars = num("RAIN_BATCH_CHARS");
const gap = num("RAIN_BATCH_GAP_MS");
const stagger = num("RAIN_CHAR_STAGGER_MS");
const fly = num("RAIN_FLY_MS");
if (chars !== 100 || gap !== 1000) fail("一批 100 字，下一批隔 1 秒");
if (stagger <= 0 || fly <= 0) fail("错开和对焦时长要是正数");

function rainDelay(index) {
  const batch = Math.floor(index / chars);
  const slot = index - batch * chars;
  return batch * gap + slot * stagger;
}

const fnStart = app.indexOf("function rainDelayMs");
const fnEnd = app.indexOf("function rainScroller");
const fn = app.slice(fnStart, fnEnd);
if (!fn.includes("charIndex / RAIN_BATCH_CHARS") || !fn.includes("RAIN_BATCH_GAP_MS")) fail("延迟要按批次和 1 秒间隔算");
if (/Math\.min/.test(fn)) fail("不要给总时长加上限");

if (app.includes("function rainVector") || app.includes("cursor % 8")) fail("不要再从四周飞入");
if (app.includes("function sprayOrigin")) fail("不要再算喷发点");
if (app.includes('setProperty("--rain-x"') || app.includes('setProperty("--rain-y"')) fail("不要再从喷发点算偏移");
if (app.includes("origin.x - point.x") || app.includes("origin.y - point.y")) fail("不要再指向喷发点");

const packStart = app.indexOf("function focusHanCount");
const packEnd = app.indexOf("function rainDelayMs");
if (packStart < 0 || packEnd < 0) fail("缺按词分段");
const packSrc = app.slice(packStart, packEnd);
if (!packSrc.includes('new Intl.Segmenter("zh-Hans"') || !packSrc.includes('granularity: "word"')) {
  fail("中文要按词分段，不要按单字拆开");
}
const sandbox = {};
vm.createContext(sandbox);
vm.runInContext(packSrc, sandbox);
if (typeof sandbox.packFocusUnits !== "function") fail("分段函数跑不起来");
function unitsOf(text) {
  const units = sandbox.packFocusUnits(text);
  if (units.join("") !== text) fail(`分段拼不回原文：${text}`);
  return units;
}
const brand = unitsOf("公众号排版");
if (!brand.includes("公众号") || !brand.includes("排版")) fail("公众号或排版被拆开了");
if (brand.some((unit) => unit.length === 1)) fail("公众号排版被拆成单字");
if (unitsOf("排版").join("|") !== "排版") fail("排版被拆开");
if (unitsOf("放进去").join("|") !== "放进去") fail("放进去被拆开");
const mixed = unitsOf("Yooco 排版");
if (!mixed.includes("Yooco") || !mixed.includes("排版")) fail("英文词或排版被拆开");
if (unitsOf("https://yoooco.com/").join("|") !== "https://yoooco.com/") fail("网址被拆开");
unitsOf("先把文章放进去，看到结果。");
if (packSrc.includes("Math.random")) fail("不要用乱码解码");
const followStart = app.indexOf("function followNormalizeStack");
const followEnd = app.indexOf("function clearRainPaint");
const follow = app.slice(followStart, followEnd);
if (!follow.includes("scroller.scrollTop = next")) fail("堆砌到哪里，结果区就要滚到哪里");
if (!follow.includes("releaseRainFollow()")) fail("堆完要把滚动交给用户");
if (follow.includes("preventDefault")) fail("不要拦住用户自己滚动");
if (!app.includes('addEventListener("wheel", onWheel')) fail("用户滚轮滚动后不要再自动跟随");
if (!app.includes("function releaseRainFollow")) fail("用户拖了滚动条要停掉自动跟随");
const bindStart = app.indexOf("function bindRainScroll");
const bindEnd = app.indexOf("function followNormalizeStack");
const bind = app.slice(bindStart, bindEnd);
if (!bind.includes("releaseRainFollow()")) fail("滚动条被拖动时要停掉跟随");
if (!bind.includes('addEventListener("pointerdown"')) fail("拖滚动条要能被认出来");
const settleFn = app.slice(app.indexOf("function settleNormalizeRain"), app.indexOf("function armNormalizeRain"));
if (!settleFn.includes("stopRainMotion()")) fail("入场结束或被打断时要交回滚动");
const arm = app.slice(app.indexOf("function armNormalizeRain"), app.indexOf("async function normalizeWithDeepSeek"));
const reduceAt = arm.indexOf("if (prefersReducedMotion()) return");
const rainAt = arm.indexOf('classList.add("is-raining"');
if (reduceAt < 0 || rainAt < 0 || reduceAt > rainAt) fail("减少动效时不要对焦，直接出全文");
if (arm.includes("for (const ch of text)")) fail("不要按单字拆开再入场");
if (!arm.includes("packFocusUnits(text)")) fail("入场要按词或短短语分段");
if (!arm.includes("if (articleTitle && !articleTitle.hidden) walk(articleTitle)")) fail("标题要入场");
if (!arm.includes("if (articleBody) walk(articleBody)")) fail("段落和列表要入场");
if (arm.includes("Math.random") || arm.includes("乱码")) fail("不要做成乱码解码");
if (!arm.includes("is-rain-measuring")) fail("量位置时不要先把字挪开");
if (!arm.includes("RAIN_DECOR_SELECTOR") || !app.includes("dataset.rainIndex")) fail("图案要跟所在批次一起入场");
if (!app.includes("tagRain(node, charIndex")) fail("图案要使用身边文字的批次序号");

const batchEnd = rainDelay(99) + fly;
if (batchEnd < 1000 || batchEnd > 2000) fail(`一批要在 1 到 2 秒堆完，现在是 ${batchEnd}ms`);
const tail = rainDelay(19) + fly;
if (!(tail < batchEnd)) fail("不足 100 字的尾批要按实际字数更早结束");
const thousand = rainDelay(999) + fly;
const twoThousand = rainDelay(1999) + fly;
if (thousand < 9000 || thousand > 12000) fail(`1000 字大约 10 秒，现在是 ${thousand}ms`);
if (twoThousand < 18000 || twoThousand > 23000) fail(`2000 字大约 20 秒，现在是 ${twoThousand}ms`);
if (rainDelay(100) !== 1000) fail("下一批要在上一批开始 1 秒后入场");
if (rainDelay(200) - rainDelay(100) !== 1000) fail("批次开始时间要一直隔 1 秒");

if (!app.includes('matchMedia("(prefers-reduced-motion: reduce)")')) fail("减少动效时要改走静默");
if (!app.includes("function settleNormalizeRain")) fail("要能停掉入场");
if (!app.includes("if (index !== 0) settleNormalizeRain()")) fail("切到原文要停动画");
if (!app.includes("rainAfter = false")) fail("失败不能接着播入场");
if (!app.includes("if (rainAfter) armNormalizeRain()")) fail("只有成功才入场");
if (!css.includes("html[data-site] .preview-stage.is-normalizing:not(.is-phone-preview)") || !css.includes("background: #ffffff")) {
  fail("等待时纸面要是白的");
}
if (!css.includes("@keyframes yooco-load-char-in") || !css.includes("@keyframes yooco-load-shine")) fail("等待文案要有弹入和高亮扫过");
if (css.includes("@keyframes yooco-rain") || css.includes("var(--rain-x") || css.includes("var(--rain-y")) {
  fail("不要再沿用喷出动画");
}
const focusRule = css.match(/@keyframes yooco-focus \{([\s\S]*?)\n\}/);
if (!focusRule) fail("入场动画要写成对焦");
const focusBody = focusRule[1];
const fromRule = focusBody.match(/from \{([^}]+)\}/);
const toRule = focusBody.match(/to \{([^}]+)\}/);
if (!fromRule || !toRule) fail("对焦要有起点和终点");
if (!fromRule[1].includes("blur(") || !toRule[1].includes("blur(0)")) fail("对焦要从模糊变成清晰");
if (/background-position|steps\(/.test(focusBody)) fail("对焦不要扫光或逐帧乱码");
const opacity = fromRule[1].match(/opacity:\s*(0?\.\d+)/);
if (!opacity || Number(opacity[1]) <= 0 || Number(opacity[1]) >= 0.6) fail("一开始透明度要偏低，但不要完全看不见");
if (!toRule[1].includes("opacity: 1")) fail("对焦结束要完全不透明");
const shift = fromRule[1].match(/translate:\s*0\s+(\d+)px/);
if (!shift || Number(shift[1]) < 2 || Number(shift[1]) > 16) fail("偏下只能是很小的一段");
if (!toRule[1].includes("translate: 0 0")) fail("对焦结束要回到原位");
if (fromRule[1].includes("var(--rain")) fail("不要再从喷发点平移");
if (!css.includes("is-rain-measuring") || !css.includes("filter: none !important")) fail("测量位置时要先关掉模糊和位移");
const reducedCss = css.split("prefers-reduced-motion: reduce").pop() || "";
if (!reducedCss.includes("filter: none !important")) fail("减少动效时样式也要直接清晰");
if (!html.includes('id="normalizeLoading"')) fail("页面要有等待层");

const errors = [
  "网络异常，请再试一次！",
  "您的文章可能过长了，缩短一点再试一次吧！",
  "网站处理业务过多，请再试一次！",
];
for (const sentence of errors) {
  if (!app.includes(JSON.stringify(sentence))) fail(`失败提示被改了：${sentence}`);
}
if (!changelog.includes("留在原位") || !changelog.includes("对焦")) fail("日志要写这次原位对焦");
const focusEntry = changelog.slice(changelog.indexOf('date: "2026-11-27"'), changelog.indexOf('date: "2026-11-26"'));
if (focusEntry.includes("尚未上线")) fail("已上线的对焦不要再写尚未上线");
if (changelog.includes("从四周落入") || changelog.includes("从下方一点喷出")) fail("日志不要再写四周落入或下方喷出");
if (!changelog.includes("动森")) fail("日志要留下动森");
for (const sentence of errors) {
  if (!changelog.includes(sentence)) fail(`日志要留下失败提示：${sentence}`);
}
const errorEntry = changelog.slice(changelog.indexOf('date: "2026-11-26"'), changelog.indexOf('date: "2026-11-23"'));
if (errorEntry.includes("尚未上线")) fail("已上线的失败提示不要再写尚未上线");

const motionSlice = app.slice(start, app.indexOf("async function normalizeWithDeepSeek"));
if (/from ["']react["']|motion\/react|tailwind/.test(motionSlice)) fail("不要把 React 组件引进工作台");

console.log("normalize motion checks ok");
