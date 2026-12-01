import type { Metadata } from "next";
import Link from "next/link";
import { AccountLayout } from "@/components/account-layout";
import { absoluteUrl } from "@/lib/site-seo";
import { AgentPrompt } from "./agent-prompt";

const title = "远程 MCP | Yooco";
const description = "在 Cursor 里用 API Key 连接 Yooco 远程 MCP：查积分、列主题、优化排版。";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: absoluteUrl("/mcp-guide") },
};

export default function McpGuidePage() {
  return (
    <AccountLayout section="MCP" skin="obsidian">
      <article className="faq-page mcp-guide">
        <p className="auth-eyebrow">YOOCO / MCP</p>
        <h1>远程 MCP</h1>
        <p className="changelog-lead">
          这是给 Cursor 这类客户端看的说明。程序调用的地址和这个页面不是同一个。第一期用 API Key，不做本地安装包。
        </p>

        <section>
          <h2>接口地址</h2>
          <p>
            程序请向 <code>https://www.yoooco.com/mcp</code> 发 POST。类型是 Streamable HTTP。这一期直接返回 JSON。
          </p>
        </section>

        <section>
          <h2>领取钥匙</h2>
          <p>
            先<Link href="/login">登录</Link>，再到<Link href="/account">账号页</Link>签发 API Key。明文只在签发当时出现一次，关掉或刷新后只剩前缀。可以在同一页吊销。
          </p>
          <p>没有有效钥匙的请求一律拒绝。第一期不允许未登录试用，也不会按 IP 给试用次数。</p>
        </section>

        <section>
          <h2>在 Cursor 里添加</h2>
          <ol>
            <li>打开设置，添加远程 MCP。</li>
            <li>类型选 Streamable HTTP。不要装本地包。</li>
            <li>URL 填 <code>https://www.yoooco.com/mcp</code>。</li>
            <li>添加请求头，名称是 <code>Authorization</code>。</li>
            <li>值是 <code>Bearer</code>，加一个空格，再加签发时看到的钥匙。</li>
          </ol>
        </section>

        <AgentPrompt />

        <section>
          <h2>可以调用的工具</h2>
          <ol>
            <li><code>yooco_credits</code>：查这把钥匙所属账号的积分。不扣分。</li>
            <li><code>yooco_themes</code>：列出主题标识和显示名，例如素墨、静山、动森。</li>
            <li>
              <code>yooco_normalize</code>：传入正文，可选主题。成功扣 1 积分。返回的就是能直接复制进微信公众号编辑器的稿，和工作台「复制排版」是同一套。失败不会扣掉这次成功的积分，也不会给一份能贴的稿。
            </li>
          </ol>
        </section>

        <section>
          <h2>第一期不做</h2>
          <p>不允许未登录试用。不做人味改写。不读历史稿。不做 OAuth。不提供本地安装包。</p>
          <p>额度如果存不上或读不出来，会直接拒绝，不会跳过额度继续排版。这里不能付款，积分仍由后台人工开通。同一把钥匙默认每分钟最多 30 次。</p>
        </section>
      </article>
    </AccountLayout>
  );
}
