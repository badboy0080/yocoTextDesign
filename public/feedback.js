(function () {
  if (window.__yoocoFeedbackMounted) return;
  if (window.self !== window.top) return;
  if (document.documentElement.classList.contains("studio-embedded")) return;
  window.__yoocoFeedbackMounted = true;

  /* 鼠标离按钮中心不超过这么多像素，眼睛才跟着走。按钮大约 64px，这个范围大约再往外一圈。 */
  const FOLLOW_RANGE = 120;
  const EYE_SHIFT = 8;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  const fab = document.createElement("button");
  fab.type = "button";
  fab.className = "yooco-feedback-fab";
  fab.id = "yoocoFeedbackButton";
  fab.setAttribute("aria-label", "反馈");
  fab.setAttribute("aria-haspopup", "dialog");
  fab.setAttribute("aria-expanded", "false");
  fab.innerHTML = [
    '<svg class="yooco-feedback-orb" viewBox="0 0 64 64" aria-hidden="true">',
    "<defs>",
    '<radialGradient id="yoocoFeedbackGlow" cx="36%" cy="40%" r="58%">',
    '<stop offset="0%" stop-color="#e8f56c"/>',
    '<stop offset="36%" stop-color="#9aee96"/>',
    '<stop offset="68%" stop-color="#4fd4d8"/>',
    '<stop offset="100%" stop-color="#c5f7ee"/>',
    "</radialGradient>",
    '<filter id="yoocoFeedbackSoft" x="-45%" y="-45%" width="190%" height="190%">',
    '<feGaussianBlur stdDeviation="1.35"/>',
    "</filter>",
    "</defs>",
    '<circle cx="32" cy="32" r="24" fill="url(#yoocoFeedbackGlow)" filter="url(#yoocoFeedbackSoft)"/>',
    '<g class="yooco-feedback-eyes" id="yoocoFeedbackEyes">',
    '<ellipse cx="25.4" cy="31" rx="4.1" ry="7.8" fill="#0c0c0c"/>',
    '<ellipse cx="38.6" cy="31" rx="4.1" ry="7.8" fill="#0c0c0c"/>',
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

  restEyes();
  window.addEventListener("pointermove", followPointer, { passive: true });
  document.documentElement.addEventListener("pointerleave", restEyes);
  reduceMotion.addEventListener("change", function () {
    if (reduceMotion.matches) restEyes();
  });

  fab.addEventListener("click", function () {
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
})();
