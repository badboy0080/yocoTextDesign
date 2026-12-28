"use client";

import { MembershipSettings } from "./membership-settings";
import { PLANS, yuan } from "@/lib/membership-plans";
import { FormEvent, useEffect, useState } from "react";

type Plan = "free" | "member" | "admin";

type AccountRow = {
  id: number;
  email: string;
  name: string;
  plan: Plan;
  dailyLimit: number | null;
  unlimitedUses: boolean;
  inviteBonus: number;
  createdAt: string;
  adminAccess: boolean;
};

type ListPayload = {
  ok: true;
  siteDailyLimit: number;
  accounts: AccountRow[];
};

const PLAN_LABEL: Record<Plan, string> = {
  free: "免费",
  member: "会员",
  admin: "管理员",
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

function limitTextOf(value: number | null): string {
  return value === null ? "" : String(value);
}

export function AdminAccounts({ actorEmail, vouchers }: { actorEmail: string; vouchers: boolean }) {
  const [query, setQuery] = useState("");
  const [siteDailyLimit, setSiteDailyLimit] = useState(3);
  const [accounts, setAccounts] = useState<AccountRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function load(nextQuery = query) {
    setLoading(true);
    setError("");
    try {
      const response = await fetch(`/api/admin/accounts?q=${encodeURIComponent(nextQuery.trim())}`, {
        headers: { "cache-control": "no-store" },
      });
      const payload = (await response.json().catch(() => null)) as (ListPayload & { message?: string }) | null;
      if (!response.ok || !payload || payload.ok !== true) {
        setAccounts([]);
        setError(payload?.message || "账号列表读失败。");
        return;
      }
      setSiteDailyLimit(payload.siteDailyLimit);
      setAccounts(payload.accounts);
    } catch {
      setAccounts([]);
      setError("网络异常，请稍后再试。");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/admin/accounts", { signal: controller.signal, headers: { "cache-control": "no-store" } })
      .then(async (response) => ({ response, payload: (await response.json().catch(() => null)) as (ListPayload & { message?: string }) | null }))
      .then(({ response, payload }) => {
        if (!response.ok || !payload || payload.ok !== true) {
          setAccounts([]);
          setError(payload?.message || "账号列表读失败。");
          return;
        }
        setSiteDailyLimit(payload.siteDailyLimit);
        setAccounts(payload.accounts);
      })
      .catch((reason: unknown) => {
        if (reason instanceof DOMException && reason.name === "AbortError") return;
        setAccounts([]);
        setError("网络异常，请稍后再试。");
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, []);

  function onSearch(event: FormEvent) {
    event.preventDefault();
    void load(query);
  }

  function replaceAccount(next: AccountRow) {
    setAccounts((current) => current.map((item) => (item.id === next.id ? next : item)));
  }

  return (
    <main className="admin-page">
      <div className="admin-wrap">
        <header className="admin-top">
          <div>
            <p className="admin-kicker">YOOCO / ADMIN</p>
            <h1>账号权限</h1>
            <p className="admin-lead">
              人工开通，不收款。等级只是标记。每日积分留空，就用全站每天 {siteDailyLimit} 积分。打开不限积分后，这个账号不扣积分，也能进这个后台。当前登录：{actorEmail}
            </p>
          </div>
          <div className="admin-top-links">
            <a className="admin-back" href="/admin/feedback">
              用户反馈
            </a>
            <a className="admin-back" href="/studio.html">
              回到工作台
            </a>
          </div>
        </header>

        {vouchers && <><MembershipSettings /><VoucherForm /></>}
        <form className="admin-search" onSubmit={onSearch}>
          <label className="admin-field">
            <span>按邮箱搜索</span>
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="name@example.com"
              autoComplete="off"
              inputMode="email"
            />
          </label>
          <button className="admin-button" type="submit" disabled={loading}>
            {loading ? "读取中…" : "搜索"}
          </button>
        </form>

        {error ? <p className="admin-error">{error}</p> : null}
        {!loading && !error && accounts.length === 0 ? <p className="admin-note">没有匹配的账号。</p> : null}

        <div className="admin-list">
          {accounts.map((account) => (
            <AccountEditor
              key={`${account.id}-${account.plan}-${String(account.dailyLimit)}-${account.unlimitedUses}-${account.inviteBonus}`}
              account={account}
              siteDailyLimit={siteDailyLimit}
              onSaved={replaceAccount}
            />
          ))}
        </div>
      </div>
    </main>
  );
}

function AccountEditor({
  account,
  siteDailyLimit,
  onSaved,
}: {
  account: AccountRow;
  siteDailyLimit: number;
  onSaved: (next: AccountRow) => void;
}) {
  const [plan, setPlan] = useState<Plan>(account.plan);
  const [limitText, setLimitText] = useState(limitTextOf(account.dailyLimit));
  const [unlimited, setUnlimited] = useState(account.unlimitedUses);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [pending, setPending] = useState<Record<string, unknown> | null>(null);

  function readLimit(): number | null | "bad" {
    const text = limitText.trim();
    if (!text) return null;
    if (!/^\d+$/.test(text)) return "bad";
    const value = Number(text);
    if (value > 10000) return "bad";
    return value;
  }

  function buildPatch(): Record<string, unknown> | "bad" | "same" {
    const limit = readLimit();
    if (limit === "bad") return "bad";
    const patch: Record<string, unknown> = { userId: account.id };
    if (plan !== account.plan) patch.plan = plan;
    if (limit !== account.dailyLimit) patch.dailyLimit = limit;
    if (unlimited !== account.unlimitedUses) patch.unlimitedUses = unlimited;
    if (Object.keys(patch).length === 1) return "same";
    return patch;
  }

  async function save(patch: Record<string, unknown>, confirm: boolean) {
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/admin/accounts", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...patch, ...(confirm ? { confirm: true } : {}) }),
      });
      const payload = (await response.json().catch(() => null)) as { ok?: boolean; message?: string; account?: AccountRow } | null;
      if (!response.ok || !payload?.ok || !payload.account) {
        setError(payload?.message || "没保存上。");
        return;
      }
      setPending(null);
      onSaved(payload.account);
    } catch {
      setError("网络异常，请稍后再试。");
    } finally {
      setBusy(false);
    }
  }

  function onSave() {
    const patch = buildPatch();
    if (patch === "bad") {
      setError("每日积分请填 0 到 10000 的整数，留空则用全站默认。");
      return;
    }
    if (patch === "same") {
      setError("没有改动。");
      return;
    }
    if ("plan" in patch || "unlimitedUses" in patch) {
      setError("");
      setPending(patch);
      return;
    }
    void save(patch, false);
  }

  const limitLabel = account.dailyLimit === null ? `默认 ${siteDailyLimit}` : String(account.dailyLimit);
  const pendingPlan = pending && typeof pending.plan === "string" ? PLAN_LABEL[pending.plan as Plan] : "";
  const pendingUnlimited = pending && typeof pending.unlimitedUses === "boolean" ? pending.unlimitedUses : null;

  return (
    <article className="admin-card">
      <div className="admin-card-head">
        <div>
          <h2 className="admin-email">{account.email}</h2>
          <p className="admin-meta">
            {account.name || "未填称呼"} · 邀请加成 {account.inviteBonus} 积分 · {formatCreated(account.createdAt)} · 当前每日积分 {limitLabel}
          </p>
        </div>
        {account.adminAccess ? <span className="admin-badge">可进后台</span> : null}
      </div>

      <div className="admin-fields">
        <label className="admin-field">
          <span>等级</span>
          <select value={plan} onChange={(event) => setPlan(event.target.value as Plan)}>
            <option value="free">免费</option>
            <option value="member">会员</option>
            <option value="admin">管理员</option>
          </select>
        </label>
        <label className="admin-field">
          <span>每日积分</span>
          <input
            value={limitText}
            onChange={(event) => setLimitText(event.target.value)}
            inputMode="numeric"
            placeholder={`留空 = 每天 ${siteDailyLimit} 积分`}
            aria-label={`${account.email} 的每日积分`}
          />
        </label>
        <label className="admin-check">
          <input
            type="checkbox"
            checked={unlimited}
            onChange={(event) => setUnlimited(event.target.checked)}
          />
          <span>不限积分</span>
        </label>
      </div>

      <div className="admin-actions">
        <p className="admin-row-error">{error}</p>
        <button className="admin-button" type="button" onClick={onSave} disabled={busy}>
          {busy ? "保存中…" : "保存"}
        </button>
      </div>

      {pending ? (
        <div className="admin-mask" role="presentation">
          <div className="admin-dialog" role="dialog" aria-modal="true" aria-labelledby={`confirm-${account.id}`}>
            <h2 id={`confirm-${account.id}`}>再确认一次</h2>
            {pendingPlan ? (
              <p>
                把 {account.email} 的等级改成「{pendingPlan}」。等级本身不打开后台，也不自动不限积分。
              </p>
            ) : null}
            {pendingUnlimited === true ? (
              <p>打开不限积分后，这个账号不再扣积分，并且能进后台。</p>
            ) : null}
            {pendingUnlimited === false ? (
              <p>关掉不限积分后，如果这个邮箱不在管理员名单里，就进不了后台。使用时会重新按每日积分扣分。</p>
            ) : null}
            {"dailyLimit" in pending ? (
              <p>
                每日积分改成
                {pending.dailyLimit === null ? `全站默认，每天 ${siteDailyLimit} 积分` : `每天 ${String(pending.dailyLimit)} 积分`}。
              </p>
            ) : null}
            <p>人工开通，不收款。</p>
            <div className="admin-dialog-actions">
              <button className="admin-ghost" type="button" onClick={() => setPending(null)} disabled={busy}>
                取消
              </button>
              <button className="admin-button" type="button" onClick={() => void save(pending, true)} disabled={busy}>
                确认保存
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </article>
  );
}

function VoucherForm() {
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ message: string; voucher?: string }>();
  const [copyLabel, setCopyLabel] = useState("复制兑换码");
  async function issue(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const data = new FormData(event.currentTarget);
    const plan = PLANS.find(p => p.months === Number(data.get("months")));
    const code = String(data.get("code")).trim().toUpperCase();
    const trade = String(data.get("trade")).trim();
    const cents = Math.round(Number(data.get("amount")) * 100);
    if (!plan || cents !== plan.cents) return setResult({ message: "实收金额和套餐不一致。" });
    if (!confirm("已在微信账单确认收到 ¥" + yuan(cents) + "，为 " + code + " 生成" + plan.name + "兑换码？")) return;
    setBusy(true);
    setResult(undefined);
    setCopyLabel("复制兑换码");
    try {
      const response = await fetch("/api/admin/vouchers", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, trade, cents, months: plan.months }),
      });
      setResult(await response.json());
    } catch {
      setResult({ message: "请用原交易单号重试。" });
    } finally { setBusy(false); }
  }
  return <details>
    <summary>微信收款后发放会员兑换码</summary>
    <p className="admin-note">请在微信账单核实实收金额。重复输入同一交易单号和方案可找回原码。</p>
    <form onSubmit={issue} onChange={() => setResult(undefined)} autoComplete="off">
      <fieldset className="admin-fields" disabled={busy}>
        <label className="admin-field"><span>用户识别码</span><input name="code" placeholder="WX-…" required /></label>
        <label className="admin-field"><span>微信交易单号</span><input name="trade" inputMode="numeric" required pattern="[0-9]{12,64}" /></label>
        <label className="admin-field"><span>会员</span><select name="months">{PLANS.map(p =>
          <option key={p.months} value={p.months}>{p.name} ¥{yuan(p.cents)}</option>)}</select></label>
        <label className="admin-field"><span>实收金额（元）</span><input name="amount" type="number" step="0.01" min="0.01" required /></label>
        <button className="admin-button">{busy ? "生成中…" : "核对并发码"}</button>
      </fieldset>
    </form>
    {result && <p role="status" className="admin-note">{result.message} <code style={{userSelect:"all",overflowWrap:"anywhere"}}>{result.voucher}</code>{" "}
      {result.voucher && <button type="button" className="admin-ghost" onClick={async () => {
        try { await navigator.clipboard.writeText(result.voucher!); setCopyLabel("已复制"); }
        catch { setCopyLabel("请选中手动复制"); }
      }}>{copyLabel}</button>}</p>}
  </details>;
}
