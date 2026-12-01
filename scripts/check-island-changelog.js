import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { normalizeWithDeepSeek } from "../lib/deepseek-normalizer.js";

function fail(message) {
  console.error(message);
  process.exit(1);
}

const themes = readFileSync(new URL("../public/themes.js", import.meta.url), "utf8");
const app = readFileSync(new URL("../public/app.js", import.meta.url), "utf8");
const css = readFileSync(new URL("../public/styles.css", import.meta.url), "utf8");
const normalizer = readFileSync(new URL("../lib/deepseek-normalizer.js", import.meta.url), "utf8");
const changelog = readFileSync(new URL("../lib/changelog.ts", import.meta.url), "utf8");
const gallery = readFileSync(new URL("../components/works-gallery.tsx", import.meta.url), "utf8");
const seo = readFileSync(new URL("../lib/site-seo.ts", import.meta.url), "utf8");

const islandStart = themes.indexOf("island: {");
const islandEnd = themes.indexOf("const THEME_ORDER");
if (islandStart < 0 || islandEnd < islandStart) fail("动森没有登记进主题表");
const island = themes.slice(islandStart, islandEnd);
if (!island.includes('label: "动森"')) fail("显示名要是动森");
if (!island.includes('pageColor: "#ffffff"')) fail("动森纸色要用纯白");
if (!island.includes('textColor: "#794f27"')) fail("动森正文字色要用棕色");
if (!island.includes('accentColor: "#19c8b9"')) fail("动森主色要用薄荷青");
if (!island.includes('highlightColor: "#f5c31c"')) fail("动森重点要用库里的警示黄");
if (!island.includes('bodyFont: "system"')) fail("动森正文字体跟现有主题一样用系统中文栈");
if (/Nunito|动物森友会|nintendo/i.test(island)) fail("动森不能搬 Nunito 或官方游戏名");
if (island.includes("#1a1a1a") || island.includes("#121212")) fail("动森不要铺炭黑底");
if (!themes.includes('"island"')) fail("主题顺序要带上 island");
if (themes.includes("杂志编辑部")) fail("主题表不要把杂志编辑部加回来");

if (!normalizer.includes("'island'")) fail("整理名单要收下 island");
if (!normalizer.includes("island 动森")) fail("提示词要认识动森");
if (!normalizer.includes("所有主题都要标 highlight：") || !normalizer.includes("texture、island")) fail("重点名单要带上 island");
if (!app.includes('"island"')) fail("工作台候选主题要带上 island");
if (!app.includes("state.theme === \"island\"")) fail("复制稿要单独带走动森样式");
if (!app.includes("border-radius:999px;background-color:#f5c31c")) fail("复制稿重点要是黄色胶囊");
if (!app.includes("background-color:#f8f8f0") && !app.includes("pageColor")) fail("复制稿纸色要能跟着主题走");
const islandCopy = app.slice(app.indexOf("const islandHighlightCss"), app.indexOf("const highlightCss"));
if (/text-align\s*:\s*(start|end)/i.test(islandCopy)) fail("动森复制样式不能用 start 或 end");
if (!css.includes('.article-page[data-theme="island"]')) fail("预览要有动森纸面样式");
const islandCss = css.slice(css.indexOf('.article-page[data-theme="island"] {'));
if (!islandCss.slice(0, 220).includes("background-color: #ffffff")) fail("预览纸色要写死纯白");
if (!app.includes("#ffffff ${palette.fill} ${palette.fill}")) fail("折角露出的纸要是纯白");

const root = path.dirname(fileURLToPath(new URL("../package.json", import.meta.url)));
const pagePath = path.join(root, "app", "changelog", "page.tsx");
if (!existsSync(pagePath)) fail("要有 /changelog 页面");
const page = readFileSync(pagePath, "utf8");
const board = readFileSync(path.join(root, "app", "changelog", "changelog-board.tsx"), "utf8");
const boardCss = readFileSync(path.join(root, "app", "changelog", "changelog.css"), "utf8");
const home = readFileSync(path.join(root, "app", "home-landing.tsx"), "utf8");
const account = readFileSync(path.join(root, "components", "account-layout.tsx"), "utf8");
const studio = readFileSync(path.join(root, "public", "studio.html"), "utf8");
const works = readFileSync(path.join(root, "components", "works-frame.tsx"), "utf8");
if (!page.includes('skin="obsidian"') || !page.includes('current="changelog"')) fail("日志页要用现有日夜外壳");
if (!board.includes("CHANGELOG") || !board.includes("<ul>") || !board.includes("points.map")) fail("日志页要把一条拆成要点");
if (!board.includes("Yooco 最近更新了") || !board.includes("什么？")) fail("标题要是这句问话");
if (!board.includes("全部") || !board.includes("entry.areas.includes")) fail("分类要按已有条目出现，默认全部");
if (!/position:\s*sticky/.test(boardCss) || !boardCss.includes("position: static")) fail("桌面月份可停住，窄屏不要挡住内容");
for (const [name, file] of [["首页", home], ["账号外壳", account], ["工作台", studio], ["精品模板", works]]) {
  if (!file.includes('href="/changelog"') || !file.includes("更新日志")) fail(`${name}要能进更新日志`);
}
if (!seo.includes('"/changelog"')) fail("站点地图要收更新日志");
if (!gallery.includes('"动森"')) fail("精品模板筛选要认到动森");
if (!gallery.includes('label !== "杂志编辑部"')) fail("杂志编辑部不能回到筛选");

