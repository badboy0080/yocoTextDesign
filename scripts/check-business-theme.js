import fs from "node:fs";
import { normalizeWithDeepSeek, validateRequest } from "../lib/deepseek-normalizer.js";

function fail(message) {
  console.error(message);
  process.exit(1);
}

function assert(condition, message) {
  if (!condition) fail(message);
}

const themes = fs.readFileSync(new URL("../public/themes.js", import.meta.url), "utf8");
const app = fs.readFileSync(new URL("../public/app.js", import.meta.url), "utf8");
const css = fs.readFileSync(new URL("../public/styles.css", import.meta.url), "utf8");
const normalizer = fs.readFileSync(new URL("../lib/deepseek-normalizer.js", import.meta.url), "utf8");
const chrome = fs.readFileSync(new URL("../public/site-chrome.css", import.meta.url), "utf8");

const start = themes.indexOf("business: {");
const end = themes.indexOf("const THEME_ORDER");
assert(start >= 0 && end > start, "商业没有登记进主题表");
const business = themes.slice(start, end);
assert(business.includes('label: "商业"'), "显示名要是商业");
assert(business.includes('pageColor: "#191919"'), "商业纸色要用深灰");
assert(business.includes('textColor: "#989898"'), "商业正文要用浅灰");
assert(business.includes('titleColor: "#fe4706"'), "商业小节标题要用亮橙");
assert(business.includes('accentColor: "#fe4706"'), "商业强调色要用亮橙");
assert(business.includes("paragraphSpacing: 28"), "商业段落间距要拉开");
assert(business.includes('headingStyle: "line"'), "商业标题不要走编号或色条");
assert(business.includes('styleVariant: "standard"'), "商业不要套旧夜间斜体");
assert(themes.includes('"business"'), "主题顺序要带上 business");

assert(normalizer.includes("'business'"), "整理名单要收下 business");
assert(normalizer.includes("business 商业"), "提示词要认识商业");
assert(normalizer.includes("island、business"), "重点名单要带上 business");

assert(app.includes('"business"'), "工作台候选主题要带上 business");
assert(app.includes('state.theme === "business"'), "复制稿要单独带走商业标题和左对齐图注");
assert(app.includes('state.theme === "nocturne" || state.theme === "business" ? titleColor'), "商业复制标题要用橙色");
const copyStart = app.indexOf("function buildCopyHtml()");
const copyEnd = app.indexOf("function darkCopyHint()");
const copy = app.slice(copyStart, copyEnd);
assert(!/text-align\s*:\s*(start|end)/i.test(copy), "商业复制样式不能用 start 或 end");
assert(copy.includes("isDarkCopyPage()"), "深色复制稿仍走现成的深色底");

assert(css.includes('.article-page[data-theme="business"]'), "预览要有商业纸面样式");
const businessCss = css.slice(css.indexOf('.article-page[data-theme="business"] {'));
assert(businessCss.slice(0, 180).includes("background-color: #191919"), "预览纸色要写死深灰");
assert(css.includes('.article-page[data-theme="business"] .section-title'), "预览小节标题要单独上色");
assert(css.includes('.article-page[data-theme="business"] .article-content .article-image figcaption'), "预览图注要靠左");
assert(!chrome.includes("business"), "网站外壳不要跟着商业主题变");

function resultBody() {
  return {
    version: 2,
    template: { type: "universal", name: "商业样稿", params: { theme: "fresh", articleType: "opinion" } },
    document: {
      title: "",
      blocks: [
        { type: "paragraph", text: "目前，我们已经可以在平台体验这套能力。" },
        { type: "image", url: "https://example.com/cover.jpg", alt: "图 | 官网：https://example.com/" },
        { type: "heading", level: 2, text: "30 秒的镜头里，能拍出多少细节" },
        { type: "paragraph", text: "对于创作者来说，一段视频能不能用，还要看画面能不能按预期运动。" },
      ],
    },
    summary: {},
  };
}

function fetchReturning(body, seen) {
  return async (_url, init) => {
    seen.push(JSON.parse(init.body));
    return {
      ok: true,
      status: 200,
      json: async () => ({ choices: [{ message: { content: JSON.stringify(body) } }] }),
    };
  };
}

const source = [
  "目前，我们已经可以在平台体验这套能力。",
  "",
  "![图 | 官网：https://example.com/](https://example.com/cover.jpg)",
  "",
  "## 30 秒的镜头里，能拍出多少细节",
  "",
  "对于创作者来说，一段视频能不能用，还要看画面能不能按预期运动。",
].join("\n");

const seen = [];
const result = await normalizeWithDeepSeek(source, "test-key", "deepseek-flash", { mode: "fixed", theme: "business" }, {
  fetchImpl: fetchReturning(resultBody(), seen),
});
assert(seen[0].messages[1].content.includes("本次主题已指定为 business"), "请求里要带上 business");
assert(seen[0].messages[0].content.includes("business 商业"), "指定商业时提示词要认识这套主题");
assert(!seen[0].messages[0].content.includes("浅色斜体编号"), "商业不要混进质感视觉映射");
assert(result.template.params.theme === "business", "指定商业时主题仍是 business");
assert(result.document.blocks.some((block) => block.type === "image" && block.url === "https://example.com/cover.jpg"), "图片地址要留下");

const accepted = validateRequest({ source, assignment: { mode: "fixed", theme: "business" } });
assert(accepted.assignment.mode === "fixed" && accepted.assignment.theme === "business", "前端选商业要通过请求校验");

console.log("business theme checks passed");
