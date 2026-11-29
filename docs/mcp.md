# 远程 MCP（第一期）

给人看的说明页：`/mcp-guide`。首页顶栏的 MCP 图标进这一页。

程序调用地址：`https://www.yoooco.com/mcp`

认证：请求头 `Authorization: Bearer <API Key>`。没有有效钥匙就拒绝，不走网站上按 IP 给的试用。

钥匙在登录后的账号页 `/account` 签发。明文只出现一次，库里只存哈希。可以列出和吊销。

## 在 Cursor 里填写

设置里添加远程 MCP（Streamable HTTP），不要装本地包。

- URL：`https://www.yoooco.com/mcp`
- 请求头：`Authorization`
- 值：`Bearer ` 加上签发时看到的那把钥匙

说明页 `/mcp-guide` 在 Cursor 填法后面有一段可复制提示词，发给个人 AI 即可按步骤调用。

这一期只返回 JSON，不靠长连接。这个地址要等改动进入 master 之后，正式站才会有。没合之前不要对正式站做会改数据的请求。

## 三个工具

1. `yooco_credits`：查看这把钥匙所属账号的积分。不扣分。
2. `yooco_themes`：列出主题 id 和显示名。例如 `mono` 素墨、`serene` 静山、`island` 动森。
3. `yooco_normalize`：传入正文 `source`，可选 `theme`。成功扣 1 积分，返回结构化主题稿（document / template / summary）。不是能直接贴进微信的 HTML。失败不扣这次成功的积分。

不做：人味改写、改主题细节、读历史稿、OAuth、未登录试用、公众号 HTML、本地安装包。

## 限流

同一把 API Key 默认每分钟 30 次，环境变量 `MCP_KEY_PER_MINUTE`，最大 120。这是给连续调用几个工具留的，不是网站「同一 IP 每分钟 2 次」。

优化排版成功才扣该账号 1 积分，并计入全站每天 500 次。查积分和列主题不扣积分。

额度存储读不到或写不了时直接拒绝，不会跳过额度去排版。积分不够不会在这里自动扣款，仍由后台人工开通。
