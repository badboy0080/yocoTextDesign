"use client";

import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, MoveHorizontal, Expand, X } from "lucide-react";
import {
  HERO_SPECIMEN,
  SECTION_SPECIMENS,
  SHELF_SPECIMENS,
  type Specimen,
} from "@/lib/home-specimens";
import { HomeFlipBook } from "@/components/home-flip-book";
import { shiftStyle, useBookTilt } from "@/components/home-parallax";
import { PlatePage, SpecimenSheet } from "@/components/home-sheet";

function Spread({ specimen, tilt, roomy }: { specimen: Specimen; tilt?: boolean; roomy?: boolean }) {
  const tiltRef = useRef<HTMLDivElement>(null);
  useBookTilt(tiltRef, Boolean(tilt));
  const plate = specimen.plate;
  return (
    <div className={roomy ? "bk-book is-roomy" : "bk-book"} key={specimen.id}>
      <div className="bk-book-tilt" ref={tiltRef}>
        <div className="bk-volume">
          {tilt && <div className="bk-ribbon" aria-hidden="true" />}
          <div className="bk-spread">
            {plate ? <PlatePage plate={plate} /> : null}
            <div className="bk-leaf">
              <SpecimenSheet specimen={specimen} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function HeroBook() {
  const reader = useRef<HTMLDialogElement>(null);
  return (
    <>
      <Spread specimen={HERO_SPECIMEN} tilt />
      <div className="bk-caption">
        <span>《红楼梦》 · {HERO_SPECIMEN.theme.label}</span>
        <span className="bk-grab"><MoveHorizontal size={16} />拖动书本</span>
        <button type="button" onClick={() => reader.current?.showModal()}><Expand size={14} />放大</button>
      </div>
      <dialog className="bk-dialog" ref={reader} aria-label="红楼梦样稿">
        <form method="dialog"><button type="submit" aria-label="关闭样稿"><X size={20} /></button></form>
        <SpecimenSheet specimen={HERO_SPECIMEN} />
      </dialog>
    </>
  );
}

function SampleIndex() {
  const [active, setActive] = useState(0);
  const current = SECTION_SPECIMENS[active];
  return (
    <section className="bk-index" id="piece-01" data-parallax aria-labelledby="bk-index-title">
      <div className="bk-index-menu bk-shift" style={shiftStyle(-45)}>
        <h2 id="bk-index-title">排版选集</h2>
        {SECTION_SPECIMENS.map((item, i) => (
          <button key={item.id} type="button" aria-pressed={i === active}
            aria-controls="bk-index-sample" onClick={() => setActive(i)}>
            <span>0{i+1}</span>{item.work}<small>{item.theme.label}</small>
          </button>
        ))}
      </div>
      <div id="bk-index-sample" className="bk-shift" style={shiftStyle(55)}>
        {current.plate ? <Spread specimen={current} /> : (
          <div className="bk-paper" key={current.id}><SpecimenSheet specimen={current} /></div>
        )}
      </div>
    </section>
  );
}

function OpenReading({ specimen, onClose }: { specimen: Specimen; onClose: () => void }) {
  const [large, setLarge] = useState(false);
  return (
    <article className={large ? "bk-open is-large" : "bk-open"} id="opened-book">
      <Spread specimen={specimen} roomy />
      <div className="bk-open-copy">
        <p className="bk-num">{specimen.theme.label}</p>
        <h3>{specimen.work}</h3>
        <p className="bk-open-author">{specimen.author}</p>
        <p>{specimen.note}</p>
        <p className="bk-open-meta">{specimen.credit}</p>
        <div className="bk-open-actions">
          <button type="button" className="ol-primary" aria-pressed={large} onClick={() => setLarge(!large)}>{large ? "还原" : "放大阅读"}</button>
          <button type="button" className="ol-secondary" onClick={onClose}>回到书架</button>
        </div>
      </div>
    </article>
  );
}

export function HomeShowcase() {
  const books = SHELF_SPECIMENS;
  const [index, setIndex] = useState(0);
  const [opened, setOpened] = useState<string | null>(null);
  const [flip, setFlip] = useState<0 | 1 | -1>(0);
  const count = books.length;
  const openedBook = books.find((book) => book.id === opened) ?? null;

  function commit(step: number) {
    const next = (index + step + count) % count;
    setIndex(next);
    setOpened((current) => (current ? books[next].id : null));
  }

  function turn(step: 1 | -1) {
    if (flip !== 0) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (opened || reduce) {
      commit(step);
      return;
    }
    setFlip(step);
  }

  function finishFlip() {
    const step = flip;
    if (!step) return;
    setIndex((current) => (current + step + count) % count);
    setFlip(0);
  }

  function openBook(book: Specimen) {
    setOpened(book.id);
    const order = books.findIndex((item) => item.id === book.id);
    if (order >= 0) setIndex(order);
    window.requestAnimationFrame(() => {
      document.getElementById("opened-book")?.scrollIntoView({ block: "start", behavior: "auto" });
    });
  }

  return (
    <>
      <section className={openedBook ? "bk-shelf is-reading" : "bk-shelf"} data-parallax id="theme-shelf" aria-labelledby="home-shelf-title">
        <div className="bk-shelf-head bk-shift" style={shiftStyle(-30)}>
          <div>
            <h2 id="home-shelf-title">主题书架</h2>
            <p aria-live="polite">{books[index].work} · {books[index].theme.label}</p>
          </div>
          <div className="bk-shelf-nav">
            <button type="button" aria-label="往前翻一页" onClick={() => turn(-1)} disabled={flip !== 0}><ArrowLeft size={19} /></button>
            <span className="bk-flip-count">{index + 1} / {count}</span>
            <button type="button" aria-label="往后翻一页" onClick={() => turn(1)} disabled={flip !== 0}><ArrowRight size={19} /></button>
          </div>
        </div>
        {!openedBook && <span className="bk-turn-tip"><MoveHorizontal size={18} />左右拖动翻页</span>}
        {openedBook ? null : (
          <HomeFlipBook
            books={books}
            index={index}
            direction={flip}
            onDragTurn={turn}
            onOpen={() => openBook(books[index])}
            onDone={finishFlip}
          />
        )}
        {openedBook ? <OpenReading specimen={openedBook} onClose={() => { setOpened(null); document.getElementById("theme-shelf")?.scrollIntoView({ block: "start" }); }} /> : null}
        <noscript>
          <div className="bk-reads">
            {books.map((book) => (
              <article key={book.id} id={`sheet-${book.id}`} className="bk-read">
                <h3>{book.theme.label} · {book.work}</h3>
                <SpecimenSheet specimen={book} />
              </article>
            ))}
          </div>
        </noscript>
      </section>
      <SampleIndex />
    </>
  );
}
