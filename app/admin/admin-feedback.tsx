"use client";

import { useEffect, useState } from "react";

type FeedbackRow = {
  id: string;
  createdAt: string;
  text: string;
  page: string;
  imageId: string;
  imagePath: string;
};

function formatCreated(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value || "—";
  return new Intl.DateTimeFormat("zh-CN", {
    timeZone: "Asia/Shanghai",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function AdminFeedback() {
  const [entries, setEntries] = useState<FeedbackRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/admin/feedback", { signal: controller.signal, headers: { "cache-control": "no-store" } })
      .then(async (response) => ({
        response,
        payload: (await response.json().catch(() => null)) as { ok?: boolean; message?: string; entries?: FeedbackRow[] } | null,
      }))
      .then(({ response, payload }) => {
        if (!response.ok || !payload || payload.ok !== true || !Array.isArray(payload.entries)) {
          setEntries([]);
          setError(payload?.message || "反馈列表读失败。");
          return;
        }
        setEntries(payload.entries);
      })
      .catch((reason: unknown) => {
        if (reason instanceof DOMException && reason.name === "AbortError") return;
        setEntries([]);
        setError("网络异常，请稍后再试。");
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, []);

  return (
    <main className="admin-page">
      <div className="admin-wrap">
        <header className="admin-top">
          <div>
            <p className="admin-kicker">YOOCO / ADMIN</p>
            <h1>用户反馈</h1>
            <p className="admin-lead">只有管理员能看。文字和图片都存在这里，方便每天翻一遍。</p>
          </div>
          <div className="admin-top-links">
            <a className="admin-back" href="/admin">账号权限</a>
            <a className="admin-back" href="/studio.html">回到工作台</a>
          </div>
        </header>

        {loading ? <p className="admin-note">正在读取…</p> : null}
        {error ? <p className="admin-error">{error}</p> : null}
        {!loading && !error && entries.length === 0 ? <p className="admin-note">还没有反馈。</p> : null}

        <div className="admin-list">
          {entries.map((entry) => (
            <article className="admin-card" key={entry.id}>
              <p className="admin-meta">{formatCreated(entry.createdAt)}{entry.page ? ` · ${entry.page}` : ""}</p>
              {entry.text ? <p className="admin-feedback-text">{entry.text}</p> : <p className="admin-note">这条没有文字。</p>}
              {entry.imagePath ? (
                <p className="admin-feedback-image">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={entry.imagePath} alt="反馈附图" />
                </p>
              ) : null}
            </article>
          ))}
        </div>
      </div>
    </main>
  );
}
