import fs from "node:fs";

function fail(message) {
  console.error(message);
  process.exit(1);
}

const css = fs.readFileSync(new URL("../public/frosted-buttons.css", import.meta.url), "utf8");
const studio = fs.readFileSync(new URL("../public/studio.html", import.meta.url), "utf8");
const home = fs.readFileSync(new URL("../app/home-landing.tsx", import.meta.url), "utf8");
const account = fs.readFileSync(new URL("../components/account-layout.tsx", import.meta.url), "utf8");
const works = fs.readFileSync(new URL("../components/works-frame.tsx", import.meta.url), "utf8");
const feedback = fs.readFileSync(new URL("../public/feedback.css", import.meta.url), "utf8");

if (!studio.includes("frosted-buttons.css?v=frosted-btn-v1")) fail("工作台没有加载磨砂按钮样式");
if (!home.includes('frosted-buttons.css')) fail("首页没有加载磨砂按钮样式");
if (!account.includes("frosted-buttons.css")) fail("登录等外壳页没有加载磨砂按钮样式");
if (!works.includes("frosted-buttons.css")) fail("精品模板没有加载磨砂按钮样式");

for (const needed of [
  "backdrop-filter",
  "-webkit-backdrop-filter",
  "@supports not",
  "#A63A2B",
  "#F3ECDD",
  "#FBF7EE",
  "#1E1813",
  ".ol-primary",
  ".ol-login",
  ".ol-upload",
  ".ai-button",
  ".copy-button",
  ".studio-login",
]) {
  if (!css.includes(needed)) fail(`磨砂按钮样式缺少 ${needed}`);
}

for (const banned of [".article-content", "#articleBody", "#articlePage", ".inline-highlight", "buildCopyHtml", ".yooco-feedback-fab", "site-theme-switch", "editor-view-tabs"]) {
  if (css.includes(banned)) fail(`磨砂按钮样式碰到了不该改的地方：${banned}`);
}

if (!feedback.includes("#ccff00") && !feedback.includes("yooco-mark-lime")) {
  fail("反馈按钮样式被改动了");
}
if (css.includes("ccff00") || css.includes("liquiduikit") || css.includes("Space Grotesk")) {
  fail("磨砂按钮样式带上了不该借的参考站痕迹");
}

console.log("frosted button checks passed");
