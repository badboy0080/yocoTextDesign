import { discardIssuedCode, issueEmailCode } from "@/lib/email-otp";
import { normalizeEmail, validEmail } from "@/lib/email-address";
import { accountEmailRegistered } from "@/lib/local-accounts";
import { deliverOtpEmail } from "@/lib/otp-mail";

const noStore = { "cache-control": "no-store" };
const SENT_MESSAGE = "如果这个邮箱已经注册，验证码会发到邮箱。";

/** 与 lib/edgeone-rate-limit.ts 的 clientIp 看同一套请求头。 */
function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for") || "";
  const first = forwarded.split(",")[0]?.trim();
  return (
    first ||
    request.headers.get("x-real-ip")?.trim() ||
    request.headers.get("eo-connecting-ip")?.trim() ||
    request.headers.get("true-client-ip")?.trim() ||
    "unknown"
  );
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null) as { email?: string } | null;
  const email = normalizeEmail(String(body?.email || ""));
  if (!validEmail(email) || email.length > 120) {
    return Response.json({ ok: false, message: "请填写有效的邮箱。" }, { status: 400, headers: noStore });
  }

  const registered = await accountEmailRegistered(email);
  if (!registered) {
    return Response.json({ ok: true, message: SENT_MESSAGE }, { headers: noStore });
  }

  const issued = await issueEmailCode({ email, ip: clientIp(request) });
  if (!issued.ok) {
    return Response.json({ ok: false, message: issued.message }, { status: issued.status, headers: noStore });
  }

  const sent = await deliverOtpEmail(issued.email, issued.code);
  if (!sent.ok) {
    await discardIssuedCode(issued.email, issued.issuedAt);
    return Response.json({ ok: false, message: sent.message }, { status: 502, headers: noStore });
  }

  // 重置发码不回显验证码。开发环境也不把码写进响应。
  return Response.json({ ok: true, message: SENT_MESSAGE }, { headers: noStore });
}
