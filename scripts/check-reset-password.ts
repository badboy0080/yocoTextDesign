import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  OTP_TTL_MS,
  enableMemoryOtpStoreForTests,
  issueEmailCode,
  resetOtpMemory,
  verifyEmailCode,
} from "../lib/email-otp";
import {
  accountEmailRegistered,
  accountPasswordMatchesForTests,
  createAccountForTests,
  resetAccountPassword,
} from "../lib/local-accounts";
import { POST as resetCodePost } from "../app/api/auth/reset-code/route";
import { POST as resetPasswordPost } from "../app/api/auth/reset-password/route";

const root = path.dirname(fileURLToPath(new URL("../package.json", import.meta.url)));

function assert(condition: unknown, message: string) {
  if (!condition) throw new Error(message);
}

function read(relative: string) {
  return readFileSync(path.join(root, relative), "utf8");
}

function sixDigits(value: string) {
  return /^\d{6}$/.test(value);
}

const prevEnv = {
  NODE_ENV: process.env.NODE_ENV,
  OTP_DEV_ECHO: process.env.OTP_DEV_ECHO,
  TENCENT_SECRET_ID: process.env.TENCENT_SECRET_ID,
  TENCENT_SECRET_KEY: process.env.TENCENT_SECRET_KEY,
  SES_REGION: process.env.SES_REGION,
  SES_FROM_EMAIL: process.env.SES_FROM_EMAIL,
  SES_TEMPLATE_ID: process.env.SES_TEMPLATE_ID,
};

