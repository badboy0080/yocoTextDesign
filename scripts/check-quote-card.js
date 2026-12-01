import fs from "node:fs";
import vm from "node:vm";

function fail(message) {
  console.error(message);
  process.exit(1);
}

const html = fs.readFileSync(new URL("../public/studio.html", import.meta.url), "utf8");
const app = fs.readFileSync(new URL("../public/app.js", import.meta.url), "utf8");
const css = fs.readFileSync(new URL("../public/studio-ui.css", import.meta.url), "utf8");
const source = fs.readFileSync(new URL("../public/quote-card.js", import.meta.url), "utf8");

if (!html.includes("quote-card.js?v=quote-card-v1")) fail("金句卡片脚本没有进工作台");
if (!html.includes("app.js?v=quote-card-v1")) fail("工作台脚本缓存不是 quote-card-v1");
if (!html.includes("studio-ui.css?v=quote-card-v1")) fail("工作台样式缓存不是 quote-card-v1");
const cardAt = html.indexOf("quote-card.js");
const appAt = html.indexOf("app.js?v=quote-card-v1");
if (cardAt < 0 || appAt < 0 || cardAt > appAt) fail("金句卡片脚本要在工作台脚本前面");

if (!app.includes(">做成卡片<")) fail("划选弹窗没有「做成卡片」");
if (!app.includes('data-quote-card-open')) fail("做成卡片按钮没有接上");
if (!css.includes(".quote-card-open") || !css.includes(".block-style-panel.is-quote-card")) fail("做成卡片的样式不在");
if (!css.includes("min(360px, calc(100vw - 16px))")) fail("做成卡片的弹窗没有按屏幕收窄");
if (!css.includes(".article-image.is-quote-card figcaption")) fail("卡片图下面还会再露一行说明");

const sandbox = {};
vm.createContext(sandbox);
vm.runInContext(source, sandbox);
const api = sandbox.YoocoQuoteCard;
if (!api) fail("金句卡片脚本没有挂出来");
const labels = api.layouts.map((item) => item.label);
if (labels.join(",") !== "深底大字,浅底杂志,一句一行") fail(`版式不是三套：${labels.join(",")}`);

for (const banned of ["fetch(", "/api/tools", "/api/normalize", "deepseek", "DeepSeek", "Nunito", "Alhora", "gsap", "动物森友会"]) {
  if (source.includes(banned)) fail(`金句卡片脚本碰到了不该有的东西：${banned}`);
}

const handlerStart = app.indexOf("function currentQuoteTheme()");
const handlerEnd = app.indexOf("function ensureBlockStylePanel()");
if (handlerStart < 0 || handlerEnd < handlerStart) fail("找不到做成卡片的处理");
const handler = app.slice(handlerStart, handlerEnd);
for (const banned of ["fetch(", "/api/tools", "/api/normalize", "deepseek", "DeepSeek"]) {
  if (handler.includes(banned)) fail(`做成卡片去调了接口：${banned}`);
}
if (!handler.includes("insertQuoteCardSource") || !handler.includes("paintQuoteCard")) fail("做成卡片没有画图或没有插回原文");
if (!handler.includes('setFeedback("已插到这句话后面。")')) fail("插回之后没有留一句说明");

const renderStart = app.indexOf("function renderBody()");
const renderEnd = app.indexOf("function serializePreviewToMarkdown(");
const renderBody = app.slice(renderStart, renderEnd);
if (renderBody.includes("insertQuoteCardSource")) fail("打开旧稿就会做成卡片");
if (app.includes("insertQuoteCardSource") && app.indexOf("insertQuoteCardSource") < handlerStart) {
  fail("插卡片不该写在划选处理外面");
}

const copyStart = app.indexOf('if (item.type === "image")', app.indexOf("function buildCopyHtml()"));
const copyEnd = app.indexOf('if (item.type === "list")', copyStart);
const copyImage = app.slice(copyStart, copyEnd);
if (!copyImage.includes("quoteCardCopyImg") || !copyImage.includes("<img")) fail("复制稿没有把金句卡片当成图片");
if (!copyImage.includes('item.alt === "金句卡片"') || !copyImage.includes('const caption = quoteCard')) {
  fail("复制稿还会在卡片下面再写一行字");
}

const island = {
  pageColor: "#ffffff", textColor: "#794f27", titleColor: "#794f27", accentColor: "#19c8b9",
  mutedColor: "#9f927d", cardColor: "#f0e8d8", borderColor: "#e8e2d6",
  bodyFont: "system", headingFont: "system", cardPadding: 20, cardRadius: 24,
};
const mono = {
  pageColor: "#ffffff", textColor: "#52525b", titleColor: "#27272a", accentColor: "#52525b",
  mutedColor: "#a1a1aa", cardColor: "#fafafa", borderColor: "#e4e4e7",
  bodyFont: "system", headingFont: "system", cardPadding: 22, cardRadius: 4,
};
const serene = {
  pageColor: "#ffffff", textColor: "#4f5550", titleColor: "#2b2b2b", accentColor: "#476055",
  mutedColor: "#a3a3a3", cardColor: "#ffffff", borderColor: "#e9eae6",
  bodyFont: "system", headingFont: "serif", cardPadding: 24, cardRadius: 0,
};
const nocturne = {
  pageColor: "#1a1a1a", textColor: "#d1d5db", titleColor: "#f3f4f6", accentColor: "#3ddc97",
  mutedColor: "#9ca3af", cardColor: "#242424", borderColor: "#333333",
  bodyFont: "system", headingFont: "system", cardPadding: 20, cardRadius: 16,
};

