import fs from "node:fs";
import {
  FEEDBACK_IMAGE_MAX_BYTES,
  FEEDBACK_STORE,
  handleFeedbackImageGet,
  handleFeedbackPost,
  listFeedback,
  useFeedbackMemoryForTests,
} from "../lib/feedback-store.js";

function fail(message) {
  console.error(message);
  process.exit(1);
}

const source = fs.readFileSync(new URL("../lib/feedback-store.js", import.meta.url), "utf8");
if (!source.includes("getStore(FEEDBACK_STORE)")) fail("正式环境没有把反馈写进反馈库");
if (!source.includes("caches.default")) fail("本地开发没有可读回的缓存");
if (source.includes('getStore("yooco-analytics")') || source.includes("getStore('yooco-analytics')")) {
  fail("反馈不能写进统计库");
}
if (source.includes('getStore("yooco-article-images")') || source.includes("getStore('yooco-article-images')")) {
  fail("反馈图片不能写进文章图片库");
}
if (FEEDBACK_STORE !== "yooco-feedback") fail("反馈库名字不对");
if (FEEDBACK_IMAGE_MAX_BYTES !== 2 * 1024 * 1024) fail("反馈图片上限不是 2MB");

const layout = fs.readFileSync(new URL("../app/layout.tsx", import.meta.url), "utf8");
const studio = fs.readFileSync(new URL("../public/studio.html", import.meta.url), "utf8");
const widget = fs.readFileSync(new URL("../public/feedback.js", import.meta.url), "utf8");
const css = fs.readFileSync(new URL("../public/feedback.css", import.meta.url), "utf8");
const adminApi = fs.readFileSync(new URL("../app/api/admin/feedback/route.ts", import.meta.url), "utf8");
const adminImage = fs.readFileSync(new URL("../app/api/admin/feedback/images/[id]/route.ts", import.meta.url), "utf8");
const adminPage = fs.readFileSync(new URL("../app/admin/feedback/page.tsx", import.meta.url), "utf8");
const publicApi = fs.readFileSync(new URL("../app/api/feedback/route.ts", import.meta.url), "utf8");

