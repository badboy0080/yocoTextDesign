import { readFileSync } from "node:fs";
import vm from "node:vm";

function fail(message) {
  console.error(message);
  process.exit(1);
}

function load(name) {
  const sandbox = { console };
  vm.createContext(sandbox);
  vm.runInContext(readFileSync(new URL(`../public/${name}`, import.meta.url), "utf8"), sandbox);
  return sandbox;
}

const doodle = load("doodle-divider.js").YoocoDoodleDivider;
const copy = load("copy-image.js").YoocoCopyImage;
if (!doodle || !copy) fail("分隔样式脚本没有挂上");

if (doodle.DOODLE_STYLES.join(",") !== "coil,parallel,taper") fail("涂鸦笔触要是线圈、平行细线、收尖叠线");
if (doodle.doodleStyle("line") || doodle.doodleStyle("wave")) fail("细线和动森线不是涂鸦");
if (doodle.parseDividerLine("---")?.doodle) fail("原来的 --- 不该被当成涂鸦");
if (doodle.parseDividerLine("---")?.className) fail("原来的 --- 不该带动森类名");
if (doodle.parseDividerLine("--- ac-divider-wave")?.className !== "ac-divider ac-divider-wave") fail("动森波浪分隔要留住");
if (doodle.parseDividerLine("--- doodle-coil")?.doodle !== "coil") fail("线圈标记没有读出来");
if (doodle.parseDividerLine("正文 ---") !== null) fail("行内的横线不该变成分隔");

const fenced = [
  ":::points",
  "小标题",
  "---",
  "---",
  ":::",
  "",
  "上文",
  "---",
  "下文",
  "",
  "```",
  "---",
  "```",
  "",
  "--- ac-divider-squiggle",
  "",
  "| 甲 | 乙 |",
  "| --- | --- |",
  "| 1 | 2 |",
].join("\n");
const coiled = doodle.rewriteDividerLines(fenced, "coil");
if (coiled.includes(":::points\n小标题\n--- doodle-coil")) fail("栅格里的 --- 被改成了分隔");
if (!coiled.includes("上文\n--- doodle-coil\n下文")) fail("正文里的分隔线没有改成线圈");
if (coiled.includes("```\n--- doodle-coil")) fail("代码里的 --- 被改了");
if (!coiled.includes("--- ac-divider-squiggle")) fail("动森分隔的原文标记被改掉了");
if (!coiled.includes("| --- | --- |")) fail("表格分隔行被改了");
const restored = doodle.rewriteDividerLines(coiled, "line");
if (restored.includes("doodle-coil")) fail("改回细线后还留着涂鸦标记");
if (!restored.includes("上文\n---\n下文")) fail("细线没有回到原来的 ---");
if (doodle.doodleMarks(coiled).join(",") !== "coil") fail("没有数出线圈标记");

for (const style of doodle.DOODLE_STYLES) {
  const html = doodle.doodleCopyHtml(style, 28, false);
  const url = `https://www.yoooco.com/doodle/${style}.png`;
  if (!html.includes(`src="${url}"`)) fail(`复制稿没有带走 ${style}`);
  if (/<svg|data:image|border-top/i.test(html)) fail(`${style} 复制稿还在用 svg、data 图或细线边框`);
  const kept = copy.rewriteCopyHtmlImages(html);
  if (kept.localCount !== 0 || !kept.html.includes(url)) fail(`复制稿改写丢掉了 ${style}`);
  const dark = doodle.doodleCopyHtml(style, 28, true);
  if (!dark.includes(`https://www.yoooco.com/doodle/${style}-light.png`)) fail(`深色纸没有换浅色笔：${style}`);
  const bytes = readFileSync(new URL(`../public/doodle/${style}.png`, import.meta.url));
  const light = readFileSync(new URL(`../public/doodle/${style}-light.png`, import.meta.url));
  if (bytes[0] !== 0x89 || bytes[1] !== 0x50 || light[0] !== 0x89) fail(`${style} 不是 png`);
  if (bytes.length < 2000 || light.length < 2000) fail(`${style} 图太小，不像一条线`);
}
if (doodle.doodleCopyHtml("line", 28, false) !== "") fail("细线不该输出涂鸦图");
const relative = copy.rewriteCopyHtmlImages('<img src="./doodle/coil.png" alt="" />');
if (relative.localCount !== 1 || relative.html.includes("coil.png")) fail("相对地址的涂鸦图不该留在复制稿里");

const studio = readFileSync(new URL("../public/studio.html", import.meta.url), "utf8");
const app = readFileSync(new URL("../public/app.js", import.meta.url), "utf8");
const css = readFileSync(new URL("../public/styles.css", import.meta.url), "utf8");
if (!studio.includes(">分隔样式<")) fail("更多设置里没有分隔样式");
if (!studio.includes('data-divider-style="coil"') || !studio.includes("平行细线") || !studio.includes("收尖叠线")) {
  fail("分隔样式缺了笔触");
}
if (!studio.includes("doodle-divider.js?v=doodle-divider-v1")) fail("工作台没有加载分隔样式脚本");
if (!app.includes('dividerStyle: "line"')) fail("默认分隔样式要是细线");
if (!app.includes("dividerDoodleLook(item)")) fail("预览没有接上涂鸦分隔");
const preview = app.slice(app.indexOf('if (item.type === "divider" && state.showDivider)'), app.indexOf('if (item.type === "image")'));
if (preview.indexOf("dividerDoodleLook") > preview.indexOf('state.theme === "island"')) fail("涂鸦画法要先于动森分隔");
const copyBranch = app.slice(app.lastIndexOf('if (item.type === "divider" && state.showDivider)'), app.indexOf('if (item.type === "image")', app.lastIndexOf("doodleCopyHtml")));
if (!copyBranch.includes("doodleCopyHtml")) fail("复制稿没有接上涂鸦图");
if (!css.includes(".doodle-divider")) fail("预览没有给涂鸦分隔留位置");
if (!app.includes("applyDividerStyle")) fail("点分隔样式没有写回原文");

console.log("doodle divider ok");
