"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Check, ChevronDown, Copy, RotateCcw, X } from "lucide-react";
import { AccountLayout } from "@/components/account-layout";
import { DAYS_PER_MONTH, MEMBER_LIMIT, PLANS, yuan, type MembershipState, type Plan } from "@/lib/membership-plans";
import { TRIAL_LIMIT } from "@/lib/trial-quota";
import "@/app/subscribe/membership.css";

const cards = [{ months: 0, name: "免费版", cents: 0 }, ...PLANS] as const;
function questions(mode?: MembershipState["mode"]) {
  const manual = mode === "manual";
  const closed = !mode || mode === "preview";
  return [
  ["积分怎么用？", "优化排版或使用「更具有人味」，每次成功扣 1 积分。每日额度按北京时间零点刷新，邀请奖励另算。"],
  ["如何开通会员？", closed ? "目前可免费使用。选择感兴趣的方案，留下邮箱，开放后收到通知。" : manual ? "登录后复制购买信息，扫码添加微信，核对方案和实付金额。对方确认到账后会发来兑换码，在本页兑换即可开通。" : "登录 Yooco，复制绑定码，在爱发电选择对应的赞助方案和月份，把绑定码粘贴到订单留言。付款后回到本页查看结果。"],
  ["会员到期会自动扣款吗？", "不会。每个月按 31 天计算，在有效期内续费，新增天数从原到期时间起算。到期后恢复原账号额度。"],
  ...closed ? [] : [["已付款但会员未生效怎么办？", manual ? "请用购买时的账号兑换。还未收到兑换码时，请在原微信会话核实，切勿重复付款。" : "请用付款前的 Yooco 账号登录，在本页核对爱发电订单号。忘记填写绑定码或金额不一致时，请通过爱发电私信创作者核实，不要重复付款。"]],
  ];
}

function dateLabel(expires: number) {
  return new Date(expires).toLocaleDateString("zh-CN", {
    timeZone: "Asia/Shanghai", year: "numeric", month: "long", day: "numeric",
  });
}

async function statusRequest(body?: object): Promise<MembershipState> {
  const response = await fetch("/api/membership", {
    cache: "no-store", ...(body ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) } : {}),
  });
  const data = await response.json() as MembershipState & { message?: string };
  if (!response.ok) throw new Error(data.message || "会员状态读取失败。");
  return data;
}

function Book({ tier }: {tier: number}) {
  return (
    <div className={`mb-art tier-${tier}`} aria-hidden="true">
      <div className="mb-book"><div className="mb-cover">
        <span className="mb-eyes" />
        <span className="mb-imprint">Yooco</span>
        <span className="mb-stripes" />
      </div></div>
    </div>
  );
}

