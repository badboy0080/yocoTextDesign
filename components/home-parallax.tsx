"use client";

import { useEffect, type CSSProperties, type RefObject } from "react";

export function shiftStyle(depth: number): CSSProperties {
  return { "--depth": depth } as CSSProperties;
}

const clamp = (value: number, limit = 1) => Math.max(-limit, Math.min(limit, value));

export function useHomeParallax() {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>(".ol-home");
    if (!root) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const layers = Array.from(root.querySelectorAll<HTMLElement>("[data-parallax]"));
    const depth = root.querySelector<HTMLElement>(".ol-depth");
    const form = root.querySelector<HTMLElement>("#home-trial-form");
    const dock = root.querySelector<HTMLElement>(".ol-dock");
    let frame = 0;

    const draw = () => {
      frame = 0;
      const height = window.innerHeight || 1;
      const positions = layers.map(node => node.getBoundingClientRect());
      const pastForm = form && form.getBoundingClientRect().bottom < 0;
      dock?.classList.toggle("is-visible", Boolean(pastForm) || !!dock?.contains(document.activeElement));
      if (reduce.matches) return;
      depth?.style.setProperty("--scroll", String(Math.min(height, Math.max(0, window.scrollY))));
      layers.forEach((node, i) => {
        const rect = positions[i];
        // 首屏离开时收回位移，让书页说明留在首屏分隔线内。
        const progress = i === 0
          ? .44 * Math.sin(Math.PI * clamp(window.scrollY / rect.height))
          : clamp(((height - rect.height) / 2 - rect.top) / height);
        node.style.setProperty("--p", progress.toFixed(4));
      });
    };
    const request = () => {
      if (!frame) frame = window.requestAnimationFrame(draw);
    };
    draw();
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request);
    dock?.addEventListener("focusout", request);
    reduce.addEventListener("change", request);
    const observer = new ResizeObserver(request);
    layers.forEach(node => observer.observe(node));
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", request);
      window.removeEventListener("resize", request);
      dock?.removeEventListener("focusout", request);
      reduce.removeEventListener("change", request);
      window.cancelAnimationFrame(frame);
    };
  }, []);
}

// 拖动用初始书框作为坐标系，避免倾斜后的外接矩形反过来干扰手势。
export function useBookTilt(ref: RefObject<HTMLDivElement | null>, enabled: boolean) {
  useEffect(() => {
    const node = ref.current;
    if (!node || !enabled) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const background = document.querySelector<HTMLElement>(".ol-depth");
    let drag: { id: number; x: number; y: number; width: number } | null = null;
    let x = 0, y = 0, vx = 0, vy = 0, tx = 0, ty = 0;
    let frame = 0, last = 0;
    const spring = (now: number) => {
      frame = 0;
      const dt = Math.max(.25, Math.min(2, (now - last) / 16.67));
      last = now;
      // 按住时快速跟手，释放时留下少量惯性。
      const damping = Math.pow(drag ? 0.29 : 0.63, dt);
      const force = drag ? 0.60 : 0.21;
      vx = vx * damping + (tx - x) * force * (1 - damping);
      vy = vy * damping + (ty - y) * force * (1 - damping);
      x += vx * dt;
      y += vy * dt;
      const settled = Math.max(Math.abs(tx - x), Math.abs(ty - y), Math.abs(vx), Math.abs(vy)) < 0.001;
      if (settled) { x = tx; y = ty; vx = vy = 0; }
      node.style.setProperty("--turn-x", x.toFixed(4));
      node.style.setProperty("--turn-y", y.toFixed(4));
      background?.style.setProperty("--drift", x.toFixed(4));
      if (!settled) frame = requestAnimationFrame(spring);
    };
    function aim(u: number, v: number) {
      tx = clamp(u);
      ty = clamp(v);
      if (!frame) { last = performance.now(); frame = requestAnimationFrame(spring); }
    }
    const down = (event: PointerEvent) => {
      if (reduce.matches || !event.isPrimary || event.button !== 0) return;
      const width = node.parentElement!.getBoundingClientRect().width;
      drag = { id: event.pointerId, x: event.clientX - x * width * 0.4, y: event.clientY - y * width * 0.32, width };
      node.setPointerCapture(event.pointerId);
    };
    const move = (event: PointerEvent) => {
      if (reduce.matches || !event.isPrimary) return;
      if (drag && event.pointerId === drag.id) {
        aim((event.clientX - drag.x) / (drag.width * 0.4), (event.clientY - drag.y) / (drag.width * 0.32));
      } else if (!drag && event.pointerType === "mouse") {
        const rect = node.parentElement!.getBoundingClientRect();
        aim(((event.clientX - rect.left) / rect.width - 0.5) * 0.54,
            ((event.clientY - rect.top) / rect.height - 0.5) * 0.64);
      }
    };
    const release = (event: PointerEvent) => {
      if (drag?.id !== event.pointerId) return;
      drag = null;
      aim(0, 0);
    };
    const leave = () => { if (!drag && !reduce.matches) aim(0, 0); };
    const reset = () => {
      cancelAnimationFrame(frame);
      frame = x = y = vx = vy = tx = ty = 0;
      drag = null;
      node.style.removeProperty("--turn-x");
      node.style.removeProperty("--turn-y");
      background?.style.removeProperty("--drift");
    };
    const controller = new AbortController();
    const options = { signal: controller.signal };
    node.addEventListener("pointerdown", down, options);
    node.addEventListener("pointermove", move, options);
    node.addEventListener("pointerleave", leave, options);
    node.addEventListener("pointerup", release, options);
    node.addEventListener("lostpointercapture", release, options);
    node.addEventListener("pointercancel", release, options);
    reduce.addEventListener("change", reset, options);
    window.addEventListener("blur", reset, options);
    return () => { controller.abort(); reset(); };
  }, [enabled, ref]);
}
