import type { Metadata } from "next";
import { ResetPasswordPage } from "@/components/reset-password-page";

export const metadata: Metadata = {
  title: "重置密码 · Yooco",
  description: "用邮箱验证码重设 Yooco 登录密码。",
};

export default function ForgotPasswordPage() {
  return <ResetPasswordPage />;
}
