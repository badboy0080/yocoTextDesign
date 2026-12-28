"use client";

import { useEffect, useState } from "react";

type Setting = { version: string; checkedAt: number; open: boolean };
const endpoint = "/api/admin/membership";

async function load(data?: object) {
  const response = await fetch(endpoint, {
    cache: "no-store",
    ...(data ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) } : {}),
  });
  const result = await response.json() as { setting: Setting | null; message?: string };
  if (!response.ok) throw new Error(result.message || "设置读取失败，请刷新。");
  return result.setting;
}

function readImage(image: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(",")[1]);
    reader.onerror = () => reject(new Error("读取图片失败，请重新选择。"));
    reader.readAsDataURL(image);
  });
}

export function MembershipSettings() {
  const [setting, setSetting] = useState<Setting | null>();
  const [file, setFile] = useState<File>();
  const [seen, setSeen] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  useEffect(() => {
    let disposed = false;
    load().then(value => { if (!disposed) setSetting(value); })
      .catch(() => { if (!disposed) setMessage("暂时无法读取购买状态，请刷新重试。"); });
    return () => { disposed = true; };
  }, []);

  async function change(action: "prepare" | "open" | "close") {
    if (busy) return;
    if (action === "prepare" && (!file || file.size > 512 * 1024 || file.type !== "image/jpeg")) {
      setMessage("请选择 512 KB 以内的微信好友码 JPG 图片。");
      return;
    }
    if (action === "open" && !confirm("已核对微信好友码和价格，确定向用户开放会员购买？")) return;
    setBusy(true);
    setMessage("");
    try {
      const next = await load(action === "prepare" && file
        ? { action, image: await readImage(file) } : { action, version: setting?.version });
      setSetting(next);
      setFile(undefined);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "操作失败，请刷新。");
    } finally { setBusy(false); }
  }

  return <details className="admin-card admin-membership">
    <summary>会员购买设置 · {setting === undefined ? "待确认" : setting?.open ? "已开放" : "未开放"}</summary>
    {setting !== undefined && !setting?.open && <div className="admin-membership-row">
      <label>微信好友码 <input key={setting?.checkedAt} type="file" accept="image/jpeg" disabled={busy}
        onChange={event => setFile(event.target.files?.[0])} /></label>
      <button type="button" disabled={busy || !file} className="admin-ghost" onClick={() => change("prepare")}>
        上传并验证发码和兑换
      </button>
    </div>}
    {setting && <div className="admin-membership-row">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={"/api/membership/contact?v=" + setting.version} alt="当前微信好友码" width={178} height={226}
        onLoad={() => setSeen(setting.version)} onError={() => { setSeen(""); setMessage("图片无法读取，请检查后重试。"); }} />
      <div>
        <p className="admin-note">隔离测试通过 · {new Date(setting.checkedAt).toLocaleString("zh-CN")}</p>
        <p className="admin-note">已验证发码、账号绑定、重复兑换与续期。</p>
        <button type="button" className="admin-button" disabled={busy || (!setting.open && (seen !== setting.version || !!file))}
          onClick={() => change(setting.open ? "close" : "open")}>{setting.open ? "暂停购买" : "开放会员购买"}</button>
      </div>
    </div>}
    <p role="status">{busy ? "正在处理，请稍候…" : message}</p>
  </details>;
}
