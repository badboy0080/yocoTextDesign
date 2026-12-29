(function () {
  if (window.__yoocoFeedbackMounted) return;
  if (window.self !== window.top) return;
  if (document.documentElement.classList.contains("studio-embedded")) return;
  window.__yoocoFeedbackMounted = true;

  /* 鼠标离按钮中心不超过这么多像素，眼睛才跟着走。 */
  const FOLLOW_RANGE = 120;
  /* 眼睛按 logo 原尺寸画在 160×128 的气泡里。位移用同一套坐标，大约相当于屏幕上 6 像素。 */
  const EYE_SHIFT = 12;
  /* 挪动超过这么多像素才算拖动，轻轻点一下仍打开反馈面板。 */
  const DRAG_THRESHOLD = 8;
  const EDGE_PAD = 8;
  const POS_KEY = "yooco-feedback-fab-pos";
  const BOUNCE_MIN_MS = 10000;
  const BOUNCE_MAX_MS = 20000;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  const fab = document.createElement("button");
  fab.type = "button";
  fab.className = "yooco-feedback-fab";
  fab.id = "yoocoFeedbackButton";
  fab.setAttribute("aria-label", "反馈");
  fab.setAttribute("aria-haspopup", "dialog");
  fab.setAttribute("aria-expanded", "false");
  fab.draggable = false;
  /* 外形直接用 public/yooco-mark-lime.svg 的气泡路径。眼睛比上一版圆球上的小，比例跟 logo 一样：rx 7.5、ry 14。填色仍是荧光绿，只加同色系渐变。 */
  fab.innerHTML = [
    '<svg class="yooco-feedback-mark" viewBox="0 0 160 128" aria-hidden="true">',
    "<defs>",
    '<linearGradient id="yoocoFeedbackFill" x1="18" y1="8" x2="142" y2="118" gradientUnits="userSpaceOnUse">',
    '<stop offset="0%" stop-color="#f4ff7a"/>',
    '<stop offset="42%" stop-color="#ccff00"/>',
    '<stop offset="100%" stop-color="#9ad400"/>',
    "</linearGradient>",
    "</defs>",
    '<path d="M16 57 C16 24 41 11 78 11 C118 11 143 23 143 57 C143 82 128 101 103 112 C96 115 93 113 96 105 C100 92 90 93 77 94 C39 98 16 84 16 57Z" fill="url(#yoocoFeedbackFill)"/>',
    '<g class="yooco-feedback-eyes" id="yoocoFeedbackEyes" fill="#000">',
    '<ellipse cx="61" cy="57" rx="7.5" ry="14"/>',
    '<ellipse cx="97" cy="57" rx="7.5" ry="14"/>',
    "</g></svg>",
  ].join("");

  const mask = document.createElement("div");
  mask.className = "yooco-feedback-mask";
  mask.hidden = true;

  const panel = document.createElement("form");
  panel.className = "yooco-feedback-panel";
  panel.id = "yoocoFeedbackForm";
  panel.hidden = true;
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-modal", "true");
  panel.setAttribute("aria-labelledby", "yoocoFeedbackTitle");
  panel.innerHTML = [
    '<h2 id="yoocoFeedbackTitle">说说你的想法</h2>',
    '<p class="yooco-feedback-lead">想加的功能，或想加的排版，都可以写。也可以附一张图。</p>',
    '<label for="yoocoFeedbackText">想说的话</label>',
    '<textarea id="yoocoFeedbackText" maxlength="2000" placeholder="例如：希望增加某种排版"></textarea>',
    '<label for="yoocoFeedbackImage">图片（可选）</label>',
    '<div class="yooco-feedback-file">',
    '<input id="yoocoFeedbackImage" class="yooco-feedback-file-input" type="file" accept="image/png,image/jpeg,image/gif,image/webp" />',
    '<button class="yooco-feedback-file-button" id="yoocoFeedbackPick" type="button">选择图片</button>',
    '<span class="yooco-feedback-file-name" id="yoocoFeedbackFileName">还没有选图片</span>',
    "</div>",
    '<p class="yooco-feedback-status" id="yoocoFeedbackStatus" role="status"></p>',
    '<div class="yooco-feedback-actions">',
    '<button class="yooco-feedback-cancel" id="yoocoFeedbackCancel" type="button">取消</button>',
    '<button class="yooco-feedback-submit" id="yoocoFeedbackSubmit" type="submit">提交</button>',
    "</div>",
  ].join("");

  document.body.appendChild(mask);
  document.body.appendChild(panel);
  document.body.appendChild(fab);

  const textEl = panel.querySelector("#yoocoFeedbackText");
  const imageEl = panel.querySelector("#yoocoFeedbackImage");
  const fileNameEl = panel.querySelector("#yoocoFeedbackFileName");
  const statusEl = panel.querySelector("#yoocoFeedbackStatus");
  const submitEl = panel.querySelector("#yoocoFeedbackSubmit");
  const eyesEl = fab.querySelector("#yoocoFeedbackEyes");
  const markEl = fab.querySelector(".yooco-feedback-mark");

  let bounceTimer = 0;
  let dragging = false;
  let dragMoved = false;
  let suppressClick = false;
  let pointerId = null;
  let startX = 0;
  let startY = 0;
  let originLeft = 0;
  let originTop = 0;
  let placed = false;

  function paintFileName() {
    const file = imageEl.files && imageEl.files[0] ? imageEl.files[0] : null;
    fileNameEl.textContent = file ? file.name : "还没有选图片";
  }

  function setOpen(open) {
    panel.hidden = !open;
    mask.hidden = !open;
    fab.setAttribute("aria-expanded", open ? "true" : "false");
    if (open) textEl.focus();
  }

  function setStatus(message) {
    statusEl.textContent = message || "";
  }

  function restEyes() {
    eyesEl.setAttribute("transform", "translate(0 0)");
    fab.dataset.looking = "center";
  }

  function followPointer(event) {
    if (reduceMotion.matches) {
      restEyes();
      return;
    }
    const box = fab.getBoundingClientRect();
    const cx = box.left + box.width / 2;
    const cy = box.top + box.height / 2;
    const dx = event.clientX - cx;
    const dy = event.clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > FOLLOW_RANGE) {
      restEyes();
      return;
    }
    const reach = dist || 1;
    const x = (dx / reach) * EYE_SHIFT;
    const y = (dy / reach) * EYE_SHIFT;
    eyesEl.setAttribute("transform", "translate(" + x.toFixed(2) + " " + y.toFixed(2) + ")");
    if (dx < -8) fab.dataset.looking = "left";
    else if (dx > 8) fab.dataset.looking = "right";
    else fab.dataset.looking = "center";
  }

  function clampPos(left, top) {
    const maxLeft = Math.max(EDGE_PAD, window.innerWidth - fab.offsetWidth - EDGE_PAD);
    const maxTop = Math.max(EDGE_PAD, window.innerHeight - fab.offsetHeight - EDGE_PAD);
    return {
      left: Math.min(Math.max(EDGE_PAD, left), maxLeft),
      top: Math.min(Math.max(EDGE_PAD, top), maxTop),
    };
  }

  function applyPos(left, top) {
    const next = clampPos(left, top);
    fab.style.left = next.left + "px";
    fab.style.top = next.top + "px";
    fab.style.right = "auto";
    fab.style.bottom = "auto";
    placed = true;
    fab.dataset.placed = "1";
    return next;
  }

  function savePos() {
    const box = fab.getBoundingClientRect();
    try {
      localStorage.setItem(POS_KEY, JSON.stringify({ left: box.left, top: box.top }));
    } catch (error) {}
  }

  function restorePos() {
    try {
      const raw = localStorage.getItem(POS_KEY);
      if (!raw) return;
      const pos = JSON.parse(raw);
      if (!pos || typeof pos.left !== "number" || typeof pos.top !== "number") return;
      applyPos(pos.left, pos.top);
    } catch (error) {}
  }

  function stopBounce() {
    fab.classList.remove("is-bouncing");
  }

  function scheduleBounce() {
    window.clearTimeout(bounceTimer);
    bounceTimer = 0;
    if (reduceMotion.matches) return;
    const span = BOUNCE_MAX_MS - BOUNCE_MIN_MS;
    const wait = BOUNCE_MIN_MS + Math.random() * span;
    bounceTimer = window.setTimeout(playBounce, wait);
  }

  function playBounce() {
    bounceTimer = 0;
    if (reduceMotion.matches || dragging || fab.classList.contains("is-dragging")) {
      scheduleBounce();
      return;
    }
    stopBounce();
    void markEl.offsetWidth;
    fab.classList.add("is-bouncing");
  }

  function endDrag(event) {
    if (!dragging) return;
    if (event && pointerId !== null && event.pointerId !== pointerId) return;
    dragging = false;
    fab.classList.remove("is-dragging");
    if (pointerId !== null) {
      try { fab.releasePointerCapture(pointerId); } catch (error) {}
    }
    pointerId = null;
    if (dragMoved) {
      suppressClick = true;
      savePos();
    }
    dragMoved = false;
    scheduleBounce();
  }

  restEyes();
  restorePos();
  window.addEventListener("pointermove", followPointer, { passive: true });
  document.documentElement.addEventListener("pointerleave", restEyes);
  reduceMotion.addEventListener("change", function () {
    if (reduceMotion.matches) {
      restEyes();
      stopBounce();
      window.clearTimeout(bounceTimer);
      bounceTimer = 0;
      return;
    }
    scheduleBounce();
  });
  markEl.addEventListener("animationend", function (event) {
    if (event.animationName !== "yooco-feedback-q-bounce") return;
    stopBounce();
    scheduleBounce();
  });
  window.addEventListener("resize", function () {
    if (!placed) return;
    const box = fab.getBoundingClientRect();
    applyPos(box.left, box.top);
    savePos();
  });

  fab.addEventListener("pointerdown", function (event) {
    if (event.button !== 0 && event.pointerType === "mouse") return;
    dragging = true;
    dragMoved = false;
    suppressClick = false;
    pointerId = event.pointerId;
    startX = event.clientX;
    startY = event.clientY;
    const box = fab.getBoundingClientRect();
    originLeft = box.left;
    originTop = box.top;
    stopBounce();
    window.clearTimeout(bounceTimer);
    bounceTimer = 0;
    try { fab.setPointerCapture(event.pointerId); } catch (error) {}
  });
  fab.addEventListener("pointermove", function (event) {
    if (!dragging || event.pointerId !== pointerId) return;
    const dx = event.clientX - startX;
    const dy = event.clientY - startY;
    if (!dragMoved && Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
    if (!dragMoved) {
      dragMoved = true;
      fab.classList.add("is-dragging");
    }
    event.preventDefault();
    applyPos(originLeft + dx, originTop + dy);
  });
  fab.addEventListener("pointerup", endDrag);
  fab.addEventListener("pointercancel", endDrag);

  fab.addEventListener("click", function (event) {
    if (suppressClick) {
      event.preventDefault();
      event.stopPropagation();
      suppressClick = false;
      return;
    }
    setOpen(panel.hidden);
    if (!panel.hidden) setStatus("");
  });
  panel.querySelector("#yoocoFeedbackPick").addEventListener("click", function () {
    imageEl.click();
  });
  imageEl.addEventListener("change", paintFileName);
  mask.addEventListener("click", function () { setOpen(false); });
  panel.querySelector("#yoocoFeedbackCancel").addEventListener("click", function () { setOpen(false); });
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && !panel.hidden) setOpen(false);
  });

  panel.addEventListener("submit", async function (event) {
    event.preventDefault();
    const text = String(textEl.value || "").trim();
    const file = imageEl.files && imageEl.files[0] ? imageEl.files[0] : null;
    if (!text && !file) {
      setStatus("请写一点文字，或上传一张图片。");
      return;
    }
    submitEl.disabled = true;
    setStatus("正在提交…");
    try {
      const body = new FormData();
      body.set("text", text);
      body.set("page", location.pathname + location.search);
      if (file) body.set("image", file);
      const response = await fetch("/api/feedback", { method: "POST", body: body });
      const payload = await response.json().catch(function () { return null; });
      if (!response.ok || !payload || payload.ok !== true) {
        setStatus((payload && payload.error && payload.error.message) || "这次没提交上，请稍后再试。");
        return;
      }
      textEl.value = "";
      imageEl.value = "";
      paintFileName();
      setStatus("收到了，谢谢。");
      panel.dataset.submitted = "1";
    } catch (error) {
      setStatus("网络异常，请再试一次。");
    } finally {
      submitEl.disabled = false;
    }
  });

  scheduleBounce();
})();
