import fs from "node:fs";

function fail(message) {
  console.error(message);
  process.exit(1);
}

const themes = fs.readFileSync(new URL("../public/themes.js", import.meta.url), "utf8");
const app = fs.readFileSync(new URL("../public/app.js", import.meta.url), "utf8");
const css = fs.readFileSync(new URL("../public/styles.css", import.meta.url), "utf8");
const studio = fs.readFileSync(new URL("../public/studio.html", import.meta.url), "utf8");
const chrome = fs.readFileSync(new URL("../public/site-chrome.css", import.meta.url), "utf8");
const normalizer = fs.readFileSync(new URL("../lib/deepseek-normalizer.js", import.meta.url), "utf8");
const mcp = fs.readFileSync(new URL("../lib/mcp-themes.js", import.meta.url), "utf8");

const coverStart = themes.indexOf("cover: {");
const islandStart = themes.indexOf("island: {");
if (coverStart < 0 || islandStart < 0 || coverStart > islandStart) fail("墨封面要登记在动森前面，免得动森检查切片被带上");
const cover = themes.slice(coverStart, islandStart);
if (!cover.includes('label: "墨封面"')) fail("显示名要是墨封面");
if (!cover.includes('pageColor: "#ffffff"')) fail("墨封面正文纸色要用纯白");
if (!cover.includes('styleVariant: "standard"')) fail("墨封面不要走整篇深色皮肤");
if (!cover.includes('bodyFont: "system"')) fail("墨封面继续用现有中文字体");
if (/dope|ghost/i.test(cover)) fail("主题表不要写 Dope 或 Ghost");
if (!themes.includes('"cover"')) fail("主题顺序要带上 cover");

if (!mcp.includes('id: "cover"') || !mcp.includes('label: "墨封面"')) fail("MCP 主题名单要带上墨封面");
if (!normalizer.includes("'cover'")) fail("整理名单要收下 cover");
if (!normalizer.includes("cover 墨封面")) fail("提示词要认识墨封面");
if (!normalizer.includes("island、cover")) fail("重点名单要带上 cover");

if (!studio.includes('id="coverBand"') || !studio.includes('id="coverKicker"') || !studio.includes('id="coverMeta"')) {
  fail("工作台预览要留封面带位置");
}
if (/Ghost Dope|dope\.ghost|Ghost 主题|Dope 主题/i.test(studio)) fail("工作台界面不要写 Dope 或 Ghost");
if (studio.includes("墨封面") === false && !themes.includes('label: "墨封面"')) fail("显示名要能在主题表里看到");

if (!css.includes('.article-page[data-theme="cover"]')) fail("预览要有墨封面样式");
const coverCss = css.slice(css.indexOf('.article-page[data-theme="cover"] {'));
if (!coverCss.includes("background-color: #2a2a2a")) fail("封面带要是深灰底");
if (!coverCss.includes("background-color: #ffffff")) fail("正文要回到白底");
if (!coverCss.includes("color: #ffffff")) fail("封面带上的标题要是白字");
if (chrome.includes("墨封面") || chrome.includes('data-theme="cover"')) fail("网站外壳皮肤不要跟着墨封面变");

if (!app.includes("function isCoverTheme()")) fail("工作台要认出墨封面");
if (!app.includes('state.theme === "cover"')) fail("复制稿要单独带走墨封面开头");
const copyFn = app.slice(app.indexOf("function buildCopyHtml()"), app.indexOf("function darkCopyHint()"));
if (!copyFn.includes("background-color:#2a2a2a")) fail("复制稿开头要写进深色底");
if (!copyFn.includes("color:#ffffff")) fail("复制稿封面标题要是白字");
if (!copyFn.includes("background-color:${state.pageColor}")) fail("复制稿正文仍跟纸色走");
if (copyFn.includes("阅读时长") || copyFn.includes("字符数") || copyFn.includes("docStats")) fail("复制稿不要带文档统计那三项的名字");
if (/Ghost Dope|dope\.ghost/i.test(copyFn)) fail("复制稿不要写 Dope 或 Ghost");

const nocturne = css.slice(css.indexOf('.article-page[data-theme="nocturne"] {'), css.indexOf(".article-page[data-theme=\"nocturne\"] .steps-index"));
if (!nocturne.includes("color-scheme: dark")) fail("深空青整篇深色不要被改掉");

console.log("cover theme checks passed");
