import { readFileSync } from "node:fs";
import { normalizeWithDeepSeek } from "../lib/deepseek-normalizer.js";
import {
  htmlTablesToMarkdown,
  normalizeTableBlock,
  readPipeTable,
  tableBlockToMarkdown,
  tableCopyHtml,
} from "../public/article-table.js";

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

const headers = ["输出规格", "Nano Banana", "2.1Nano Banana"];
const rows = [
  ["31K", "$0.0336", "$0.0336"],
  ["2K", "$0.0504", "$0.0504"],
  ["4K", "$0.113", "$0.113"],
  ["8K", "不支持", "$0.3402"],
];
const glued = "31K$0.0336$0.03362K$0.0504$0.05044K$0.113$0.1138K";

function tableHtml(pretty) {
  const head = headers.map((cell) => `<th>${cell}</th>`).join(pretty ? "\n" : "");
  const body = rows.map((row) => `<tr>${row.map((cell) => `<td>${cell}</td>`).join(pretty ? "\n" : "")}</tr>`).join(pretty ? "\n" : "");
  return `<h2>API 价格</h2><table><tr>${head}</tr>${body}</table><p>相同分辨率的图像输出价格没有上涨，批处理价格约为标准价格的一半。输入和推理等费用另计。</p>`;
}

function parsedTable(markdown) {
  const lines = markdown.replace(/\r\n?/g, "\n").split("\n");
  const start = lines.findIndex((line, index) => readPipeTable(lines, index));
  assert(start >= 0, "粘贴结果里要有管道表格");
  return readPipeTable(lines, start).block;
}

for (const pretty of [false, true]) {
  const markdown = htmlTablesToMarkdown(tableHtml(pretty));
  assert(!markdown.includes(glued), "表格不能再挤成一行");
  assert(!markdown.includes("输 出 规 格"), "表头不能拆成带空格的字");
  const table = parsedTable(markdown);
  assert(JSON.stringify(table.headers) === JSON.stringify(headers), "表头要各占一列");
  assert(JSON.stringify(table.rows) === JSON.stringify(rows), "每一行的价格要分开");
  assert(markdown.includes("批处理价格约为标准价格的一半"), "表格后面的正文要留下");
}

const nested = htmlTablesToMarkdown("<table><tr><td><p>31K</p></td><td><strong>$0.0336</strong></td></tr><tr><td>2K</td><td>不支持</td></tr></table>");
const nestedTable = parsedTable(nested);
assert(nestedTable.headers[0] === "31K" && nestedTable.rows[0][1] === "不支持", "单元格里的段落和加粗只留文字");

const spanned = parsedTable(htmlTablesToMarkdown('<table><tr><th colspan="2">价格</th></tr><tr><td>31K</td><td>$0.0336</td></tr></table>'));
assert(spanned.headers.length === 2 && spanned.rows[0][1] === "$0.0336", "跨列要留出空位，不能把两列粘在一起");

const coded = htmlTablesToMarkdown("<pre><table><tr><td>31K</td><td>$0.0336</td></tr></table></pre>");
assert(coded.includes("<pre>") && coded.includes("<table>"), "代码块里的表格不要改写成管道表");

const roundTrip = tableBlockToMarkdown({ type: "table", headers, rows, aligns: ["left", "right", "left"] });
const round = parsedTable(roundTrip);
assert(round.aligns[1] === "right", "右对齐要留在分隔行里");
assert(JSON.stringify(round.rows[3]) === JSON.stringify(rows[3]), "写回 Markdown 后再读，8K 那一行还在");

const escaped = parsedTable(tableBlockToMarkdown({ headers: ["名称", "式子"], rows: [["或", "a|b"]] }));
assert(escaped.rows[0][1] === "a|b", "单元格里的竖线不能变成新的一列");

const copyHtml = tableCopyHtml({ headers, rows }, {
  border: "#d1d5db",
  textColor: "#374151",
  titleColor: "#111827",
  pageColor: "#ffffff",
  cardColor: "#effbf6",
});
assert(copyHtml.startsWith("<table"), "复制稿要用表格");
assert(copyHtml.includes("<th") && copyHtml.includes("<td"), "复制稿要有表头和单元格");
assert(copyHtml.includes("border:1px solid #d1d5db"), "复制稿的格子要带边框");
assert(copyHtml.includes("letter-spacing:0"), "复制稿的格子不要拉开字距");
assert((copyHtml.match(/<td/g) || []).length === rows.length * headers.length, "复制稿里每个价格各占一格");
assert(!copyHtml.includes(glued), "复制稿不能把价格挤成一行");
assert(copyHtml.includes(">不支持</td>") && copyHtml.includes(">$0.3402</td>"), "不支持和 8K 价格要分成两格");

const appSource = readFileSync(new URL("../public/app.js", import.meta.url), "utf8");
assert(appSource.includes("YoocoArticleTable?.htmlTablesToMarkdown"), "粘贴要先把 HTML 表格收成管道表");
assert(appSource.includes("YoocoArticleTable?.tableBlockToMarkdown"), "模型返回的表格块要写回管道表");
assert(appSource.includes("YoocoArticleTable?.tableCopyHtml"), "复制稿要走表格的内联样式");

