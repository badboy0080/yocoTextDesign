"use client";

import { useLayoutEffect, useRef, useState, type PointerEvent } from "react";
import type { Specimen } from "@/lib/home-specimens";
import { PlatePage, SpecimenSheet } from "@/components/home-sheet";
import "@/app/home-turn.css";

type Step = 1 | -1;
type Grab = {
  id: number;
  startX: number;
  startY: number;
  width: number;
  lastX: number;
  time: number;
  speed: number;
  step: 0 | Step;
  reduced: boolean;
};

// 仅翻页时把一张纸拆成窄条，正面排版、背面画作。相邻窄条沿同一条弧线衔接。
const STRIPS = 8;
function TurningSheet({ front, back }: { front: Specimen; back: Specimen }) {
  return (
    <div className="bk-turn" aria-hidden="true">
      {Array.from({ length: STRIPS }, (_, i) => (
        <div className="bk-strip" key={i} style={{ width: 100 / STRIPS + "%" }}>
          <div className="bk-strip-front">
            <div className="bk-print" style={{ width: STRIPS * 100 + "%", left: -i * 100 + "%" }}>
              {front.plate && <PlatePage plate={front.plate} />}
              <div className="bk-leaf"><SpecimenSheet specimen={front} /></div>
            </div>
          </div>
          <div className="bk-strip-back">
            <div className="bk-print" style={{ width: STRIPS * 100 + "%", right: -i * 100 + "%" }}>
              {back.plate && <PlatePage plate={back.plate} />}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function animateSheet(scene: HTMLElement, step: Step, fraction: number) {
  const page = scene.querySelector<HTMLElement>(".bk-turn");
  if (!page) return;
  const single = window.matchMedia("(max-width: 960px)").matches;
  const turn = step === 1 ? fraction : 1 - fraction;
  const bend = Math.sin(turn * Math.PI);
  const width = page.offsetWidth / STRIPS;
  if (!width) return;
  // 桌面从 53% 宽的文字页转到 47% 宽的画页，窄屏整页竖起即露出下一张。
  const scale = single ? 1 : 1 - turn * 6 / 53;
  scene.style.setProperty("--turn", String(turn));
  scene.style.setProperty("--bend", String(bend));
  let x = 0;
  let z = 0;
  for (let i = 0; i < STRIPS; i++) {
    const strip = page.children[i] as HTMLElement;
    const u = (i + 0.5) / STRIPS;
    const angle = Math.PI * (single ? 0.5 : 1) * turn + (u - 0.5) * bend * (single ? 0.7 : 1.38);
    const dx = Math.cos(angle) * width * scale;
    const dz = Math.sin(angle) * width * scale;
    strip.style.transform = `translate3d(${x}px,0,${z}px) rotateY(${-angle}rad) scaleX(${scale + 0.9 / width})`;
    x += dx;
    z += dz;
  }
}

export function HomeFlipBook({
  books, index, direction, onOpen, onDone, onDragTurn,
}: {
  books: Specimen[];
  index: number;
  direction: 0 | Step;
  onOpen: () => void;
  onDone: () => void;
  onDragTurn: (step: Step) => void;
}) {
  const sceneRef = useRef<HTMLDivElement>(null);
  const grab = useRef<Grab | null>(null);
  const progress = useRef(0);
  const doneRef = useRef(onDone);
  const [preview, setPreview] = useState<0 | Step>(0);
  const [printed, setPrinted] = useState<0 | Step>(0);
  const [returning, setReturning] = useState(false);
  const step = direction || preview;
  const visibleStep = printed === step ? step : 0;
  const current = books[index];
  const neighbor = books[(index + step + books.length) % books.length];
  const left = visibleStep === -1 ? neighbor : current;
  const right = visibleStep === 1 ? neighbor : current;

  useLayoutEffect(() => { doneRef.current = onDone; });
  useLayoutEffect(() => {
    const scene = sceneRef.current;
    if (!scene || !step) return;
    // 新排版的样式表可能晚一两帧加载，期间继续显示原页，防止闪出无样式文字。
    const deadline = performance.now() + 150;
    const waitForPrint = (now: number) => {
      if (now < deadline && scene.querySelector('.bk-turn [data-live="0"]')) {
        request = window.requestAnimationFrame(waitForPrint);
      } else {
        setPrinted(step);
      }
    };
    let request = window.requestAnimationFrame(waitForPrint);
    return () => window.cancelAnimationFrame(request);
  }, [step]);

  useLayoutEffect(() => {
    const scene = sceneRef.current;
    if (!scene || !visibleStep) return;
    const paint = (value: number) => {
      progress.current = value;
      animateSheet(scene, visibleStep, value);
    };
    if (!direction && !returning) {
      paint(progress.current);
      return;
    }
    const from = direction && preview !== direction ? 0 : progress.current;
    const to = direction ? 1 : 0;
    const duration = 160 + Math.abs(to - from) * (direction ? 560 : 320);
    const start = performance.now();
    let request = 0;
    const tick = (now: number) => {
      const t = Math.min(1, Math.max(0, now - start) / duration);
      const ease = from === 0 ? t * t * (3 - 2 * t) : 1 - (1 - t) ** 3;
      paint(from + (to - from) * ease);
      if (t < 1) {
        request = window.requestAnimationFrame(tick);
        return;
      }
      progress.current = 0;
      setReturning(false);
      setPreview(0);
      setPrinted(0);
      if (direction) doneRef.current();
    };
    paint(from);
    request = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(request);
  }, [direction, preview, returning, visibleStep]);

  function begin(event: PointerEvent<HTMLDivElement>) {
    if (step || !event.isPrimary || event.button !== 0 || (event.target as HTMLElement).closest("button")) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    grab.current = {
      id: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      width: event.currentTarget.getBoundingClientRect().width,
      lastX: event.clientX,
      time: event.timeStamp,
      speed: 0,
      step: 0,
      reduced: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    };
  }

  function move(event: PointerEvent<HTMLDivElement>) {
    const drag = grab.current;
    if (!drag || drag.id !== event.pointerId || direction) return;
    const dx = drag.startX - event.clientX;
    if (!drag.step) {
      if (Math.abs(dx) < 6 || Math.abs(dx) <= Math.abs(drag.startY - event.clientY)) return;
      drag.step = dx > 0 ? 1 : -1;
      if (!drag.reduced) setPreview(drag.step);
    }
    const elapsed = event.timeStamp - drag.time;
    if (elapsed > 0) drag.speed = (drag.lastX - event.clientX) * drag.step / elapsed;
    drag.time = event.timeStamp;
    drag.lastX = event.clientX;
    progress.current = Math.max(0, Math.min(1, dx * drag.step / (drag.width * 0.82)));
    if (visibleStep) animateSheet(event.currentTarget, drag.step, progress.current);
  }

  function release(event: PointerEvent<HTMLDivElement>) {
    const drag = grab.current;
    if (!drag || drag.id !== event.pointerId) return;
    grab.current = null;
    if (!drag.step || direction) return;
    const flick = event.timeStamp - drag.time < 90 && drag.speed > 0.56;
    const confirm = event.type === "pointerup" && progress.current > (flick ? 0.09 : 0.42);
    if (drag.reduced || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      progress.current = 0;
      setPreview(0);
      setPrinted(0);
      if (confirm) onDragTurn(drag.step);
      return;
    }
    if (confirm) onDragTurn(drag.step);
    else setReturning(true);
  }

  return (
    <div className="bk-flip-wrap">
      <div className="bk-book">
        <div className="bk-volume">
          <div className="bk-flip-scene" ref={sceneRef} data-step={visibleStep}
            tabIndex={0} role="group" aria-label="主题书架，可拖动书页或用左右方向键翻页"
            onPointerDown={begin} onPointerMove={move} onPointerUp={release}
            onPointerCancel={release} onLostPointerCapture={release}
            onKeyDown={(event) => {
              if (step || event.repeat || event.altKey || event.metaKey || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
              event.preventDefault();
              onDragTurn(event.key === "ArrowLeft" ? -1 : 1);
            }}>
            <div className="bk-spread">
              {left.plate && <PlatePage plate={left.plate} />}
              {books.map(book => (
                <div key={book.id} className="bk-leaf" aria-hidden={book !== right}>
                  {book.plate && <PlatePage plate={book.plate} />}
                  <SpecimenSheet specimen={book} />
                </div>
              ))}
            </div>
            {step !== 0 && <TurningSheet front={step === 1 ? current : neighbor} back={step === 1 ? neighbor : current} />}
            <button type="button" className="bk-flip-open" onClick={onOpen} disabled={step !== 0}>打开</button>
          </div>
        </div>
      </div>
    </div>
  );
}
