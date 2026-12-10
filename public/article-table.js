/**
 * 文章里的表格。
 * 粘贴来的 HTML 表格收成 Markdown 管道表。
 * 模型可以返回 type 为 table 的块；若仍把管道表写进段落，这里再拆出来。
 * 预览和复制稿都用这一份，避免列又被粘成一行。
 */

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[character]));
}

function decodeEntities(value) {
  let text = String(value ?? "");
  text = text.replace(/&nbsp;|&#160;/gi, " ");
  text = text.replace(/&amp;/gi, "&");
  text = text.replace(/&lt;/gi, "<");
  text = text.replace(/&gt;/gi, ">");
  text = text.replace(/&quot;/gi, "\"");
  text = text.replace(/&#39;|&apos;/gi, "'");
  text = text.replace(/&#(\d+);/g, (all, num) => {
    const code = Number(num);
    return code > 0 && code < 0x110000 ? String.fromCodePoint(code) : all;
  });
  text = text.replace(/&#x([0-9a-f]+);/gi, (all, num) => {
    const code = Number.parseInt(num, 16);
    return code > 0 && code < 0x110000 ? String.fromCodePoint(code) : all;
  });
  return text;
}

function collapseCell(value) {
  return decodeEntities(String(value ?? "")).replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim().slice(0, 2000);
}

function cellPlain(html) {
  let text = String(html ?? "");
  text = text.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, "");
  text = text.replace(/<br\s*\/?>/gi, " ");
  text = text.replace(/<\/p>\s*<p\b[^>]*>/gi, " ");
  text = text.replace(/<[^>]+>/g, "");
  return collapseCell(text);
}

function splitTableRow(line) {
  let raw = String(line || "").trim();
  if (raw.startsWith("|")) raw = raw.slice(1);
  if (raw.endsWith("|")) raw = raw.slice(0, -1);
  const cells = [];
  let current = "";
  for (let index = 0; index < raw.length; index += 1) {
    const char = raw[index];
    if (char === "\\" && raw[index + 1] === "|") {
      current += "|";
      index += 1;
      continue;
    }
    if (char === "|") {
      cells.push(current.trim());
      current = "";
      continue;
    }
    current += char;
  }
  cells.push(current.trim());
  return cells;
}

function isSeparatorRow(line) {
  const cells = splitTableRow(line);
  return cells.length >= 2 && cells.every((cell) => /^:?-{3,}:?$/.test(cell));
}

function isPipeRow(line) {
  const trimmed = String(line || "").trim();
  if (!trimmed.includes("|") || isSeparatorRow(trimmed)) return false;
  return splitTableRow(trimmed).length >= 2;
}

function tableAlign(cell) {
  const text = String(cell || "");
  const left = text.startsWith(":");
  const right = text.endsWith(":");
  if (left && right) return "center";
  if (right) return "right";
  return "left";
}

export function readPipeTable(lines, start) {
  if (start + 1 >= lines.length) return null;
  if (!isPipeRow(lines[start]) || !isSeparatorRow(lines[start + 1])) return null;
  const headers = splitTableRow(lines[start]);
  const separators = splitTableRow(lines[start + 1]);
  if (headers.length < 2 || headers.length !== separators.length) return null;
  const aligns = separators.map(tableAlign);
  const rows = [];
  let cursor = start + 2;
  while (cursor < lines.length && String(lines[cursor] || "").trim()) {
    if (!isPipeRow(lines[cursor])) break;
    const cells = splitTableRow(lines[cursor]);
    while (cells.length < headers.length) cells.push("");
    rows.push(cells.slice(0, headers.length));
    cursor += 1;
  }
  return { block: { type: "table", headers, aligns, rows }, next: cursor };
}

function escapePipe(value) {
  return String(value ?? "").replace(/\|/g, "\\|");
}

function pipeLine(cells) {
  return `| ${cells.map((cell) => escapePipe(cell)).join(" | ")} |`;
}

