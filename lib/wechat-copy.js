/**
 * 工作台「复制排版」在浏览器里用 buildCopyHtml 拼公众号稿。
 * 这里把同一份脚本跑起来，MCP 不再另写一套 HTML。
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";
import { applyEmojiTheme, isEmojiRuleLine } from "../public/emoji-theme.js";
import { groundAiDocument } from "../public/ground-title.js";
import { restoreSourceMedia } from "../public/source-media.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (relative) => readFileSync(path.join(root, relative), "utf8");

function element() {
  const node = {
    style: { setProperty() {}, getPropertyValue() { return ""; } },
    dataset: {},
    classList: {
      add() {},
      remove() {},
      contains() { return false; },
      toggle(_name, force) { return Boolean(force); },
    },
    children: [],
    childNodes: [],
    hidden: false,
    textContent: "",
    innerHTML: "",
    value: "",
    checked: false,
    disabled: false,
    type: "",
    tagName: "DIV",
    id: "",
    className: "",
    parentElement: null,
    parentNode: null,
    addEventListener() {},
    removeEventListener() {},
    setAttribute() {},
    getAttribute() { return null; },
    removeAttribute() {},
    appendChild(child) { return child; },
    append() {},
    remove() {},
    replaceChildren() {},
    querySelector() { return element(); },
    querySelectorAll() { return []; },
    closest() { return null; },
    contains() { return false; },
    getBoundingClientRect() {
      return { top: 0, left: 0, right: 0, bottom: 0, width: 0, height: 0 };
    },
    focus() {},
    click() {},
    setSelectionRange() {},
  };
  return node;
}

function storage() {
  const memory = new Map();
  return {
    getItem(key) { return memory.has(key) ? memory.get(key) : null; },
    setItem(key, value) { memory.set(String(key), String(value)); },
    removeItem(key) { memory.delete(key); },
    clear() { memory.clear(); },
  };
}

function createSandbox() {
  const localStorage = storage();
  const sandbox = {
    console,
    setTimeout,
    clearTimeout,
    setInterval,
    clearInterval,
    queueMicrotask,
    URL,
    URLSearchParams,
    Intl,
    localStorage,
    sessionStorage: storage(),
    navigator: { userAgent: "node", clipboard: { writeText: async () => {} } },
    location: {
      href: "https://www.yoooco.com/studio.html",
      origin: "https://www.yoooco.com",
      assign() {},
      replace() {},
      reload() {},
    },
    innerWidth: 1280,
    innerHeight: 800,
    scrollY: 0,
    devicePixelRatio: 1,
    pageXOffset: 0,
    pageYOffset: 0,
    applyEmojiTheme,
    isEmojiRuleLine,
  };
  sandbox.globalThis = sandbox;
  sandbox.window = sandbox;
  sandbox.self = sandbox;
  sandbox.top = sandbox;
  sandbox.parent = sandbox;
  sandbox.addEventListener = () => {};
  sandbox.removeEventListener = () => {};
  sandbox.localStorage = localStorage;
  sandbox.document = {
    body: element(),
    documentElement: element(),
    activeElement: null,
    addEventListener() {},
    removeEventListener() {},
    createElement() { return element(); },
    createRange() {
      return { selectNodeContents() {}, setStart() {}, setEnd() {}, collapse() {} };
    },
    querySelector() { return element(); },
    querySelectorAll() { return []; },
    getElementById() { return element(); },
  };
  sandbox.matchMedia = () => ({
    matches: false,
    addEventListener() {},
    removeEventListener() {},
    addListener() {},
    removeListener() {},
  });
  sandbox.getSelection = () => ({
    removeAllRanges() {},
    addRange() {},
    rangeCount: 0,
    isCollapsed: true,
    toString() { return ""; },
  });
  sandbox.getComputedStyle = () => ({ getPropertyValue() { return ""; } });
  sandbox.requestAnimationFrame = () => 0;
  sandbox.cancelAnimationFrame = () => {};
  sandbox.CSS = { escape(value) { return String(value); } };
  sandbox.fetch = async () => ({
    ok: false,
    status: 401,
    json: async () => ({}),
    text: async () => "",
    headers: { get() { return null; } },
  });
  sandbox.Element = class Element {};
  sandbox.HTMLElement = class HTMLElement {};
  sandbox.Node = class Node {};
  return sandbox;
}

const BRIDGE = `
function resetStudioLook() {
  currentMood = DEFAULT_MOOD;
  currentSkin = DEFAULT_SKIN;
  styleTouched = false;
  awaitingContentPick = true;
  articleTitleOverride = "";
  blockTypeOverrides = {};
  blockStyleOverrides = {};
  Object.assign(state, buildSkinState(DEFAULT_SKIN));
  state.theme = "classic";
  state.vibe = "default";
  state.articleType = "auto";
  articleSource = "";
  if (articleInput) articleInput.value = "";
}

function useSelectedTheme(themeId) {
  const vibe = state.vibe;
  if (themeId === "classic") Object.assign(state, buildSkinState(currentSkin));
  else Object.assign(state, buildThemeState(themeId));
  restoreVibeAfterTheme(vibe);
  styleTouched = true;
}

function emptyCopyError() {
  const error = new Error("DeepSeek 没有返回可编辑的文章内容，请重试。");
  error.code = "DEEPSEEK_FORMAT";
  error.status = 502;
  return error;
}

function renderWorkbenchCopy(input) {
  resetStudioLook();
  const assignment = input.assignment && input.assignment.mode === "fixed" ? input.assignment : { mode: "choose" };
  if (assignment.mode === "fixed" && assignment.theme) useSelectedTheme(assignment.theme);
  const markdown = structuredDocumentToMarkdown(input.article);
  const params = input.template && input.template.params ? input.template.params : {};
  const aiParams = normalizeTemplateParams(params);
  applyAiLook(aiParams, assignment);
  if (!String(markdown || "").trim()) throw emptyCopyError();
  articleSource = markdown;
  if (articleInput) articleInput.value = markdown;
  const html = buildCopyHtml();
  if (!String(html || "").includes("<section") || !html.includes("background-color:")) throw emptyCopyError();
  return { html, themeId: state.theme || "classic" };
}

globalThis.renderWorkbenchCopy = renderWorkbenchCopy;
`;

function bootStudio() {
  const sandbox = createSandbox();
  vm.createContext(sandbox);
  const run = (filename, code) => {
    vm.runInContext(code, sandbox, { filename });
  };
  run("typeset-polish.js", read("public/typeset-polish.js"));
  run("slash-cards.js", read("public/slash-cards.js"));
  run("block-style.js", read("public/block-style.js"));
  const appSource = read("public/app.js");
  const cut = appSource.indexOf("\nsetupBlockStyleUi();");
  const copyMark = "function buildCopyHtml()";
  if (cut < 0 || !appSource.includes(copyMark) || appSource.indexOf(copyMark) > cut) {
    throw new Error("工作台复制函数不在共享范围内");
  }
  run("studio-copy.js", `${read("public/themes.js")}\n${appSource.slice(0, cut)}\n${BRIDGE}`);
  if (typeof sandbox.renderWorkbenchCopy !== "function") {
    throw new Error("工作台复制函数没有挂上");
  }
  return sandbox;
}

let studio;

function studioApi() {
  if (!studio) studio = bootStudio();
  return studio;
}

export function buildWorkbenchCopyHtml({ document, template, assignment, source } = {}) {
  const text = String(source || "");
  const article = restoreSourceMedia(groundAiDocument(document, text), text);
  return studioApi().renderWorkbenchCopy({
    article,
    template: template || {},
    assignment: assignment || { mode: "choose" },
    source: text,
  });
}
