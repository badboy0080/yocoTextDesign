import fs from "node:fs";
import vm from "node:vm";

function fail(message) {
  console.error(message);
  process.exit(1);
}

function load(name) {
  const sandbox = {};
  vm.createContext(sandbox);
  vm.runInContext(fs.readFileSync(new URL(`../public/${name}`, import.meta.url), "utf8"), sandbox);
  return sandbox;
}

const copy = load("copy-image.js").YoocoCopyImage;
const slash = load("slash-cards.js").YoocoSlashCards;
if (!copy || !slash) fail("图片复制或斜杠菜单没有挂上");

const png = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";
const remote = "https://mmbiz.qpic.cn/mmbiz_jpg/abc/0?wx_fmt=jpeg";
const httpsImage = "https://images.example.com/market.png";

if (copy.classifyCopyImage(png) !== "local") fail("data 图应算本机图");
if (copy.classifyCopyImage("blob:http://localhost/1234") !== "local") fail("blob 应算本机图");
if (copy.classifyCopyImage("http://localhost:5173/a.png") !== "local") fail("本机网址不能交给公众号下载");
if (copy.classifyCopyImage(remote) !== "remote") fail("公众号图床应算可下载地址");
if (copy.classifyCopyImage(httpsImage) !== "remote") fail("https 图片应留下");
if (copy.classifyCopyImage("") !== "empty") fail("空地址要分开");

