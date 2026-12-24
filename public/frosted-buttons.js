/* 外壳按钮液体跟着指针左右挪。不改文章，也不碰反馈气泡。 */
(function () {
  var SELECTOR = [
    ".ol-primary",
    ".ol-login",
    ".ol-upload",
    ".ol-secondary",
    ".studio-login",
    ".tool-menu-button",
    ".preview-header .copy-button",
    ".preview-empty-try",
    ".preview-header .phone-preview-toggle",
    ".preview-header .preview-tool-button",
    ".preview-footer-files .ghost-button",
    ".account-app.is-obsidian .account-primary-button",
    ".account-app.is-obsidian .account-secondary-button",
    ".account-app.is-obsidian .auth-code-button",
    ".account-app.is-obsidian .account-nav a[href='/login']",
    ".work-btn",
    ".ai-button",
  ].join(",");

  var motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  var pending = 0;
  var active = null;

  function buttonFrom(node) {
    return node && node.closest ? node.closest(SELECTOR) : null;
  }

  function clearDrift(button) {
    if (button) button.style.removeProperty("--liquid-drift");
  }

  function onMove(event) {
    if (motion.matches) return;
    var button = buttonFrom(event.target);
    if (!button || button.disabled) return;
    if (active && active !== button) clearDrift(active);
    active = button;
    cancelAnimationFrame(pending);
    pending = requestAnimationFrame(function () {
      var rect = button.getBoundingClientRect();
      if (!rect.width) return;
      var dx = (event.clientX - rect.left) / rect.width - 0.5;
      button.style.setProperty("--liquid-drift", dx * 22 + "%");
    });
  }

  function onOut(event) {
    var button = buttonFrom(event.target);
    if (!button) return;
    if (event.relatedTarget && button.contains(event.relatedTarget)) return;
    cancelAnimationFrame(pending);
    clearDrift(button);
    if (active === button) active = null;
  }

  document.addEventListener("pointermove", onMove, { passive: true });
  document.addEventListener("pointerout", onOut, { passive: true });
})();
