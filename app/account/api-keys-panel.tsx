"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";

type ApiKeyRow = {
  id: string;
  name: string;
  prefix: string;
  createdAt: string;
  revokedAt: string | null;
};

export function ApiKeysPanel() {
  const [ready, setReady] = useState(false);
  const [loggedIn, setLoggedIn] = useState(false);
  const [keys, setKeys] = useState<ApiKeyRow[]>([]);
  const [name, setName] = useState("");
  const [secret, setSecret] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const response = await fetch("/api/account/api-keys");
    if (response.status === 401) {
      setLoggedIn(false);
      setKeys([]);
      setReady(true);
      return;
    }
    const data = (await response.json()) as { ok?: boolean; keys?: ApiKeyRow[]; message?: string };
    if (!response.ok || !data.ok) {
      setMessage(data.message || "钥匙暂时读不出来，请稍后再试。");
      setReady(true);
      return;
    }
    setLoggedIn(true);
    setKeys(data.keys || []);
    setReady(true);
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void load().catch(() => {
        setMessage("钥匙暂时读不出来，请稍后再试。");
        setReady(true);
      });
    }, 0);
    return () => window.clearTimeout(timer);
  }, [load]);

  async function issue(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/account/api-keys", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ name }),
      });
      const data = (await response.json()) as { ok?: boolean; secret?: string; message?: string };
      if (!response.ok || !data.ok || !data.secret) {
        setMessage(data.message || "没签发成，请稍后再试。");
        return;
      }
      setSecret(data.secret);
      setName("");
      await load();
    } catch {
      setMessage("没签发成，请稍后再试。");
    } finally {
      setBusy(false);
    }
  }

  async function revoke(id: string) {
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch(`/api/account/api-keys/${encodeURIComponent(id)}`, { method: "DELETE" });
      const data = (await response.json()) as { ok?: boolean; message?: string };
      if (!response.ok || !data.ok) {
        setMessage(data.message || "没吊销成，请稍后再试。");
        return;
      }
      setSecret("");
      await load();
    } catch {
      setMessage("没吊销成，请稍后再试。");
    } finally {
      setBusy(false);
    }
  }

  async function copySecret() {
    if (!secret) return;
    try {
      await navigator.clipboard.writeText(secret);
      setMessage("已复制。请把它存到客户端里，这个页面不会再显示明文。");
    } catch {
      setMessage("复制失败，请手动选中钥匙。");
    }
  }

  if (!ready) return <p className="mcp-note">正在读取钥匙…</p>;
  if (!loggedIn) {
    return (
      <p className="mcp-note">
        请先<Link href="/login">登录</Link>，再签发 API Key。
      </p>
    );
  }

  return (
    <div className="mcp-keys">
      <p className="mcp-note">
        在 Cursor 里添加远程 MCP。地址填 <code>https://www.yoooco.com/mcp</code>，请求头
        <code>Authorization</code> 的值是 <code>Bearer</code> 加空格再加钥匙。同一把钥匙默认每分钟最多 30 次。
        这里不能付款，积分仍由后台人工开通。
      </p>
      <form className="mcp-issue" onSubmit={issue}>
        <label>
          钥匙名称
          <input
            value={name}
            maxLength={24}
            placeholder="例如 Cursor"
            onChange={(event) => setName(event.target.value)}
          />
        </label>
        <button type="submit" disabled={busy}>签发</button>
      </form>
      {secret ? (
        <div className="mcp-secret" data-mcp-secret="once">
          <p>这把钥匙只显示这一次。关掉或刷新后就只剩前缀。</p>
          <code data-mcp-secret-value="">{secret}</code>
          <button type="button" onClick={() => void copySecret()}>复制</button>
        </div>
      ) : null}
      {message ? <p className="mcp-message" role="status">{message}</p> : null}
      <ul className="mcp-key-list">
        {keys.length === 0 ? <li className="mcp-empty">还没有钥匙。</li> : null}
        {keys.map((key) => (
          <li key={key.id}>
            <div>
              <strong>{key.name}</strong>
              <code>{key.prefix}…</code>
              <small>{key.revokedAt ? "已吊销" : "有效"} · {key.createdAt.slice(0, 10)}</small>
            </div>
            {key.revokedAt ? null : (
              <button type="button" disabled={busy} onClick={() => void revoke(key.id)}>吊销</button>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