if (!layout.includes("FeedbackMount")) fail("首页这些页面没有挂上反馈按钮");
if (!studio.includes("feedback.js") || !studio.includes("feedback.css")) fail("工作台没有挂上反馈按钮");
if (!widget.includes("/api/feedback")) fail("反馈表单没有提交到现有接口");
if (!widget.includes("请写一点文字，或上传一张图片。")) fail("空提交没有拦住");
if (!widget.includes("选择图片") || widget.includes("Choose File")) fail("选图按钮要是中文");
if (!widget.includes('aria-label", "反馈"') && !widget.includes("aria-label', '反馈'")) fail("反馈按钮仍要能被读成反馈");
if (!widget.includes("FOLLOW_RANGE = 120")) fail("眼睛跟随范围要写成 120 像素");
if (!widget.includes("prefers-reduced-motion")) fail("减少动态效果时眼睛不要跟随");
if (!widget.includes("yoocoFeedbackEyes")) fail("反馈按钮要带上两只眼睛");
if (widget.includes('fab.textContent = "反馈"')) fail("反馈按钮不要再写成红底白字");
const mark = fs.readFileSync(new URL("../public/yooco-mark-lime.svg", import.meta.url), "utf8");
const bubble = mark.match(/<path d="([^"]+)"/)[1];
if (!widget.includes(bubble) || !widget.includes("#ccff00")) fail("反馈按钮外形要复用 yooco-mark-lime.svg 的气泡路径");
if (!widget.includes('rx="7.5"') || !widget.includes('ry="14"')) fail("反馈按钮眼睛比例要跟 logo 一样");
if (widget.includes("yoocoFeedbackGlow") || widget.includes("<circle")) fail("反馈按钮不要再做成发光圆球");
if (!css.includes("yooco-feedback-mark") || !css.includes("yooco-feedback-eyes")) fail("反馈按钮样式没有换成气泡 logo");
if (css.includes("border-radius: 50%") || css.includes("drop-shadow")) fail("反馈按钮不要再做成圆形或发光");
if (css.includes("#A63A2B") && css.includes(".yooco-feedback-fab:hover")) fail("反馈按钮不要再做成红色圆底");
if (!css.includes("position: fixed") || !css.includes("right:")) fail("反馈按钮没有固定在右下角");
if (!css.includes(".ol-dock")) fail("首页底部试用条没有给反馈按钮让位");
if (!widget.includes("yoocoFeedbackFill") || !widget.includes("linearGradient")) fail("反馈按钮要加上同色系渐变");
if (!widget.includes("#f4ff7a") || !widget.includes("#9ad400")) fail("反馈按钮渐变要留在荧光绿这一系");
if (!widget.includes("DRAG_THRESHOLD")) fail("反馈按钮拖动和点击要分开");
if (!widget.includes("yooco-feedback-fab-pos") || !widget.includes("localStorage")) fail("拖开后的位置要记在浏览器本地");
if (!widget.includes("BOUNCE_MIN_MS = 10000") || !widget.includes("BOUNCE_MAX_MS = 20000")) fail("弹跳间隔要在 10 到 20 秒之间随机");
if (!widget.includes("Math.random()")) fail("弹跳间隔要随机");
if (!css.includes("yooco-feedback-q-bounce")) fail("反馈按钮要有 Q 弹动画");
if (!css.includes("is-dragging")) fail("拖动时不要让弹跳影响移动");
if (!css.includes("touch-action: none")) fail("触摸拖动时不要带动页面滚动");
const reducedFab = css.split("prefers-reduced-motion: reduce")[1] || "";
if (!reducedFab.includes("animation: none")) fail("减少动态效果时不要播放弹跳");
if (!studio.includes("feedback-v5")) fail("工作台反馈按钮缓存没有更新");
if (!adminApi.includes("isAdminAccount") || !adminImage.includes("isAdminAccount")) fail("反馈查看接口没有限制管理员");
if (!adminPage.includes("isAdminAccount")) fail("反馈查看页没有限制管理员");
if (publicApi.includes("isAdminAccount") || publicApi.includes("currentAccount")) fail("提交反馈不应要求登录");
if (css.includes("#articlePage") || css.includes(".article-content")) fail("反馈样式碰到了文章主题");

useFeedbackMemoryForTests();

const png = Uint8Array.from(Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
  "base64",
));

function postJson(body, ip = "203.0.113.18") {
  return handleFeedbackPost(new Request("https://www.yoooco.com/api/feedback", {
    method: "POST",
    headers: { "content-type": "application/json", "x-forwarded-for": ip },
    body: JSON.stringify(body),
  }));
}

const empty = await postJson({ text: "   " });
if (empty.status !== 400) fail("空反馈不该收下");

const textOnly = await postJson({ text: "希望增加一种排版", page: "/studio.html" }, "203.0.113.19");
const textPayload = await textOnly.json();
if (textOnly.status !== 200 || textPayload.ok !== true) fail("只写文字应该能提交");

const form = new FormData();
form.set("text", "");
form.set("page", "/");
form.set("image", new Blob([png], { type: "image/png" }), "idea.png");
const imageOnly = await handleFeedbackPost(new Request("https://www.yoooco.com/api/feedback", {
  method: "POST",
  headers: { "x-forwarded-for": "203.0.113.20" },
  body: form,
}));
const imagePayload = await imageOnly.json();
if (imageOnly.status !== 200 || imagePayload.ok !== true) fail("只传图片应该能提交");

const listed = await listFeedback();
if (listed.length < 2) fail("提交后的反馈没有留下来");
if (!listed.some((entry) => entry.text === "希望增加一种排版")) fail("文字反馈没有存下来");
const withImage = listed.find((entry) => entry.imageId);
if (!withImage) fail("图片反馈没有记下编号");
const imageResponse = await handleFeedbackImageGet(withImage.imageId);
if (imageResponse.status !== 200) fail("存下的反馈图片读不回来");
if (imageResponse.headers.get("cache-control") !== "private, no-store") fail("反馈图片不该公开缓存");

console.log("feedback checks passed");