export function SubscribePage() {
  const [account, setAccount] = useState<MembershipState>();
  const [plan, setPlan] = useState<Plan | null>(null);
  const [recover, setRecover] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [complete, setComplete] = useState(false);
  const [copied, setCopied] = useState(false);
  const [trade, setTrade] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const demo = account?.mode === "demo";
  const active = account?.active;
  const manual = account?.mode === "manual";
  const closed = !account || account.mode === "preview";
  const voucher = recover && !account?.checkout;
  const detail = plan && manual ? ["Yooco " + plan.name, "¥" + yuan(plan.cents), plan.months * DAYS_PER_MONTH + " 天", account.code].join(" · ") : account?.code;

  useEffect(() => {
    let stopped = false;
    statusRequest().then(value => { if (!stopped) setAccount(value); })
      .catch(() => { if (!stopped) setMessage("会员状态读取失败，请刷新重试。"); });
    return () => { stopped = true; };
  }, []);

  useEffect(() => {
    if (!plan || (!account?.checkout && !manual) || complete || busy) return;
    let stopped = false;
    async function refresh() {
      if (document.hidden) return;
      try {
        const next = await statusRequest();
        if (stopped) return;
        if (!account || next.contact !== account.contact || next.code !== account.code) {
          dialog.current?.close();
          setAccount(next);
          setMessage("登录状态已变化，请重新选择。");
          return;
        }
        if (next.count > account.count) {
          setAccount(next);
          setComplete(true);
        }
      } catch { /* 网络恢复时重新查状态，不再次发起支付。 */ }
    }
    const timer = manual ? undefined : setInterval(refresh, 5000);
    window.addEventListener("focus", refresh);
    return () => { stopped = true; clearInterval(timer); window.removeEventListener("focus", refresh); };
  }, [plan, account, complete, busy, manual]);

  async function recheck() {
    setBusy(true);
    try {
      const current = await statusRequest();
      if (current.mode !== account?.mode || current.contact !== account?.contact || current.code !== account?.code || current.signedIn !== account?.signedIn) {
        dialog.current?.close();
        setAccount(current);
        setMessage("账号或购买状态已变更，请重新选择。");
        return false;
      }
      return true;
    } catch {
      setMessage("暂时无法核实账号，请稍后再试。");
      return false;
    } finally { setBusy(false); }
  }

  async function choose(item: Plan, checkOnly = false) {
    if (!account || busy) return;
    if (manual && !await recheck()) return;
    if ((account.mode === "live" || manual || checkOnly) && !account.signedIn) {
      location.assign("/login?next=/subscribe");
      return;
    }
    setPlan(item);
    setRecover(checkOnly);
    setComplete(false);
    setCopied(false);
    setMessage("");
    setTrade(demo ? Array.from(crypto.getRandomValues(new Uint32Array(2)), n => String(n).padStart(10,"0")).join("") : "");
    dialog.current?.showModal();
  }

  async function copy() {
    try {
      if (!detail || busy || (manual && !await recheck())) return;
      await navigator.clipboard.writeText(detail);
      setCopied(true);
      setMessage("");
    } catch { setMessage("请选中上方内容手动复制。"); }
  }

  async function join(email: string) {
    if (busy) return;
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/waitlist", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });
      const data = await response.json() as { ok?: boolean; error?: { message?: string } };
      if (!response.ok || !data.ok) throw new Error(data.error?.message || "暂时无法登记，请稍后再试。");
      setComplete(true);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "暂时无法登记，请稍后再试。");
    } finally { setBusy(false); }
  }

  async function update(reset = false) {
    if (busy) return;
    setBusy(true);
    setMessage("");
    try {
      const next = await statusRequest(reset ? { reset } : voucher ? { voucher: trade.trim() } : { trade: trade.trim(), months: plan?.months });
      setAccount(next);
      if (!reset && !next.active) {
        setMessage("这笔订单已过期，不会重复开通。");
        return;
      }
      if (!reset && next.count === account?.count) {
        setMessage("此订单已核对过，会员有效至 " + dateLabel(next.expires) + "，不会重复续费。");
        return;
      }
      if (!reset && next.active && !demo) {
        try { localStorage.setItem("yooco-membership-update", String(Date.now())); } catch { /* 切回工作台时也会刷新 */ }
      }
      setComplete(!reset);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "暂时无法核对订单。");
    } finally { setBusy(false); }
  }

  return (
    <AccountLayout section="会员订阅" skin="obsidian">
      <div className="mb-page account-container">
        <header className="mb-heading">
          <h1>会员订阅</h1>
          <p>登录后每天免费 {TRIAL_LIMIT} 积分，会员每天 {MEMBER_LIMIT} 积分。到期不自动续费。</p>
        </header>
        <div className="mb-info" role="status">
          {demo && <span className="mb-test">本地体验 · 不会扣款</span>}
          {account?.mode === "preview" && <span>暂未开放购买 · 可预约通知</span>}
          {manual && <span>微信联系 · 人工确认后发码</span>}
          {active && <span>会员有效至 {dateLabel(account.expires)}</span>}
          {demo && account.count > 0 && <button disabled={busy} onClick={() => update(true)}><RotateCcw size={13} />重置体验</button>}
          {account?.redeemable && !account.checkout && <button onClick={() => choose(PLANS[0], true)}>兑换会员码</button>}
          {account?.checkout && <button onClick={() => choose(PLANS[0], true)}>核对已付订单</button>}
          {!plan && message && <><span>{message}</span><button onClick={() => location.reload()}>重新加载</button></>}
        </div>
        <div className="mb-grid">
          {cards.map((item, index) => {
            const free = item.months === 0;
            const average = free ? 0 : Math.round(item.cents / item.months);
            const saved = item.months * PLANS[0].cents - item.cents;
            return (
              <article className={`mb-card tier-${index}`} key={item.name}>
                <Book tier={index} />
                <h2><span className="mb-dot" />{item.name}</h2>
                <div className="mb-price"><b>¥</b><strong>{yuan(item.cents)}</strong><span>{free ? "/ 月" : " / " + item.months * DAYS_PER_MONTH + " 天"}</span></div>
                <div className="mb-total">
                  {free ? "长期免费" : item.months === 1 ? "单次购买" : <>月均约 ¥{yuan(average)} <em>省 ¥{yuan(saved)}</em></>}
                </div>
                {free ? <a className="mb-button" href="/studio.html">进入工作台 <ArrowUpRight size={16} /></a> :
                  <button className="mb-button" disabled={!account || busy} onClick={() => choose(item)}>
                    {closed ? "开放时通知我" : (active ? "续费" : "开通") + item.name}
                  </button>}
                <div className="mb-benefits">
                  <p>每日 <strong>{free ? TRIAL_LIMIT : MEMBER_LIMIT}</strong> 积分</p>
                  <ul>
                    <li><Check />AI 排版与改写</li>
                    <li><Check />全部主题与精品模板</li>
                    <li><Check />一键复制到公众号</li>
                    {!free && <li><Check />会员有效期 {item.months * DAYS_PER_MONTH} 天</li>}
                  </ul>
                </div>
              </article>
            );
          })}
        </div>
        <section className="mb-help">
          <h2>常见问题</h2>
          <div>{questions(account?.mode).map(([title, answer]) =>
            <details key={title}><summary>{title}<ChevronDown size={17} /></summary><p>{answer}</p></details>
          )}</div>
        </section>
      </div>
      <dialog className="mb-dialog" ref={dialog} aria-labelledby="mb-dialog-title"
        onCancel={event => { if (busy) event.preventDefault(); else setMessage(""); }}
        onClose={() => setPlan(null)}>
        <button aria-label="关闭" className="mb-close" disabled={busy} onClick={() => { setMessage(""); dialog.current?.close(); }}><X size={20}/></button>
        {plan && account && <>
          <span className="mb-kicker">{demo ? "本地体验 · 不会扣款" : voucher ? "Yooco · 兑换" : closed ? "Yooco · 开放通知" : manual ? "微信 · 人工确认" : "爱发电 · 单次购买"}</span>
          <h2 id="mb-dialog-title">{complete ? closed && !recover ? "已登记" : "会员已生效" : voucher ? "兑换会员码" : recover ? "核对已付订单" : plan.name}</h2>
          {complete && closed && !recover ? <>
            <p>开放订阅后，我们会通过邮箱通知你。</p>
            <button className="mb-button" onClick={() => { setMessage(""); dialog.current?.close(); }}>完成</button>
          </> : complete ? <>
            <p>每日 {MEMBER_LIMIT} 积分，有效至 {dateLabel(account.expires)}。</p>
            {demo && <p>仅本次演示可见，真实账号与积分保持不变。</p>}
            <button className="mb-button" onClick={() => { setMessage(""); dialog.current?.close(); }}>完成</button>
          </> : voucher ? <>
            <p>请使用购买时的账号，输入微信收到的兑换码。</p>
            <form onSubmit={e => { e.preventDefault(); void update(); }}>
              <input aria-label="会员兑换码" autoComplete="off" required maxLength={40} placeholder="会员兑换码" value={trade} onChange={e => setTrade(e.target.value)} />
              <button disabled={busy}>{busy ? "兑换中…" : "兑换"}</button>
            </form>
          </> : recover ? <>
            <p>请填写爱发电订单号。订单留言中的绑定码需与当前账号一致。</p>
            <form onSubmit={e => { e.preventDefault(); void update(); }}>
              <input aria-label="爱发电订单号" inputMode="numeric" placeholder="爱发电订单号" required value={trade} onChange={e => setTrade(e.target.value)} />
              <button disabled={busy}>{busy ? "核对中…" : "核对"}</button>
            </form>
          </> : <>
            <p className="mb-summary">{plan.months * DAYS_PER_MONTH} 天 · 每日 {MEMBER_LIMIT} 积分 <b>¥{yuan(plan.cents)}</b></p>
            {closed ? <>
              <p>暂未开放购买。邮箱仅用于订阅开放通知。</p>
              <form onSubmit={e => { e.preventDefault(); void join(String(new FormData(e.currentTarget).get("email"))); }}>
                <input aria-label="通知邮箱" name="email" type="email" autoComplete="email" maxLength={120} required placeholder="name@example.com" />
                <button disabled={busy}>{busy ? "提交中…" : "通知我"}</button>
              </form>
            </> : manual ? <>
              <p>复制下方信息，扫码加微信后发送给站长。确认金额再付款，收到兑换码后回到本页开通。</p>
              <div className="mb-code"><code>{detail}</code><button onClick={copy}><Copy size={14} />{copied ? "已复制" : "复制"}</button></div>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="mb-qr" src={account.contact} width="236" height="300" alt="添加微信好友二维码" onError={() => setMessage("微信二维码加载失败，请稍后再试。")} />
              <a className="mb-save" href={account.contact} download="Yooco-微信好友码.jpg">保存好友码，用微信扫一扫识别相册图片</a>
              <button className="mb-button" onClick={() => { setRecover(true); setMessage(""); }}>已有兑换码</button>
            </> : <>
              {demo ? <p>正式购买时，在爱发电选择 <b>{plan.months} 个月</b>，把下方绑定码填入订单留言。演示已自动填写。</p> :
                <p>复制绑定码，在爱发电选择 <b>{plan.months} 个月</b>，将绑定码粘贴到<strong>订单留言</strong>。请核对金额再付款。</p>}
              <div className="mb-code"><code>{account.code}</code><button onClick={copy}><Copy size={14} />{copied ? "已复制" : "复制"}</button></div>
              {demo ? <>
                <button className="mb-button" disabled={busy} onClick={() => update()}>{busy ? "核对中…" : "模拟支付 ¥" + yuan(plan.cents)}</button>
              </> : <>
                <a href={account.checkout} className="mb-button" target="_blank" rel="noopener noreferrer">前往爱发电 <ArrowUpRight size={16} /></a>
                <p>付款后回到此页自动查收，请勿重复支付。</p>
                <button onClick={() => setRecover(true)}>已付款？输入订单号核对</button>
              </>}
            </>}
          </>}
          {message && !complete && <p role="alert">{message}</p>}
        </>}
      </dialog>
    </AccountLayout>
  );
}
