import fs from "node:fs";

function fail(message) {
  console.error(message);
  process.exit(1);
}

const files = [
  "public/themes.js",
  "public/app.js",
  "public/styles.css",
  "public/studio.html",
  "lib/deepseek-normalizer.js",
  "lib/mcp-themes.js",
  "components/works-gallery.tsx",
  "CONTEXT.md",
  "README.md",
];

for (const relative of files) {
  const text = fs.readFileSync(new URL(`../${relative}`, import.meta.url), "utf8");
  if (text.includes("墨封面")) fail(`${relative} 还留着墨封面`);
  if (relative !== "CONTEXT.md" && relative !== "README.md" && /["']cover["']/.test(text) && relative !== "public/studio.html") {
    fail(`${relative} 还留着 cover 主题`);
  }
}

const studio = fs.readFileSync(new URL("../public/studio.html", import.meta.url), "utf8");
if (studio.includes("coverBand") || studio.includes("coverKicker") || studio.includes("coverMeta")) {
  fail("工作台还留着封面带结构");
}
if (!studio.includes('id="articleTitle"')) fail("文章标题节点丢了");

const css = fs.readFileSync(new URL("../public/styles.css", import.meta.url), "utf8");
if (css.includes("cover-band") || css.includes('data-theme="cover"')) fail("样式里还留着墨封面");

const app = fs.readFileSync(new URL("../public/app.js", import.meta.url), "utf8");
if (app.includes("isCoverTheme") || app.includes("paintCoverChrome")) fail("工作台脚本还在画墨封面");

const themes = fs.readFileSync(new URL("../public/themes.js", import.meta.url), "utf8");
if (themes.includes("cover:")) fail("主题表还登记着 cover");

console.log("cover theme removed");