function colorsOf(layout) {
  return layout.ops.map((op) => String(op.color || "").toLowerCase()).filter((color) => color.startsWith("#"));
}

function assertTheme(theme, name) {
  for (const id of ["poster", "magazine", "lines"]) {
    const layout = api.layoutQuoteCard({ layout: id, text: "大家好，我是数字派酋长。", source: "", theme });
    for (const color of colorsOf(layout)) {
      if (color === "#f5efe3" || color === "#0f0c0a") fail(`${name} 的${id}用了网站外壳色 ${color}`);
    }
  }
}

assertTheme(island, "动森");
assertTheme(mono, "素墨");
assertTheme(serene, "静山");
assertTheme(nocturne, "深空青");

const islandMagazine = api.layoutQuoteCard({ layout: "magazine", text: "纸还是白的。", source: "", theme: island });
const islandPoster = api.layoutQuoteCard({ layout: "poster", text: "纸还是白的。", source: "", theme: island });
const islandLines = api.layoutQuoteCard({ layout: "lines", text: "纸还是白的。", source: "", theme: island });
if (islandMagazine.bg !== "#ffffff" || islandLines.bg !== "#ffffff") fail("动森浅底没有守住纯白纸");
if (islandPoster.bg === "#ffffff" || islandPoster.bg === islandMagazine.bg) fail("动森深底大字和浅底撞色了");
if (island.pageColor !== "#ffffff") fail("动森纸色被改掉了");

const monoPoster = api.layoutQuoteCard({ layout: "poster", text: "同一句。", theme: mono });
const serenePoster = api.layoutQuoteCard({ layout: "poster", text: "同一句。", theme: serene });
if (monoPoster.bg === islandPoster.bg || monoPoster.bg === serenePoster.bg || islandPoster.bg === serenePoster.bg) {
  fail("三套主题的深底用成了同一个颜色");
}
if (monoPoster.accent === serenePoster.accent) fail("素墨和静山的强调色没有分开");

const sereneLines = api.layoutQuoteCard({ layout: "lines", text: "留白本身就是句子。", theme: serene });
const quoteOp = sereneLines.ops.find((op) => op.type === "text" && String(op.text).includes("留白"));
if (!quoteOp || !quoteOp.font.includes("Songti SC")) fail("静山卡片没有用本站衬线字体");
if (/Alhora|Grok|Nunito|Adobe/.test(quoteOp.font)) fail("卡片用了不该引的英文字体");
if (sereneLines.pad <= islandLines.pad) fail("卡片边距没有跟着主题的内边距走");

const bare = api.layoutQuoteCard({ layout: "magazine", text: "没有出处。", source: "", theme: mono });
const named = api.layoutQuoteCard({ layout: "magazine", text: "没有出处。", source: "数字派酋长", theme: mono });
if (bare.ops.some((op) => op.text === "数字派酋长")) fail("没填出处也写上了");
if (!named.ops.some((op) => op.text === "数字派酋长")) fail("填了出处却没有画上");

const url = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";
const old = "旧稿这一句还在。\n\n下一句也在。";
if (api.insertQuoteCardSource(old, "没有这句话", url, 0) !== old) fail("对不上的句子不该插入卡片");
if (api.insertQuoteCardSource(old, "旧稿这一句还在。", "https://example.com/a.png", 0) !== old) fail("不是卡片图的地址不该插入");

const marked = "今天说说我自己做的公众号排版工具：**Yooco**。\n\n下一句。";
const inserted = api.insertQuoteCardSource(marked, "Yooco", url, 0);
if (!inserted.includes("**Yooco**")) fail("做成卡片把原句的记号弄丢了");
if (!inserted.includes(`![金句卡片](${url})`)) fail("卡片没有以图片写回原文");
const quoteAt = inserted.indexOf("Yooco");
const imageAt = inserted.indexOf(url);
const nextAt = inserted.indexOf("下一句");
if (!(quoteAt >= 0 && quoteAt < imageAt && imageAt < nextAt)) fail("卡片没有插在原句后面");

const dup = "同一句。\n\n同一句。\n\n结尾。";
const second = api.insertQuoteCardSource(dup, "同一句。", url, 1);
const firstHit = second.indexOf("同一句。");
const secondHit = second.indexOf("同一句。", firstHit + 1);
if (!(secondHit >= 0 && secondHit < second.indexOf(url) && second.indexOf(url) < second.indexOf("结尾"))) {
  fail("第二次出现的句子插错了位置");
}

const copyHtml = api.quoteCardCopyImg(url, "金句卡片", 12, "");
if (!copyHtml.startsWith("<img ") || !copyHtml.includes(`src="${url}"`)) fail("复制用的卡片不是 img");
if (copyHtml.includes("<p") || copyHtml.includes("Yooco")) fail("复制用的卡片还夹着正文");

console.log("quote card checks passed");
