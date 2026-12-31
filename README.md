<h1 align="center">
  <img src="./assets/readme/hero.svg" width="100%" alt="Yooco · 公众号排版工作台">
</h1>

<p align="center">把纯文本或 Markdown 粘进 Yooco，选好主题、检查手机效果，再把排版复制到微信公众号后台。</p>

<p align="center">
  <a href="https://www.yoooco.com/studio.html"><strong>打开工作台</strong></a> ·
  <a href="https://www.yoooco.com/works">精品模板</a> ·
  <a href="#本地运行">本地运行</a> ·
  <a href="https://www.yoooco.com/mcp-guide">MCP 接入</a>
</p>

<picture>
  <source media="(max-width: 600px)" srcset="./assets/readme/theme-comparison-mobile.png">
  <img src="./assets/readme/theme-comparison.png" width="100%" alt="同一篇《散步去看海》的排版对比。手札橙用橙色竖线标出小标题，深空青用暗底和绿色编号，柠边用黄色标题和描边引用框。">
</picture>

同一篇《散步去看海》，只换主题。样张取自「复制排版」的实际输出。[查看三版大图](./assets/readme/theme-comparison.png)

<details>
<summary>复制这份 Markdown 原稿，自己试一次</summary>

```markdown
# 散步去看海

周日早上，坐头班车去海边。下车时，卖早点的摊子才刚刚支起来。

## 退潮以后

一个小孩蹲在水边，看浪花涌上来，把沙滩上的脚印一枚枚带走。

> 海风把报纸翻到了下一页。
```

</details>

## 从原稿到公众号

1. **放入原稿**　在「原文」里粘贴文章。也可以在空白工作台点「试用示例」，无需登录，不扣积分。
2. **调整版式**　在「文章属性」里选择主题。用大纲跳到小标题，选中文字调整样式，或在空行输入 `/` 插入排版块。
3. **预览并复制**　用「手机预览」检查换行，再点「复制排版」。粘贴到公众号后台后，再预览一次图片、表格和深色背景。

<a href="./assets/readme/studio-phone.png"><img src="./assets/readme/studio-phone.png" width="100%" alt="工作台中用柠边主题预览《散步去看海》。左侧是大纲，中间是手机预览，右侧切换主题，顶部可复制排版。"></a>

**想让 AI 先排一版？** 登录后点「优化排版」，让 AI 识别文章结构并推荐主题。也可以只选一段文字，用「更具有人味」对照改写前后的内容。免费账号每天有 3 积分，北京时间零点重置。排版或改写每成功一次扣 1 积分。

<details>
<summary>按文章风格挑选 16 套精选主题</summary>

| 想要的效果 | 可以先试 |
| --- | --- |
| 清爽的教程和清单 | 清氧绿、票据卡、平涂 |
| 留白多的随笔和长文 | 素墨、静山、手札橙、质感 |
| 对比鲜明的科技或产品稿 | 深空青、柠边、包豪、商业 |
| 有刊物感的评论和活动稿 | 报章、撕贴 |
| 轻松的故事和生活分享 | 乐几、表情、动森 |

另有经典模式。可以手动调整字号、行距和配色，用「导出」保存 JSON 文件，之后再「导入」复用。

</details>

## 本地运行

在仓库根目录使用 Node.js 22.13.0 或更高版本。

```bash
npm install
npm run dev
```

打开 [localhost:5173/studio.html](http://localhost:5173/studio.html)，点「试用示例」即可检查排版和复制，无需配置 AI 密钥。

若 5173 已被占用，运行 `npm run dev -- --port 5347`，打开[备用地址](http://localhost:5347/studio.html)。

<details>
<summary>启用 AI 排版与改写</summary>

在根目录创建 `.env.local`，填写服务端配置后重启。密钥文件请勿提交。

```dotenv
DEEPSEEK_API_KEY=
# 可选，留空时改写复用排版密钥
DEEPSEEK_TOOLS_API_KEY=
# 可选，默认模型
DEEPSEEK_MODEL=deepseek-flash
```

AI 功能还需要登录，服务端需要能访问 DeepSeek。配置读取见 [runtime-env.ts](./lib/runtime-env.ts) 和 [vite.config.ts](./vite.config.ts)。

</details>

<details>
<summary>注册、验证码与邮件配置</summary>

注册需要 6 位邮箱验证码，邀请码可选。本地开发时，发信必填项全部留空，注册验证码可从服务端日志或发码响应中查看。只填部分配置时不会回显，生产环境也不会回显。

正式发信使用腾讯云邮件推送（SES）。在[邮件推送控制台](https://console.cloud.tencent.com/ses)验证发信域名，创建发信地址并申请邮件模板，正文包含 `{{code}}`。模板通过审核后，将下列配置写入服务端环境变量。

```dotenv
TENCENT_SECRET_ID=
TENCENT_SECRET_KEY=
SES_FROM_EMAIL=
SES_TEMPLATE_ID=
SES_REGION=ap-hongkong
```

`SES_FROM_EMAIL` 可填邮箱或 `Yooco <noreply@example.com>`。地域需匹配发信域名，支持 `ap-hongkong` 和 `ap-guangzhou`。开发回显规则见 [otp-mail.ts](./lib/otp-mail.ts)。

</details>

<details>
<summary>账号权限与会员开关</summary>

`/admin` 用于管理账号等级和每日额度。不限积分账号及 `ADMIN_EMAILS` 名单内的账号可以进入。多个邮箱用逗号分隔。单独修改等级不会授予管理权限。预置账号的额度保底规则见 [local-accounts.ts](./lib/local-accounts.ts)。

只有 `ADMIN_EMAILS` 中的站长可以配置微信好友码、核款发码和控制购买入口。未开放时，订阅页支持登记开放通知。开放后，由站长人工核款，用户用原账号兑换。详见[会员配置与验证](./docs/afdian-membership.md)。

</details>

### 检查与构建

| 命令 | 用途 |
| --- | --- |
| `npm run check` | 运行项目检查 |
| `npm run build` | 构建 vinext 版本 |
| `npm start` | 本地预览 vinext 构建结果 |
| `npm run build:edgeone` | 构建 [EdgeOne](./edgeone.json) 版本 |

## 开发入口

- **工作台**　[界面](./public/studio.html) · [编辑与复制](./public/app.js) · [主题](./public/themes.js)
- **AI 排版**　[积分校验](./app/api/normalize/route.ts) · [结构与主题建议](./lib/deepseek-normalizer.js)
- **远程 MCP**　[接入说明](./docs/mcp.md) · [工具实现](./lib/mcp-http.js)

通过 MCP 可以查积分、列出主题、生成结构化稿件。需要公众号富文本时，请从工作台复制。

[打开 Yooco](https://www.yoooco.com/) · [常见问题](https://www.yoooco.com/faq) · [会员方案](https://www.yoooco.com/subscribe)
