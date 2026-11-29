import fs from "node:fs";

function fail(message) {
  console.error(message);
  process.exit(1);
}

function sliceBetween(source, startMark, endMark) {
  const start = source.indexOf(startMark);
  const end = source.indexOf(endMark, start + startMark.length);
  if (start < 0 || end < 0) fail(`找不到 ${startMark}`);
  return source.slice(start, end);
}

const html = fs.readFileSync(new URL("../public/studio.html", import.meta.url), "utf8");
const app = fs.readFileSync(new URL("../public/app.js", import.meta.url), "utf8");
const css = fs.readFileSync(new URL("../public/studio-ui.css", import.meta.url), "utf8");
const credits = fs.readFileSync(new URL("../lib/credits.js", import.meta.url), "utf8");

if (!html.includes("studio-ui.css?v=normalize-focus-v1")) fail("工作台样式缓存不是 normalize-focus-v1");
if (!html.includes("app.js?v=normalize-focus-v1")) fail("工作台脚本缓存不是 normalize-focus-v1");
if (html.includes("normalize-spray-v1") || html.includes("deai-toolbar-v1")) fail("旧的样式或脚本缓存号还留在工作台页面上");

const headerStart = html.indexOf('class="preview-header"');
const headerEnd = html.indexOf('class="preview-frame"', headerStart);
if (headerStart < 0 || headerEnd < 0) fail("找不到排版结果顶栏");
const header = html.slice(headerStart, headerEnd);
const phoneAt = header.indexOf('id="phonePreviewToggle"');
const toolAt = header.indexOf('id="humanizeToolButton"');
const copyAt = header.indexOf('id="copyButton"');
if (phoneAt < 0 || toolAt < 0 || copyAt < 0 || !(phoneAt < toolAt && toolAt < copyAt)) {
  fail("去 AI 味按钮不在手机预览和复制排版之间");
}
if (!header.includes(">更具有人味<")) fail("文章上方按钮的文案不是原来的「更具有人味」");
if (header.includes("去AI味") || header.includes("去 AI 味")) fail("文章上方按钮改了菜单里的原字");

const menuStart = html.indexOf('id="toolMenu"');
const menuEnd = html.indexOf("</div>", menuStart);
const menuHtml = html.slice(menuStart, menuEnd);
if (menuHtml.includes("更具有人味") || menuHtml.includes("humanize")) fail("工具菜单的页面里还写着去 AI 味");
if (!html.includes('id="toolMenuButton"')) fail("工具按钮本身被拿掉了");

const tools = sliceBetween(app, "const STUDIO_TOOLS = [", "];");
if (!tools.includes('id: "humanize"')) fail("人味工具定义丢了");
if (!tools.includes('label: "更具有人味"')) fail("人味工具的名称被改了");
if (!tools.includes('hint: "去掉 AI 腔，读起来像人写的"')) fail("人味工具的说明被改了");
if (!tools.includes("cost: 1")) fail("人味工具的积分被改了");

const render = sliceBetween(app, "function renderToolMenu()", "function cancelToolRewrite()");
const renderCode = render.replace(/\/\/.*$/gm, "");
if (!renderCode.includes('tool.id !== "humanize"')) fail("工具菜单还会列出去 AI 味");
if (renderCode.includes("更具有人味")) fail("菜单渲染不该再写死这条文案");
if (!render.includes("tool.label") || !render.includes("tool.hint") || !render.includes("tool.cost")) {
  fail("菜单里其他工具的文案或积分不再照原样显示");
}
if (!render.includes('className = "tool-menu-item"') || !render.includes("beginTool(tool)")) {
  fail("菜单里其他工具的点法被改了");
}

const setup = sliceBetween(app, "function setupStudioTools()", "function fitMobileStudio()");
const buttonHandler = sliceBetween(setup, 'querySelector("#humanizeToolButton")', 'querySelector("#toolMenuButton")');
if (!buttonHandler.includes('item.id === "humanize"')) fail("新按钮没有找到原来的人味工具");
if (!buttonHandler.includes("closeToolMenu()")) fail("新按钮没有先关上工具菜单");
if (!buttonHandler.includes("beginTool(tool)")) fail("新按钮没有走原来的去 AI 味流程");
if (buttonHandler.includes("fetch(") || buttonHandler.includes("/api/tools")) fail("新按钮自己改了接口");

const run = sliceBetween(app, "async function runTool()", "function acceptPreviewRewrite()");
if (!run.includes('fetch("/api/tools"')) fail("去 AI 味不再请求原来的接口");
if (!run.includes("tool: toolSession.tool.id") || !run.includes("text: toolSession.selected")) {
  fail("去 AI 味的请求内容被改了");
}

const guard = sliceBetween(app, "function setupHumanizeFloat()", "const MARK_HOST_TYPES");
if (!guard.includes('.tool-menu-wrap, #humanizeToolButton')) {
  fail("点新按钮时，原来菜单能记住的选区会被清掉");
}

if (!app.includes('humanizeButton.textContent = "去AI味"')) fail("原文划词上的「去AI味」被改了");
if (!credits.includes("humanize: 1")) fail("人味改写的积分不再是 1");

const buttonCss = css.slice(css.indexOf(".preview-tool-button {"), css.indexOf(".copy-feedback"));
if (!buttonCss.includes("html[data-site] .preview-tool-button")) fail("白天夜间没有单独的按钮颜色");
if (!buttonCss.includes("var(--site-ink)") || !buttonCss.includes("var(--site-surface)") || !buttonCss.includes("var(--site-line)")) {
  fail("按钮没有跟工作台外壳的纸色和字色");
}
for (const banned of [".article-content", "#articleBody", "#articlePage", ".inline-highlight", ".article-page"]) {
  if (buttonCss.includes(banned)) fail(`去 AI 味按钮样式碰到了文章：${banned}`);
}

console.log("deai toolbar checks passed");