function separatorCell(align) {
  if (align === "center") return ":---:";
  if (align === "right") return "---:";
  return "---";
}

export function tableBlockToMarkdown(block) {
  const headers = Array.isArray(block?.headers) ? block.headers.map((cell) => collapseCell(cell)) : [];
  if (headers.length < 2) return "";
  const aligns = Array.isArray(block?.aligns) ? block.aligns : [];
  const separator = headers.map((_, index) => separatorCell(aligns[index]));
  const rows = (Array.isArray(block?.rows) ? block.rows : []).map((row) => {
    const cells = (Array.isArray(row) ? row : []).slice(0, headers.length).map((cell) => collapseCell(cell));
    while (cells.length < headers.length) cells.push("");
    return pipeLine(cells);
  });
  return [pipeLine(headers), pipeLine(separator), ...rows].join("\n");
}

export function splitTextWithTables(text) {
  const lines = String(text ?? "").replace(/\r\n?/g, "\n").split("\n");
  const parts = [];
  let prose = [];
  const flush = () => {
    const value = prose.join("\n").trim();
    prose = [];
    if (value) parts.push({ type: "paragraph", text: value });
  };
  for (let index = 0; index < lines.length; index += 1) {
    const table = readPipeTable(lines, index);
    if (!table) {
      prose.push(lines[index]);
      continue;
    }
    flush();
    parts.push(table.block);
    index = table.next - 1;
  }
  flush();
  return parts;
}

export function normalizeTableBlock(block) {
  let headers = Array.isArray(block?.headers) ? block.headers.map((cell) => collapseCell(cell)) : [];
  let rows = Array.isArray(block?.rows)
    ? block.rows.filter((row) => Array.isArray(row)).map((row) => row.map((cell) => collapseCell(cell)))
    : [];
  let aligns = Array.isArray(block?.aligns) ? block.aligns.map((align) => (align === "center" || align === "right" ? align : "left")) : [];
  if (headers.filter(Boolean).length < 2 && block?.text) {
    const parsed = readPipeTable(String(block.text).replace(/\r\n?/g, "\n").split("\n"), 0);
    if (parsed) {
      headers = parsed.block.headers.map((cell) => collapseCell(cell));
      rows = parsed.block.rows.map((row) => row.map((cell) => collapseCell(cell)));
      aligns = parsed.block.aligns;
    }
  }
  headers = headers.slice(0, 12);
  if (headers.length < 2 || headers.every((cell) => !cell)) return null;
  const width = headers.length;
  aligns = headers.map((_, index) => (aligns[index] === "center" || aligns[index] === "right" ? aligns[index] : "left"));
  rows = rows.slice(0, 40).map((row) => {
    const cells = row.slice(0, width);
    while (cells.length < width) cells.push("");
    return cells;
  }).filter((row) => row.some((cell) => cell));
  const table = { type: "table", headers, rows };
  if (aligns.some((align) => align !== "left")) table.aligns = aligns;
  return table;
}

