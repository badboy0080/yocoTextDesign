// 分隔样式。还是原来的分隔线（---），只是换画法。
// 复制到公众号时，svg 和 data 图会被丢掉，本机地址也会被复制稿清掉。
// 涂鸦用站点上的 png，地址是 https，复制稿才留得住。
(function (root) {
  const DOODLE_STYLES = ["coil", "parallel", "taper"];
  const ORIGIN = "https://www.yoooco.com";

  function doodleStyle(value) {
    return DOODLE_STYLES.includes(value) ? value : "";
  }

  function doodleFileName(style, onDark) {
    const name = doodleStyle(style);
    if (!name) return "";
    return `${name}${onDark ? "-light" : ""}.png`;
  }

  function doodleAssetUrl(style, onDark) {
    const file = doodleFileName(style, onDark);
    return file ? `${ORIGIN}/doodle/${file}` : "";
  }

  function doodlePreviewUrl(style, onDark) {
    const file = doodleFileName(style, onDark);
    return file ? `./doodle/${file}` : "";
  }

  function doodleCopyHtml(style, margin, onDark) {
    const url = doodleAssetUrl(style, onDark);
    if (!url) return "";
    const gap = Math.max(8, Math.round(Number(margin) || 28));
    return `<section style="margin:${gap}px 0;padding:0;border:0;text-align:center;line-height:0;"><img src="${url}" alt="" style="display:block;width:100%;max-width:100%;height:auto;margin:0 auto;border:0;" /></section>`;
  }

  function doodlePreviewInner(style, onDark) {
    const url = doodlePreviewUrl(style, onDark);
    if (!url) return "";
    return `<img class="doodle-divider-img" src="${url}" alt="" draggable="false" />`;
  }

  const DIVIDER_LINE = /^(---+|\*\*\*+)(?:\s+(ac-divider-(?:thin|hairline|dash|wave|squiggle)|doodle-(?:coil|parallel|taper)))?$/;

  function parseDividerLine(line) {
    const match = String(line ?? "").trim().match(DIVIDER_LINE);
    if (!match) return null;
    const mark = match[2] || "";
    if (mark.startsWith("doodle-")) return { doodle: mark.slice("doodle-".length) };
    if (mark) return { className: `ac-divider ${mark}` };
    return {};
  }

  function inFenceOrCode(lines) {
    let code = false;
    let fence = 0;
    return lines.map((line) => {
      const trimmed = line.trim();
      if (trimmed.startsWith("```")) {
        code = !code;
        return { line, skip: true };
      }
      if (code) return { line, skip: true };
      if (fence % 2 === 1 && trimmed === ":::") {
        fence += 1;
        return { line, skip: true };
      }
      if (fence % 2 === 0 && /^:::(?:card|steps|stat|stats|highlight|header|media|points)(?:\s+\S.*)?$/i.test(trimmed)) {
        fence += 1;
        return { line, skip: true };
      }
      if (fence % 2 === 1) return { line, skip: true };
      return { line, skip: false };
    });
  }

  function rewriteDividerLines(source, style) {
    const nextStyle = style === "line" ? "line" : doodleStyle(style);
    if (style !== "line" && !nextStyle) return String(source ?? "");
    const text = String(source ?? "").replace(/\r\n?/g, "\n");
    const rows = inFenceOrCode(text.split("\n"));
    const next = rows.map(({ line, skip }) => {
      if (skip) return line;
      const parsed = parseDividerLine(line);
      if (!parsed || parsed.className) return line;
      if (nextStyle === "line") return parsed.doodle ? "---" : line;
      return `--- doodle-${nextStyle}`;
    });
    return next.join("\n");
  }

  function doodleMarks(source) {
    const text = String(source ?? "").replace(/\r\n?/g, "\n");
    const found = [];
    inFenceOrCode(text.split("\n")).forEach(({ line, skip }) => {
      if (skip) return;
      const parsed = parseDividerLine(line);
      if (parsed?.doodle && !found.includes(parsed.doodle)) found.push(parsed.doodle);
    });
    return found;
  }

  root.YoocoDoodleDivider = {
    DOODLE_STYLES,
    doodleStyle,
    doodleFileName,
    doodleAssetUrl,
    doodleCopyHtml,
    doodlePreviewInner,
    parseDividerLine,
    rewriteDividerLines,
    doodleMarks,
  };
})(globalThis);