const dates = [...changelog.matchAll(/date: "(\d{4}-\d{2}-\d{2})"/g)].map((match) => match[1]);
if (dates[0] !== "2026-12-01") fail("最新一条要是这次重做更新日志");
for (let index = 1; index < dates.length; index += 1) {
  if (dates[index] >= dates[index - 1]) fail("日志要新的在前");
}
for (const day of ["2026-11-19", "2026-11-20", "2026-11-21", "2026-11-22", "2026-11-23", "2026-11-26", "2026-11-27", "2026-11-28", "2026-11-29", "2026-12-01"]) {
  if (!dates.includes(day)) fail(`日志缺了 ${day}`);
}
const pendingHits = changelog.split("尚未上线").length - 1;
if (pendingHits !== 1) fail("只有这次重做可以写尚未上线");
const firstDate = changelog.indexOf('date: "2026-12-01"');
const secondDate = changelog.indexOf('date: "', firstDate + 12);
if (!changelog.slice(firstDate, secondDate).includes("本次尚未上线")) fail("尚未上线要写在 2026-12-01 这一条");
if (!changelog.includes("动森")) fail("11 月 23 日要留下动森");
if (!changelog.includes("https://www.yoooco.com/mcp") || !changelog.includes("/mcp-guide")) fail("日志要补上远程连接地址和说明页");
if (!changelog.includes("更具有人味")) fail("日志要补上更具有人味的位置变化");
if (/1\.0\.\d+/.test(changelog)) fail("不要编造版本号");
if (!app.includes("ac-title-ribbon") || !app.includes("ac-title-layer") || !app.includes("ac-title-tab")) fail("动森标题要有飘带、双层纸和折角便签");
if (!app.includes("ac-divider-wave") || !app.includes("ac-divider-squiggle")) fail("动森分隔线要有波浪和曲线");
if (!css.includes("ac-title-ribbon") || !css.includes("ac-tag-solid") || !css.includes("ac-divider-squiggle")) fail("预览要画出动森装饰");
const islandShape = app.slice(app.indexOf("function islandShapeHtml"), app.indexOf("function islandDividerHtml"));
if (/clip-path|text-align\s*:\s*(start|end)/i.test(islandShape)) fail("动森标题不要用 clip-path 或 start/end");
if (!normalizer.includes("const ISLAND_BRIEF") || !normalizer.includes("ac-title ac-title-ribbon")) fail("动森配方要单独写标签");
if (!normalizer.includes("其它主题不要输出这些标签")) fail("动森标签不能套到其它主题");
if (!changelog.includes("暖米") || !changelog.includes("素墨") || !changelog.includes("标重点")) fail("已上线的几条要写进日志");
if (/订阅|收费页|PR #|DeepSeek|EdgeOne|Nunito|动物森友会/.test(changelog)) fail("日志不要写内部词或没对上的内容");

const recipeAt = normalizer.indexOf("const THEME_RECIPE_TEXT");
const recipeEnd = normalizer.indexOf("function normalizeAssignment");
if (normalizer.slice(recipeAt, recipeEnd).includes("ac-title-ribbon")) fail("总配方不要混进动森标签");

function resultBody() {
  return {
    version: 2,
    template: { type: "universal", name: "动森样稿", params: { theme: "fresh", articleType: "lifestyle" } },
    document: {
      title: "海岛上的十分钟",
      decor: "ac-title ac-title-ribbon ac-purple",
      blocks: [
        { type: "heading", level: 2, class: "ac-title ac-title-ribbon ac-yellow", text: "沿着木栈道" },
        { type: "heading", level: 3, class: "ac-title ac-title-ribbon ac-peach", text: "长椅旁边" },
        { type: "heading", level: 3, class: "ac-title ac-title-tab ac-brown", text: "听海就好" },
        {
          type: "paragraph",
          text: "出门前先看天。记得海风，也记得慢走。坐五分钟就够。",
          tags: [
            { text: "海风", face: "solid", color: "green" },
            { text: "慢走", face: "outline", color: "brown" },
            { text: "不存在", face: "solid", color: "yellow" },
            { text: "海风", face: "solid", color: "red" },
            { text: "坐五分钟", face: "outline", color: "peach" },
            { text: "先看天", face: "solid", color: "green" },
          ],
          marks: [{ text: "坐五分钟", type: "highlight" }],
        },
        { type: "divider", class: "ac-divider ac-divider-wave" },
        { type: "divider", class: "ac-divider ac-divider-squiggle" },
        { type: "divider", class: "ac-divider ac-divider-dash" },
        { type: "quote", title: "引用", class: "ac-card", text: "海风把声音放轻了。" },
        { type: "card", title: "小提示", class: "ac-card", text: "回来前把沙子拍掉。" },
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
  "海岛上的十分钟",
  "",
  "出门前先看天。记得海风，也记得慢走。坐五分钟就够。",
  "",
  "## 沿着木栈道",
  "",
  "### 长椅旁边",
  "",
  "听海就好。",
  "",
  "> 海风把声音放轻了。",
  "",
  "回来前把沙子拍掉。",
].join("\n");

const islandSeen = [];
const islandResult = await normalizeWithDeepSeek(source, "test-key", "deepseek-flash", { mode: "fixed", theme: "island" }, {
  fetchImpl: fetchReturning(resultBody(), islandSeen),
});
const islandSystem = islandSeen[0].messages[0].content;
const islandUser = islandSeen[0].messages[1].content;
if (!islandUser.includes("本次主题已指定为 island")) fail("请求里要带上 island");
if (!islandSystem.includes("ac-title ac-title-ribbon") || !islandSystem.includes("ac-tag") || !islandSystem.includes("ac-divider-wave") || !islandSystem.includes("ac-card")) fail("指定动森时要输出这套标签");
if (!islandSystem.includes("全文最多 1 个非绿色标题") || !islandSystem.includes("全文最多 4 个")) fail("动森配方要限制装饰密度");
if (islandSystem.includes("<style")) fail("动森配方不能夹带样式表");
if (islandResult.template.params.theme !== "island") fail("指定动森时主题仍是 island");
if (islandResult.document.decor !== "ac-title ac-title-ribbon ac-green") fail("大标题要收成绿色飘带");
const headings = islandResult.document.blocks.filter((block) => block.type === "heading");
if (!headings[0].className.includes("ac-title-layer") || !headings[0].className.includes("ac-yellow")) fail("中标题要收成双层纸，并留下一个强调色");
if (!headings[1].className.includes("ac-title-tab") || !headings[1].className.includes("ac-green")) fail("小节要收成折角便签，多出来的颜色改回绿");
if (!headings[2].className.includes("ac-green")) fail("第二个小节不能再换色");
const tags = islandResult.document.blocks.find((block) => block.type === "paragraph").tags || [];
if (tags.length > 4) fail("标签最多 4 个");
if (tags.some((tag) => tag.text === "不存在")) fail("原文没有的词不能当标签");
if (!tags.some((tag) => tag.text === "海风" && tag.face === "solid")) fail("关键词标签要留下");
if (tags.some((tag) => !["green", "yellow", "peach", "brown"].includes(tag.color))) fail("标签颜色只能是四种");
const dividers = islandResult.document.blocks.filter((block) => block.type === "divider").map((block) => block.className);
if (dividers[0] !== "ac-divider ac-divider-wave" || dividers[1] !== "ac-divider ac-divider-squiggle" || dividers[2] !== "ac-divider ac-divider-thin") fail("分隔线只留两条花式，其余改细线");
if (!islandResult.document.blocks.some((block) => block.type === "quote" && block.className === "ac-card")) fail("引用要收成浅色纸块");
if (!JSON.stringify(islandResult.document).includes("坐五分钟")) fail("动森重点标签要留下");

const freshSeen = [];
const freshResult = await normalizeWithDeepSeek(source, "test-key", "deepseek-flash", { mode: "fixed", theme: "fresh" }, {
  fetchImpl: fetchReturning(resultBody(), freshSeen),
});
if (freshSeen[0].messages[0].content.includes("ac-title-ribbon")) fail("其它主题不能带上动森标签配方");
if (freshResult.document.decor) fail("其它主题不要留下动森标题标签");
if (freshResult.document.blocks.some((block) => block.className || block.tags)) fail("其它主题不要留下动森标签");

console.log("island theme and changelog checks passed");
