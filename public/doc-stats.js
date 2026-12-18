// 工作台文章纸面下面的文档统计。只给作者看，不写进正文，也不进复制稿。
(function (root) {
  const READ_WORDS_PER_MINUTE = 400;

  function readableArticleText(source) {
    let text = String(source || "").replace(/\r\n?/g, "\n");
    text = text.replace(/```[^\n]*\n([\s\S]*?)```/g, "$1");
    text = text.replace(/!\[[^\]]*\]\([^)]*\)/g, "");
    text = text.replace(/\[([^\]]+)\]\([^)]*\)/g, "$1");
    text = text.replace(/^:::\s*\S*(?:\s+(.*))?$/gm, (_, title) => title || "");
    text = text.replace(/^:::\s*$/gm, "");
    text = text.replace(/^#{1,6}\s+/gm, "");
    text = text.replace(/^>\s?/gm, "");
    text = text.replace(/^\s*(?:[-*+]|\d+\.)\s+/gm, "");
    text = text.replace(/^\s*\|?(?:\s*:?-{3,}:?\s*\|)+\s*:?-{3,}:?\s*\|?\s*$/gm, "");
    text = text.replace(/\|/g, " ");
    text = text.replace(/==([^=]+)==/g, "$1");
    text = text.replace(/\*\*([^*]+)\*\*/g, "$1");
    text = text.replace(/~~([^~]+)~~/g, "$1");
    text = text.replace(/\+\+([^+]+)\+\+/g, "$1");
    text = text.replace(/~([^~\n]+)~/g, "$1");
    text = text.replace(/`([^`]+)`/g, "$1");
    text = text.replace(/[*_`]/g, "");
    return text.replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
  }

  function countWords(text) {
    let words = 0;
    let inLatin = false;
    for (const char of Array.from(String(text || ""))) {
      if (/\p{Script=Han}/u.test(char)) {
        words += 1;
        inLatin = false;
      } else if (/[A-Za-z0-9]/.test(char)) {
        if (!inLatin) words += 1;
        inLatin = true;
      } else {
        inLatin = false;
      }
    }
    return words;
  }

  function countCharacters(text) {
    return Array.from(String(text || "").replace(/\n/g, "")).length;
  }

  function formatReadingTime(words) {
    const count = Number(words) || 0;
    if (count <= 0) return "0秒";
    const totalSeconds = Math.max(1, Math.round((count / READ_WORDS_PER_MINUTE) * 60));
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    if (!minutes) return `${seconds}秒`;
    if (!seconds) return `${minutes}分`;
    return `${minutes}分${seconds}秒`;
  }

  function countDocumentStats(source) {
    const text = readableArticleText(source);
    const words = countWords(text);
    return {
      words,
      characters: countCharacters(text),
      readingTime: formatReadingTime(words),
      text,
    };
  }

  function currentReadableText(doc) {
    const input = doc.querySelector("#articleInput");
    return readableArticleText(input ? input.value : "");
  }

  function paintStats(doc, stats) {
    const words = doc.querySelector("#docStatWords");
    const characters = doc.querySelector("#docStatCharacters");
    const reading = doc.querySelector("#docStatReading");
    if (words) words.textContent = String(stats.words);
    if (characters) characters.textContent = String(stats.characters);
    if (reading) reading.textContent = stats.readingTime;
  }

  function refreshDocStats(doc = document) {
    const text = currentReadableText(doc);
    const words = countWords(text);
    const stats = {
      words,
      characters: countCharacters(text),
      readingTime: formatReadingTime(words),
    };
    paintStats(doc, stats);
    return stats;
  }

  function mountDocStats(doc = document) {
    const panel = doc.querySelector("#docStats");
    if (!panel) return null;
    let timer = 0;
    const schedule = () => {
      refreshDocStats(doc);
      root.clearTimeout(timer);
      timer = root.setTimeout(() => refreshDocStats(doc), 240);
    };
    ["#articleInput", "#articleBody", "#articleTitle"].forEach((selector) => {
      doc.querySelector(selector)?.addEventListener("input", schedule);
    });
    doc.querySelector("#sourceViewTab")?.addEventListener("click", schedule);
    doc.querySelector("#resultViewTab")?.addEventListener("click", schedule);
    doc.querySelector("#sampleTryButton")?.addEventListener("click", schedule);
    doc.querySelector("#resetButton")?.addEventListener("click", schedule);
    const observe = (node) => {
      if (!node || typeof MutationObserver === "undefined") return;
      const observer = new MutationObserver(schedule);
      observer.observe(node, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ["hidden"] });
    };
    observe(doc.querySelector("#articleBody"));
    observe(doc.querySelector("#articleTitle"));
    observe(doc.querySelector("#sourcePanel"));
    observe(doc.querySelector("#previewStage"));
    refreshDocStats(doc);
    return { refresh: () => refreshDocStats(doc) };
  }

  root.YoocoDocStats = {
    readableArticleText,
    countWords,
    countCharacters,
    formatReadingTime,
    countDocumentStats,
    currentReadableText,
    refreshDocStats,
    mountDocStats,
    READ_WORDS_PER_MINUTE,
  };

  if (typeof document !== "undefined" && document.querySelector("#docStats")) {
    const start = () => mountDocStats(document);
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
    else start();
  }
})(globalThis);
