"use client";

import { FormEvent, Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";

type EventCounts = { pv: number; uv: number };
type FunnelDay = {
  date: string;
  visit: EventCounts;
  trial_click: EventCounts;
  optimize_ok: EventCounts;
  waitlist_email_submit: EventCounts;
  invite_share: EventCounts;
  invite_redeem: EventCounts;
};
type TokenCounts = {
  calls: number;
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
  missingUsage: number;
  failed: number;
};
type TokenSourceName = "normalize_studio" | "normalize_mcp" | "humanize";
type TokenDay = TokenCounts & {
  date: string;
  byKind: { normalize: TokenCounts; humanize: TokenCounts };
  bySource: Record<TokenSourceName, TokenCounts>;
};
type TokenMetrics = {
  timezone: string;
  yesterday: TokenDay;
  days: TokenDay[];
  totals: Omit<TokenDay, "date">;
};
type MetricsPayload = {
  ok: true;
  timezone: string;
  days: FunnelDay[];
  totals: Omit<FunnelDay, "date">;
  tokens?: TokenMetrics;
};
type MetricsError = { ok: false; error?: { message?: string } };

const TOKEN_SOURCES: { id: TokenSourceName; label: string }[] = [
  { id: "normalize_studio", label: "优化排版 · 工作台" },
  { id: "normalize_mcp", label: "优化排版 · MCP" },
  { id: "humanize", label: "更具有人味" },
];

function tokenText(value: number): string {
  return new Intl.NumberFormat("zh-CN").format(Number.isFinite(value) ? value : 0);
}

function TokenNumbers({ counts }: { counts: TokenCounts }) {
  return (
    <>
      <td className="px-3 py-2 tabular-nums">{tokenText(counts.calls)}</td>
      <td className="px-3 py-2 tabular-nums">{tokenText(counts.promptTokens)}</td>
      <td className="px-3 py-2 tabular-nums">{tokenText(counts.completionTokens)}</td>
      <td className="px-3 py-2 tabular-nums">{tokenText(counts.totalTokens)}</td>
      <td className="px-3 py-2 tabular-nums">{tokenText(counts.missingUsage)}</td>
      <td className="px-3 py-2 tabular-nums">{tokenText(counts.failed)}</td>
    </>
  );
}

function TokenSection({ tokens }: { tokens: TokenMetrics }) {
  const yesterday = tokens.yesterday;
  return (
    <section>
      <h2 className="text-base font-medium">昨天的模型 token（{yesterday.date}）</h2>
      <p className="mt-2 max-w-2xl text-zinc-600">
        按北京时间的自然日加总。只统计合进正式站并开始记录之后的新调用。更早的补不回来。这里只报 token，不换算成钱。
      </p>
      <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-zinc-200 bg-white p-4">
          <p className="text-zinc-500">昨天 total</p>
          <p className="mt-1 text-2xl font-semibold tabular-nums">{tokenText(yesterday.totalTokens)}</p>
          <p className="text-zinc-500">调用 {tokenText(yesterday.calls)} 次</p>
        </div>
        <div className="rounded-xl border border-zinc-200 bg-white p-4">
          <p className="text-zinc-500">prompt</p>
          <p className="mt-1 text-2xl font-semibold tabular-nums">{tokenText(yesterday.promptTokens)}</p>
        </div>
        <div className="rounded-xl border border-zinc-200 bg-white p-4">
          <p className="text-zinc-500">completion</p>
          <p className="mt-1 text-2xl font-semibold tabular-nums">{tokenText(yesterday.completionTokens)}</p>
        </div>
        <div className="rounded-xl border border-zinc-200 bg-white p-4">
          <p className="text-zinc-500">对不上时看这两项</p>
          <p className="mt-1 text-sm text-zinc-700">
            回包没带用量 {tokenText(yesterday.missingUsage)}
          </p>
          <p className="text-sm text-zinc-700">请求失败 {tokenText(yesterday.failed)}</p>
        </div>
      </div>
      <div className="mt-3 overflow-x-auto rounded-xl border border-zinc-200 bg-white">
        <table className="min-w-full text-left">
          <thead className="border-b border-zinc-200 text-xs uppercase tracking-wide text-zinc-500">
            <tr>
              <th className="px-3 py-2 font-medium">来源</th>
              <th className="px-3 py-2 font-medium">调用</th>
              <th className="px-3 py-2 font-medium">prompt</th>
              <th className="px-3 py-2 font-medium">completion</th>
              <th className="px-3 py-2 font-medium">total</th>
              <th className="px-3 py-2 font-medium">没带用量</th>
              <th className="px-3 py-2 font-medium">失败</th>
            </tr>
          </thead>
          <tbody>
            {TOKEN_SOURCES.map((source) => (
              <tr key={source.id} className="border-t border-zinc-100">
                <td className="px-3 py-2 font-medium">{source.label}</td>
                <TokenNumbers
                  counts={
                    yesterday.bySource?.[source.id] ?? {
                      calls: 0,
                      promptTokens: 0,
                      completionTokens: 0,
                      totalTokens: 0,
                      missingUsage: 0,
                      failed: 0,
                    }
                  }
                />
              </tr>
            ))}
            <tr className="border-t border-zinc-200 bg-zinc-50 font-medium">
              <td className="px-3 py-2">昨天合计</td>
              <TokenNumbers counts={yesterday} />
            </tr>
          </tbody>
        </table>
      </div>
      <h3 className="mt-6 text-sm font-medium text-zinc-700">按天</h3>
      <div className="mt-3 overflow-x-auto rounded-xl border border-zinc-200 bg-white">
        <table className="min-w-full text-left">
          <thead className="border-b border-zinc-200 text-xs uppercase tracking-wide text-zinc-500">
            <tr>
              <th className="px-3 py-2 font-medium">日期</th>
              <th className="px-3 py-2 font-medium">调用</th>
              <th className="px-3 py-2 font-medium">prompt</th>
              <th className="px-3 py-2 font-medium">completion</th>
              <th className="px-3 py-2 font-medium">total</th>
              <th className="px-3 py-2 font-medium">没带用量</th>
              <th className="px-3 py-2 font-medium">失败</th>
            </tr>
          </thead>
          <tbody>
            {(tokens.days ?? []).length === 0 ? (
              <tr>
                <td className="px-3 py-6 text-zinc-500" colSpan={7}>
                  还没有 token 记录。
                </td>
              </tr>
            ) : (
              (tokens.days ?? []).map((day) => (
                <tr key={day.date} className="border-t border-zinc-100">
                  <td className="px-3 py-2 font-medium">{day.date}</td>
                  <TokenNumbers counts={day} />
                </tr>
              ))
            )}
            <tr className="border-t border-zinc-200 bg-zinc-50 font-medium">
              <td className="px-3 py-2">合计</td>
              <TokenNumbers counts={tokens.totals} />
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  );
}

function rate(part: number, whole: number): string {
  if (!whole) return "—";
  return `${((part / whole) * 100).toFixed(1)}%`;
}

function Counts({ day }: { day: Pick<FunnelDay, "visit" | "trial_click" | "optimize_ok" | "waitlist_email_submit" | "invite_share" | "invite_redeem"> }) {
  return (
    <>
      <td className="px-3 py-2 tabular-nums">{day.visit.pv}</td>
      <td className="px-3 py-2 tabular-nums">{day.visit.uv}</td>
      <td className="px-3 py-2 tabular-nums">{day.trial_click.pv}</td>
      <td className="px-3 py-2 tabular-nums">{day.trial_click.uv}</td>
      <td className="px-3 py-2 tabular-nums">{day.optimize_ok.pv}</td>
      <td className="px-3 py-2 tabular-nums">{day.optimize_ok.uv}</td>
      <td className="px-3 py-2 tabular-nums">{day.waitlist_email_submit.pv}</td>
      <td className="px-3 py-2 tabular-nums">{day.waitlist_email_submit.uv}</td>
      <td className="px-3 py-2 tabular-nums">{day.invite_share.pv}</td>
      <td className="px-3 py-2 tabular-nums">{day.invite_share.uv}</td>
      <td className="px-3 py-2 tabular-nums">{day.invite_redeem.pv}</td>
      <td className="px-3 py-2 tabular-nums">{day.invite_redeem.uv}</td>
    </>
  );
}

function MetricsView() {
  const searchParams = useSearchParams();
  const urlToken = searchParams.get("token") || "";
  const [tokenInput, setTokenInput] = useState(urlToken);
  const [token, setToken] = useState(urlToken);
  const [data, setData] = useState<MetricsPayload | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const load = useCallback(async (nextToken: string) => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch(`/api/metrics?token=${encodeURIComponent(nextToken)}`, {
        headers: { "x-analytics-token": nextToken, "cache-control": "no-store" },
      });
      const payload = (await response.json()) as MetricsPayload | MetricsError;
      if (!response.ok || !payload || payload.ok !== true) {
        setData(null);
        setError(
          (payload && "error" in payload && payload.error?.message) || "读不到统计，请检查口令。",
        );
        return;
      }
      setData(payload);
    } catch {
      setData(null);
      setError("网络异常，请稍后重试。");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    setTokenInput(urlToken);
    setToken(urlToken);
    if (urlToken) void load(urlToken);
  }, [load, urlToken]);

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    const next = tokenInput.trim();
    setToken(next);
    const url = new URL(window.location.href);
    if (next) url.searchParams.set("token", next);
    else url.searchParams.delete("token");
    window.history.replaceState(null, "", url);
    void load(next);
  }

  const funnel = useMemo(() => {
    if (!data) return null;
    const { visit, trial_click, optimize_ok } = data.totals;
    return {
      clickRateUv: rate(trial_click.uv, visit.uv),
      successRateUv: rate(optimize_ok.uv, trial_click.uv),
      visitToSuccessUv: rate(optimize_ok.uv, visit.uv),
    };
  }, [data]);

  return (
    <main className="mx-auto min-h-dvh max-w-4xl px-4 py-10 text-sm text-zinc-800">
      <h1 className="text-2xl font-semibold tracking-tight">Yooco 漏斗</h1>
      <p className="mt-2 max-w-2xl text-zinc-600">
        访问（首页/工作室）→ 点击「免费试用」→ AI 排版成功。次数用尽后留下邮箱，记为
        waitlist_email_submit。打开或复制邀请码记 invite_share，好友注册填对码记 invite_redeem。数字按北京时间记天；PV 是次数，UV 是独立访客。邮箱名单不在这页，用同一口令请求
        /api/waitlist。
      </p>

      <form className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center" onSubmit={onSubmit}>
        <label className="sr-only" htmlFor="metrics-token">
          统计口令
        </label>
        <input
          id="metrics-token"
          type="password"
          autoComplete="off"
          value={tokenInput}
          onChange={(event) => setTokenInput(event.target.value)}
          placeholder="输入 ANALYTICS_TOKEN"
          className="h-10 w-full rounded-md border border-zinc-300 bg-white px-3 sm:max-w-xs"
        />
        <button
          type="submit"
          className="h-10 rounded-md bg-[linear-gradient(90deg,#A9FD83,#98F68D)] px-4 font-medium text-[#17331b] hover:brightness-95"
          disabled={loading}
        >
          {loading ? "读取中…" : "查看"}
        </button>
      </form>

      {error ? <p className="mt-4 text-red-600">{error}</p> : null}

      {data && funnel ? (
        <div className="mt-8 space-y-8">
          {data.tokens ? <TokenSection tokens={data.tokens} /> : null}
          <section>
            <h2 className="text-base font-medium">累计</h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <div className="rounded-xl border border-zinc-200 bg-white p-4">
                <p className="text-zinc-500">访问 visit</p>
                <p className="mt-1 text-2xl font-semibold tabular-nums">{data.totals.visit.pv}</p>
                <p className="text-zinc-500">UV {data.totals.visit.uv}</p>
              </div>
              <div className="rounded-xl border border-zinc-200 bg-white p-4">
                <p className="text-zinc-500">试用点击 trial_click</p>
                <p className="mt-1 text-2xl font-semibold tabular-nums">
                  {data.totals.trial_click.pv}
                </p>
                <p className="text-zinc-500">
                  UV {data.totals.trial_click.uv} · 占访问 {funnel.clickRateUv}
                </p>
              </div>
              <div className="rounded-xl border border-zinc-200 bg-white p-4">
                <p className="text-zinc-500">排版成功 optimize_ok</p>
                <p className="mt-1 text-2xl font-semibold tabular-nums">
                  {data.totals.optimize_ok.pv}
                </p>
                <p className="text-zinc-500">
                  UV {data.totals.optimize_ok.uv} · 占点击 {funnel.successRateUv} · 占访问{" "}
                  {funnel.visitToSuccessUv}
                </p>
              </div>
              <div className="rounded-xl border border-zinc-200 bg-white p-4">
                <p className="text-zinc-500">留下邮箱 waitlist_email_submit</p>
                <p className="mt-1 text-2xl font-semibold tabular-nums">
                  {data.totals.waitlist_email_submit.pv}
                </p>
                <p className="text-zinc-500">UV {data.totals.waitlist_email_submit.uv}</p>
              </div>
              <div className="rounded-xl border border-zinc-200 bg-white p-4">
                <p className="text-zinc-500">打开邀请码 invite_share</p>
                <p className="mt-1 text-2xl font-semibold tabular-nums">{data.totals.invite_share.pv}</p>
                <p className="text-zinc-500">UV {data.totals.invite_share.uv}</p>
              </div>
              <div className="rounded-xl border border-zinc-200 bg-white p-4">
                <p className="text-zinc-500">填码注册 invite_redeem</p>
                <p className="mt-1 text-2xl font-semibold tabular-nums">{data.totals.invite_redeem.pv}</p>
                <p className="text-zinc-500">UV {data.totals.invite_redeem.uv}</p>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-base font-medium">按天（{data.timezone}）</h2>
            <div className="mt-3 overflow-x-auto rounded-xl border border-zinc-200 bg-white">
              <table className="min-w-full text-left">
                <thead className="border-b border-zinc-200 text-xs uppercase tracking-wide text-zinc-500">
                  <tr>
                    <th className="px-3 py-2 font-medium">日期</th>
                    <th className="px-3 py-2 font-medium">visit PV</th>
                    <th className="px-3 py-2 font-medium">visit UV</th>
                    <th className="px-3 py-2 font-medium">trial PV</th>
                    <th className="px-3 py-2 font-medium">trial UV</th>
                    <th className="px-3 py-2 font-medium">ok PV</th>
                    <th className="px-3 py-2 font-medium">ok UV</th>
                    <th className="px-3 py-2 font-medium">候补 PV</th>
                    <th className="px-3 py-2 font-medium">候补 UV</th>
                    <th className="px-3 py-2 font-medium">邀请 PV</th>
                    <th className="px-3 py-2 font-medium">邀请 UV</th>
                    <th className="px-3 py-2 font-medium">填码 PV</th>
                    <th className="px-3 py-2 font-medium">填码 UV</th>
                  </tr>
                </thead>
                <tbody>
                  {data.days.length === 0 ? (
                    <tr>
                      <td className="px-3 py-6 text-zinc-500" colSpan={13}>
                        还没有事件。打开首页或工作室会产生 visit。
                      </td>
                    </tr>
                  ) : (
                    data.days.map((day) => (
                      <tr key={day.date} className="border-t border-zinc-100">
                        <td className="px-3 py-2 font-medium">{day.date}</td>
                        <Counts day={day} />
                      </tr>
                    ))
                  )}
                  <tr className="border-t border-zinc-200 bg-zinc-50 font-medium">
                    <td className="px-3 py-2">合计</td>
                    <Counts day={data.totals} />
                  </tr>
                </tbody>
              </table>
            </div>
          </section>
        </div>
      ) : null}

      {!data && !error && !token ? (
        <p className="mt-6 text-zinc-500">先填口令，或打开 /metrics?token=你的口令</p>
      ) : null}
    </main>
  );
}

export default function MetricsPage() {
  return (
    <Suspense fallback={<main className="px-4 py-10 text-sm text-zinc-600">加载中…</main>}>
      <MetricsView />
    </Suspense>
  );
}
