/* 划选一句做成卡片。只在浏览器里把这句话画成图，不请求接口。
 * 颜色和字体跟当前文章主题走，不用网站日夜外壳的暖米 / 暖黑。
 */
(function (root) {
  const ALT = "金句卡片";
  const LAYOUTS = [
    { id: "poster", label: "深底大字" },
    { id: "magazine", label: "浅底杂志" },
    { id: "lines", label: "一句一行" },
  ];
  const SHELL = { day: "#f5efe3", night: "#0f0c0a" };
  const MAX_BYTES = 2 * 1024 * 1024;

  // 与 app.js 的 getFontStack 同一套，不另引英文字体。
  function fontStack(value) {
    const stacks = {
      system: "-apple-system,BlinkMacSystemFont,'PingFang SC','Microsoft YaHei',sans-serif",
      serif: "'Songti SC','STSong','SimSun',serif",
      modern: "'PingFang SC','Microsoft YaHei',Arial,sans-serif",
    };
    return stacks[value] || stacks.system;
  }

  function hex(value, fallback) {
    const color = String(value || "").trim();
    return /^#[0-9a-f]{6}$/i.test(color) ? color.toLowerCase() : fallback;
  }

  function rgb(value) {
    const h = hex(value, "#000000").slice(1);
    return [
      Number.parseInt(h.slice(0, 2), 16),
      Number.parseInt(h.slice(2, 4), 16),
      Number.parseInt(h.slice(4, 6), 16),
    ];
  }

  function toHex(r, g, b) {
    const channel = (n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, "0");
    return `#${channel(r)}${channel(g)}${channel(b)}`;
  }

  function mix(a, b, t) {
    const from = rgb(a);
    const to = rgb(b);
    const k = Math.min(1, Math.max(0, Number(t) || 0));
    return toHex(
      from[0] + (to[0] - from[0]) * k,
      from[1] + (to[1] - from[1]) * k,
      from[2] + (to[2] - from[2]) * k,
    );
  }

  function luminance(value) {
    const linear = rgb(value).map((channel) => {
      const s = channel / 255;
      return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
  }

  function contrast(a, b) {
    const left = luminance(a);
    const right = luminance(b);
    const hi = Math.max(left, right);
    const lo = Math.min(left, right);
    return (hi + 0.05) / (lo + 0.05);
  }

  function awayFromShell(color, nudge) {
    const lower = hex(color, "#000000");
    if (lower !== SHELL.day && lower !== SHELL.night) return lower;
    return mix(lower, nudge || "#888888", 0.18);
  }

  function inkOn(bg, preferred, spare, min = 4.5) {
    if (contrast(bg, preferred) >= min) return preferred;
    if (spare && contrast(bg, spare) >= min) return spare;
    return luminance(bg) < 0.4 ? "#f4f1ea" : "#1c1917";
  }

  function cardPad(theme) {
    const n = Number(theme?.cardPadding);
    const pad = Number.isFinite(n) ? Math.min(40, Math.max(8, n)) : 20;
    return Math.round(72 + pad * 2.2);
  }

  function quoteCardPalette(theme) {
    const source = theme || {};
    const page = hex(source.pageColor, "#ffffff");
    const title = hex(source.titleColor || source.textColor, "#27272a");
    const body = hex(source.textColor, title);
    const accent = awayFromShell(hex(source.accentColor, title), title);
    const muted = hex(source.mutedColor, "#8e9389");
    const card = hex(source.cardColor, page);
    const darkPage = luminance(page) < 0.18;
    // 压暗后仍拌一点主题强调色，避免不同主题的深底被压成同一种近黑。
    const posterBg = awayFromShell(mix(mix(darkPage ? page : title, "#000000", darkPage ? 0.28 : 0.5), accent, 0.18), accent);
    const posterInk = inkOn(posterBg, luminance(page) > 0.7 ? page : title, "#f4f1ea");
    const magazineBg = awayFromShell(darkPage ? (luminance(title) > 0.65 ? title : mix(page, "#ffffff", 0.9)) : page, accent);
    const magazineInk = inkOn(magazineBg, darkPage ? page : title, body);
    const linesBg = awayFromShell(darkPage ? (luminance(card) < 0.45 ? card : mix(page, "#ffffff", 0.12)) : page, accent);
    const linesInk = inkOn(linesBg, darkPage ? title : body, title);
    const fonts = {
      heading: fontStack(source.headingFont),
      body: fontStack(source.bodyFont),
    };
    return {
      poster: { bg: posterBg, ink: posterInk, accent, muted: inkOn(posterBg, mix(posterInk, posterBg, 0.35), accent, 3), font: fonts.heading, bodyFont: fonts.body },
      magazine: { bg: magazineBg, ink: magazineInk, accent, muted: inkOn(magazineBg, muted, accent, 3), font: fonts.heading, bodyFont: fonts.body },
      lines: { bg: linesBg, ink: linesInk, accent, muted: inkOn(linesBg, muted, accent, 3), font: fonts.heading, bodyFont: fonts.body },
      pad: cardPad(source),
      radius: Math.max(0, Math.min(18, Number(source.cardRadius) || 0)),
    };
  }

  function cleanQuote(text) {
    const clean = String(text || "").replace(/\s+/g, " ").trim();
    if (clean.length <= 200) return clean;
    const cut = clean.slice(0, 200);
    const punct = Math.max(cut.lastIndexOf("。"), cut.lastIndexOf("！"), cut.lastIndexOf("？"), cut.lastIndexOf("，"));
    return (punct > 40 ? cut.slice(0, punct + 1) : cut).trim();
  }

  function splitQuoteLines(text) {
    const clean = cleanQuote(text);
    if (!clean) return [];
    const sentences = clean.split(/(?<=[。！？!?；;])/u).map((part) => part.trim()).filter(Boolean);
    if (sentences.length >= 2) return sentences.slice(0, 8);
    if (clean.length >= 16) {
      const parts = clean.split(/(?<=[，,、])/u).map((part) => part.trim()).filter(Boolean);
      if (parts.length >= 2) return parts.slice(0, 8);
    }
    return [clean];
  }

  function estimateWidth(text, font) {
    const size = Number(String(font).match(/(\d+(?:\.\d+)?)px/)?.[1] || 32);
    let width = 0;
    for (const ch of String(text || "")) width += ch.charCodeAt(0) <= 0xff ? size * 0.56 : size;
    return width;
  }

  function wrapLines(text, font, maxWidth, measure) {
    const widthOf = measure || estimateWidth;
    const lines = [];
    let line = "";
    for (const ch of Array.from(String(text || ""))) {
      if (ch === "\n") {
        if (line) lines.push(line);
        line = "";
        continue;
      }
      const next = line + ch;
      if (line && widthOf(next, font) > maxWidth) {
        lines.push(line);
        line = ch.trim() ? ch : "";
      } else {
        line = next;
      }
    }
    if (line) lines.push(line);
    return lines.length ? lines : [""];
  }

  function fontSizeFor(layout, length) {
    if (layout === "poster") {
      if (length <= 10) return 84;
      if (length <= 18) return 68;
      if (length <= 36) return 52;
      if (length <= 72) return 40;
      return 32;
    }
    if (layout === "magazine") {
      if (length <= 18) return 46;
      if (length <= 48) return 38;
      if (length <= 90) return 32;
      return 28;
    }
    return length <= 28 ? 48 : 36;
  }

  function layoutQuoteCard(options) {
    const layout = LAYOUTS.some((item) => item.id === options?.layout) ? options.layout : "poster";
    const text = cleanQuote(options?.text);
    const source = String(options?.source || "").replace(/\s+/g, " ").trim().slice(0, 32);
    const palette = quoteCardPalette(options?.theme);
    const face = palette[layout];
    const width = Math.max(640, Math.min(1080, Number(options?.width) || 840));
    const pad = palette.pad;
    const measure = options?.measure || estimateWidth;
    const quoteFont = `800 ${fontSizeFor(layout, text.length)}px ${face.font}`;
    const sourceFont = `500 22px ${face.bodyFont}`;
    const inner = width - pad * 2;
    const ops = [{ type: "fill", color: face.bg, x: 0, y: 0, w: width, h: 0 }];
    let height = pad;

    if (layout === "poster") {
      const lines = wrapLines(text, quoteFont, inner, measure);
      const lineH = fontSizeFor(layout, text.length) * 1.28;
      const textH = lines.length * lineH;
      const sourceH = source ? 72 : 0;
      const blockH = 28 + textH + sourceH;
      height = Math.max(720, pad * 2 + blockH);
      ops[0].h = height;
      let y = Math.max(pad, (height - blockH) / 2);
      ops.push({ type: "bar", color: face.accent, x: (width - 64) / 2, y, w: 64, h: 6, r: palette.radius });
      y += 28;
      lines.forEach((line) => {
        ops.push({ type: "text", text: line, color: face.ink, font: quoteFont, x: width / 2, y, align: "center" });
        y += lineH;
      });
      if (source) {
        y += 18;
        ops.push({ type: "bar", color: face.muted, x: (width - 48) / 2, y, w: 48, h: 2, r: 0 });
        y += 16;
        ops.push({ type: "text", text: source, color: face.muted, font: sourceFont, x: width / 2, y, align: "center" });
      }
    } else if (layout === "magazine") {
      const size = fontSizeFor(layout, text.length);
      const lines = wrapLines(text, quoteFont, inner - 36, measure);
      const lineH = size * 1.45;
      const textH = lines.length * lineH;
      const blockH = 108 + textH + (source ? 64 : 28);
      height = Math.max(680, pad + blockH + pad);
      ops[0].h = height;
      ops.push({ type: "bar", color: face.accent, x: 0, y: 0, w: 14, h: height, r: 0 });
      ops.push({ type: "text", text: "“", color: face.accent, font: `700 120px ${face.font}`, x: pad, y: pad - 18, align: "left" });
      let y = pad + 96;
      lines.forEach((line) => {
        ops.push({ type: "text", text: line, color: face.ink, font: quoteFont, x: pad, y, align: "left" });
        y += lineH;
      });
      y += 8;
      ops.push({ type: "bar", color: face.accent, x: pad, y, w: 96, h: 3, r: palette.radius });
      if (source) {
        y += 22;
        ops.push({ type: "text", text: source, color: face.muted, font: sourceFont, x: pad, y, align: "left" });
      }
    } else {
      const parts = splitQuoteLines(text);
      const size = fontSizeFor(layout, text.length);
      const lineFont = `700 ${size}px ${face.font}`;
      const wrapped = parts.flatMap((part) => wrapLines(part, lineFont, inner, measure));
      const lineH = size * 1.35;
      const gap = Math.round(size * 0.55);
      const textH = wrapped.length * lineH + Math.max(0, wrapped.length - 1) * gap;
      const blockH = textH + 36 + (source ? 56 : 0);
      height = Math.max(640, pad + blockH + pad);
      ops[0].h = height;
      let y = Math.max(pad, (height - blockH) / 2);
      wrapped.forEach((line, index) => {
        ops.push({ type: "text", text: line, color: face.ink, font: lineFont, x: width / 2, y, align: "center" });
        y += lineH;
        if (index < wrapped.length - 1) y += gap;
      });
      y += 18;
      ops.push({ type: "bar", color: face.accent, x: (width - 72) / 2, y, w: 72, h: 4, r: palette.radius });
      if (source) {
        y += 20;
        ops.push({ type: "text", text: source, color: face.muted, font: sourceFont, x: width / 2, y, align: "center" });
      }
    }

    ops[0].h = height;
    return { width, height, pad, bg: face.bg, ink: face.ink, accent: face.accent, radius: palette.radius, ops };
  }

  function paintQuoteCard(canvas, options) {
    if (!canvas || typeof canvas.getContext !== "function") return "";
    const ctx = canvas.getContext("2d");
    if (!ctx) return "";
    const measure = (text, font) => {
      ctx.font = font;
      return ctx.measureText(String(text || "")).width;
    };
    const layout = layoutQuoteCard({ ...options, measure });
    canvas.width = layout.width;
    canvas.height = layout.height;
    ctx.textBaseline = "top";
    layout.ops.forEach((op) => {
      if (op.type === "fill" || op.type === "bar") {
        ctx.fillStyle = op.color;
        const r = Math.max(0, Math.min(op.r || 0, op.w / 2, op.h / 2));
        ctx.beginPath();
        ctx.moveTo(op.x + r, op.y);
        ctx.arcTo(op.x + op.w, op.y, op.x + op.w, op.y + op.h, r);
        ctx.arcTo(op.x + op.w, op.y + op.h, op.x, op.y + op.h, r);
        ctx.arcTo(op.x, op.y + op.h, op.x, op.y, r);
        ctx.arcTo(op.x, op.y, op.x + op.w, op.y, r);
        ctx.closePath();
        ctx.fill();
        return;
      }
      if (op.type === "text" && op.text) {
        ctx.fillStyle = op.color;
        ctx.font = op.font;
        ctx.textAlign = op.align === "left" ? "left" : "center";
        ctx.fillText(op.text, op.x, op.y);
      }
    });
    const url = canvas.toDataURL("image/png");
    return dataUrlBytes(url) > MAX_BYTES ? "" : url;
  }

  function dataUrlBytes(url) {
    const match = String(url || "").match(/^data:image\/png;base64,([a-z0-9+/=]+)$/i);
    if (!match) return Infinity;
    return Math.floor((match[1].length * 3) / 4);
  }

  function quoteCardCopyImg(url, alt, radius, dataAttrs) {
    const r = Number.isFinite(Number(radius)) ? Math.max(0, Number(radius)) : 0;
    const extra = String(dataAttrs || "").trim();
    return `<img src="${url}" alt="${alt || ALT}"${extra ? ` ${extra}` : ""} style="display:block;width:100%;max-width:100%;height:auto;margin:0 auto;border-radius:${r}px;" />`;
  }

  function plainMarkdown(value) {
    return String(value || "")
      .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
      .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
      .replace(/`([^`]*)`/g, "$1")
      .replace(/^\s{0,3}#{1,6}\s+/gm, "")
      .replace(/^\s{0,3}>\s?/gm, "")
      .replace(/^\s*:::[^\n]*/gm, "")
      .replace(/\*\*|__|==|\+\+|~~/g, "")
      .replace(/[*_~]/g, "");
  }

  function compact(value) {
    return String(value || "").replace(/\s+/g, "");
  }

  function locateBlocks(source) {
    const blocks = [];
    let i = 0;
    while (i < source.length) {
      while (i < source.length && source[i] === "\n") i += 1;
      if (i >= source.length) break;
      const start = i;
      const rest = source.slice(i);
      const firstLine = rest.split("\n", 1)[0];
      const trimmed = firstLine.trim();
      let end;
      if (trimmed.startsWith("```")) {
        const close = rest.indexOf("\n```", firstLine.length);
        if (close >= 0) {
          const lineEnd = rest.indexOf("\n", close + 1);
          end = start + (lineEnd >= 0 ? lineEnd : rest.length);
        } else end = source.length;
      } else if (trimmed.startsWith(":::")) {
        const close = rest.indexOf("\n:::", firstLine.length);
        if (close >= 0) {
          const lineEnd = rest.indexOf("\n", close + 1);
          end = start + (lineEnd >= 0 ? lineEnd : rest.length);
        } else end = source.length;
      } else {
        const blank = rest.search(/\n\s*\n/);
        end = blank >= 0 ? start + blank : source.length;
      }
      const raw = source.slice(start, end);
      const kind = trimmed.startsWith("```") ? "code" : trimmed.startsWith(":::") ? "fence" : trimmed.startsWith("![") ? "image" : "text";
      blocks.push({
        start,
        end,
        kind,
        plain: kind === "code" || kind === "image" ? "" : compact(plainMarkdown(raw)),
      });
      i = end;
    }
    return blocks;
  }

  function insertQuoteCardSource(source, quote, dataUrl, occurrence) {
    const text = String(source || "").replace(/\r\n?/g, "\n");
    if (!/^data:image\/png;base64,[a-z0-9+/=]+$/i.test(String(dataUrl || ""))) return text;
    if (dataUrlBytes(dataUrl) > MAX_BYTES) return text;
    const needle = compact(quote);
    if (!needle) return text;
    const image = `![${ALT}](${dataUrl})`;
    const target = Number(occurrence) || 0;
    let seen = 0;
    for (const block of locateBlocks(text)) {
      if (!block.plain || !block.plain.includes(needle)) continue;
      if (seen !== target) {
        seen += 1;
        continue;
      }
      const before = text.slice(0, block.end);
      const after = text.slice(block.end).replace(/^\n+/, "");
      return `${before}\n\n${image}${after ? `\n\n${after}` : ""}`;
    }
    return text;
  }

  root.YoocoQuoteCard = {
    alt: ALT,
    layouts: LAYOUTS,
    fontStack,
    quoteCardPalette,
    layoutQuoteCard,
    paintQuoteCard,
    quoteCardCopyImg,
    insertQuoteCardSource,
    plainMarkdown,
    compact,
  };
})(globalThis);