const publishedId = "ab".repeat(16);
const publishedPath = `/api/article-images/${publishedId}`;
const publishedSrc = `https://www.yoooco.com${publishedPath}`;
const rewritten = copy.rewriteCopyHtmlImages(
  `<section><img src="${png}" alt="摊位" style="width:100%;" /><img src="${publishedPath}" alt="本机已存" /><img src="http://localhost:5173${publishedPath}" alt="本地预览" /><img src="${httpsImage}" alt="外链" /><img src="${remote}" alt="公众号图" /></section>`,
);
if (rewritten.localCount !== 1) fail("只应数到一张还没存上的本机图");
if (rewritten.html.includes("data:image") || rewritten.html.includes("blob:")) fail("复制稿还留着 data 或 blob");
if (/<img\b[^>]*src="data:/i.test(rewritten.html)) fail("data 图还在 img 上");
if (rewritten.html.includes("请在公众号里上传这张原图")) fail("复制稿还在用上传说明代替图片");
if ((rewritten.html.match(/<img\b/gi) || []).length !== 4) fail("存好的图和 https 图应留在 img 里");
if ((rewritten.html.match(new RegExp(publishedSrc.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "g")) || []).length !== 2) {
  fail("本机图没有换成 yoooco.com 的图片地址");
}
if (rewritten.html.includes("localhost")) fail("复制稿还留着 localhost");
if (!rewritten.html.includes(`src="${httpsImage}"`)) fail("外链图地址丢了");
if (!rewritten.html.includes(`src="${remote}"`)) fail("公众号图床地址丢了");
if (/<a\b[^>]*href="data:/i.test(rewritten.html)) fail("本机图变成了 data 链接");
if (copy.publicArticleImageUrl(publishedPath) !== publishedSrc) fail("图片公开地址不对");
if (copy.plainImageLine(publishedPath, "本机已存") !== `本机已存 ${publishedSrc}`) fail("纯文本没有带上公开图片地址");

const plain = copy.scrubCopyPlain(`周末\n\n![摊位](${png})\n\n也可以看 ${httpsImage}`);
if (plain.includes("data:image") || plain.includes("blob:")) fail("纯文本还带着 data 图");
if (!plain.includes("（图片：摊位）")) fail("纯文本没有留下图注");
if (!plain.includes(httpsImage)) fail("纯文本不应删掉 https 图片地址");
if (copy.plainImageLine(png, "摊位").includes("data:")) fail("本机图的纯文本行还是 data 地址");
if (copy.plainImageLine(httpsImage, "外链") !== `外链 ${httpsImage}`) fail("https 图的纯文本应保留地址");

const beside = copy.insertMarkdownBeside(
  "第一段\n\n第二段\n\n第三段",
  "第一段\n\nYOCOINSERTBLOCK\n\n第三段",
  "YOCOINSERTBLOCK",
  "![摊位](https://images.example.com/market.png)",
);
if (beside !== "第一段\n\n第二段\n\n![摊位](https://images.example.com/market.png)\n\n第三段") {
  fail(`插到光标后面不对：${beside}`);
}
const gap = copy.insertMarkdownBeside(
  "第一段\n\n第三段",
  "第一段\n\nYOCOINSERTBLOCK\n\n第三段",
  "YOCOINSERTBLOCK",
  "![摊位](https://images.example.com/market.png)",
);
if (gap !== "第一段\n\n![摊位](https://images.example.com/market.png)\n\n第三段") {
  fail(`空行插入不对：${gap}`);
}

if (slash.imageMarkdown("摊位", png) !== `![摊位](${png})`) fail("图片记号不对");
if (slash.linkMarkdown("小市笔记", "https://yoooco.com/notes") !== "[小市笔记](https://yoooco.com/notes)") {
  fail("链接记号不对");
}
const imageCard = slash.filterSlashCards("图片");
if (!imageCard.some((card) => card.id === "image")) fail("斜杠菜单筛不到图片");
const linkCard = slash.filterSlashCards("链接");
if (!linkCard.some((card) => card.id === "link")) fail("斜杠菜单筛不到链接");
if (slash.slashCardMarkdown("image") || slash.slashCardMarkdown("link")) {
  fail("图片和链接不能在选中前就塞进正文");
}

const app = fs.readFileSync(new URL("../public/app.js", import.meta.url), "utf8");
const html = fs.readFileSync(new URL("../public/studio.html", import.meta.url), "utf8");
[
  "function insertMarkdownAtPreviewSelection",
  "function previewCaretHost",
  "rewriteCopyHtmlImages",
  "replaceDataImages",
  "uploadArticleImageBlob",
  "scrubCopyPlain",
  'id === "image"',
  'id === "link"',
  'tag === "IMG"',
  "insertMarkdownAtPreviewSelection(stored.markdown, previewCaret)",
].forEach((needle) => {
  if (!app.includes(needle)) fail(`app 缺少 ${needle}`);
});
if (app.includes('insertMarkdownAtCursor(pieces.join("\\n\\n"), { append })')) {
  fail("预览里贴图仍被追加到文末");
}
if (!html.includes("copy-image.js")) fail("工作台没有加载复制图片脚本");
if (!html.includes('app.js?v=doodle-paste-v1')) fail("工作台脚本缓存没换");
const pasteStart = app.indexOf("async function handleRichTextPaste");
const pasteEnd = app.indexOf("\ncontrols.forEach", pasteStart);
const pasteFn = pasteStart >= 0 && pasteEnd > pasteStart ? app.slice(pasteStart, pasteEnd) : "";
const captured = pasteFn.indexOf("capturePreviewCaret");
const awaited = pasteFn.search(/await\s+/);
if (captured < 0 || awaited < 0 || captured > awaited) fail("贴图在上传之后才记光标");
if (!pasteFn.includes("insertMarkdownAtPreviewSelection(stored.markdown, previewCaret)")) fail("上传之后没有用事先记下的光标");
if (!app.includes('kind: "between"')) fail("两段之间的光标没有单独记下");
if (!app.includes("function placeArticleGapCaret")) fail("点在两段之间没有把光标放回去");
if (app.includes("请在公众号里上传这张原图") || fs.readFileSync(new URL("../public/copy-image.js", import.meta.url), "utf8").includes("请在公众号里上传这张原图")) {
  fail("复制稿还在用上传说明代替图片");
}

console.log("insert media checks ok");
