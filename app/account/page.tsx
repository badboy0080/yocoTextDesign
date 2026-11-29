import type { Metadata } from "next";
import { AccountLayout } from "@/components/account-layout";
import { ApiKeysPanel } from "./api-keys-panel";

export const metadata: Metadata = {
  title: { absolute: "账号 | Yooco" },
  description: "登录后签发、查看和吊销远程 MCP 用的 API Key。",
  robots: { index: false, follow: false },
};

export default function AccountPage() {
  return (
    <AccountLayout section="账号" skin="obsidian">
      <article className="faq-page mcp-account">
        <p className="auth-eyebrow">YOOCO / 账号</p>
        <h1>API Key</h1>
        <p className="changelog-lead">
          远程 MCP 用这把钥匙。明文只在签发时出现一次。没有有效钥匙的请求一律拒绝，不会走网站上按 IP 给的试用。
        </p>
        <ApiKeysPanel />
      </article>
    </AccountLayout>
  );
}
