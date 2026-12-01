"use client";

import { useMemo, useState } from "react";
import { CHANGELOG, type ChangelogArea, type ChangelogEntry } from "@/lib/changelog";

const AREA_LABEL: Record<ChangelogArea, string> = {
  studio: "工作台",
  home: "首页",
  theme: "主题",
};

const AREA_ORDER: ChangelogArea[] = ["studio", "home", "theme"];

function formatFull(date: string) {
  const [year, month, day] = date.split("-");
  return `${year} 年 ${Number(month)} 月 ${Number(day)} 日`;
}

function formatMonth(monthKey: string) {
  const [year, month] = monthKey.split("-");
  return `${year}年${Number(month)}月`;
}

function formatDay(date: string) {
  const [, month, day] = date.split("-");
  return `${Number(month)}月${Number(day)}日`;
}

function groupByMonth(entries: ChangelogEntry[]) {
  const groups: { key: string; entries: ChangelogEntry[] }[] = [];
  for (const entry of entries) {
    const key = entry.date.slice(0, 7);
    const last = groups[groups.length - 1];
    if (last?.key === key) last.entries.push(entry);
    else groups.push({ key, entries: [entry] });
  }
  return groups;
}

export function ChangelogBoard() {
  const [area, setArea] = useState<"all" | ChangelogArea>("all");
  const tags = AREA_ORDER.filter((id) => CHANGELOG.some((entry) => entry.areas.includes(id)));
  const visible = useMemo(
    () => (area === "all" ? CHANGELOG : CHANGELOG.filter((entry) => entry.areas.includes(area))),
    [area],
  );
  const latest = CHANGELOG[0];
  const shownLatest = visible[0];
  const months = groupByMonth(visible);

  return (
    <article className="changelog-page">
      <header className="changelog-hero">
        <h1>
          Yooco 最近更新了
          <br />
          什么？
        </h1>
        <p>
          更新于 {formatFull(latest.date)}。记录工作台、首页、主题等变化，按日期从新到旧。
        </p>
      </header>

      <div className="changelog-tools" role="group" aria-label="按页面筛选">
        <button type="button" aria-pressed={area === "all"} className="changelog-tag" onClick={() => setArea("all")}>
          全部
        </button>
        {tags.map((id) => (
          <button
            key={id}
            type="button"
            aria-pressed={area === id}
            className="changelog-tag"
            onClick={() => setArea(id)}
          >
            {AREA_LABEL[id]}
          </button>
        ))}
      </div>

      <p className="changelog-summary">
        最近一条是 {formatFull(shownLatest.date)} · 共 {visible.length} 条。
      </p>

      <div className="changelog-timeline">
        {months.map((month) => (
          <section className="changelog-month" key={month.key}>
            <div className="changelog-month-mark">
              <h2>{formatMonth(month.key)}</h2>
              <p>{month.entries.length} 条</p>
            </div>
            <div className="changelog-month-entries">
              {month.entries.map((entry) => (
                <article className="changelog-entry" key={entry.date + entry.title}>
                  <time dateTime={entry.date}>{formatDay(entry.date)}</time>
                  <div>
                    <h3>{entry.title}</h3>
                    <ul>
                      {entry.points.map((point) => (
                        <li key={point}>{point}</li>
                      ))}
                    </ul>
                  </div>
                </article>
              ))}
            </div>
          </section>
        ))}
      </div>
    </article>
  );
}