const studio = readFileSync(new URL("../public/studio.html", import.meta.url), "utf8");
assert(studio.includes("article-table.js"), "工作台要载入表格脚本");

function documentBody(blocks) {
  return {
    version: 2,
    template: { type: "universal", name: "价格", params: { theme: "fresh", articleType: "dataReport" } },
    document: { title: "", blocks },
    summary: {},
  };
}

const sentence = "相同分辨率的图像输出价格没有上涨，批处理价格约为标准价格的一半。输入和推理等费用另计。";
const pipe = tableBlockToMarkdown({ headers, rows });
const source = `API 价格\n\n${pipe}\n\n${sentence}`;
const seen = [];

function jsonResponse(payload) {
  return { ok: true, status: 200, async json() { return payload; } };
}

const structured = await normalizeWithDeepSeek(source, "sk-test", "deepseek-flash", { mode: "fixed", theme: "fresh" }, {
  fetchImpl: async (_url, init) => {
    seen.push(JSON.parse(init.body));
    return jsonResponse({
      choices: [{
        finish_reason: "stop",
        message: {
          content: JSON.stringify(documentBody([
            { type: "heading", level: 2, text: "API 价格" },
            {
              type: "table",
              headers,
              rows,
              marks: [{ text: "$0.0336", type: "bold" }],
            },
            { type: "paragraph", text: sentence, marks: [{ text: "批处理价格约为标准价格的一半", type: "highlight" }] },
          ])),
        },
      }],
    });
  },
});

const prompt = seen[0].messages[0].content;
assert(!prompt.includes("整段留在一个 paragraph 的 text 中"), "不能再要求把表格塞进段落");
assert(prompt.includes("type 为 table"), "返回说明要要求单独的表格块");
assert(prompt.includes("headers") && prompt.includes("rows"), "返回说明要写清表头和数据行");
assert(prompt.includes("看不出列界时不要编造表格"), "看不出列时不要让模型编表");
assert(prompt.includes("table 不要写 marks"), "表格不要标重点");
assert(prompt.includes("code、table"), "块类型里要有 table");

const table = structured.document.blocks.find((block) => block.type === "table");
const prose = structured.document.blocks.find((block) => block.type === "paragraph" && String(block.text).includes("批处理价格"));
assert(table, "模型返回的表格块要留下");
assert(JSON.stringify(table.headers) === JSON.stringify(headers), "模型表格的表头不要合并");
assert(JSON.stringify(table.rows[3]) === JSON.stringify(["8K", "不支持", "$0.3402"]), "模型表格的最后一行要分开");
assert(!table.marks, "表格上的重点标记要丢掉");
assert(prose && (prose.marks || []).some((mark) => mark.type === "highlight" && mark.text === "批处理价格约为标准价格的一半"), "表格外面的正文仍要标重点");

const legacy = await normalizeWithDeepSeek(source, "sk-test", "deepseek-flash", { mode: "fixed", theme: "fresh" }, {
  fetchImpl: async () => jsonResponse({
    choices: [{
      finish_reason: "stop",
      message: {
        content: JSON.stringify(documentBody([
          {
            type: "paragraph",
            text: `${pipe}\n\n${sentence}`,
            marks: [
              { text: "$0.0336", type: "bold" },
              { text: "批处理价格约为标准价格的一半", type: "highlight" },
            ],
          },
        ])),
      },
    }],
  }),
});
const lifted = legacy.document.blocks.find((block) => block.type === "table");
const liftedProse = legacy.document.blocks.find((block) => block.type === "paragraph");
assert(lifted && JSON.stringify(lifted.rows) === JSON.stringify(rows), "模型若仍把管道表写进段落，也要拆成表格");
assert(!lifted.marks, "从段落里拆出的表格不要带重点");
assert(liftedProse && (liftedProse.marks || []).some((mark) => mark.text === "批处理价格约为标准价格的一半"), "拆表后正文的重点还在");

const codeKept = await normalizeWithDeepSeek("代码示例\n\n请看下面的写法，这段说明超过十二个字。", "sk-test", "deepseek-flash", { mode: "fixed", theme: "fresh" }, {
  fetchImpl: async () => jsonResponse({
    choices: [{
      finish_reason: "stop",
      message: {
        content: JSON.stringify(documentBody([
          { type: "code", language: "md", text: pipe },
          { type: "paragraph", text: "请看下面的写法，这段说明超过十二个字。" },
        ])),
      },
    }],
  }),
});
assert(codeKept.document.blocks.some((block) => block.type === "code" && String(block.text).includes("| 输出规格 |")), "代码块里的管道表不要拆成表格");
assert(!codeKept.document.blocks.some((block) => block.type === "table"), "代码块不要变成表格块");

const onlyText = normalizeTableBlock({ type: "table", text: pipe });
assert(onlyText && onlyText.rows.length === 4, "只有 Markdown 正文的表格块也要读出四行");

console.log("article table ok");
