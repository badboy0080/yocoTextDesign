"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { REGEXP_ONLY_DIGITS } from "input-otp";
import { ArrowRight, Eye, EyeOff } from "lucide-react";
import { AccountLayout } from "@/components/account-layout";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { validEmail } from "@/lib/email-address";

const CODE_LENGTH = 6;

export function ResetPasswordPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [code, setCode] = useState("");
  const [sendingCode, setSendingCode] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [confirmError, setConfirmError] = useState("");
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const confirmRef = useRef<HTMLInputElement>(null);
  const emailChecked = useRef(false);
  const codeReady = code.length === CODE_LENGTH;

  function emailProblem(value: string) {
    const email = value.trim();
    if (!email) return "请先填写邮箱";
    if (!validEmail(email)) return "请填写有效的邮箱";
    return "";
  }

  function syncEmailError(force = false) {
    const message = emailProblem(emailRef.current?.value || "");
    if (!force && !emailChecked.current) return message;
    emailChecked.current = true;
    setEmailError(message);
    return message;
  }

  function syncPasswordErrors(force = false) {
    const password = passwordRef.current?.value || "";
    const confirm = confirmRef.current?.value || "";
    const passwordMessage = (password.length > 0 || force) && password.length < 8 ? "密码至少 8 位" : "";
    const confirmMessage = (confirm.length > 0 || (force && password.length >= 8)) && password !== confirm
      ? "两次密码不一致"
      : "";
    setPasswordError(passwordMessage);
    setConfirmError(confirmMessage);
    return !passwordMessage && !confirmMessage;
  }

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setTimeout(() => setCooldown((value) => Math.max(0, value - 1)), 1000);
    return () => window.clearTimeout(timer);
  }, [cooldown]);

  async function sendCode() {
    const message = syncEmailError(true);
    if (message) {
      emailRef.current?.focus();
      return;
    }
    const email = emailRef.current?.value.trim() || "";
    setSendingCode(true);
    setNotice("");
    try {
      const response = await fetch("/api/auth/reset-code", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await response.json().catch(() => ({})) as { message?: string };
      if (!response.ok) {
        setNotice(data.message || "验证码发送失败，请稍后再试。");
        return;
      }
      setCooldown(60);
      setNotice(data.message || "如果这个邮箱已经注册，验证码会发到邮箱。");
    } catch {
      setNotice("暂时无法连接本机账号服务。");
    } finally {
      setSendingCode(false);
    }
  }

  async function handleSubmit() {
    const emailMessage = syncEmailError(true);
    const passwordsOk = syncPasswordErrors(true);
    if (emailMessage) {
      emailRef.current?.focus();
      return;
    }
    if (!codeReady) {
      setNotice("请填写 6 位邮箱验证码。");
      return;
    }
    if (!passwordsOk) {
      if ((passwordRef.current?.value || "").length < 8) passwordRef.current?.focus();
      else confirmRef.current?.focus();
      return;
    }
    setBusy(true);
    setNotice("");
    try {
      const response = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          email: emailRef.current?.value || "",
          code,
          password: passwordRef.current?.value || "",
          confirmPassword: confirmRef.current?.value || "",
        }),
      });
      const data = await response.json().catch(() => ({})) as { message?: string };
      if (!response.ok) {
        setNotice(data.message || "暂时无法完成，请稍后再试。");
        return;
      }
      setDone(true);
      setNotice(data.message || "密码已改好，请用新密码登录。");
    } catch {
      setNotice("暂时无法连接本机账号服务。");
    } finally {
      setBusy(false);
    }
  }

  return (
    <AccountLayout section="重置密码" skin="obsidian">
      <div className="account-container auth-page is-register is-reset">
        <div className="account-index"><span>YOOCO / ACCOUNT</span><span>03 — 03</span></div>
        <div className="auth-grid">
          <section className="auth-editorial auth-editorial-register" aria-label="Yooco 账号说明">
            <div className="auth-editorial-top"><span>YOOCO / ACCOUNT</span><span>RESET</span></div>
            <div className="auth-editorial-center">
              <p className="auth-small-title">专注内容，也照顾呈现</p>
              <h1>先确认邮箱<br /><em>再设新密码。</em></h1>
              <p className="auth-editorial-caption">验证码发到注册邮箱，通过后才能改密码。</p>
            </div>
            <div className="auth-editorial-bottom"><span>文字 · 版式 · 阅读</span><span>YOOCO STUDIO</span></div>
          </section>

          <section className="auth-panel" aria-labelledby="auth-title">
            <div className="auth-panel-heading">
              <p className="auth-eyebrow">RESET ACCESS / 03</p>
              <h2 id="auth-title">{done ? "密码已改好" : "重置密码"}</h2>
              <p>{done ? "请用新密码登录。" : "填注册邮箱，收取验证码后设置新密码。"}</p>
            </div>

            {done ? (
              <div className="auth-form">
                {notice && <p className="auth-notice" role="status">{notice}</p>}
                <Link className="account-primary-button" href="/login">
                  去登录<ArrowRight size={19} aria-hidden="true" />
                </Link>
              </div>
            ) : (
              <div className="auth-form">
                <div className={`auth-field${emailError ? " is-invalid" : ""}`}>
                  <label htmlFor="auth-email">邮箱 <span className="auth-field-index">01</span></label>
                  <div className="auth-email-row">
                    <input
                      id="auth-email"
                      ref={emailRef}
                      type="email"
                      placeholder="name@example.com"
                      autoComplete="off"
                      inputMode="email"
                      aria-invalid={emailError ? true : undefined}
                      aria-describedby={emailError ? "auth-email-error" : undefined}
                      onInput={() => syncEmailError(false)}
                      onBlur={() => { if (emailRef.current?.value.trim() || emailChecked.current) syncEmailError(true); }}
                    />
                    <button type="button" className="auth-code-button" onClick={sendCode} disabled={sendingCode || cooldown > 0}>
                      {sendingCode ? "正在发送…" : cooldown > 0 ? `${cooldown} 秒后重发` : "获取验证码"}
                    </button>
                  </div>
                  {emailError && <small id="auth-email-error" className="auth-field-error" role="alert">{emailError}</small>}
                </div>
                <div className="auth-field">
                  <span>验证码 <span className="auth-field-index">02</span></span>
                  <div className="auth-otp">
                    <InputOTP
                      maxLength={CODE_LENGTH}
                      value={code}
                      onChange={(value) => setCode(value.replace(/\D/g, "").slice(0, CODE_LENGTH))}
                      pattern={REGEXP_ONLY_DIGITS}
                      inputMode="numeric"
                      pushPasswordManagerStrategy="none"
                      aria-label="邮箱验证码"
                      onPaste={(event) => {
                        const digits = (event.clipboardData?.getData("text") || "").replace(/\D/g, "").slice(0, CODE_LENGTH);
                        if (!digits) return;
                        event.preventDefault();
                        setCode(digits);
                      }}
                    >
                      <InputOTPGroup>
                        {Array.from({ length: CODE_LENGTH }, (_, index) => (
                          <InputOTPSlot key={index} index={index} />
                        ))}
                      </InputOTPGroup>
                    </InputOTP>
                  </div>
                  <small className="auth-field-hint">发到上面的邮箱，5 分钟内有效。可以整段粘贴。</small>
                </div>
                <label className={`auth-field${passwordError ? " is-invalid" : ""}`}>
                  <span>新密码 <span className="auth-field-index">03</span></span>
                  <span className="auth-password-wrap">
                    <input
                      ref={passwordRef}
                      type={showPassword ? "text" : "password"}
                      placeholder="至少 8 位字符"
                      autoComplete="off"
                      aria-invalid={passwordError ? true : undefined}
                      onInput={() => syncPasswordErrors(false)}
                    />
                    <button type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? "隐藏密码" : "显示密码"} aria-pressed={showPassword}>
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </span>
                  {passwordError && <small className="auth-field-error" role="alert">{passwordError}</small>}
                </label>
                <label className={`auth-field${confirmError ? " is-invalid" : ""}`}>
                  <span>确认新密码 <span className="auth-field-index">04</span></span>
                  <input
                    ref={confirmRef}
                    type="password"
                    placeholder="再次输入新密码"
                    autoComplete="off"
                    aria-invalid={confirmError ? true : undefined}
                    onInput={() => syncPasswordErrors(false)}
                  />
                  {confirmError && <small className="auth-field-error" role="alert">{confirmError}</small>}
                </label>
                <button className="account-primary-button" type="button" onClick={handleSubmit} disabled={busy || !codeReady} title={!codeReady ? "请先填写 6 位验证码" : undefined}>
                  {busy ? "正在提交…" : "设置新密码"}<ArrowRight size={19} aria-hidden="true" />
                </button>
                {notice && <p className="auth-notice" role="status">{notice}</p>}
              </div>
            )}

            <div className="auth-panel-bottom">
              <p>想起密码了？ <Link href="/login">返回登录 ↗</Link></p>
              <Link className="account-secondary-button" href="/studio.html">先打开工作台 <ArrowRight size={17} aria-hidden="true" /></Link>
            </div>
          </section>
        </div>
        <div className="account-tail"><span>01 / 专注内容</span><span>02 / 呈现细节</span><span>03 / 留住读者</span></div>
      </div>
    </AccountLayout>
  );
}