function restoreEnv() {
  for (const [key, value] of Object.entries(prevEnv)) {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
}

function clearMailEnv() {
  delete process.env.TENCENT_SECRET_ID;
  delete process.env.TENCENT_SECRET_KEY;
  delete process.env.SES_REGION;
  delete process.env.SES_FROM_EMAIL;
  delete process.env.SES_TEMPLATE_ID;
}

function captureDevCodes() {
  const codes: string[] = [];
  const original = console.info;
  console.info = (...args: unknown[]) => {
    const line = args.map(String).join(" ");
    const matched = line.match(/开发环境验证码 [^:]+: (\d{6})/);
    if (matched?.[1]) codes.push(matched[1]);
  };
  return {
    last() {
      return codes.at(-1) || "";
    },
    restore() {
      console.info = original;
    },
  };
}

const authPage = read("components/auth-page.tsx");
const resetPage = read("components/reset-password-page.tsx");
const resetCodeRoute = read("app/api/auth/reset-code/route.ts");
const resetPasswordRoute = read("app/api/auth/reset-password/route.ts");
const accounts = read("lib/local-accounts.ts");

assert(authPage.includes('href="/forgot-password"') && authPage.includes("忘记密码"), "登录页要有忘记密码入口");
assert(resetPage.includes("设置新密码") && resetPage.includes("/api/auth/reset-code"), "重置页要能发码并设置新密码");
assert(!resetPage.includes("devCode"), "重置页不能展示接口回显的验证码");
assert(resetCodeRoute.includes("issueEmailCode") && resetCodeRoute.includes("deliverOtpEmail"), "重置发码要复用现有验证码和发信");
assert(!resetCodeRoute.includes("devCode") && !resetCodeRoute.includes("otpSentBody"), "重置发码响应不能带回验证码");
assert(resetPasswordRoute.includes("verifyEmailCode") && resetPasswordRoute.includes("resetAccountPassword"), "重置要先校验验证码再改密码");
assert(resetPasswordRoute.includes('{ ok: true, message: "密码已改好，请用新密码登录。" }'), "重置成功响应只能回报改好了");
assert(!/ADMIN_EMAILS|unlimitedUses|isAdminAccount/.test(resetCodeRoute + resetPasswordRoute), "重置接口不能给管理员开后门");
assert(accounts.includes("管理员和普通账号走同一条路"), "改密码不能按管理员分开处理");

enableMemoryOtpStoreForTests();
Object.assign(process.env, { NODE_ENV: "development" });
clearMailEnv();

const email = "reset-preview@example.com";
const oldPassword = "old-pass-1";
const newPassword = "new-pass-2";
await createAccountForTests({ email, name: "预览", password: oldPassword });
assert(await accountEmailRegistered(email), "测试账号要能查到");
assert(await accountPasswordMatchesForTests(email, oldPassword), "重置前旧密码要能对上");

const issued = await issueEmailCode({ email, ip: "2.2.2.2", now: 10_000 });
assert(issued.ok && sixDigits(issued.code), "重置前要能发出验证码");
if (!issued.ok) throw new Error("unreachable");
const expired = await verifyEmailCode({ email, code: issued.code, now: 10_000 + OTP_TTL_MS });
assert(!expired.ok && expired.message === "验证码已过期，请重新获取。", "满 5 分钟的重置验证码要作废");

resetOtpMemory();
const fresh = await issueEmailCode({ email, ip: "2.2.2.2", now: 20_000 });
assert(fresh.ok, "过期后要能再发一张");
if (!fresh.ok) throw new Error("unreachable");
const verified = await verifyEmailCode({ email, code: fresh.code, now: 20_100 });
assert(verified.ok, "未过期的验证码要通过");
const reused = await verifyEmailCode({ email, code: fresh.code, now: 20_200 });
assert(!reused.ok && reused.message === "请先获取验证码。", "用过的验证码要作废");
const changed = await resetAccountPassword({ email, password: newPassword });
assert(changed.ok, "校验通过后要能改密码");
assert(!(await accountPasswordMatchesForTests(email, oldPassword)), "旧密码重置后不能再用");
assert(await accountPasswordMatchesForTests(email, newPassword), "新密码要能对上");

const adminEmail = "reset-admin@example.com";
await createAccountForTests({
  email: adminEmail,
  name: "预览管理",
  password: oldPassword,
  unlimitedUses: true,
});
resetOtpMemory();
const adminIssued = await issueEmailCode({ email: adminEmail, ip: "2.2.2.2", now: 30_000 });
assert(adminIssued.ok, "不限次数账号也要能走同一套发码");
if (!adminIssued.ok) throw new Error("unreachable");
assert((await verifyEmailCode({ email: adminEmail, code: adminIssued.code, now: 30_100 })).ok, "不限次数账号也要先过验证码");
assert((await resetAccountPassword({ email: adminEmail, password: newPassword })).ok, "不限次数账号也走同一套改密码");
assert(await accountPasswordMatchesForTests(adminEmail, newPassword), "不限次数账号重置后要用新密码");

resetOtpMemory();
const capture = captureDevCodes();
try {
  const unknown = await resetCodePost(
    new Request("http://local/api/auth/reset-code", {
      method: "POST",
      body: JSON.stringify({ email: "nobody-reset@example.com" }),
    }),
  );
  const unknownBody = await unknown.json() as { ok?: boolean; message?: string; devCode?: string };
  const unknownText = JSON.stringify(unknownBody);
  assert(unknown.ok && unknownBody.ok && unknownBody.message === "如果这个邮箱已经注册，验证码会发到邮箱。", "没注册的邮箱也回同一句，避免被用来试邮箱");
  assert(!unknownBody.devCode && !/\d{6}/.test(unknownText), "没注册时响应里不能出现验证码");
  assert(!capture.last(), "没注册的邮箱不能真发验证码");

  const sent = await resetCodePost(
    new Request("http://local/api/auth/reset-code", {
      method: "POST",
      body: JSON.stringify({ email }),
    }),
  );
  const sentBody = await sent.json() as { ok?: boolean; message?: string; devCode?: string };
  const sentText = JSON.stringify(sentBody);
  assert(sent.ok && sentBody.message === "如果这个邮箱已经注册，验证码会发到邮箱。", "已注册邮箱要提示去查收");
  assert(!sentBody.devCode && !sentText.includes(capture.last() || "______"), "重置发码响应不能带回验证码");
  const routeCode = capture.last();
  assert(sixDigits(routeCode), "开发环境要把验证码记在服务端日志里，方便本地测");

  const badConfirm = await resetPasswordPost(
    new Request("http://local/api/auth/reset-password", {
      method: "POST",
      body: JSON.stringify({
        email,
        code: routeCode,
        password: "another-pass",
        confirmPassword: "mismatch-pass",
      }),
    }),
  );
  assert(badConfirm.status === 400, "两次密码不一致时不能改");

  const reset = await resetPasswordPost(
    new Request("http://local/api/auth/reset-password", {
      method: "POST",
      body: JSON.stringify({
        email,
        code: routeCode,
        password: "final-pass",
        confirmPassword: "final-pass",
      }),
    }),
  );
  const resetBody = await reset.json() as { ok?: boolean; message?: string; password?: string; devCode?: string };
  const resetText = JSON.stringify(resetBody);
  assert(reset.ok && resetBody.message === "密码已改好，请用新密码登录。", "验证码对了要能改好密码");
  assert(!resetBody.password && !resetBody.devCode && !resetText.includes("final-pass") && !resetText.includes(routeCode), "重置成功响应不能带回密码或验证码");
  assert(await accountPasswordMatchesForTests(email, "final-pass"), "接口重置后新密码要生效");

  const again = await resetPasswordPost(
    new Request("http://local/api/auth/reset-password", {
      method: "POST",
      body: JSON.stringify({
        email,
        code: routeCode,
        password: "final-pass",
        confirmPassword: "final-pass",
      }),
    }),
  );
  const againBody = await again.json() as { message?: string };
  assert(!again.ok && againBody.message === "请先获取验证码。", "用过的验证码不能再重置一次");
} finally {
  capture.restore();
  restoreEnv();
}

console.log("reset password checks ok");
