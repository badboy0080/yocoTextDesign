// 复制到公众号时，图片地址怎么处理。
// 预览仍可显示 data 图。复制稿不把 data、blob、本机地址写进 img src。
(function (root) {
  function httpHost(url) {
    const match = String(url || "").match(/^https?:\/\/([^/?#]+)/i);
    if (!match) return "";
    let host = match[1];
    if (host.startsWith("[")) {
      const end = host.indexOf("]");
      host = end >= 0 ? host.slice(1, end) : host;
    } else {
      host = host.replace(/:\d+$/, "");
    }
    return host.toLowerCase();
  }

  function classifyCopyImage(url) {
    const raw = String(url || "").trim();
    if (!raw) return "empty";
    if (/^blob:/i.test(raw)) return "local";
    if (/^data:/i.test(raw)) return "local";
    if (/^https?:\/\//i.test(raw)) {
      const host = httpHost(raw);
      if (!host || host === "localhost" || host === "127.0.0.1" || host === "::1" || host.endsWith(".local")) return "local";
      return "remote";
    }
    return "local";
  }

  function decodeAttr(value) {
    return String(value || "")
      .replace(/&amp;/g, "&")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&quot;/g, "\"")
      .replace(/&#39;/g, "'");
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (character) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
    }[character]));
  }

  function localImagePlaceholder(alt) {
    const label = String(alt || "").replace(/\s+/g, " ").trim();
    const text = label && label !== "文章配图"
      ? `（${label}）请在公众号里上传这张原图`
      : "请在公众号里上传这张原图";
    return `<p style="margin:12px 0;padding:0;color:inherit;font-size:13px;line-height:1.6;text-align:center;">${escapeHtml(text)}</p>`;
  }

  function rewriteCopyHtmlImages(html) {
    let localCount = 0;
    let next = String(html || "").replace(/<img\b([^>]*?)\/?\s*>/gi, (full, attrs) => {
      const srcMatch = attrs.match(/\ssrc\s*=\s*"([^"]*)"/i) || attrs.match(/\ssrc\s*=\s*'([^']*)'/i);
      if (!srcMatch) return full;
      const src = decodeAttr(srcMatch[1]);
      if (classifyCopyImage(src) === "remote") return full;
      localCount += 1;
      const altMatch = attrs.match(/\salt\s*=\s*"([^"]*)"/i) || attrs.match(/\salt\s*=\s*'([^']*)'/i);
      return localImagePlaceholder(altMatch ? decodeAttr(altMatch[1]) : "");
    });
    if (/data:image\/|blob:/i.test(next)) {
      next = next.replace(/data:image\/[a-z0-9.+-]+;base64,[a-z0-9+/=\s]+/gi, "").replace(/blob:[^\s"'<>]+/gi, "");
    }
    return { html: next, localCount };
  }

  function scrubCopyPlain(text) {
    return String(text || "")
      .replace(/!\[([^\]]*)\]\((?:data:[^)\s]+|blob:[^)\s]+)\)/gi, (_, alt) => {
        const label = String(alt || "").replace(/\s+/g, " ").trim();
        return label ? `（图片：${label}）` : "（本机图片）";
      })
      .replace(/data:image\/[a-z0-9.+-]+;base64,[a-z0-9+/=\s]+/gi, "（本机图片）")
      .replace(/blob:[^\s]+/gi, "（本机图片）");
  }

  function plainImageLine(url, alt) {
    if (classifyCopyImage(url) === "remote") return [alt || "文章配图", url].filter(Boolean).join(" ");
    const label = String(alt || "").replace(/\s+/g, " ").trim();
    return label ? `（图片：${label}）` : "（本机图片）";
  }

  // marked 是把某一块换成 token 之后的全文。图片插在这一块后面。
  function insertMarkdownBeside(full, marked, token, markdown) {
    const source = String(full || "");
    const probe = String(marked || "");
    const needle = String(token || "");
    const at = needle ? probe.indexOf(needle) : -1;
    if (at < 0) return "";
    const head = probe.slice(0, at);
    const tail = probe.slice(at + needle.length);
    if (!source.startsWith(head) || !source.endsWith(tail)) return "";
    const image = String(markdown || "").trim();
    if (!image) return source;
    if (head.length + tail.length > source.length) {
      const left = head.replace(/\n+$/g, "");
      const right = tail.replace(/^\n+/g, "");
      return [left, image, right].filter(Boolean).join("\n\n");
    }
    const host = source.slice(head.length, source.length - tail.length);
    return `${head}${host}\n\n${image}${tail}`.replace(/\n{3,}/g, "\n\n").trim();
  }

  root.YoocoCopyImage = {
    classifyCopyImage,
    rewriteCopyHtmlImages,
    scrubCopyPlain,
    plainImageLine,
    insertMarkdownBeside,
    localImagePlaceholder,
  };
})(globalThis);
