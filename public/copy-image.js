// 复制到公众号时，图片地址怎么处理。
// 我们自己存下的图，复制稿写成 https://www.yoooco.com/api/article-images/<编号>。
// data、blob、其它本机地址不能交给公众号下载，复制稿里不留这些地址。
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

  function articleImageId(url) {
    const raw = String(url || "").trim();
    let path = raw;
    if (/^https?:\/\//i.test(raw)) {
      const match = raw.match(/^https?:\/\/[^/?#]+(\/[^?#]*)/i);
      path = match ? match[1] : "";
    }
    const id = path.match(/^\/api\/article-images\/([a-f0-9]{32})$/);
    return id ? id[1] : "";
  }

  function publicArticleImageUrl(url) {
    const id = articleImageId(url);
    return id ? `https://www.yoooco.com/api/article-images/${id}` : "";
  }

  function replaceImgSrc(full, src) {
    if (/\ssrc\s*=\s*"/i.test(full)) return full.replace(/\ssrc\s*=\s*"[^"]*"/i, ` src="${src}"`);
    if (/\ssrc\s*=\s*'/i.test(full)) return full.replace(/\ssrc\s*=\s*'[^']*'/i, ` src="${src}"`);
    return full;
  }

  function rewriteCopyHtmlImages(html) {
    let localCount = 0;
    let next = String(html || "").replace(/<img\b([^>]*?)\/?\s*>/gi, (full, attrs) => {
      const srcMatch = attrs.match(/\ssrc\s*=\s*"([^"]*)"/i) || attrs.match(/\ssrc\s*=\s*'([^']*)'/i);
      if (!srcMatch) return full;
      const src = decodeAttr(srcMatch[1]);
      const published = publicArticleImageUrl(src);
      if (published) return replaceImgSrc(full, published);
      if (classifyCopyImage(src) === "remote") return full;
      localCount += 1;
      return "";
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
    const published = publicArticleImageUrl(url);
    if (published) return [alt || "文章配图", published].filter(Boolean).join(" ");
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
    publicArticleImageUrl,
    rewriteCopyHtmlImages,
    scrubCopyPlain,
    plainImageLine,
    insertMarkdownBeside,
  };
})(globalThis);