function rowCells(rowHtml) {
  const cells = [];
  const pattern = /<t([hd])\b([^>]*)>([\s\S]*?)<\/t\1>/gi;
  let match = pattern.exec(rowHtml);
  while (match) {
    const attrs = match[2] || "";
    const span = Math.max(1, Math.min(8, Number((attrs.match(/colspan\s*=\s*["']?(\d+)/i) || [])[1]) || 1));
    cells.push(cellPlain(match[3]));
    for (let extra = 1; extra < span; extra += 1) cells.push("");
    match = pattern.exec(rowHtml);
  }
  return cells;
}

function tableHtmlToMarkdown(tableHtml) {
  const rows = [];
  const pattern = /<tr\b[^>]*>([\s\S]*?)<\/tr>/gi;
  let match = pattern.exec(tableHtml);
  while (match) {
    const cells = rowCells(match[1]);
    if (cells.length) rows.push(cells);
    match = pattern.exec(tableHtml);
  }
  if (!rows.length || Math.max(...rows.map((row) => row.length)) < 2) return "";
  const width = Math.min(12, Math.max(...rows.map((row) => row.length)));
  const padded = rows.map((row) => {
    const cells = row.slice(0, width);
    while (cells.length < width) cells.push("");
    return cells;
  });
  return tableBlockToMarkdown({ headers: padded[0], rows: padded.slice(1) });
}

function maskUntouchable(html) {
  const kept = [];
  const masked = String(html ?? "").replace(/<(pre|script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, (block) => {
    const token = `\u0000KEEP${kept.length}\u0000`;
    kept.push(block);
    return token;
  });
  return { masked, kept };
}

function restoreKept(html, kept) {
  return String(html).replace(/\u0000KEEP(\d+)\u0000/g, (_, index) => kept[Number(index)] || "");
}

function embedMarkdown(markdown) {
  return markdown.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export function htmlTablesToMarkdown(html) {
  const { masked, kept } = maskUntouchable(html);
  const pattern = /<table\b[^>]*>(?:(?!<table\b)[\s\S])*?<\/table>/gi;
  let current = masked;
  for (let guard = 0; guard < 8; guard += 1) {
    pattern.lastIndex = 0;
    if (!pattern.test(current)) break;
    pattern.lastIndex = 0;
    current = current.replace(pattern, (tableHtml) => {
      const markdown = tableHtmlToMarkdown(tableHtml);
      if (!markdown) {
        const token = `\u0000KEEP${kept.length}\u0000`;
        kept.push(tableHtml);
        return token;
      }
      return `\n\n${embedMarkdown(markdown)}\n\n`;
    });
  }
  return restoreKept(current, kept);
}

export function tableCopyHtml(block, options = {}) {
  const border = options.border || "#dedfd8";
  const textColor = options.textColor || "#3f3f3f";
  const titleColor = options.titleColor || textColor;
  const pageColor = options.pageColor || "#ffffff";
  const cardColor = options.cardColor || "#f3f5eb";
  const fontSize = options.fontSize || 16;
  const lineHeight = options.lineHeight || 1.75;
  const paragraphSpacing = options.paragraphSpacing ?? 18;
  const renderCell = typeof options.renderCell === "function" ? options.renderCell : (cell) => escapeHtml(cell);
  const headers = Array.isArray(block?.headers) ? block.headers : [];
  const aligns = Array.isArray(block?.aligns) ? block.aligns : [];
  const alignOf = (index) => (aligns[index] === "center" || aligns[index] === "right" ? aligns[index] : "left");
  const tableStyle = `width:100%;border-collapse:collapse;margin:0 0 ${paragraphSpacing}px;color:${textColor};font-size:${fontSize}px;line-height:${lineHeight};text-align:left;`;
  const cellBase = `border:1px solid ${border};padding:8px 10px;line-height:${lineHeight};font-size:${fontSize}px;letter-spacing:0;`;
  const head = headers.map((cell, index) => `<th style="${cellBase}background-color:${cardColor};color:${titleColor};font-weight:700;text-align:${alignOf(index)};">${renderCell(cell)}</th>`).join("");
  const body = (Array.isArray(block?.rows) ? block.rows : []).map((row) => `<tr>${headers.map((_, index) => {
    const cell = Array.isArray(row) ? row[index] ?? "" : "";
    return `<td style="${cellBase}background-color:${pageColor};color:${textColor};font-weight:400;text-align:${alignOf(index)};">${renderCell(cell)}</td>`;
  }).join("")}</tr>`).join("");
  return `<table style="${tableStyle}"><thead><tr>${head}</tr></thead>${body ? `<tbody>${body}</tbody>` : ""}</table>`;
}

if (typeof globalThis !== "undefined") {
  globalThis.YoocoArticleTable = {
    htmlTablesToMarkdown,
    tableBlockToMarkdown,
    splitTextWithTables,
    normalizeTableBlock,
    readPipeTable,
    tableCopyHtml,
  };
}
