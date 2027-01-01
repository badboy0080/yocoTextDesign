import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import { tableCopyHtml } from "../public/article-table.js";

const app = readFileSync(new URL("../public/app.js", import.meta.url), "utf8");
const themes = readFileSync(new URL("../public/themes.js", import.meta.url), "utf8");
const css = readFileSync(new URL("../public/styles.css", import.meta.url), "utf8");
const between = (source, start, end) => {
  const first = source.indexOf(start);
  const last = source.indexOf(end, first + start.length);
  assert(first >= 0 && last > first, `missing renderer section: ${start}`);
  return source.slice(first, last);
};

// Run the production copy renderer with its real theme parameters, inline markup,
// color helpers and table writer. Only the browser UI and unrelated block types are stubbed.
const fixture = {
  title: "商业主题完整样稿",
  blocks: [
    { type: "heading", level: 2, text: "产品进展" },
    { type: "paragraph", text: "查看[官方说明](https://example.com/docs)。" },
    { type: "card", title: "重点卡片", text: "保留卡片边框" },
    { type: "quote", title: "引用来源", text: "保留引用边框" },
    { type: "image", url: "https://example.com/photo.jpg", alt: "产品截图" },
    { type: "table", headers: ["项目", "效果"], rows: [["导出", "一致"]] },
  ],
};
const context = vm.createContext({
  URL,
  model: fixture,
  lockBrandColor: null,
  ATLAS_HEADING_STYLES: [],
  YoocoArticleTable: { tableCopyHtml },
  getArticleModel: () => fixture,
  isTheme: () => true,
  islandMarkedText: (text) => ({ text, slots: [] }),
  islandFillTags: (html) => html,
  paintCopyWithBlockStyle: (html) => html,
  getCopyImageMeta: () => null,
  splitHeadingCaption: (text) => ({ title: text, sub: "" }),
});
const code = [
  between(app, "const TEMPLATE_DEFAULTS = {", "// 四个旧气质"),
  themes,
  between(app, "function escapeHtml(value)", "const EMBEDDED_IMAGE_MAX_BYTES"),
  between(app, "function cleanPastedUrl(value)", "function pastedImageUrl(value)"),
  between(app, "function decodeBasicEntities(value)", "function loneImageUrl(line)"),
  between(app, "function inlineLinkTag(href", "function keepPlainUrls("),
  between(app, "function safeColor(value", "function contrastRatio("),
  between(app, "function getHeadingSize(level)", "function getTemplateParams("),
  between(app, "function headingLetterSpacingCss()", "function getArticleModel()"),
  between(app, "function wechatTextAlign(value", "function copyGridFrameStyle("),
  between(app, "function buildCopyHtml()", "function darkCopyHint()"),
].join("\n");
vm.runInContext(code, context, { filename: "public/app.js + public/themes.js" });
const render = (theme) => vm.runInContext(`globalThis.state = buildThemeState(${JSON.stringify(theme)}); buildCopyHtml()`, context);
const business = render("business");

// The preview's business override gives both surfaces the same gray 1px border.
const preview = between(css, '.article-page[data-theme="business"] {', "/* 涂鸦分隔仍用原来的分隔线位置");
assert.match(preview, /\.content-card,\s*\.article-page\[data-theme="business"\] \.quote-card,[\s\S]*?border: 1px solid var\(--border-color, #333333\)/);
for (const [label, fill] of [["重点卡片", "#222222"], ["引用来源", "#1f1f1f"]]) {
  const section = business.match(new RegExp(`<section style="([^"]+)"><p[^>]*>${label}<\\/p>`));
  assert(section, `${label} missing from copy HTML`);
  assert.match(section[1], /border:1px solid #333333;/);
  assert(section[1].includes(`background-color:${fill};`), `${label} fill differs from preview`);
}
assert.match(business, /background-color:#191919;color:#989898;/);
assert.match(business, /<h3 style="[^"]*color:#fe4706;[^\"]*">产品进展<\/h3>/);
assert.match(business, /<a href="https:\/\/example\.com\/docs" style="color:#fe4706;text-decoration:underline;"/);
assert.match(business, /<img src="https:\/\/example\.com\/photo\.jpg"[^>]*>/);
assert.match(business, /<p style="[^"]*text-align:left;">产品截图<\/p>/);
assert.match(business, /<table[^>]*><thead><tr><th[^>]*>项目<\/th><th[^>]*>效果<\/th><\/tr><\/thead><tbody><tr><td[^>]*>导出<\/td><td[^>]*>一致<\/td>/);

// Existing soft themes keep their previous border behavior.
const fresh = render("fresh");
assert.match(fresh, /border:0;[^\"]*background-color:#effbf6;/);
const nocturne = render("nocturne");
assert.match(nocturne, /border:1px solid #333333;[^\"]*background-color:#242424;/);
console.log("business copy HTML checks passed");
