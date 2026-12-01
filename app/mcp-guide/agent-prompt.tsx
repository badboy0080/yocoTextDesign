"use client";

import { useState } from "react";

export const MCP_AGENT_PROMPT = `请用 Yooco 的远程 MCP 帮我排版下面这篇文章。

连接方式：
- 地址：https://www.yoooco.com/mcp
- 请求头：Authorization: Bearer <在这里填我的 API Key>
- 先到 https://www.yoooco.com/account 登录并签发钥匙。没有钥匙就停下来告诉我，不要编造，也不要走未登录试用。

步骤：
1. 先调用 yooco_credits，确认积分还够。
2. 再调用 yooco_themes，列出可用主题。如果我已经指定主题，就用我指定的，不要自己编主题名。
3. 调用 yooco_normalize，把下面正文按选定主题优化排版。成功会扣 1 积分。
4. 成功后，工具返回的文字就是能直接复制进微信公众号编辑器的稿。请把这一段原样交给我。不要再转换成别的格式，也不要自己重排。

如果连不上、钥匙无效、积分不够、或额度存不上被拒绝，直接告诉我原因，不要改用别的接口，也不要编造排版结果。

文章主题：（可选，不填就先列主题让我选）
文章正文：
（在这里贴正文）
`;

export function AgentPrompt() {
  const [note, setNote] = useState("");

  async function copyPrompt() {
    try {
      await navigator.clipboard.writeText(MCP_AGENT_PROMPT);
      setNote("已复制。");
    } catch {
      setNote("复制失败，请手动选中。");
    }
  }

  return (
    <section className="mcp-guide-prompt">
      <div className="mcp-guide-prompt-head">
        <h2>发给个人 agent 的提示词</h2>
        <button type="button" onClick={() => void copyPrompt()}>复制</button>
      </div>
      <p>把下面这段复制给个人 AI（Cursor、Grok Bot 等）。把钥匙和正文填进去，就可以按步骤调用 MCP 排版。</p>
      <pre><code>{MCP_AGENT_PROMPT}</code></pre>
      <p role="status">{note}</p>
    </section>
  );
}
