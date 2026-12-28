import { verifyEmailCode } from "@/lib/email-otp";
import { resetAccountPassword } from "@/lib/local-accounts";

const noStore = { "cache-control": "no-store" };

export async function POST(request: Request) {
  const body = await request.json().catch(() => null) as {
    email?: string;
    code?: string;
    password?: string;
    confirmPassword?: string;
  } | null;
  const password = String(body?.password || "");
  const confirmPassword = String(body?.confirmPassword || "");
  if (password.length < 8) {
    return Response.json({ ok: false, message: "密码至少 8 位。" }, { status: 400, headers: noStore });
  }
  if (password !== confirmPassword) {
    return Response.json({ ok: false, message: "两次密码不一致。" }, { status: 400, headers: noStore });
  }

  const verified = await verifyEmailCode({
    email: String(body?.email || ""),
    code: String(body?.code || ""),
  });
  if (!verified.ok) {
    return Response.json({ ok: false, message: verified.message }, { status: verified.status, headers: noStore });
  }

  const result = await resetAccountPassword({
    email: String(body?.email || ""),
    password,
  });
  if (!result.ok) {
    return Response.json({ ok: false, message: result.message }, { status: result.status, headers: noStore });
  }

  return Response.json(
    { ok: true, message: "密码已改好，请用新密码登录。" },
    { headers: noStore },
  );
}
