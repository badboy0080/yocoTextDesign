// 文章中间的空行，以及点中整块后再删除。
// 空行在原文里是单独一行 <br>。连续换行仍会被收成一个分段，所以不用多个换行来记空行。
(function (root) {
  const BLANK_MARK = "<br>";
  const ATOM_TYPES = [
    "divider",
    "image",
    "quote",
    "card",
    "highlightBox",
    "header",
    "mediaGrid",
    "pointGrid",
    "table",
    "steps",
    "stat",
    "code",
  ];

  function isBlankMarker(line) {
    return /^<br\s*\/?>$/i.test(String(line ?? "").trim());
  }

  function blankMarker() {
    return BLANK_MARK;
  }

  function normalizeArticleSource(value) {
    const text = String(value ?? "")
      .replace(/\u00a0/g, " ")
      .replace(/[ \t]+\n/g, "\n")
      .replace(/\n{3,}/g, "\n\n")
      .trim();
    if (!text) return "";
    return text.split("\n").map((line) => (isBlankMarker(line) ? BLANK_MARK : line)).join("\n");
  }

  function readGapBlocks(source) {
    const normalized = normalizeArticleSource(source);
    if (!normalized) return [];
    return normalized.split(/\n{2,}/).map((chunk) => (
      isBlankMarker(chunk) ? { type: "blank" } : { type: "paragraph", text: chunk }
    ));
  }

  function writeGapBlocks(blocks) {
    const parts = (blocks || []).map((block) => (block?.type === "blank" ? BLANK_MARK : String(block?.text ?? "")));
    return normalizeArticleSource(parts.join("\n\n"));
  }

  function blankCopyHtml(textStyle) {
    const style = String(textStyle || "").trim();
    return style ? `<p style="${style}"><br></p>` : "<p><br></p>";
  }

  function gapRoundTrip(source, textStyle) {
    const blocks = readGapBlocks(source);
    const written = writeGapBlocks(blocks);
    const copy = blocks.map((block) => (
      block.type === "blank" ? blankCopyHtml(textStyle) : `<p>${block.text}</p>`
    )).join("");
    return { blocks, written, copy };
  }

  function isAtomType(type) {
    return ATOM_TYPES.includes(String(type || ""));
  }

  // 这段还有字：普通分段。已经空了，或末尾那条空槽：再插一条空行。
  function enterAction(input) {
    const kind = String(input?.kind || "");
    const text = String(input?.text || "").replace(/\u00a0/g, " ").trim();
    const slash = input?.slashQuery != null;
    if (kind === "blank" || kind === "slot") {
      if (text && slash) return "ignore";
      if (text) return "commit-text";
      return "insert-blank";
    }
    if (kind === "paragraph" || kind === "lead") {
      if (!text) return "insert-blank";
      return "split";
    }
    return "ignore";
  }

  // 没选中整块时只删文字。选中分隔、图片或其它斜杠块才整块删。
  function deleteAction(input) {
    const key = input?.key;
    if (key !== "Delete" && key !== "Backspace") return { action: "none" };
    const selected = input?.selected;
    if (!selected) return { action: "text" };
    if (selected.kind === "link") return { action: selected.alone ? "remove-line" : "remove-link" };
    if (selected.kind === "block" && (selected.type === "blank" || isAtomType(selected.type))) {
      return { action: "remove-block" };
    }
    return { action: "text" };
  }

  function caretAfterRemoval(key, hasPrev, hasNext) {
    if (key === "Backspace" && hasPrev) return "end-prev";
    if (hasNext) return "start-next";
    if (hasPrev) return "end-prev";
    return "none";
  }

  root.YoocoArticleGaps = {
    BLANK_MARK,
    ATOM_TYPES,
    isBlankMarker,
    blankMarker,
    normalizeArticleSource,
    readGapBlocks,
    writeGapBlocks,
    blankCopyHtml,
    gapRoundTrip,
    isAtomType,
    enterAction,
    deleteAction,
    caretAfterRemoval,
  };
})(typeof globalThis !== "undefined" ? globalThis : this);
