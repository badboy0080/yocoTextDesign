import fs from "node:fs";
import vm from "node:vm";

function fail(message) {
  console.error(message);
  process.exit(1);
}

const sandbox = { console };
vm.createContext(sandbox);
vm.runInContext(fs.readFileSync(new URL("../public/doc-stats.js", import.meta.url), "utf8"), sandbox);
const api = sandbox.YoocoDocStats;
if (!api) fail("文档统计脚本没有挂上");

const empty = api.countDocumentStats("");
if (empty.words !== 0 || empty.characters !== 0 || empty.readingTime !== "0秒") {
  fail("空稿统计不是 0");
}

const sample = api.countDocumentStats("# 标题\n\n你好，Yooco。\n\nHello world");
if (sample.words !== 7) fail(`中英混排字数不对：${sample.words}`);
if (sample.characters !== api.countCharacters(sample.text)) fail("字符数没有按可读正文计算");
if (!sample.text.includes("你好") || sample.text.includes("#") || sample.text.includes("**")) {
  fail("统计还在数 Markdown 记号");
}
if (api.countDocumentStats("你好").readingTime !== "1秒") fail("很短的正文阅读时长不对");
if (api.formatReadingTime(400) !== "1分") fail("四百字应显示 1分");
if (api.formatReadingTime(500) !== "1分15秒") fail("五百字阅读时长不对");

const marked = api.countDocumentStats("先看**重点**和==高亮==，还有[链接](https://example.com)。");
if (marked.text.includes("example.com") || marked.text.includes("**") || marked.text.includes("==")) {
  fail("链接地址或重点记号进了统计");
}

const html = fs.readFileSync(new URL("../public/studio.html", import.meta.url), "utf8");
const panelAt = html.indexOf('class="insight-panel"');
const panelEnd = html.indexOf("</aside>", panelAt);
if (panelAt < 0 || panelEnd < 0) fail("找不到右侧文章属性栏");
const panel = html.slice(panelAt, panelEnd);
if (panel.includes('id="docStats"') || panel.includes(">字数<") || panel.includes(">阅读时长<")) {
  fail("右侧面板还留着文档统计");
}
const frameAt = html.indexOf('id="previewFrame"');
const statsAt = html.indexOf('id="docStats"');
const footerAt = html.indexOf('class="preview-footer"');
if (frameAt < 0 || statsAt < 0 || footerAt < 0 || !(frameAt < statsAt && statsAt < footerAt)) {
  fail("文档统计不在文章纸面和底部工具条之间");
}
const stats = html.slice(statsAt, footerAt);
for (const label of ["字数", "字符数", "阅读时长"]) {
  if (!stats.includes(`>${label}<`)) fail(`文章下方缺少「${label}」`);
}
for (const banned of ["Without Spaces", ">Blocks<", "STATS", "Reading Time", ">Characters<", ">Words<"]) {
  if (stats.includes(banned)) fail(`文章下方抄了 Craft 的「${banned}」`);
}
if ((html.match(/id="docStats"/g) || []).length !== 1) fail("文档统计出现了不止一处");
if (!html.includes("doc-stats.js")) fail("工作台没有加载文档统计脚本");
if (!html.includes("studio-workspace.css?v=workspace-stats-v2")) fail("工作台外壳样式缓存没换");
const articleAt = html.indexOf('id="articlePage"');
const articleEnd = html.indexOf("</article>", articleAt);
if (html.slice(articleAt, articleEnd).includes("doc-stats") || html.slice(articleAt, articleEnd).includes("阅读时长")) {
  fail("文档统计写进了文章预览");
}

const app = fs.readFileSync(new URL("../public/app.js", import.meta.url), "utf8");
const copyStart = app.indexOf("function buildCopyHtml()");
const copyEnd = app.indexOf("function darkCopyHint()");
const copyFn = app.slice(copyStart, copyEnd);
if (copyFn.includes("doc-stats") || copyFn.includes("docStats") || copyFn.includes("阅读时长") || copyFn.includes("字符数")) {
  fail("复制稿带上了文档统计");
}
const plainStart = app.indexOf("function buildCopyPlain(");
const plainFn = app.slice(plainStart, app.indexOf("function copyHtmlWithExecCommand"));
if (plainFn.includes("doc-stats") || plainFn.includes("阅读时长") || plainFn.includes("字符数")) {
  fail("复制纯文本带上了文档统计");
}

const statsJs = fs.readFileSync(new URL("../public/doc-stats.js", import.meta.url), "utf8");
const readableFn = statsJs.slice(statsJs.indexOf("function currentReadableText"), statsJs.indexOf("function paintStats"));
if (!readableFn.includes("articleInput")) fail("统计没有读原文框");
if (readableFn.includes("innerText") || readableFn.includes("articleBody") || readableFn.includes("previewReadableText")) {
  fail("切到排版结果时统计会改用预览装饰，数字会跳");
}

const css = fs.readFileSync(new URL("../public/studio-workspace.css", import.meta.url), "utf8");
if (!css.includes(".doc-stats")) fail("工作台外壳没有文档统计样式");
if (!css.includes("var(--site-surface)") || !css.includes("var(--site-ink)")) fail("文档统计没有跟网站外壳皮肤");
if (css.includes("#articlePage") || css.includes(".article-content") || css.includes("buildCopyHtml")) {
  fail("文档统计样式碰到了文章或复制稿");
}

console.log("doc stats checks ok");
