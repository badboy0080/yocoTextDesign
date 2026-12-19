import { readFileSync } from "node:fs";
import vm from "node:vm";

function fail(message) {
  console.error(message);
  process.exit(1);
}

const sandbox = {};
vm.createContext(sandbox);
vm.runInContext(readFileSync(new URL("../public/article-gaps.js", import.meta.url), "utf8"), sandbox);
const api = sandbox.YoocoArticleGaps;
if (!api) fail("空行脚本没有挂上");

if (!api.isBlankMarker("<br>") || !api.isBlankMarker("<br/>") || !api.isBlankMarker("  <br />  ")) {
  fail("单独一行 br 没有认成空行");
}
if (api.isBlankMarker("") || api.isBlankMarker("还有字") || api.isBlankMarker("用 <br> 这个词")) {
  fail("普通文字被当成了空行");
}
if (api.blankMarker() !== "<br>") fail("空行记号不是单独一行 <br>");

const collapsed = api.normalizeArticleSource("甲\n\n\n\n<br>\n\n\n乙");
if (collapsed !== "甲\n\n<br>\n\n乙") fail(`连续换行把空行收掉了：${JSON.stringify(collapsed)}`);
const plainGap = api.normalizeArticleSource("甲\n\n\n\n乙");
if (plainGap.includes("<br>") || plainGap !== "甲\n\n乙") fail("没有 br 的空段不该变成空行");

const source = "第一段还在。\n\n<br>\n\n第二段也在。\n\n<br />\n\n第三段";
const once = api.gapRoundTrip(source, "margin:0 0 16px;");
const blanks = once.blocks.filter((block) => block.type === "blank");
if (blanks.length !== 2) fail(`读原文时丢了空行：${JSON.stringify(once.blocks)}`);
if (once.blocks[0].text !== "第一段还在。" || once.blocks[2].text !== "第二段也在。" || once.blocks[4].text !== "第三段") {
  fail(`空行两边的字丢了：${JSON.stringify(once.blocks)}`);
}
if (once.written !== "第一段还在。\n\n<br>\n\n第二段也在。\n\n<br>\n\n第三段") {
  fail(`写回原文时丢了空行：${JSON.stringify(once.written)}`);
}
const twice = api.gapRoundTrip(once.written, "margin:0 0 16px;");
if (JSON.stringify(twice.blocks) !== JSON.stringify(once.blocks)) fail("再读一遍时空行变了");
const emptyParagraphs = once.copy.match(/<p style="margin:0 0 16px;"><br><\/p>/g) || [];
if (emptyParagraphs.length !== 2) fail(`复制到公众号时丢了空段落：${once.copy}`);
const first = once.copy.indexOf("第一段还在。");
const gap = once.copy.indexOf("<br>");
const second = once.copy.indexOf("第二段也在。");
if (!(first >= 0 && gap > first && second > gap)) fail("复制稿里空行没有留在两段中间");

if (api.enterAction({ kind: "paragraph", text: "这段还有字" }) !== "split") fail("有字时第一次回车不该直接变空行");
if (api.enterAction({ kind: "lead", text: "还有字" }) !== "split") fail("开场有字时第一次回车不该直接变空行");
if (api.enterAction({ kind: "paragraph", text: "" }) !== "insert-blank") fail("已经空的位置再按回车没有插入空行");
if (api.enterAction({ kind: "blank", text: "" }) !== "insert-blank") fail("空行上再按回车没有再插入一条");
if (api.enterAction({ kind: "slot", text: "" }) !== "insert-blank") fail("文末空槽按回车没有插入空行");
if (api.enterAction({ kind: "slot", text: "普通一段", slashQuery: null }) !== "commit-text") fail("空槽里的字被当成了空行");
if (api.enterAction({ kind: "blank", text: "/图", slashQuery: "图" }) !== "ignore") fail("斜杠菜单被回车拆掉了");

const atoms = ["divider", "image", "quote", "card", "highlightBox", "header", "mediaGrid", "pointGrid", "table", "steps", "stat", "code"];
for (const type of atoms) {
  const decided = api.deleteAction({ key: "Delete", selected: { kind: "block", type } });
  if (decided.action !== "remove-block") fail(`选中${type}后 Delete 没有删掉整块`);
  const backspace = api.deleteAction({ key: "Backspace", selected: { kind: "block", type } });
  if (backspace.action !== "remove-block") fail(`选中${type}后 Backspace 没有删掉整块`);
}
if (api.deleteAction({ key: "Delete", selected: null }).action !== "text") fail("没选中块时 Delete 不该删整块");
if (api.deleteAction({ key: "Backspace", selected: null }).action !== "text") fail("没选中块时 Backspace 不该删整块");
if (api.deleteAction({ key: "Delete", selected: { kind: "block", type: "paragraph" } }).action !== "text") {
  fail("没选中整块时 Delete 把整段删了");
}
if (api.deleteAction({ key: "Delete", selected: { kind: "link", alone: true } }).action !== "remove-line") {
  fail("单独成行的链接没有整段删掉");
}
if (api.deleteAction({ key: "Backspace", selected: { kind: "link", alone: false } }).action !== "remove-link") {
  fail("句子里的链接不该把旁边的字一起删掉");
}
if (api.caretAfterRemoval("Backspace", true, true) !== "end-prev") fail("退格删掉后光标没有留在前一段末尾");
if (api.caretAfterRemoval("Delete", true, true) !== "start-next") fail("Delete 删掉后光标没有留在后一段开头");

const app = readFileSync(new URL("../public/app.js", import.meta.url), "utf8");
const html = readFileSync(new URL("../public/studio.html", import.meta.url), "utf8");
const css = readFileSync(new URL("../public/styles.css", import.meta.url), "utf8");
const parseStart = app.indexOf("function parseArticle");
const parseEnd = app.indexOf("function splitIslandHeading");
const parseFn = app.slice(parseStart, parseEnd);
if (!parseFn.includes("isBlankMarker(trimmed)")) fail("读原文没有认出空行");
if (parseFn.indexOf("isBlankMarker(trimmed)") > parseFn.indexOf("if (!trimmed)")) fail("空行还是先被当成普通分段丢掉");
const writeStart = app.indexOf("function serializePreviewToMarkdown");
const writeEnd = app.indexOf("function syncPreviewEdits");
const writeFn = app.slice(writeStart, writeEnd);
if (writeFn.indexOf("dataset.blank") < 0 || writeFn.indexOf("dataset.blank") > writeFn.indexOf("dataset.slashSlot")) {
  fail("写回原文时把中间空行当成了文末空槽丢掉");
}
if (!writeFn.includes("blankMarker()")) fail("写回原文没有写成单独一行 <br>");
const copyStart = app.indexOf("let body = model.blocks.map");
const copyEnd = app.indexOf("function darkCopyHint");
const copyFn = app.slice(copyStart, copyEnd);
if (!copyFn.includes('item.type === "blank"') || !copyFn.includes("blankCopyHtml")) fail("复制到公众号没有留下空段落");
if (!app.includes("enterAction(") || !app.includes("deleteAction(")) fail("回车或删除没有走同一套判断");
if (!app.includes("is-atom-selected") || !app.includes("handleStructureUndo")) fail("选中整块或撤销没有接上");
if (!css.includes(".is-atom-selected")) fail("选中框没有样式");
const gapsAt = html.indexOf("article-gaps.js");
const appAt = html.indexOf("app.js?v=blank-delete-v2");
if (gapsAt < 0 || appAt < 0 || gapsAt > appAt) fail("工作台没有先加载空行脚本");

console.log("blank line and block delete ok");
