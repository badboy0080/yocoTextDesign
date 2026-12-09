import fs from "node:fs";
import vm from "node:vm";
import {
  ARTICLE_IMAGE_MAX_BYTES,
  ARTICLE_IMAGE_ORIGIN,
  ARTICLE_IMAGE_PER_MINUTE,
  ARTICLE_IMAGE_STORE,
  handleArticleImageGet,
  handleArticleImagePost,
  publicArticleImageSrc,
  useArticleImageMemoryForTests,
} from "../lib/article-images.js";

function fail(message) {
  console.error(message);
  process.exit(1);
}

const source = fs.readFileSync(new URL("../lib/article-images.js", import.meta.url), "utf8");
if (!source.includes("getStore(ARTICLE_IMAGE_STORE)")) fail("正式环境没有把图写进图片库");
if (!source.includes("caches.default")) fail("本地开发没有可读回的缓存");
if (source.includes('getStore("yooco-analytics")') || source.includes("getStore('yooco-analytics')")) {
  fail("图片库不能写进统计库");
}
if (ARTICLE_IMAGE_STORE !== "yooco-article-images") fail("图片库名字不对");
if (ARTICLE_IMAGE_ORIGIN !== "https://www.yoooco.com") fail("图片地址不在正式站");
if (ARTICLE_IMAGE_MAX_BYTES !== 2 * 1024 * 1024) fail("单张上限不是 2MB");

const png = Uint8Array.from(Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
  "base64",
));

function post(bytes, ip = "203.0.113.8") {
  return handleArticleImagePost(new Request("https://www.yoooco.com/api/article-images", {
    method: "POST",
    headers: { "content-type": "image/png", "x-forwarded-for": ip },
    body: bytes,
  }));
}

useArticleImageMemoryForTests();
const first = await post(png);
const firstBody = await first.json();
if (first.status !== 200 || !firstBody.ok) fail(`第一张图没有存上：${first.status}`);
if (!/^\/api\/article-images\/[a-f0-9]{32}$/.test(firstBody.path)) fail(`图片路径不是随机编号：${firstBody.path}`);
if (firstBody.src !== `${ARTICLE_IMAGE_ORIGIN}${firstBody.path}`) fail(`公开地址不对：${firstBody.src}`);
if (publicArticleImageSrc(firstBody.path.slice("/api/article-images/".length)) !== firstBody.src) fail("公开地址函数不一致");

const second = await post(png);
const secondBody = await second.json();
if (secondBody.path === firstBody.path) fail("两张图用了同一个编号");

const id = firstBody.path.slice("/api/article-images/".length);
const got = await handleArticleImageGet(id);
if (got.status !== 200) fail("存下的图读不出来");
if (got.headers.get("content-type") !== "image/png") fail("读图时类型不对");
if (got.headers.get("x-content-type-options") !== "nosniff") fail("读图没有禁止嗅探成别的类型");
const gotBytes = new Uint8Array(await got.arrayBuffer());
if (gotBytes.length !== png.length || gotBytes.some((byte, index) => byte !== png[index])) fail("读出的图片字节变了");

if ((await handleArticleImageGet("a".repeat(32))).status !== 404) fail("猜一个编号不该读到图");
if ((await handleArticleImageGet("../etc/passwd")).status !== 404) fail("乱路径不该读到图");
if ((await handleArticleImageGet(`${id.slice(0, 31)}g`)).status !== 404) fail("非法编号不该读到图");

const text = await handleArticleImagePost(new Request("https://www.yoooco.com/api/article-images", {
  method: "POST",
  headers: { "content-type": "text/plain", "x-forwarded-for": "203.0.113.9" },
  body: "hello",
}));
if (text.status !== 400) fail("不是图片也存进去了");

const huge = new Uint8Array(ARTICLE_IMAGE_MAX_BYTES + 1);
huge.set(png.subarray(0, 8));
const tooBig = await post(huge, "203.0.113.10");
if (tooBig.status !== 413) fail("超过 2MB 仍被收下");

useArticleImageMemoryForTests();
let lastStatus = 0;
for (let index = 0; index < ARTICLE_IMAGE_PER_MINUTE + 1; index += 1) {
  lastStatus = (await post(png, "203.0.113.11")).status;
}
if (lastStatus !== 429) fail("同一地址传太勤没有被拦住");

const copy = {};
vm.createContext(copy);
vm.runInContext(fs.readFileSync(new URL("../public/copy-image.js", import.meta.url), "utf8"), copy);
const html = copy.YoocoCopyImage.rewriteCopyHtmlImages(`<img src="${firstBody.path}" alt="摊位" />`);
if (html.localCount !== 0) fail("已经存好的图被当成没存上");
if (!html.html.includes(`src="${firstBody.src}"`)) fail("复制稿 img src 不是正式站地址");
if (html.html.includes("data:image") || html.html.includes("blob:") || html.html.includes("请在公众号里上传这张原图")) {
  fail("复制稿还留着 data、blob 或上传说明");
}

const app = fs.readFileSync(new URL("../public/app.js", import.meta.url), "utf8");
if (!app.includes("replaceDataImages(articleSource)")) fail("复制前没有先把本机图存上");
if (!app.includes('fetch("/api/article-images"')) fail("工作台没有把图传到自己的接口");

console.log("article image checks ok");
