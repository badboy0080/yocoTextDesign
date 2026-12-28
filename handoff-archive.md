# 历史交接记录

### 2026-12-22 去掉墨封面并加上右下角反馈

- 想做什么：从含 #128 的 master 开预览，去掉「墨封面」，并在主要页面右下角加反馈。未登录可提交文字或图片。站长能私下看。不合并不部署。
- 做成了什么：墨封面从主题列表、随机、优化、精品模板筛选和 MCP 名单拿掉。反馈存在 `yooco-feedback`，图片不进文章图片库。站长登录后到 `/admin/feedback` 看。
- 改了哪些文件：主题和检查相关文件、`lib/feedback-store.js`、反馈接口和查看页、`public/feedback.js`、`public/feedback.css`、`docs/previews/feedback/01` 到 `05`、`handoff-log.md`。
- 如何验证：当时 `npm run check` 27 项通过。首页能打开表单并提交。未登录读站长接口会被拒绝。没登录阿超的真实账号，没真调 DeepSeek，没扣积分。
- 待办/风险：当时按钮还是红底白字。后来按附图改成了发光眼睛。还没合并，还没部署。

### 2026-12-18 说明页去掉「第一期不做」

- 想做什么：从 `/mcp-guide` 删掉末尾「第一期不做」整段。不改 MCP 接口、鉴权、积分和限流。只开预览 PR，不合并不部署。
- 做成了什么：说明页末尾那一节（标题和两段正文）删掉，后面没有空标题或空卡片。开头「不做本地安装包」和领取钥匙里「第一期不允许未登录试用」留着。检查改成确认这一段不再出现在说明页上。文档统计已在 master，这次只合上交接日志，统计本身没改。
- 改了哪些文件：`app/mcp-guide/page.tsx`、`scripts/check-mcp.js`、`docs/previews/mcp-guide/guide-day-no-phase1.png`、`docs/previews/mcp-guide/guide-night-no-phase1.png`、`handoff-log.md`、`handoff-archive.md`。
- 如何验证：接到 master 后 `npm run check` 25 项通过。本地打开 `/mcp-guide`，白天整页和黑夜底部都停在「可以调用的工具」和页脚，没有「第一期不做」。没登录，没真调 DeepSeek，没扣积分。
- 待办/风险：还没合并，还没部署。正式站 https://www.yoooco.com/mcp-guide 仍看得到这一段。

### 2026-12-21 会员闪卡

按阿超要求生成月度、季度、年度三张正方形 PNG，放在 `output/membership/cards/`。已核对中英文、1254 × 1254 尺寸和压缩包。未更换网页素材，未上传。

### 2026-12-21 爱发电会员本地体验

- 阿超还未创建爱发电方案，先体验会员订阅，不开真实支付。
- 新增首页入口、四档订阅页和模拟开通、续费、重置。接入爱发电查单、通知、按账号绑定及付费期间额度，正式站入口默认关闭。
- 文件在 `app/subscribe`、`app/api/membership`、`app/home-landing.tsx`、`app/account.css`、`components/subscribe-page.tsx`、`lib/{afdian,membership,membership-plans,local-accounts,edgeone-rate-limit}.ts`、`scripts/check-membership.js` 和 `docs/afdian-membership.md`。
- Chrome 1440、1280、390 日夜截图、开通与续费流程通过。25 项统一检查、1029 种积分情况、类型检查、改动文件静态检查和正式构建通过。单独运行的 SEO 脚本仍要求原首页旧句，已核实改前也缺少该句。
- 未部署。演示不影响真实积分。真实价格、平台准入、云端回调与退款处理待确认。

### 2026-12-18 工作台文档统计

- 想做什么：给作者看字数、字符数、阅读时长。先放在右侧栏底部，阿超接着要求挪到文章纸面下面。复制稿里不要出现。只开预览 PR。
- 做成了什么：三项在文章区域下面、底部「恢复 / 导出 / 导入」上面，居中一行。右侧栏不再显示。数字只读原文框，切视图不会跳。
- 改了哪些文件：`public/doc-stats.js`、`public/studio.html`、`public/studio-workspace.css`、`scripts/check-doc-stats.js`、`docs/previews/doc-stats/`、`handoff-log.md`、`handoff-archive.md`、`workUp.md`。
- 如何验证：本机工作台：空稿 0 / 0 / 0秒；试用示例 1007 / 1220 / 2分31秒；文末加一句后 1015 / 1229 / 2分32秒，切回排版结果仍是这组。复制稿的 HTML 和纯文本都没有这三项。截图在 `docs/previews/doc-stats/`。没登录，没真调 DeepSeek，没扣积分。
- 待办/风险：已合进 master `253ded5`，没有部署。没有贴进公众号后台。窄屏只看了样式，没有再截一张。

### 2026-12-14 首页纸书交互与工作台布局

- 阿超希望减少说明、增强纸书真实感、优化工作台布局和编辑连续性，保留文章成品、接口和积分规则。
- 落地限幅拖动、曲面翻页和精简样稿选集。工作台主操作并排，两侧可收起，改字后快速切样式不丢字，贴图上传期间换主题仍核对位置。
- 首页改动在 `app/home-landing.tsx`、`app/home-{book,turn}.css` 和 `components/home-{showcase,parallax,flip-book}.tsx`，工作台在 `public/studio.html`、`public/studio-workspace.css`、`public/app.js`、`public/preview-outline.js`。另更新首页动效检查、交接和复盘。
- Ego 和 Chrome 复测 1440、1280、390、日夜及减少动效。1280 宽中央区由 540 增至 804，1440 由 700 增至 940。24 项脚本、类型检查、改动的首页文件静态检查和本地构建通过。18 主题 × 3 屏宽 × 6 状态复制稿一致。
- 模型、上传和剪贴板用本地模拟。录屏时帧间隔中位数仍为 16.7 毫秒，拖动和工作台部分慢帧耗时增加。未测真机、Safari 和公众号后台。未部署。

### 2026-12-13 首页和工作台优化提示词

- 目标是用 pstack:sharpen 把书的真实感、拖动手感、界面减字和工作台布局写成可验证的任务。
- 对照代码及已有截图，确认首屏跟随鼠标倾斜、书架按键翻页和空稿指引位置冲突。提示词要求实测后推荐方案，审美偏好留给阿超。
- 只写了 `docs/design/home-studio-prompt.md` 并更新两份交接日志。未改页面、未实测手感、未部署。

### 2026-12-10 粘贴图片落到光标处

- 想做什么：在已排版的文章里，光标放在一段文字中间或两段之间，Ctrl+V 一张图，图要出现在光标处，不要出现在文章底部。复制到公众号的稿也要留在这个位置。只开预览 PR，不合并不部署。
- 做成了什么：上传前先记下光标。选区在预览容器自己身上时，记成「两段之间」，插到上一段后面；没有上一段就插到开头。点在段间距时，把光标收到上一段末尾或下一段开头。焦点不在文章上、但选区还在文章里时，粘贴仍按这个光标处理。段落中间仍按光标把这一段拆开。
- 改了哪些文件：`public/app.js`、`public/studio.html`、`scripts/check-insert-media.js`、`scripts/check-deai-toolbar.js`、`scripts/check-mobile-layout.js`、`scripts/check-selection-popup.js`、`docs/previews/paste-caret/`、`handoff-log.md`、`handoff-archive.md`、`workUp.md`。
- 如何验证：`npm run check` 23 项通过。无头浏览器里，光标放在第二段「银杏」后面，上传过程中清掉选区，图仍出现在这一句中间，第四段留在底部。选区直接落在预览容器上，以及点在两段之间的空白上再贴，图都在两段之间，不是文末。复制稿 img src 是 `https://www.yoooco.com/api/article-images/` 加 32 位编号，图的顺序和预览一致。截图在 `docs/previews/paste-caret/`。没登录，没真调 DeepSeek，没扣积分。
- 待办/风险：没有在真实系统剪贴板上按 Ctrl+V（无头浏览器写图片剪贴板被拒绝）。没有贴进公众号后台。没有部署，正式站还读不到这些新图。

### 2026-12-09 工作台插入图片和链接

- 想做什么：在文章光标处贴图片，输入 `/` 插入图片和链接。本机图存到自己的图片库，复制稿用 yoooco.com 的 https 地址，不要再换成上传说明。只开预览 PR，不合并不部署。
- 做成了什么：贴图按光标拆开这一段。斜杠菜单有「图片」和「链接」。本机图经 `/api/article-images` 存进 `yooco-article-images`，单张 2MB，同一地址每分钟 30 张、每天 200 张，编号是 32 位随机数。复制稿 img src 是 `https://www.yoooco.com/api/article-images/<编号>`。
- 改了哪些文件：`public/app.js`、`public/slash-cards.js`、`public/copy-image.js`、`public/styles.css`、`public/studio.html`、`lib/article-images.js`、`app/api/article-images/`、`scripts/check-insert-media.js`、`scripts/check-article-images.js`、`scripts/check-slash-cards.js`、`scripts/check-deai-toolbar.js`、`scripts/check-mobile-layout.js`、`scripts/check-selection-popup.js`、`docs/previews/insert-media/`、`handoff-log.md`、`handoff-archive.md`、`workUp.md`。
- 如何验证：`npm run check` 22 项通过。本地贴图后预览能从自己的接口读出同一张图，复制稿 src 是正式站地址，没有 data、blob，也没有「请在公众号里上传这张原图」。没登录，没真调 DeepSeek，没扣积分。
- 待办/风险：没有在微信公众号后台真贴，也没有部署，所以正式站还读不到这些图。热链图公众号仍可能下载失败。本地开发用缓存代替图片库，正式环境才写 EdgeOne Blob。

### 2026-12-05 记下模型 token

- 想做什么：每次真正打到模型、回包里带了 usage，就把 prompt、completion、total 按北京时间的自然日记下。早上能报昨天用了多少 token。不编历史，不换算成钱。不合并不部署。
- 做成了什么：优化排版仍是 `normalizeWithDeepSeek` 一处记账，工作台和 MCP 只是来源不同。人味改写在 `humanizeText` 记另一栏。写进原来的统计存储。`/api/metrics` 口令通过后多一段 `tokens`。内部漏斗页能看到昨天和按天。记账失败只打日志。
- 改了哪些文件：`lib/model-usage.js`、`lib/analytics-store.ts`、`lib/deepseek-normalizer.js`、`lib/deepseek-tools.js`、`app/api/normalize/route.ts`、`app/api/tools/route.ts`、`app/mcp/route.ts`、`app/api/metrics/route.ts`、`app/metrics/page.tsx`、`scripts/check-model-usage.js`、`docs/previews/token-usage/`、`CONTEXT.md`、`handoff-log.md`、`handoff-archive.md`、`workUp.md`。
- 如何验证：`npm run check` 20 项通过。假回包走了工作台、MCP、人味、重试、没带 usage、请求失败、记账抛错。超时仍是 120 秒，三句失败提示没改。本地统计口返回了 `tokens`，昨天是 0。截图用的是示例 JSON 里的假数。没登录，没真调 DeepSeek，没扣积分。
- 待办/风险：还没合并，还没部署，正式站没有这段记录。更早的用量补不回来。部署成功之后的新调用才会进账。

### 2026-12-03 动森 P0 接到 120 秒超时

- 想做什么：PR #107 和已合进 master 的 #118 冲突了。只解冲突。超时留 120 秒。动森纸面、原位对焦、人味按钮位置不动。不合并不部署。
- 做成了什么：真正打架的只有交接摘要。超时代码自动合上，仍是 120 秒。动森配方还在。缓存键没改：`island-v4`、`normalize-focus-v1`、`island-focus-v1`。2026-11-23 那句没改。
- 改了哪些文件：`handoff-log.md`、`handoff-archive.md`、`workUp.md`。另外接上了 master 的 `edgeone.json`、`lib/deepseek-normalizer.js`、`scripts/check-normalize-output.js`、`scripts/check-normalize-timeout.js`。
- 如何验证：`npm run check` 19 项通过。动森样式文件没有改，所以没有新截图。超时是 120 秒。
- 待办/风险：PR #107 还没合并，没部署。没贴微信，没真调 DeepSeek。

### 2026-11-30 动森 P0 接到当前 master

- 想做什么：PR #107 又和当前 master 冲突了。只解冲突。动森纸面留下。入场跟 master 现在的原位对焦，不退回四周落入。人味按钮留在文章上方。不合并不部署。
- 做成了什么：文章样式缓存留动森，工作台样式缓存留原位对焦，脚本缓存合成一档。更新日志页面按 master 拿掉。2026-11-23 那句「本次尚未上线」没改。动森纸面样式文件没改。
- 改了哪些文件：`public/studio.html`、`scripts/check-island-changelog.js`、`scripts/check-mobile-layout.js`、`scripts/check-selection-popup.js`、`scripts/check-deai-toolbar.js`、`handoff-log.md`、`handoff-archive.md`、`workUp.md`。入场和人味按钮是 master 原样合进来的。
- 如何验证：`npm run check` 19 项通过。动森样式文件没有改，所以没有新截图。入场代码和 master 的原位对焦一致。
- 待办/风险：PR #107 还没合并，没部署。没贴微信，没真调 DeepSeek。

### 2026-11-29 去掉更新日志

- 想做什么：站点上不要再出现「更新日志」，`/changelog` 也不再提供。只开预览 PR，不合、不部署、不打正式站。
- 做成了什么：首页顶栏、工作台侧栏、精品模板侧栏、账号外壳顶栏都拿掉这个入口。页面文件删了，旧地址是现成 404。站点地图不再收 `/changelog`。检查改成：这些地方再出现入口或页面就失败。动森样式、对焦浮现、MCP、收费页隐藏、繁简用字没改。
- 改了哪些文件：`app/home-landing.tsx`、`components/account-layout.tsx`、`components/works-frame.tsx`、`public/studio.html`、`app/sitemap.ts`、`lib/site-seo.ts`、`app/account.css`、`app/changelog/page.tsx`（删除）、`scripts/check-island-changelog.js`、`docs/previews/remove-changelog/`、`handoff-log.md`、`handoff-archive.md`。
- 如何验证：`npm run check` 19 项通过。`npx tsc --noEmit` 通过。本地看了首页白天、黑夜、390 宽，以及工作台和常见问题顶栏。导航里是精品模板、工作室、MCP，没有更新日志。`/changelog` 返回 404，页面写「这一页不在。」站点地图没有这一页。没登录，没真调模型，没扣积分。
- 待办/风险：已合进 master `e8444b2`，没有部署。没在正式站验证。

### 2026-11-29 入场改成原位对焦

- 想做什么：排版成功后不要再从下面喷出来。字留在最终位置，从模糊、略微偏下、半透明对焦变清晰。长文仍按大约 100 字一批。失败不播。减少动效直接出全文。滚动跟随留着。只开 PR，不合、不部署。
- 做成了什么：按词或短短语分段，「排版」「公众号」「放进去」和英文词、网址都不拆开。一批仍是 100 字、1 到 2 秒，下一批隔 1 秒。缓存号改成 `normalize-focus-v1`。日志 11 月 27 日那句改成原位对焦，仍写「本次尚未上线」。11 月 23 日和 11 月 26 日没改。「更具有人味」的位置、文案、积分和接口没动。
- 改了哪些文件：`public/app.js`、`public/studio-ui.css`、`public/studio.html`、`lib/changelog.ts`、`scripts/check-normalize-motion.js`、`scripts/check-deai-toolbar.js`、`scripts/check-mobile-layout.js`、`scripts/check-selection-popup.js`、`scripts/check-site-chrome.js`、`docs/previews/normalize-focus/`、`handoff-log.md`、`handoff-archive.md`、`workUp.md`。
- 如何验证：`npm run check` 18 项通过。本地静态页用示例文章，没有调用优化。白天中途前半清晰、后半仍模糊；结束后全文清晰。夜间外壳是暖黑，纸面全文清晰。减少动效没有对焦层，直接出全文。滚动条在入场中从 0 跟到 137，滚轮之后停在 137。没登录，没真调 DeepSeek，没扣积分。
- 待办/风险：已合进 master `f41f26f`，没有部署。这版替换了从下方喷出。

### 2026-11-28 动森 P0 接到已含排版动效的 master

- 想做什么：PR #107 和已合进 master 的 #109 冲突了。只解冲突，动森样式和等待落入都留。不合并不部署。
- 做成了什么：样式缓存留动森那档，工作台样式缓存留等待落入那档，脚本缓存合成一档。更新日志三条都在：等待落入、失败提示、动森样式。
- 改了哪些文件：`public/studio.html`、`scripts/check-island-changelog.js`、`scripts/check-mobile-layout.js`、`scripts/check-selection-popup.js`、`handoff-log.md`、`handoff-archive.md`、`workUp.md`。动森纸面样式和落入动画的代码是自动合上的。
- 如何验证：`npm run check` 17 项通过。动森样式文件相对上次解冲突没有改，落入动画是 master 原样合进来的，所以没有新截图。
- 待办/风险：PR #107 还没合并，没部署。没贴微信，没真调 DeepSeek。

### 2026-11-27 入场改成从下方一点喷出，滚动跟着走

- 想做什么：loading 不动。成功后不要再从四周飞入。文字从结果区下方同一个点喷出，透明度从无到有，落到自己的位置。图案跟所在批次一起入场。滚动条跟着最新在堆的内容走，堆完交给用户；用户自己拖了滚动条就不要抢。失败不播。减少动效直接显示。只开 PR，不合、不部署。
- 做成了什么：批次还是大约 100 字、一批 1 到 2 秒、下一批隔 1 秒。喷发点是结果区底边中间。复制、切原文、自己滚动都还在。缓存号改成 `normalize-spray-v1`。日志 11 月 27 日那句改成从下方喷出，仍写「本次尚未上线」。11 月 23 日和 11 月 26 日没改。
- 改了哪些文件：`public/app.js`、`public/studio-ui.css`、`public/studio.html`、`lib/changelog.ts`、`scripts/check-normalize-motion.js`、`scripts/check-mobile-layout.js`、`scripts/check-selection-popup.js`、`scripts/check-site-chrome.js`、`docs/previews/normalize-spray/`、`handoff-log.md`、`handoff-archive.md`、`workUp.md`。
- 如何验证：`npm run check` 17 项通过。本地静态页用假接口走了等待、成功堆砌、失败。等待纸面 #FFFFFF，白天外壳 #F5EFE3，夜间外壳 #0F0C0A。堆砌中滚动条从 0 跟到大约 988，再把滚动条拖回 0 后停在 0。失败左侧是「网络异常，请再试一次！」，没有入场。减少动效没有逐字。没登录，没真调 DeepSeek，没扣积分。
- 待办/风险：已合进 master 后又被原位对焦替换。没有部署。

### 2026-11-27 优化排版的等待和落入

- 想做什么：点「优化排版」时，纸面先白底等待；成功后文字和图案从四周落到位置；失败不播入场，三句提示不改。
- 做成了什么：等待时外壳仍是暖米或暖黑，纸面是白的，左侧条状加载，右侧三句原文逐字切换并扫过高亮。成功后大约每 100 字一批落入，下一批隔 1 秒。切到原文或失败会停掉动画。减少动效时不弹字、不飞入。
- 改了哪些文件：`public/studio.html`、`public/studio-ui.css`、`public/app.js`、`lib/changelog.ts`、`scripts/check-normalize-motion.js`、`scripts/check-island-changelog.js`、`scripts/check-mobile-layout.js`、`scripts/check-selection-popup.js`、`scripts/check-site-chrome.js`、`docs/previews/normalize-motion/`、`handoff-log.md`、`handoff-archive.md`、`workUp.md`。
- 如何验证：`npm run check` 17 项通过。本地静态页用假接口看了等待、成功落入、失败三条。白天外壳 #F5EFE3，夜间外壳 #0F0C0A，等待时纸面 #FFFFFF。没登录，没真调 DeepSeek，没扣积分。
- 待办/风险：PR #109 已合进 master `f29d3f2`。四周飞入后来被喷出、再被原位对焦替换。没有部署。

### 2026-11-27 动森 P0 接到已含失败提示的 master

- 想做什么：PR #107 和已合进 master 的 #108 冲突了。只解冲突，让 #107 能合。不合并不部署。
- 做成了什么：更新日志两条都留，失败提示在前，动森样式在后。检查脚本认这个顺序。动森纸面的样式文件没再改。
- 改了哪些文件：`lib/changelog.ts`、`scripts/check-island-changelog.js`、`handoff-log.md`、`handoff-archive.md`、`workUp.md`。另外接上了 master 里的失败提示代码和截图。
- 如何验证：`npm run check` 16 项通过。动森样式代码相对这条分支原来的提交没有改动，所以没有新截图。
- 待办/风险：PR #107 还没合并，没部署。没贴微信，没真调 DeepSeek。

### 2026-11-24 动森补浅底标签、浅色纸、提醒条和更淡分隔线

- 想做什么：只补动森纸面上的 4 样：浅底和虚线标签、卡片分层、静止提醒条、更淡的虚线。不合并不部署。
- 做成了什么：关键词默认浅底，重要的词才用实心。引用仍是 #f8f8f0，要点仍是 #f0e8d8，可以虚线，一篇最多一张浅色纸。提醒是左色条加短标题，没有关闭，也不会自己消失。黄浪和薄荷浪仍最多两条。其它主题没动。
- 改了哪些文件：`public/styles.css`、`public/app.js`、`public/themes.js`、`public/studio.html`、`lib/deepseek-normalizer.js`、`lib/changelog.ts`、`scripts/check-island-changelog.js`、`scripts/check-mobile-layout.js`、`scripts/check-selection-popup.js`、`CONTEXT.md`、`docs/previews/island-p0/`、`handoff-log.md`、`handoff-archive.md`、`workUp.md`。
- 如何验证：`npm run check` 15 项通过。本地工作台贴了一篇假稿，没登录，没点优化。白天外壳 #F5EFE3，夜间外壳 #0F0C0A，纸面都是 #FFFFFF。浅底、虚线标签、虚线纸、浅桃纸、黄边和薄荷提醒、hairline 都在。复制稿用内联样式，没有 start/end，没有 clip-path。
- 待办/风险：还没合并，没部署，没贴微信，没真调 DeepSeek。

### 2026-11-23 动森文章纸面改成纯白

- 想做什么：只把动森文章底下那张纸改成纯白 #FFFFFF。预览和复制到公众号都要白。外壳和装饰不动。不合并不部署。
- 做成了什么：纸色从 #f8f8f0 改成 #ffffff。折角翻开露出的那一小块也改成同一张白纸。浅色纸块、飘带、双层纸、标签、分隔线和黄色重点留着。白天外壳仍是暖米，夜间外壳仍是暖黑。日志第一条仍是「本次尚未上线」。
- 改了哪些文件：`public/themes.js`、`public/styles.css`、`public/app.js`、`public/studio.html`、`lib/deepseek-normalizer.js`、`scripts/check-island-changelog.js`、`scripts/check-mobile-layout.js`、`scripts/check-selection-popup.js`、`CONTEXT.md`、`docs/previews/island-decor/06-island-white-day.png`、`docs/previews/island-decor/07-island-white-night.png`、`docs/previews/island-decor/08-island-white-copy.png`、`handoff-log.md`、`workUp.md`。
- 如何验证：`npm run check` 15 项通过。本地工作台贴了一篇带动森装饰的稿，没登录，没点优化。量到白天外壳 #F5EFE3、夜间外壳 #0F0C0A，纸面都是 #FFFFFF。点了「复制排版」，复制稿外层底也是 #FFFFFF。
- 待办/风险：PR #106 还没合并，没部署，没贴微信，没真调 DeepSeek。

### 2026-11-21 划选弹窗字看清、拖字号不再闪

- 想做什么：划选弹窗里「标重点」黑底看不清字。拖字号滑块时弹窗一直闪。只开 PR，不合并不部署。
- 做成了什么：黑底的「标重点」、选中的「取消重点」和选中的标题级别改成白字。白底按钮仍是深字。白天黑夜都这样，因为这个弹窗本来就是浅底。拖滑块时弹窗停在原地，字号仍实时变。松手后才按新选区摆一次。
- 改了哪些文件：`public/site-chrome.css`、`public/app.js`、`public/block-style.js`、`public/studio.html`、`scripts/check-selection-popup.js`、`scripts/check-mobile-layout.js`、`docs/previews/selection-popup/`、`handoff-log.md`、`handoff-archive.md`。
- 如何验证：`npm run check` 通过。无头 Chrome 打开工作台，用示例文章，没登录，没调优化。白天和黑夜「标重点」都是白字黑底，「复制」仍是深字浅底。已经是重点时，「取消重点」是白字黑底，「标重点」变成浅底深字。拖滑块的 10 步里，弹窗上边和左边都没动，字号从 16 升到 48，没有来回跳，也没有消失。松手后弹窗还在，并按变大后的选区摆了一次。接到含 #104 的 master 后，冲突只在交接日志，弹窗样式没再改。
- 待办/风险：PR https://github.com/badboy0080/yocoTextDesign/pull/105 已开，没有合并，没有部署。字号仍改整块，不是只改划中的几个字。

### 2026-11-21 精品模板外壳对齐工作台

- 想做什么：精品模板还是旧的黑底石灰风格。按工作台已经改好的暖米 / 暖黑改外壳，能走到的旧页面一起换。筛选、打开和模板内容不变。不要把「杂志编辑部」加回筛选。只开 PR，不合并不部署。
- 做成了什么：`/works` 侧栏、顶栏、日夜开关、筛选胶囊、卡片框和详情弹窗改用站点外壳。模板纸色不跟日夜变。登录、注册、常见问题、公众号答案页和找不到页面也换成同一套。窄屏导航不再把「精品模板」拆成两行。
- 改了哪些文件：`app/works.css`、`components/works-frame.tsx`、`components/works-gallery.tsx`、`app/account.css`、`components/account-layout.tsx`、`app/gongzhonghao-paiban/landing.css`、`app/not-found.tsx`、`docs/previews/works-shell/`、`handoff-log.md`、`handoff-archive.md`、`workUp.md`。
- 如何验证：`npm run check` 13 项通过。本地打开精品模板白天、黑夜、390 宽、点「清氧绿」、点开第一张详情。筛选没有「杂志编辑部」。对照了工作台白天 1440 和黑夜 1280。登录日夜、注册、常见问题、答案页、404 也看过。没登录，没点优化排版，没调 DeepSeek。
- 待办/风险：PR https://github.com/badboy0080/yocoTextDesign/pull/104 已 squash 合进 master `d60153f`，没有部署。首页、工作台内部、后台、漏斗、订阅跳转和邀请弹窗没改。这台没有宋体，截图标题会落到文泉驿，和工作台是同一台对照。

### 2026-11-21 书架配图对准文案，并拿掉杂志编辑部

- 想做什么：主题书架左页要和右页同一主题。《西游记》用素墨，《水浒传》用静山。工作台风格列表去掉「杂志编辑部」。只开 PR，不合并不部署。
- 做成了什么：《西游记》左页换成范宽《溪山行旅图》，主题是素墨。《水浒传》左页换成宋人《宋仁宗御容》，主题是静山。Sonnet 18 和卖火柴的小女孩原来的画能对上，留着。风格列表不再渲染「杂志编辑部」，精品模板里的「本期目录」也拿掉。示例文里那句点名改成了还在的「静山」。
- 改了哪些文件：`lib/home-specimens.ts`、`lib/works.ts`、`public/app.js`、`public/samples/sample-try.js`、`public/art/`、`scripts/check-home-motion.js`、`CONTEXT.md`、`docs/previews/shelf-themes/`、`handoff-log.md`、`handoff-archive.md`、`workUp.md`。
- 如何验证：`npm run check` 13 项通过。`npm run build:edgeone` 通过。本地打开书架四本和黑夜第一本，以及工作台风格列表。列表里没有「杂志编辑部」。没登录，没调 DeepSeek。
- 待办/风险：PR 已开，没有合并，没有部署。旧稿如果存过「杂志编辑部」，打开仍是那套，只是列表里点不到。经典优化仍可能落到这套。

### 2026-11-20 修好 EdgeOne 正式构建

- 想做什么：PR #99 合进 master 后，EdgeOne 自动构建失败，正式站还停在上一次成功部署。修好让 `npm run build:edgeone` 能过。只开 PR，不合并不部署。
- 做成了什么：Turbopack 不认 `?raw`。日夜启动脚本改成把正文直接写进首页头部，绘制前设置日夜，避免闪色。工作台仍用原来的 `site-theme-boot.js`。类型检查还有两处会让构建停住，改成等价写法：用 `appendChild` 放入样稿节点，并把页面元素先收进常量再给内部函数用。
- 改了哪些文件：`app/layout.tsx`、`lib/site-theme-boot-source.ts`、`scripts/check-site-chrome.js`、`components/home-showcase.tsx`、`components/home-story.tsx`、`docs/previews/theme-boot-day.png`、`docs/previews/theme-boot-night.png`、`docs/previews/theme-boot-night-mobile.png`、`docs/previews/theme-boot-studio-night.png`、`handoff-log.md`、`handoff-archive.md`、`workUp.md`。
- 如何验证：仓库没有一条总检查命令。`node scripts/check-site-chrome.js` 通过。`npm run build:edgeone` 通过，18 个页面都生成了。构建出的首页源码里，日夜脚本在 head 里，没有外链。本地看了首页白天、黑夜、390 宽黑夜，以及工作台黑夜。白天是暖米，黑夜是暖黑，刷新还记得。工作台登录按钮仍是「登录」。没登录，没调 DeepSeek。
- 待办/风险：PR https://github.com/badboy0080/yocoTextDesign/pull/101 已开，没有合并，没有部署。合进 master 才会触发 EdgeOne 自动部署。`lib/load-sample-try.ts` 还留着 `?raw`，目前只有类型引用，这次构建没编译到它。Node 仍是 22.11.0，安装警告不是这次失败原因。

### 2026-11-14 工作台手机上能滚到主题和文末

- 想做什么：按已合质感主题的 master，给工作台做手机适配。先用浏览器看真实问题，再小改。不合 master，不部署。
- 做成了什么：823px 以下，工作台外壳不再锁死一屏。原文框和预览区按剩下的高度收，长文在预览里能看到最后一句。划词浮层贴回屏幕内。页面底部的合规说明不再横向撑出屏幕。桌面布局、主题和复制稿尺寸没改。
- 改了哪些文件：`public/studio.html`、`public/studio-ui.css`、`public/app.js`、`scripts/check-mobile-layout.js`、`docs/previews/mobile-before-*.png`、`docs/previews/mobile-after-*.png`、`handoff-log.md`、`handoff-archive.md`、`workUp.md`。
- 如何验证：本地 5174。无头 Chrome 看了 320、375、390、430、1280、1440。窄屏页面可以滚到「质感」「表情」和「优化排版」，预览最后一句在屏幕里，原文长链接会换行，划词浮层、大纲和工具菜单都在屏内。文档宽度不再大于视口。`node scripts/check-mobile-layout.js` 以及大纲、质感、表情、划词、斜杠、粘贴图、重点、人味空结果、超时这些检查通过。没有调用优化接口。
- 待办/风险：PR https://github.com/badboy0080/yocoTextDesign/pull/95 已开，没有自己合并。没上真机，没贴微信。软键盘只把视口高度收短做过代理。刘海安全区写了内边距，没有带刘海的机器可看。首页、登录、注册窄屏没有撑出屏幕，这次没改它们。质感大编号在 420px 以下的预览里本来就会缩小，复制稿仍是 92px，这次没动。

### 2026-11-13 排版预览左侧可收起的大纲

- 想做什么：工作台排版结果左边加一份大纲。按预览里的实际标题生成，点一下定位，滚动时标出当前章节，能收起。只开 PR，不合 master。
- 做成了什么：大纲在预览左侧，不写进正文。文章标题和章节标题按层级缩进。重复标题各占一行。预览更新后整份重做。空稿和没有标题各有一句状态。窄屏默认收成小按钮，展开是浮层。复制稿不带这份大纲。
- 改了哪些文件：`public/preview-outline.js`、`public/studio.html`、`public/studio-ui.css`、`scripts/check-preview-outline.js`、`CONTEXT.md`、`docs/previews/outline-desktop-open.png`、`docs/previews/outline-jump.png`、`docs/previews/outline-collapsed.png`、`docs/previews/outline-mobile.png`、`docs/previews/outline-mobile-open.png`、`handoff-log.md`、`handoff-archive.md`、`workUp.md`。
- 如何验证：`node scripts/check-preview-outline.js` 通过，连带跑了划词、粘贴图、斜杠、重点、表情、超时、人味空结果这些检查。无头 Chrome 打开工作台，贴了一篇带多层标题、两个同名小标题、一张图、一个链接和长正文的稿。大纲 7 条，缩进按层级。点两个同名标题，滚到的位置不一样。点「后段收束」，预览滚到后段，这一条高亮。改成「先看灯火」、删掉一个重复标题后，旧字消失，没有多出来的行。换到清氧绿，大纲条数不变，文内原来的「本文脉络」不进大纲。划词仍出字号，点整块不出面板。复制 HTML 有图和链接，没有大纲这几个字，也没有大纲的类名。空稿和无标题的两句状态都出现。切到原文时大纲藏起来。截图在 `docs/previews/outline-*.png`。没有合并。
- 待办/风险：PR https://github.com/badboy0080/yocoTextDesign/pull/93 已开，没有自己合并。合进 master 才会上正式站。没点「优化排版」，这台没有密钥；优化成功后也是重画预览，大纲走同一条更新。公众号后台没真贴。精选主题原有的「本文脉络」还在正文和复制稿里，那不是这次的大纲。

### 2026-11-11 粘贴的图片和链接留在预览和复制稿

- 想做什么：用户把图片或链接粘进工作台后，排版预览要能看见图、点开链接。复制排版贴到公众号时，图和链接不要丢。只开 PR，不合 master。
- 做成了什么：粘贴时留下 http(s) 图片和链接。预览里，图片地址显示成图，普通网址和 Markdown 链接显示成可点链接。复制稿仍带 img 和 a。优化结果如果丢掉这些，按原文补回。行内 svg、blob、超过 2MB 的 data 图不收。
- 改了哪些文件：`public/app.js`、`public/source-media.js`、`public/styles.css`、`public/studio.html`、`lib/deepseek-normalizer.js`、`scripts/check-source-media.js`、`CONTEXT.md`、`docs/previews/paste-media-preview.png`、`docs/previews/paste-media-link.png`、`docs/previews/paste-media-copy.png`、`handoff-log.md`、`handoff-archive.md`、`workUp.md`。
- 如何验证：`node scripts/check-source-media.js`、`check-highlight-marks.js`、`check-emoji-theme.js`、`check-normalize-timeout.js`、`check-slash-cards.js`、`check-block-style.js` 通过。本地 8765 打开工作台，贴了一篇带两张 picsum 图、一个「小市笔记」链接和裸网址 https://yoooco.com 的中文短文。预览里两张图都画出来了，两个链接都能点，点「小市笔记」会打开对应地址。复制稿里有两张 img，以及这两条 a。截图在 `docs/previews/paste-media-*.png`。没有公众号后台登录，微信真机未验。没有合并。
- 待办/风险：PR https://github.com/badboy0080/yocoTextDesign/pull/92 已开，没有自己合并。合进 master 才会上正式站。公众号经常不直接显示外链图和 data 图，需要先上传素材库。没有扩展名、也不是微信图床的图片地址，会当成普通链接。指向 jpg 的文字链接仍是链接，不会收成图。本机剪贴板里的图片文件，2MB 以内的 png、jpg、gif、webp 会变成 data 图；blob 地址不留。

### 2026-11-06 工作台插入图文栅格

- 想做什么：按日扫 11-06 第 3 条，在工作台插入图文栅格。这版只做双栏图文和三列要点。只开 PR，不合 master。
- 做成了什么：空行敲 `/`，菜单在原来四项后面多一组「图文栅格」，里面是双栏图文、三列要点。插进去是空的虚线格。双栏点图格可以放当前主题色的占位图、从本机选一张，或清空。文字点一下就能改。三列是小标题加一句说明，空着是虚线，写上字就用主题的卡片底和边。复制稿用表格保住两栏和三列。不调用优化，不扣积分。
- 改了哪些文件：`public/slash-cards.js`、`public/app.js`、`public/styles.css`、`public/studio.html`、`scripts/check-slash-cards.js`、`CONTEXT.md`、`docs/previews/smart-grid-*.png`、`handoff-log.md`、`handoff-archive.md`、`workUp.md`。
- 如何验证：`node scripts/check-slash-cards.js` 通过。本地看过菜单、双栏、三列、换主题和复制稿。没有合并。
- 待办/风险：PR https://github.com/badboy0080/yocoTextDesign/pull/88 已开。不能拖图进格子。公众号后台还没真贴。

### 2026-11-04 划词才改字号、字体颜色和重点

- 想做什么：预览里点块打开的参数面板改成划词才出现。段落是字号、字体颜色、重点样式。标题只出标题自己的项。原来的「标重点」并进这个面板。只开 PR，不合 master。
- 做成了什么：划选段落、引用或卡片，浮层是字号、字体颜色、重点样式（标重点、取消重点、复制）。划选章节标题，只有字号和二级到六级。划选文章大标题，只有字号。点整块不再弹出旧的底色、间距、描边。标重点仍写回 `==重点==`。字号和字体颜色写在这一整块上，复制稿带上。不调用优化，不扣积分。
- 改了哪些文件：`public/block-style.js`、`public/app.js`、`public/studio-ui.css`、`public/studio.html`、`scripts/check-block-style.js`、`CONTEXT.md`、`docs/previews/selection-style-paragraph.png`、`docs/previews/selection-style-heading.png`、`docs/previews/selection-style-applied.png`、`handoff-log.md`、`handoff-archive.md`、`workUp.md`。
- 如何验证：`node scripts/check-block-style.js` 通过。本地静态页打开工作台，贴了一篇带大标题、小标题和两段正文的短文。点段落不出面板，也没有旧的黑胶囊。划「调字号」出字号、字体颜色、重点样式。划小标题只出字号和标题级别，没有重点。点三级后原文变成 `###`。字号改成 22、颜色改成蓝、再标重点，预览马上变，原文有 `==调字号==`。复制稿里有 22px、这颗蓝色，以及重点。取消重点后等号没了，蓝色还在。划大标题只有字号。截图在 `docs/previews/selection-style-*.png`。没有调用优化，没有合并。
- 待办/风险：PR https://github.com/badboy0080/yocoTextDesign/pull/86 已开，没有自己合并。合进 master 才会上正式站。字号和颜色作用在整块，不是只改划中的几个字。重点长什么样仍跟当前主题，没有另做一套重点皮肤。取消重点会拿掉包住选区的整处重点。不能跨块划。列表、代码和斜杠插出来的块不走这个面板。浏览器里如果还留着以前的底色、间距、描边，它们仍会画上，这次的恢复只清字号和字体颜色。公众号后台还没真贴。

### 2026-11-04 空行敲斜杠插入排版块

- 想做什么：按 2026-11-04 外网日扫第 2 条，工作台空行敲 `/` 出卡片菜单，一键插入排版块。只开 PR，不合 master。
- 做成了什么：预览末尾多一行空位，原文空行也可以敲 `/`。菜单有引用框、重点框、分割线、图文头。插完预览马上能看见。重点框用当前重点底色。图文头是标题、副题和头图槽。复制稿是内联 HTML。不调用优化，不扣积分。
- 改了哪些文件：`public/slash-cards.js`、`public/app.js`、`public/styles.css`、`public/studio.html`、`scripts/check-slash-cards.js`、`CONTEXT.md`、`docs/previews/slash-menu.png`、`docs/previews/slash-quote.png`、`docs/previews/slash-highlight.png`、`docs/previews/slash-divider.png`、`docs/previews/slash-header.png`、`handoff-log.md`、`handoff-archive.md`、`workUp.md`。
- 如何验证：`node scripts/check-slash-cards.js` 通过。本地 5174 用无头 Chrome 打开工作台。预览空行敲 `/`，菜单四项都在。点引用、重点、分割线、图文头，预览里马上出现，状态写着没有调用优化、也不计积分。在重点框里改字，原文仍是重点框记号。原文里敲 `/分割` 只剩分割线一项。复制稿里有引用、重点底色、分割线、标题、副题和头图。没有合并。
- 待办/风险：PR https://github.com/badboy0080/yocoTextDesign/pull/85 已开，没有自己合并。仓库没有独立预览项目，这台没有 EdgeOne 登录，所以没有预览部署。合进 master 才会上正式站 www.yoooco.com。预览完全是空的时候，空行在「原文」里敲；有正文之后，预览末尾才有空行。重点框不跟着下划线、删除线那些重点样式变，始终是重点底色的框。头图是占位，这一步不能上传图片。暗黑科技那两套如果关掉了分隔线，分割线会插进原文但预览不画。公众号后台还没真贴。

空行敲 `/` 插入排版块（2026-11-04，PR #85，未合并、未部署）：工作台预览末尾空行，或原文里的空行，敲 `/` 出菜单。可以插入引用框、重点框、分割线、图文头。插完预览马上变，不重新优化，不扣积分。复制稿用内联样式带上这些块。重点框用当前主题的重点底色。图文头是标题、副题和头图槽。截图在 `docs/previews/slash-menu.png`、`slash-quote.png`、`slash-highlight.png`、`slash-divider.png`。正式站要等合进 master。

### 2026-11-04 预览里点一块就能改样式

- 想做什么：按 2026-11-03 外网日扫第 2 条，做成 beehiiv 那种「预览里点块就改这一块的样式」。只做这一条。只开 PR，不合 master。
- 做成了什么：工作台右侧预览点标题、段落或重点块，浮层只出这一块的字号、Fill 底色、Spacing 间距、Outline 圆角和边宽。改完预览马上变，字不丢。复制稿带上同一套样式。换主题、换气质都不重跑优化，不扣积分。
- 改了哪些文件：`public/block-style.js`、`public/app.js`、`public/studio-ui.css`、`public/studio.html`、`scripts/check-block-style.js`、`docs/previews/block-style-heading.png`、`docs/previews/block-style-paragraph.png`、`docs/previews/block-style-card.png`、`handoff-log.md`、`handoff-archive.md`。
- 如何验证：`node scripts/check-block-style.js` 通过。本地 5174，无头 Chrome 打开工作台，贴了一篇带小标题、段落和重点块的短文。点这三块都出白底浮层。字号、底色、间距改完，原文句子还在。再切到清氧绿，三块的字号还在。点「恢复这块」后段落回到主题字号，句子还在。复制用的 HTML 里有改过的字号和那两句正文。截图在 `docs/previews/`。没有调用优化，没有合并。
- 待办/风险：PR https://github.com/badboy0080/yocoTextDesign/pull/84 已开，没有自己合并。仓库没有 yooco-preview，这台没有 EdgeOne 登录，所以没有预览部署。合进 master 才会上正式站 www.yoooco.com。块样式按块序号记，改原文结构后可能跟到另一块；换一篇、优化成功、载入历史会清掉。深色底不会自动把字改成浅色。公众号后台还没真贴。

### 2026-11-02 表情主题的有序说明也要看见图标

- 想做什么：选「表情」并优化后，带「1. 2. 3.」的说明文几乎看不到小图标。分隔像普通虚线，结尾「欢迎留言」也不稳定出对话图标。只开 PR，不合 master。
- 做成了什么：提示词要求小节标题用 heading，说明分点用无序列表，有序只留给第一步、第二步。模型仍收成有序列表时，短的、像标题的、或命中关键词的条目会在文字前加图标。很短的「主控：…」也会加。真步骤不加。留言或评论的短句一定有 💬。分隔改成整行符号。预览和复制里的序号改小，不再把图标挤没。
- 改了哪些文件：`public/emoji-theme.js`、`public/app.js`、`public/styles.css`、`public/studio.html`、`lib/deepseek-normalizer.js`、`scripts/check-emoji-theme.js`、`CONTEXT.md`、`docs/previews/emoji-ordered-before-after.png`、`handoff-log.md`、`handoff-archive.md`。
- 如何验证：`node scripts/check-emoji-theme.js` 和 `node scripts/check-highlight-marks.js` 通过。没有密钥，用假返回。浏览器打开工作台，贴了只有编号说明、外加真步骤的样文。柠边没有灯泡。切到表情后，知识点、要点、总结、主控、要改映射、欢迎留言都有图标，真步骤没有。分隔是整行符号，不是横线。序号大约 15px，正文 16px，图标在数字旁边露着。复制稿里也有这些图标。对比图在 `docs/previews/emoji-ordered-before-after.png`。没有合并。
- 待办/风险：PR https://github.com/badboy0080/yocoTextDesign/pull/82 已开，没有自己合并。合进 master 才会上正式站。很长的有序句子如果对不上关键词，仍不会加图标。公众号后台还没真贴。

### 2026-11-02 新增表情主题

- 想做什么：给文章小标题、列表、分隔加上一套小图标。同一篇只留 3 到 5 种。只开 PR，不合 master。
- 做成了什么：工作台末尾加了「表情」（emoji）。浅纸、蜂蜜色重点，不抢图标。小标题按语义加在文字前，【】前面也可以加。无序列表整列一种符号，分隔是整行符号，很短的结尾可以加留言、赞叹这类。种类多了会收掉。
- 改了哪些文件：`public/emoji-theme.js`、`public/themes.js`、`public/app.js`、`public/styles.css`、`public/studio.html`、`lib/deepseek-normalizer.js`、`scripts/check-emoji-theme.js`、`scripts/check-highlight-marks.js`、`CONTEXT.md`、`README.md`、`docs/previews/emoji-theme-desktop.png`、`handoff-log.md`、`handoff-archive.md`。
- 如何验证：`node scripts/check-emoji-theme.js` 和 `node scripts/check-highlight-marks.js` 通过。没有密钥，用假返回。浏览器打开工作台，贴了带小标题、列表、分隔的样文，点「表情」。预览里是浅纸，知识点、秋天、总结各有图标，列表是菱形，分隔是整行，结尾有留言图标。列表没有再画一个圆点。柠边和包豪的按钮还在。截图在 `docs/previews/emoji-theme-desktop.png`。没有合并。
- 待办/风险：PR https://github.com/badboy0080/yocoTextDesign/pull/81 已开，没有自己合并。这次变基到最新 master，冲突留在交接日志、`public/app.js`、`public/studio.html`。日扫三条（划选标重点、气质、缩略墙）和 #79 重点规则都留着。合进 master 才会上正式站。优化成表情时，正文段开头如果已经是这套图标，会拿掉一个，避免一篇堆太多；字还在。在预览里改过带图标的字，再换别的主题，图标会留在原文里。

### 2026-11-02 外网交互日扫三条

- 想做什么：按 2026-11-02 日扫做三件事。预览里划选标重点，主题旁加气质，精品模板详情加缩略墙。不改订阅、文案、漏斗、常见问题，不碰空状态和风格筛选。只开 PR，不合并。
- 做成了什么：预览划选后出黑胶囊，「标重点」写入 `==重点==`，有 marks 的块会补 highlight。气质四档只改字号和留白，换主题配色照旧、气质还在。详情是左大预览、右三列节奏缩略图，加上「用这篇排版」；「做同款」还在。
- 改了哪些文件：`public/app.js`、`public/studio.html`、`public/studio-ui.css`、`components/work-modal.tsx`、`app/works.css`、`docs/previews/scan-1102-*.png`、`handoff-log.md`、`handoff-archive.md`、`workUp.md`。
- 如何验证：本地 5174。示例文章上，瑞士大字是 22px、行高 1.4、段距 28px，纸色没变；极简、杂志、默认也对得上。选中「写文章」出「标重点 / 复制」，点完原文里有 `==写文章==`。再切包豪，字号仍是 22px，底色换成包豪灰，已有重点变成蓝底白字。详情缩略图 5 张、3 列，两个按钮都在，筛选还在。手机宽 390 也能看到三列和「用这篇排版」。没有调用优化，没有合并。
- 待办/风险：PR https://github.com/badboy0080/yocoTextDesign/pull/80 已开，没有自己合并。分支已变基到含 #79 的 master，GitHub 显示可以合。冲突只在交接日志。合进 master 才会上正式站。划选不能跨段，也不能标已经包在重点里的字。公众号后台还没真贴。

### 2026-11-02 优化排版要能看见重点

- 想做什么：优化排版后重点太少，预览里几乎看不到重点底色。所有主题都要有能执行的密度，原文不能编，不能整段刷黄。只开 PR，不合并。
- 做成了什么：系统提示改成十三套都要标 highlight。不足 12 字可不标，普通段至少 1 处，长段 1 到 2 处，每处 4 到 16 字。结论和数字用重点，术语用加粗。`==重点==` 收成 highlight。模型少标或整段刷黄时，从本段原文补短片段。人味改写写明不要拿掉 `==重点==`。
- 改了哪些文件：`lib/deepseek-normalizer.js`、`lib/tool-prompts.js`、`scripts/check-highlight-marks.js`、`handoff-log.md`、`handoff-archive.md`。
- 如何验证：`node scripts/check-highlight-marks.js` 和 `node scripts/check-normalize-timeout.js` 通过。没有 `DEEPSEEK_API_KEY`，用假返回模拟模型只给加粗。同一段《出师表》长段从 0 处重点变成「不宜妄自菲薄」「先帝创业未半而中道崩殂」。短句「宫中府中，俱为一体。」仍是 0。清氧绿前后对比图在 PR 里。没有打开工作台，没有真调模型，没有合并。
- 待办/风险：PR https://github.com/badboy0080/yocoTextDesign/pull/79 已合进 master。真模型仍可能标偏，但少标时服务端会补。

### 2026-11-02 常见问题补客服周扫三条

- 想做什么：按客服定稿给 `/faq` 加三条。积分两条，邀请一条。只改文案，不改核销，不合并。
- 做成了什么：额度没显示、先对邮箱，挂在积分。「同一邮箱」用现成的加粗。能不能挂公开群，挂在邀请，仍是一码最多 5 人、同一账号只能核销一次。旧的六条没改字。
- 改了哪些文件：`lib/site-faq.ts`、`scripts/check-invite.ts`、`handoff-log.md`、`handoff-archive.md`。
- 如何验证：`npx tsx scripts/check-invite.ts` 通过（本机没有线上存储，脚本改用内存，最后是 invite checks ok）。`npx tsx scripts/check-seo.ts` 通过。本地 5174 打开 `/faq`，点开积分两条和邀请公开群一条，正文与定稿一致。截图在运行产物里，没有放进仓库。没有部署，没有合并。
- 待办/风险：PR https://github.com/badboy0080/yocoTextDesign/pull/78 已开，没有自己合并。合进 master 才会上正式站。首页底部用同一份问答，这三条也会出现在首页。

### 2026-10-29 登录票和排版超时

- 想做什么：浏览器里 `POST /api/history` 是 401，`/api/normalize` 有时是 504。登录后的排版和记历史要能过。没登录仍是 401。只开 PR，不合并。
- 做成了什么：登录和注册的响应自己带登录票，正式站同时写给 `.yoooco.com`，`www` 和裸域名能共用。历史等接口从这次请求的 Cookie 认人。没登录不再去记历史，所以控制台不会多一条 401。排版关掉模型思考，26 秒停下来回中文说明，不再把 504 丢给网关。
- 改了哪些文件：`lib/local-accounts.ts`、`lib/edgeone-rate-limit.ts`、`lib/deepseek-normalizer.js`、登录注册退出和历史等接口、`public/app.js`、`public/studio.html`、`scripts/check-session-cookie.ts`、`scripts/check-normalize-timeout.js`、`tsconfig.json`、`handoff-log.md`、`handoff-archive.md`。
- 如何验证：`node scripts/check-normalize-timeout.js`、`npx tsx scripts/check-session-cookie.ts`、积分和账号检查、`tsc --noEmit` 通过。线上改之前：没登录的历史是 401，正文「请先登录。」；短文排版约 4 秒、约 900 字约 8 秒是 200。没在浏览器里重新登录。
- 待办/风险：已经登在 `www` 上的人要再登一次，新的登录票才会两边通用。站点仍开着 `http://yoooco.com`，登录票没加 Secure。很长的文章仍可能超过 26 秒，那时是 503 和中文说明，不是网关 504。合进 master 才会上正式站。

### 2026-10-28 六套主题标题、重点、间距拉开

- 想做什么：工作台里柠边、乐几、撕贴、平涂、报章、包豪排出来太像，而且看不见重点。先查原因再改。不动智能排版。只开 PR，不合并。
- 做成了什么：六套大标题、重点、正文字号和段距分开。重点分别是黄条、琥珀胶囊、暗金底、蓝字、红线和包豪直角蓝底（#1040C0，白字，细黑边还在）。整理提示词要求这六套必须标出重点。报章和平涂的配方也补上了重点。
- 改了哪些文件：`public/themes.js`、`public/styles.css`、`public/app.js`、`public/studio.html`、`lib/deepseek-normalizer.js`、`docs/previews/studio-theme-diff-sheet.png` 及六张分图、`handoff-log.md`、`handoff-archive.md`。
- 如何验证：无头 Chrome 用同一篇带 `==重点==` 的长文切六套。每套都有 5 个重点，复制稿里的内联样式和预览一致。去掉 `==` 后再切，重点是 0。截图在 `docs/previews/`。没有调用优化，没有合并。
- 待办/风险：原文里没有重点记号时，只换主题仍然不会凭空出现重点，要点一次优化。公众号后台还没真贴。合进 master 才会上正式站。

### 2026-10-26 答案页分支接到已合入的常见问题

- 想做什么：FAQ #67 已合进 master。把答案页 PR #68 变基到最新 master，解开交接日志冲突。答案页内容不能退。不合并。
- 做成了什么：变基成功。摘要和最近记录里，答案页在上、常见问题定稿在下。两条原文都在。常见问题摘要改成已合进 master。多出来的旧记录挪进归档，最近仍是 5 条。答案页代码还是 #68 定稿。
- 改了哪些文件：`handoff-log.md`、`handoff-archive.md`。
- 如何验证：`npx tsx scripts/check-seo.ts` 通过。`npx tsx scripts/check-invite.ts` 通过（本机没有线上存储，脚本自己改用内存，最后是 invite checks ok）。本地模拟合并没有冲突。没有合并 PR。
- 待办/风险：PR https://github.com/badboy0080/yocoTextDesign/pull/68 还没合并。合进 master 才会上正式站。

### 2026-10-26 公众号排版页升级成答案页

- 想做什么：把现有 `/gongzhonghao-paiban` 按张默 10-26 定稿升级成答案页。地址不变，不跳转。试用去官网首页。要进站点地图，不能 noindex。只开 PR，不合并。
- 做成了什么：页面有定义开篇、适谁和不适合、三步、对照表、出师表前后对比、8 条问答、页尾试用和 Last updated。标题和说明换成定稿。结构化数据里的问答和开篇是同一句话。对比图放在 `/gongzhonghao-paiban/compare-1080x1440.png`。
- 改了哪些文件：`app/gongzhonghao-paiban/page.tsx`、`app/gongzhonghao-paiban/landing.css`、`lib/landing-answer.ts`、`lib/site-seo.ts`、`app/sitemap.ts`、`scripts/check-seo.ts`、`public/gongzhonghao-paiban/compare-1080x1440.png`、`docs/previews/gongzhonghao-geo-desktop.png`、`docs/previews/gongzhonghao-geo-mobile.png`、`docs/previews/gongzhonghao-geo-table.png`、`handoff-log.md`、`handoff-archive.md`。
- 如何验证：`npx tsx scripts/check-seo.ts` 通过。本地打开这一页，标题、说明、主标题、8 条问答、对照表 7 行、三步都在。正文里的试用链接都是 https://www.yoooco.com。图片地址能打开，尺寸 1080×1440。`/sitemap.xml` 仍有这一页，更新日期是 2026-10-26。页面没有 noindex。桌面和手机截图在 `docs/previews/`。没有合并。
- 待办/风险：PR https://github.com/badboy0080/yocoTextDesign/pull/68 已开，没有自己合并。合进 master 才会上正式站。定稿图注写「左 / 右」，这张图实际是上 / 下，页面按图改了。顶栏「工作台」仍去工作台。

### 2026-10-26 常见问题按客服定稿改四条

- 想做什么：按客服定稿改 `/faq` 文案。收不到验证码整段换掉；当天用完、怎样算邀请成功各自成题；试用积分末句只写清零。不开新地址，不改样式，不合并。
- 做成了什么：验证码改成四步，并写明只有邮箱验证码。试用积分只留额度规则，防刷改成「一经核实，相关积分清零。」用完了的去处挪到「当天积分用完了怎么办」。邀请成功写成填码并且注册成功才核销。分类仍是积分、验证码、邀请。
- 改了哪些文件：`lib/site-faq.ts`、`scripts/check-invite.ts`、`handoff-log.md`、`handoff-archive.md`。
- 如何验证：`npx tsx scripts/check-invite.ts` 和 `npx tsx scripts/check-seo.ts` 通过。本地 5174 打开 `/faq`，点开积分、验证码、邀请。桌面和 390 宽都能看全四条新文案，分类没挤乱。首页底部是同一份六条，仍有「更多问题」。没有部署，没有合并。
- 待办/风险：PR https://github.com/badboy0080/yocoTextDesign/pull/67 已开，没有自己合并。合进 master 才会上正式站。首页底部用同一份问答，这两道新题也会出现在首页。

### 2026-10-25 引擎三刀：标题负字距、数字半角、中英空格

- 想做什么：按「一个字没换排版贵10倍」先做引擎三刀。标题收紧字距，数字改半角，中英之间加空格。不改主题暖黑、配色、SEO、模板卡片。只开 PR，不合并。
- 做成了什么：文章标题和章节标题用单独的 headingLetterSpacing，默认 -0.04em（字距 -40）。正文仍是原来的 letterSpacing。预览和微信复制稿一起做半角数字和中英空格。代码和网址内部不动。
- 改了哪些文件：`public/typeset-polish.js`、`public/app.js`、`public/styles.css`、`public/studio.html`、`lib/deepseek-normalizer.js`、`docs/previews/engine-trio-before-after.png`、`handoff-log.md`、`handoff-archive.md`。
- 如何验证：无头 Chrome 打开工作台，贴含「和Latte」「¥１９」「日期 １０.２１」和大标题的样文。标题算出 -1.04px，小标题 -1.08px，正文 0.3px。正文变成「和 Latte」「¥19」「10.21」。代码里仍是「和Latte１９」。复制稿标题是 -0.04em，正文是 0.3px，没有渐变。截图在 `docs/previews/engine-trio-before-after.png`。
- 待办/风险：PR https://github.com/badboy0080/yocoTextDesign/pull/66 已开，没有自己合并。公众号后台粘贴后，空格和负字距还没在微信里看过。

### 2026-10-25 首页模板卡片去掉黑框

- 想做什么：首页模板卡片里，柠边、乐几、撕贴、报章、包豪有一圈黑边，要去掉。弹窗里的硬边留下。仍在 PR #65，不合并。
- 做成了什么：卡片封面上这五套的纸边和硬投影清掉了。深空青顶部那条绿线还在。点开柠边，弹窗里仍是 2px 黑边。主题本身没改。
- 改了哪些文件：`app/home.css`、`app/works.css`、`docs/previews/home-template-cards-no-border.png`、`handoff-log.md`、`handoff-archive.md`。
- 如何验证：无头 Chrome 量首页七张卡，这五套纸边是 0，投影是 none。精品模板封面前七张同样没有这圈黑边。弹窗里柠边的纸边是 `2px solid #111`。截图在 `docs/previews/home-template-cards-no-border.png`。
- 待办/风险：合进 master 才会上正式站。标题色块自己的小边还在，那是主题样子，不是卡片外框。

### 2026-10-25 首页模板卡片左右留 10px

- 想做什么：首页模板条里，文章预览缩成窄列，两边大片空白。改成横向铺满，左右大约 10px，竖向可以裁切。精品模板如果是同一套缩放，一并改。只开 PR，不合并。
- 做成了什么：首页不再按整篇高度缩小。预览纸贴着卡片宽度，左右各 10px，下面多出来的正文被卡片裁掉。精品模板用的是另一套铺满算法，左右大约 2px，没有大白边，所以没改。
- 改了哪些文件：`components/works-rail.tsx`、`app/home.css`、`docs/previews/home-template-cards-bleed.png`、`docs/previews/works-template-cards-bleed.png`、`handoff-log.md`、`handoff-archive.md`。
- 如何验证：无头 Chrome 打开首页和精品模板。桌面卡片宽 200px，预览纸左右各 10px，纸比卡片高，底部被裁掉。手机宽 152px，左右仍是 10px。七张卡的字都在纸内，没有横向溢出。精品模板前四张左右大约 2px，也是裁切，不是窄条。
- 待办/风险：合进 master 才会上正式站。字到卡片边大约 20px，因为纸边已经留了 10px，纸内还有一点内边距。阿超如果要字本身贴到 10px，再说。

### 2026-10-24 包豪补齐四色，模板改用钻石主题

- 想做什么：包豪按红 #D02020、蓝 #1040C0、黄 #F0C020、黑 #121212 补齐，加粗用蓝。排版提示词的加粗比例上调约一成。首页模板卡片改成带钻石的 7 套主题，文案用工作台示例文章。精品模板把这些新主题排到前面。PR #64 已开，不自己合并。
- 做成了什么：标题块和卡片标题是红，加粗、链接和序号圈是蓝，引导段和高亮是黄，正文和硬投影是黑。硬投影名单没动，平涂仍没有硬投影。复制稿是纯色 pageColor 加内联样式。首页只滚这 7 张，精品模板这 7 张在最前。
- 改了哪些文件：`public/themes.js`、`public/styles.css`、`public/app.js`、`public/studio.html`、`lib/deepseek-normalizer.js`、`lib/works.ts`、`components/works-rail.tsx`、`app/works.css`、`docs/previews/bauhaus-desktop-preview.png`、`docs/previews/home-gem-themes.png`、`docs/previews/works-gem-themes.png`、`handoff-log.md`、`handoff-archive.md`。
- 如何验证：无头 Chrome 打开首页模板条、精品模板和包豪预览。加粗计算色是 #1040c0，标题块 #d02020，高亮 #f0c020，底 #f0f0f0，硬投影是 4px 纯黑。复制稿里有这四色，没有渐变。首页 7 张都是示例文标题。精品模板前 7 张是钻石主题，第 8 张仍是「少说一句」。
- 待办/风险：PR https://github.com/badboy0080/yocoTextDesign/pull/64 已开，没有自己合并。公众号后台粘贴后的硬投影还没在微信里看过。

### 2026-10-24 深空青按钮也加上紫金钻石

- 想做什么：深空青的胶囊右侧加上和另外 6 个精选主题同一枚紫金钻石。仍在 PR #63。阿超说可以合并，但这一轮不要自己合。
- 做成了什么：深空青（nocturne）进了钻石名单。选中时绿框还在，钻石也清楚。主题色板没改。缓存号 `theme-gem-v2`。
- 改了哪些文件：`public/app.js`、`public/studio.html`、`docs/previews/theme-gem-nocturne.png`、`handoff-log.md`、`handoff-archive.md`。
- 如何验证：无头 Chrome 打开主题面板。深空青右侧有钻石，和柠边、乐几、撕贴、平涂、报章、包豪是同一枚。手札橙、清氧绿没有。截图在 `docs/previews/theme-gem-nocturne.png`。没有合并。
- 待办/风险：合进 master 等阿超看完截图再操作。

### 2026-10-24 六个主题按钮右侧加紫金钻石

- 想做什么：柠边、乐几、撕贴、平涂、报章、包豪的胶囊右侧加一枚统一的紫金钻石。别的主题不加。不改主题色板。仍在 PR #63。
- 做成了什么：这 6 个按钮右侧是同一枚 12px 小钻石，紫底、金面、细金边。名字还在左边。选中包豪时绿框还在，钻石也清楚。缓存号 `theme-gem-v1`。
- 改了哪些文件：`public/app.js`、`public/studio-ui.css`、`public/studio.html`、`docs/previews/theme-gem-badges.png`、`handoff-log.md`、`handoff-archive.md`。
- 如何验证：无头 Chrome 打开工作台主题面板。这 6 个都有钻石，靠右，名字在钻的左边。清氧绿、素墨、静山、票据卡、手札橙、深空青和四套旧气质没有钻石。点包豪，绿框还在，钻石不发虚。截图在 `docs/previews/theme-gem-badges.png`。没有部署，没有合并。
- 待办/风险：合进 master 才会上正式站。

### 2026-10-24 一次加上撕贴、平涂、报章、包豪

- 想做什么：按 Superdesign 的配色，一次加四套精选主题，挂在同一个 PR，不合并。纹理、动画、新字体、多色轮换都不要。平涂不能有硬投影。包豪要直角硬边。
- 做成了什么：主题列表末尾是撕贴、平涂、报章、包豪。硬投影名单是柠边、乐几、撕贴、报章、包豪，平涂不在里面。平涂卡片和标题的投影是 none。包豪红块浅字、黄重点、蓝链接，圆角 0，投影是 `4px 4px 0` 纯色、没有模糊。缓存号 `picked-four-v1`。
- 改了哪些文件：`public/themes.js`、`public/app.js`、`public/styles.css`、`public/studio.html`、`lib/deepseek-normalizer.js`、`CONTEXT.md`、`README.md`、`docs/previews/grunge-desktop-preview.png`、`docs/previews/flat-desktop-preview.png`、`docs/previews/newsprint-desktop-preview.png`、`docs/previews/bauhaus-desktop-preview.png`、`handoff-log.md`、`handoff-archive.md`。
- 如何验证：无头 Chrome 打开本地工作台，四套各贴一段短文。撕贴是黄纸、绯红标题、3px 圆角、墨色硬投影。平涂没有 `data-hard-edge`，卡片投影 none，复制稿里也没有硬投影。报章标题是衬线，卡片直角、墨色硬投影。包豪卡片直角、红块浅字、链接是蓝、复制稿投影是 `4px 4px 0 #121212`，没有渐变。再点柠边和乐几，圆角仍是 6 和 16，硬投影还在。没有调用优化。没有部署，没有合并。
- 待办/风险：合进 master 才会上正式站。公众号后台粘贴后的硬投影还没在微信里看过。

### 2026-10-24 新增精选主题「乐几」

- 想做什么：加一套精选主题「乐几」（playful）。气质来自 Playful Geometric，但点阵、波浪、纸屑、自定义字体和多套主色都不要。硬边跟柠边同一条路。只开 PR，不合并。
- 做成了什么：主题列表末尾有「乐几」。紫 `#8B5CF6` 是唯一强调色，高亮是琥珀 `#FBBF24`，描边和实心投影是板岩 `#1E293B`，圆角 16。标题用色块、纸色字。配方偏生活、教程、观点、盘点，核心是段落、列表、卡片、高亮，不把步骤放进核心。缓存号 `playful-v1`。
- 改了哪些文件：`public/themes.js`、`public/app.js`、`public/styles.css`、`public/studio.html`、`lib/deepseek-normalizer.js`、`CONTEXT.md`、`README.md`、`docs/previews/playful-desktop-preview.png`、`handoff-log.md`、`handoff-archive.md`。
- 如何验证：无头 Chrome 打开本地工作台，贴一段短文，点「乐几」。主题是 playful，卡片 16px 圆角、2px 板岩边、`4px 4px` 实心投影，标题紫底纸色字，高亮琥珀底深字。复制稿里有这些颜色和投影。再点「柠边」，卡片回到 6px、墨黑投影、标题黑字。没有调用优化。没有部署，没有合并。
- 待办/风险：合进 master 才会上正式站。公众号后台粘贴后的硬投影还没在微信里看过。

### 2026-10-23 首页搜索说明改成产品介绍

- 想做什么：Google 搜 yoooco.com 时，摘要还在用模板卡片里的排版散文。把首页说明改成直白的产品句，补上分享卡片，首屏加一句可见说明。只开 PR，不合并。
- 做成了什么：首页说明换成那句「Yooco 是公众号排版工具…免费试用。」标题没改。首页有 Open Graph、Twitter 卡片，以及一段软件说明。大标题下是「Yooco：粘贴文章，一键做好公众号排版。」。没有现成分享大图，所以没写图片地址。精品模板、常见问题、落地页的说明没改。模板卡片正文没改。
- 改了哪些文件：`lib/site-seo.ts`、`app/page.tsx`、`app/home-landing.tsx`、`app/home.css`、`scripts/check-seo.ts`、`handoff-log.md`、`handoff-archive.md`。
- 如何验证：`npx tsx scripts/check-seo.ts` 通过。`npm run build:edgeone` 通过。构建出的首页源码里，说明是新句子，有 og:description，首屏有那句副标题。精品模板、常见问题、落地页的说明还是原来的。没有部署，没有合并。
- 待办/风险：合进 master 才会上正式站。谷歌对品牌词可能仍用旧摘要，要过几天，或在 Search Console 请求重新收录。

### 2026-10-23 挂上公众号排版落地页

- 想做什么：在同一条未合并的 PR 上，按张默的稿加一页 `/gongzhonghao-paiban`。对比图用清氧绿《出师表》。主按钮进工作台。页面要进站点地图，不能被 noindex。FAQ 和原来的搜索标题留着。
- 做成了什么：页面有一个主标题、开篇、前后对比、五步、适合谁、和另外两个词的关系、三条短答。标题和说明用稿里的句子。站点地图加了这一页。
- 改了哪些文件：`app/gongzhonghao-paiban/page.tsx`、`app/gongzhonghao-paiban/landing.css`、`public/gongzhonghao-paiban/compare-1080x1440.png`、`lib/site-seo.ts`、`app/sitemap.ts`、`scripts/check-seo.ts`、`handoff-log.md`、`handoff-archive.md`。
- 如何验证：本地打开 `/gongzhonghao-paiban`，主标题、图注、工作台按钮都在，页面没有 noindex。`/sitemap.xml` 里有这一页。`npx tsx scripts/check-seo.ts` 通过。没有部署，没有合并。
- 待办/风险：合进 master 才会上正式站。图是上下排，图注已改成「上素文 · 下 Yooco 优化排版」。阿超第二次发来的原图，路径仍是空的，仓库里的图还是上次重做的那张，没有再重画。

### 2026-10-23 邀请说明和搜索标题

- 想做什么：按李大力定稿改常见问题里的邀请说明。首页、精品模板、常见问题各对准一个搜索词。核对站点地图和 robots，别挡住公开页。不要新写落地页，不要改订阅页。只开 PR，不合并。
- 做成了什么：邀请答案补上「未登录看不到这个入口。」并加粗。首页对准公众号排版和 AI 文章排版，精品模板对准微信文章排版模板，常见问题对准公众号排版工具。`/sitemap.xml` 收录首页、精品模板、常见问题、工作台、登录和注册。`/robots.txt` 只挡住后台、统计和接口。
- 改了哪些文件：`lib/site-faq.ts`、`lib/site-seo.ts`、`lib/site-config.ts`、`app/layout.tsx`、`app/page.tsx`、`app/works/page.tsx`、`app/faq/page.tsx`、`app/sitemap.ts`、`app/robots.ts`、`app/admin/page.tsx`、`public/studio.html`、`scripts/check-invite.ts`、`scripts/check-seo.ts`、`handoff-log.md`、`handoff-archive.md`。
- 如何验证：`npx tsx scripts/check-seo.ts` 和 `npx tsx scripts/check-invite.ts` 通过。本地 5174 打开首页、`/works`、`/faq#invite`。邀请答案和定稿一致，未登录那句是加粗。三个标题和说明、`/sitemap.xml`、`/robots.txt` 都对。`npm run build:edgeone` 通过。没有部署，没有合并。
- 待办/风险：合进 master 才会上正式站。不带 www 的 yoooco.com 现在也能打开，站内统一用 www。品牌手册和标题样式册没有放进站点地图。没有做「公众号排版」长文落地页。

### 2026-10-23 工作台改成独立页，历史留在左侧

- 想做什么：工作台和精品模板分成两个页面。历史始终在工作台左侧栏，不要再因为嵌进 `/works?panel=studio` 跑到右上角。旧地址自动跳走。只开 PR，不合并。
- 做成了什么：进工作台的入口改成 `/studio.html`。精品模板页的「工作台」是跳转，不再用 iframe。`/studio` 和 `/works?panel=studio` 都会到独立工作台。
- 改了哪些文件：`components/works-frame.tsx`、`app/works.css`、`app/works/page.tsx`、`app/home-landing.tsx`、`lib/works.ts`、`public/studio.html`、`next.config.ts`、`vite.config.ts`、`components/account-layout.tsx`、`components/auth-page.tsx`、`components/subscribe-page.tsx`、`CONTEXT.md`、`handoff-log.md`、`handoff-archive.md`。
- 如何验证：本地 5174。未登录打开 `/studio.html`，左侧是「登录后可看排版历史。」顶栏是工具、剩余积分、Log in，没有「历史」。首页「免费试用」、精品模板侧栏「工作台」、模板「做同款」都落到 `/studio.html`，页面里没有 iframe。`/works?panel=studio` 和 `/studio` 直接跳到 `/studio.html`。精品模板页仍是模板列表。没有部署，没有合并。
- 待办/风险：合进 master 才会上正式站。登录后的历史列表还是原来的读取方式，这次只是不再把工作台嵌进去。

### 2026-10-23 换成新的示例文章

- 想做什么：把站内「用示例文章试一下」换成阿超这篇新稿。旧示例整篇替换。只开 PR，不合并。
- 做成了什么：原文和默认主题的预制排版都换成《AI都会写文章了，公众号排版还得自己熬？》。`:::card`、`:::stat`、`:::steps`、引用、粗体、高亮原样保留。两处配图空链接仍是占位，没有编图片地址。首页没有第二份示例。缓存号 `sample-yooco-article-v1`。
- 改了哪些文件：`public/samples/sample-try.js`、`public/studio.html`、`handoff-log.md`、`handoff-archive.md`。
- 如何验证：无头 Chrome 打开本地工作台，点「用示例文章试一下」。原文和附件一致。预览标题是新标题，状态是「已放入示例。这是站内预制排版，没有调用优化，也不计积分。」预览里有卡片、引用、积分数据、三步和两块配图占位。切到「深空青」后仍是这篇，提示「已按当前主题重排示例」。没有旧文「写完先别发」。没有部署，没有合并。
- 待办/风险：合进 master 才会上正式站。这篇正文没有二级标题和普通列表，预览里也就没有这两样。`https://yoooco.com/` 在原文里是纯网址，预览里是文字，点不了。配图没有真实图片。

### 2026-10-22 历史放进左侧栏，去AI味只在原文划词

- 想做什么：把排版历史从顶栏抽屉挪到左侧栏红框那块空白。另外，排版结果里划词不要再出绿框和「去AI味」，只在原文框聚焦且至少 2 个字时出现。开 PR，不合并。
- 做成了什么：登录后列表在侧栏中段，可滚动，长标题会截断。点开仍走原来的读取接口。未登录写「登录后可看排版历史。」没有记录写「还没有排版记录。」顶栏抽屉删了。嵌在精品模板页里时侧栏被收起，顶栏「历史」打开同一份列表。排版结果的选区不再画框、不弹按钮。缓存号 `sidebar-history-v1`。
- 改了哪些文件：`public/studio.html`、`public/app.js`、`public/studio-ui.css`、`CONTEXT.md`、`handoff-log.md`、`handoff-archive.md`。
- 如何验证：无头 Chrome 打开本地工作台。未登录侧栏是「登录后可看排版历史。」假登录有 8 条，长标题截断，列表能滚，侧栏仍是 200 像素宽；点第一条后正文变成「少说一句」，状态是「已载入这条历史，可以继续改。」登录但没有记录时是「还没有排版记录。」「返回首页」在侧栏最底下。排版结果里划中「立刻贴出去」没有绿框、没有「去AI味」。原文框里划这五个字，出现绿框和按钮；只划 1 个字不出现。点按钮仍打开原来的对比，原文是这五个字。没有部署，没有合并。
- 待办/风险：合进 master 才会上正式站。嵌在精品模板页时，历史不在左侧红框里（那一栏被收起），改从顶栏「历史」看。顶栏「工具」里的「更具有人味」仍可以改预览里选中的字，只是不再弹出绿框。

### 2026-10-22 选中正文后浮出「去AI味」

- 想做什么：在可编辑正文里选中文字时，给选区加半透明绿框，并在选区末尾弹出「去AI味」。点下去改写这一段，不要新做一套后端。开 PR，不合并。
- 做成了什么：排版结果里用选区画出绿框，按钮贴在选区末尾上方。点按钮打开原来的对比弹窗，请求仍是 `POST /api/tools` 的 `humanize`。确认后替换选区并写回原文。原文框聚焦时也有同样的框和按钮。空选、少于 2 个字、滚出可视区、失焦会藏起按钮。`app.js` 和 `studio-ui.css` 缓存号是 `humanize-float-v1`。
- 改了哪些文件：`public/app.js`、`public/studio-ui.css`、`public/studio.html`、`handoff-log.md`、`handoff-archive.md`。
- 如何验证：无头浏览器放入示例，选中「立刻贴出去」。绿框包住这几个字，按钮在末尾上方，文案是「去AI味」。滚动后按钮还贴着末尾。点按钮打开对比，原文是这几个字；假返回「帮读者省事」后点确认，正文换成了这句。只选 1 个字不显示。原文框选中同样出现，失焦后消失。没有密钥，没有打正式站，没有部署。
- 待办/风险：还没合进 master，正式站仍是旧的。选区跨很多段时，确认后可能收成一段。改写仍是原来的 1 积分，成功才扣。

### 2026-10-22 人味改写空结果自动再试一次

- 想做什么：工作台「更具有人味」偶发右侧空白，并提示「改写结果是空的，请再试一次。」找出原因并修。成功才扣积分。不改默认字号，不动别的功能。开 PR，不合并。
- 做成了什么：同一次请求里，改写结果为空会自动再请求一次。第一次若是思考占满字数或碰到长度上限，第二次关掉思考再写。两次都空，还是原来的 502 和那句提示。日志只记次数、模型、空的类型、结束原因和字数，不记密钥、原文和思考过程。清洗规则没改，截图里的正文不会被清掉。已接到含黑底菜单的 master，`styles.css` 缓存号仍是 `block-menu-dark-v1`。
- 改了哪些文件：`lib/deepseek-tools.js`、`scripts/check-humanize-empty.js`、`handoff-log.md`、`handoff-archive.md`。
- 如何验证：`node scripts/check-humanize-empty.js` 通过。脚本用假返回走了空正文、空白、只剩「改写：」、思考占满后再试成功、两次都空、来不及再试、超时和密钥错误。没有密钥，没有打正式站，也没有部署。
- 待办/风险：PR #53。合进 master 才会自动上线。第一次如果已经用满 30 秒，来不及再试，用户仍看到原来的空结果提示。DeepSeek 仍会对失败的那一次计费，咱们的积分只在成功后扣。

### 2026-10-22 块类型菜单改成黑底浅字

- 想做什么：预览里右键弹出的块类型菜单白底浅字，看不清。改成黑底浅字。只改这块菜单。开 PR，不合并。
- 做成了什么：菜单底 `#161616`，选项 `#f4f4f5`，标题「改为」用 72% 白。悬停是白字加一点亮的深底。当前项石灰 `#ccff00`、字 `#141414`。`styles.css` 缓存号改成 `block-menu-dark-v1`。六个选项和弹出逻辑没动。
- 改了哪些文件：`public/styles.css`、`public/studio.html`、`handoff-log.md`、`handoff-archive.md`。
- 如何验证：本地打开工作台，放入示例文章，在正文上右键。菜单黑底，六个字都能看清。当前项「正文」是石灰底黑字。鼠标移到「内容分隔」是深灰底白字，当前项仍是石灰。没有部署，没有合并。
- 待办/风险：已 squash 合进 master `c010d7f`。左键点块仍不会弹出，原来就是右键。

### 2026-10-21 邀请文案和头像上方礼盒

- 想做什么：按张默终稿改邀请文案。发出邀请码改到工作台头像正上方的礼盒，菜单里不再留「邀请好友」。积分用完主引导改成邀请好友。不改积分加减。开 PR，不合并。
- 做成了什么：礼盒只在登录后出现，作品侧栏和直接打开的工作台都有。旁边短标签是「邀请赢积分」，悬停仍是「邀请好友，双方各 +5 积分」。点礼盒或积分用完的「邀请好友」都打开邀请弹窗；没登录点横幅会去登录。弹窗改成深色、去掉外圈和内部描边：两张卡分别是你得 +5、好友得 +5，复制区是正式站链接和邀请码，按钮是金色渐变。没有假的邀请历史。`studio-ui.css` 缓存号是 `invite-noborder-v1`。个人信息仍只关掉菜单。注册页、常见问题和复制分享句按终稿。留邮箱表单还在，按钮改成次要。礼盒仍会轻轻晃一下并闪一次微光，颜色改成金。
- 改了哪些文件：`lib/site-faq.ts`、`lib/invite-copy.ts`、`components/auth-page.tsx`、`components/account-menu.tsx`、`components/works-frame.tsx`、`components/invite-modal.tsx`、`components/invite-modal.css`、`app/works.css`、`public/studio.html`、`public/app.js`、`public/studio-ui.css`、`public/styles.css`、`scripts/check-invite.ts`、`handoff-log.md`、`handoff-archive.md`。
- 如何验证：`npx tsx scripts/check-invite.ts` 通过。浏览器看了作品侧栏和直接打开的工作台：金色礼盒在头像正上方，短标签不压名字，点开是金色双卡弹窗，码是 THRW84，链接是 www.yoooco.com。菜单只有个人信息和退出。无头浏览器里剪贴板被拦住，页面会提示复制没成功；这是原来的复制方式，不是新逻辑。没有部署。
- 待办/风险：PR #51。合进 master 会自动部署正式站。这次等阿超确认再合并。积分加减没动。

### 2026-10-21 去掉工作台顶栏的撤销

- 想做什么：顶栏「工具」和积分之间的「撤销」去掉。确认「更具有人味」之后不要再出现这个按钮。工具箱、积分、示例文章、历史不动。开 PR，不合并。
- 做成了什么：删掉撤销按钮、点击处理，以及改写前那份状态的保存和恢复。确认后仍替换原文并更新排版。`app.js` 和 `studio-ui.css` 缓存号改成 `no-undo-v1`。已 rebase 到含人味接口类型修复的 master。
- 改了哪些文件：`public/studio.html`、`public/app.js`、`public/studio-ui.css`、`handoff-log.md`、`handoff-archive.md`。
- 如何验证：Node 22 下 `npm run build` 通过。浏览器放入示例，选中一段，打开「更具有人味」并确认。提示是「原文和排版都已更新」，顶栏是「工具」、剩余积分、登录，没有撤销。改写文字是浏览器里假造的，没有真的调用 DeepSeek。没有部署。
- 待办/风险：埋点名单里还留着 `tool_undo` 这个名字，页面不会再发。没登录时顶栏不显示「历史」，这是原来的规则。

### 2026-10-21 人味接口请求体补类型

- 想做什么：EdgeOne 部署类型检查失败，`app/api/tools/route.ts` 里 `body.tool` 不在空对象上。只补类型，不改业务。开 PR，不合并。
- 做成了什么：`request.json()` 的结果标成 `{ tool?: string; text?: string }`。`tool` 和 `text` 仍用原来的字符串判断。
- 改了哪些文件：`app/api/tools/route.ts`、`handoff-log.md`、`handoff-archive.md`。
- 如何验证：Node 22 跑 `tsc --noEmit` 和 `npm run build:edgeone`（`next build`）都通过。没有部署，没有合并。PR #49。
- 待办/风险：这次没跑 `npm run build`（vinext）。线上要重新部署才会用上这处修复。

### 2026-10-21 积分和人味接到示例按钮

- 想做什么：#47 已合进 master。这条 PR 和 master 撞了。两边都留：空态「用示例文章试一下」，以及积分文案、「工具 / 更具有人味」。不要合并。
- 做成了什么：rebase 到 `2eaa220`。空态按钮、示例脚本、人味工具和积分文案都在。示例提示改成「不计积分」。`studio-ui.css`、`sample-try.js`、`app.js` 的缓存号都是 `credits-tools-v1`。
- 改了哪些文件：`public/studio.html`、`public/app.js`、`handoff-log.md`、`handoff-archive.md`、`workUp.md`。
- 如何验证：冲突标记已清掉。`npm run build` 通过。没有部署，没有合并。
- 待办/风险：EdgeOne 要新配 `DEEPSEEK_TOOLS_API_KEY`。没配会用排版那把密钥。取消人味时如果服务端已经写完，积分仍会扣。浏览器里如果还存着旧文章，要先清空才会看到空态按钮。

### 2026-10-21 次数改积分，工作台加人味工具

- 想做什么：把排版次数改成积分，数字和旧余额不动。工作台加一个「更具有人味」，选中文字后对比，确认后替换原文并更新排版，不再调排版 AI。一个 PR，不合并。
- 做成了什么：统一用 `spendCredits`，排版和人味都是 1 积分，AI 成功才扣。接口仍返回原来的 `trial`，并多了 `credits`。文案改到工作台、邀请、注册、常见问题和管理后台。工具列表是一个数组，目前只有人味。新接口 `POST /api/tools`。没选中、超过 3000 字、超时、积分不够都有提示。确认后可以撤销一次。
- 改了哪些文件：`lib/credits.js`、`lib/edgeone-rate-limit.ts`、`lib/trial-quota.js`、`lib/tool-prompts.js`、`lib/deepseek-tools.js`、`lib/runtime-env.ts`、`lib/analytics-store.ts`、`lib/invite-copy.ts`、`lib/invite-store.ts`、`lib/site-faq.ts`、`lib/local-accounts.ts`、`app/api/normalize/route.ts`、`app/api/tools/route.ts`、`app/api/track/route.ts`、`public/studio.html`、`public/studio-ui.css`、`public/app.js`、`public/analytics.js`、注册页、邀请弹窗、管理后台、常见问题、`README.md`、检查脚本和交接日志。
- 如何验证：`npm run build` 通过。邀请、不限积分、账号额度这几份检查脚本通过。浏览器里打开工作台：工具下拉、对比弹窗的加载和结果、确认后原文和排版一起变、顶栏从 3 积分变成 2 积分、出现撤销。改写文字是浏览器里假造的，没有真的调用 DeepSeek。没有部署。
- 待办/风险：EdgeOne 要新配 `DEEPSEEK_TOOLS_API_KEY`。没配会用排版那把密钥，日志里会提示。取消时如果服务端已经写完，积分仍会扣，工作台会重新读剩余。

### 2026-10-21 工作台用示例文章试一下

- 想做什么：空状态文案下面加按钮「用示例文章试一下」。点完左侧有一篇原创示例，右侧是预先排好的结果。不调 AI，不扣积分，不写历史。之后自己贴文章再优化，照旧扣积分。
- 做成了什么：按钮用现有次级样式。示例原文和默认主题的 HTML 放在 `public/samples/sample-try.js`。点按钮只填原文、显示这段 HTML。换主题用本地排版重画，并提示没有调用优化。已合进 master `2eaa220`。
- 改了哪些文件：`public/studio.html`、`public/app.js`、`public/studio-ui.css`、`public/samples/sample-try.js`、`handoff-log.md`、`handoff-archive.md`、`workUp.md`。
- 如何验证：合入前 `npm run build` 通过。桌面空态能看到按钮；点完有标题、小标题、四条列表和引用。换主题会本地重排，不发优化请求。
- 待办/风险：没有真贴公众号。浏览器里如果还存着旧文章，要先清空才会看到空态按钮。标题样式如果选了海报、胶囊这类特殊造型，第一次会按当前样式在本地重排，不展示那份静态 HTML。

### 2026-10-20 首页标题留白，竖卡片缩小

- 想做什么：标题被顶到导航下面，竖卡片太大。卡片收到大约原来的七成，整张还要看全。滚动、悬停停下放大、点开详情不变。常见桌面第一屏看到标题、输入框和卡片上半截。手机也不要挤。不要合并。
- 做成了什么：桌面卡片宽 12.5rem，手机 9.5rem，高度仍是宽的三分之四。宽屏取消「锁死一屏」。三处间距拉开。768 高时输入框改矮，卡片上半截留在第一屏。
- 改了哪些文件：`app/home.css`、`handoff-log.md`、`handoff-archive.md`、`workUp.md`。
- 如何验证：`npm run build:edgeone` 通过。1366×768、1440×900、1920×1080 第一屏都有标题、输入框和卡片上半截，十张卡片内容都在框内，没有横滚。点「少说一句」弹出原文和排版后。减少动效时不自动滚，可以横滑。390 宽手机标题和输入框不挤，卡片在再往下一点，字能读。这台环境没有鼠标悬停，放大那条样式没改。没有部署。
- 待办/风险：卡片更小，字也更小。矮桌面的输入框比高桌面矮一截。手机第一屏看到「试试下方的版式」，卡片本身要再滑一点。

### 2026-10-20 引语开篇和半幅荧光符合公众号规范

- 想做什么：复制到公众号的 HTML 里，引语开篇不要再用固定高度把大引号裁掉；半幅荧光第二行不要用渐变当文字背景。工作台预览要和复制结果一致。只开 PR，不合并。
- 做成了什么：大引号去掉 `height:46px`，字号 72px、行高 0.8 还在，容器跟着字走。半幅荧光第二行改成纯色内阴影，大约盖住字高的下半截，不再写渐变。预览样式和复制稿同一套。`styles.css`、`app.js` 的缓存号改成 `wechat-heading-v1`。其它标题样式没动。
- 改了哪些文件：`public/app.js`、`public/styles.css`、`public/studio.html`、`handoff-log.md`、`handoff-archive.md`。
- 如何验证：`npm run build:edgeone` 通过。工作台里用这两种标题各出一段复制 HTML，没有固定高度，也没有渐变。改前改后的预览图在附件里。没有合并，没有部署，没有真贴公众号。
- 待办/风险：公众号后台如果丢掉内阴影，半幅荧光的色条会消失，需要实贴一次才知道。引号行高仍是 0.8，只是不再装进 46px 的盒子。

### 2026-10-20 首页卡片改成直立滚动，不再扭曲

- 想做什么：弧形图带把卡片拧弯了，字看不清。改成竖卡片，整张看全，慢慢滚动，点开还是原来的详情。不要合并。
- 做成了什么：弧形组件删了。首页一排竖卡片循环滚动，两端轻轻淡出。鼠标停上整排停下，指到的那张放大一点。点卡片或按回车，打开左原文、右排版。名称按钮删了。「全部精品模板」还在。减少动效时不滚动，可以横向滑。
- 改了哪些文件：`components/works-rail.tsx`、`app/home.css`，删了 `components/ui/tilted-grid-hero.tsx` 和 `public/works/covers/` 里的封面图。`handoff-log.md`、`handoff-archive.md`、`workUp.md`。
- 如何验证：`npm run build:edgeone` 通过。桌面和 390 宽看了首页，卡片是直立的，字能读。点「少说一句」弹出左右两栏。手机没有横滚。减少动效时滚动停了，卡片可以横滑。没有部署。
- 待办/风险：卡片为了塞进一屏，字比弹窗里略小。静山那张装饰比较高，字会再小一档。

### 2026-10-20 主题选择恢复原样，首页换成弧形图带

- 想做什么：工作台主题不要悬停预览，回到 #43 之前的按钮。首页精品模板卡片区换成弧形滚动图带，但点开详情不能丢。不要合并，不要部署。
- 做成了什么：主题又是两列文字按钮，没有小预览。更多设置、空文章提示、注册校验和验证码分格没动。首页图带只作装饰，下面五个按钮仍能打开左原文、右排版的弹窗。图片是现有 10 套模板排出来的封面，存在仓库里。
- 改了哪些文件：`public/app.js`、`public/studio-ui.css`、`public/studio.html`、`components/ui/tilted-grid-hero.tsx`、`components/works-rail.tsx`、`app/home.css`、`public/works/covers/` 下 10 张封面、`handoff-log.md`、`handoff-archive.md`、`workUp.md`。
- 如何验证：`npm run build:edgeone` 通过。桌面和 390 宽看了首页，点「少说一句」弹出左右两栏。工作台主题没有小预览，更多设置仍收着，空态仍是「先在左侧粘贴文章」。减少动效时图带不滚动。没有部署。
- 待办/风险：21st 当天的组件源码次数用完了，图带是按约定的参数自己写的，和官方面上的弧度可能有一点差别。模板文案以后改了，封面图不会跟着变。

### 2026-10-20 注册就地校验、验证码分格、工作台更多设置和空态

- 想做什么：注册页报错贴在输入框下面，验证码分成格子；工作台高级参数默认收起，主题有小预览，空文章不要再显示示例。接到已合入的邀请卡时，两边都留。
- 做成了什么：邮箱空着或格式不对，提示贴在邮箱框下；「获取验证码」在邮箱右边。密码不足 8 位、两次不一致，写在对应框下。验证码仍是 6 位，能整段粘贴并跳格。发码和校验接口没改。造型、颜色、滑杆收进默认折叠的「更多设置」，主题和结尾留在上面。主题是小卡片，悬停或选中时显示小预览。原文为空时预览改成「先在左侧粘贴文章」，空着点优化会在按钮旁显示「请先添加文章内容」。没有加拖文件。邀请弹窗仍是「邀请好友，双方各 +5 次」的卡片。常见问题仍是分类折叠，旧的平铺列表样式没有加回去。
- 改了哪些文件：`components/auth-page.tsx`、`app/account.css`、`public/studio.html`、`public/app.js`、`public/studio-ui.css`、`handoff-log.md`、`handoff-archive.md`、`workUp.md`。
- 如何验证：`npm run build:edgeone` 通过。本地打开注册页和工作台，点过邮箱报错、密码提示、粘贴验证码、空态、优化提示、更多设置、主题切换和复制。桌面和 390 宽都没有横滚。rebase 后邀请卡片 HTML 还在。没有部署，没有真贴公众号。
- 待办/风险：无头浏览器没法按真 Ctrl+V，粘贴是用页面自己的粘贴处理测的。手机上悬停不可靠，选中才稳定出预览。浏览器里如果还存着旧文章，打开工作台不会先看到空态。结尾签名仍在「更多设置」外面。

### 2026-10-20 常见问题折叠、邀请卡和留邮箱样式

- 想做什么：按 21st 那几块的交互，改常见问题、首页简版问答、邀请分享和留邮箱的样子。颜色用现有深色加青柠绿。不要改四条原文，不要动注册页和工作台布局，不要合并、不要部署。
- 做成了什么：`/faq` 是分类 Tab，点开看答案。首页底部放同样四条折叠，加「更多问题」。邀请弹窗改成卡片，标题写双方各 +5 次。留邮箱改成带光晕的胶囊输入。文案、复制内容和两个埋点都没改规则。
- 改了哪些文件：`lib/site-faq.ts`、`components/faq-answer.tsx`、`components/faq-tabs-card.tsx`、`components/home-faq.tsx`、`app/faq/page.tsx`、`app/home-landing.tsx`、`app/account.css`、`app/home.css`、`components/invite-modal.tsx`、`components/invite-modal.css`、`public/studio.html`（只动邀请弹窗和样式版本号）、`public/studio-ui.css`、`public/styles.css`、`scripts/check-invite.ts`、`handoff-log.md`、`handoff-archive.md`、`workUp.md`。
- 如何验证：`npm run build:edgeone` 通过。`npx tsx scripts/check-invite.ts` 通过。本地 5174 用浏览器看了桌面和 390 宽：分类能切换、答案能收起、首页能展开并跳到 `/faq`、邀请能复制原来的整段话并记下 invite_share、留邮箱提交后显示「已记下。开放订阅后通知你。」没有部署。
- 待办/风险：没有可用客服联系方式，所以常见问题底部没加联系按钮。宽屏首页第一屏仍是一屏，问答在往下滚之后。已合 master。

### 2026-10-19 重点样式加上删除线、下划线、波浪

- 想做什么：工作台「重点样式」里自己能选删除线、下划线、波浪，用来改 `==重点==`。不要逼着改全局样式才能写一处删除线。
- 做成了什么：下拉在原来四项后面加了这三项。选中后，预览和复制稿里的重点换成对应线条。取值是 `strikethrough`、`text-underline`、`wavy`。旧的 `underline` 仍是「底部标记」，免得已有主题被改掉。`~~` 仍是删除线，`++` 仍是下划线，`~` 仍是波浪，不跟着这个下拉变。
- 改了哪些文件：`public/studio.html`、`public/app.js`、`public/styles.css`、`lib/deepseek-normalizer.js`、`handoff-log.md`、`handoff-archive.md`、`workUp.md`。
- 如何验证：脚本里分别选这三项，`==重点==` 的复制稿换成删除线、下划线、波浪；旁边的 `~~`、`++`、`~` 还是自己的样子。下拉里旧的四项还在。没有部署，没有真贴公众号。
- 待办/风险：公众号可能把波浪收成普通下划线。深空青若盖住重点底色，这三项已经把底色拿掉。

### 2026-10-19 公众号删除线、下划线、波浪、表格和二级列表

- 想做什么：手写 Markdown 要能贴进公众号。只要这五样：删除线、下划线、波浪强调、简单表格、缩进一级的子列表。不要提示块。
- 做成了什么：预览和复制稿都会画出来。复制稿用内联样式，不靠外部样式。下划线在「底部标记」时跟现有重点下划线一样。波浪写了 `underline` 再加 `wavy`，认不出波浪时还剩一条线。表格用主题里的分隔色、卡片底和字号。子列表比上一级多缩进。`~~` 先认，避免被单个 `~` 吃掉。AI 提示里写了保留这些记号；列表项开头的两个空格不再被裁掉。
- 改了哪些文件：`public/app.js`、`public/styles.css`、`public/studio.html`、`lib/deepseek-normalizer.js`、`handoff-log.md`、`handoff-archive.md`、`workUp.md`。
- 如何验证：用工作室脚本跑了一遍样例，预览和复制稿都对上了。Chrome 打开临时页，填进同一段样例，预览里五样都在，复制稿有删除线、波浪和表格边框。没有部署，也没有真贴公众号后台。
- 待办/风险：公众号后台可能把波浪收成普通下划线，表格边框也要实贴一次才知道。第三级列表会并进第二级。中间空一行的列表仍会拆成两段。

### 2026-10-19 邀请核销改为双方各加 5 次

- 想做什么：邀请码注册成功后，邀请人和被邀请人各加 5 次。不要改成排版成功才给。文案和常见问题跟这个口径对齐。
- 做成了什么：核销成功时两边各加 `INVITE_BONUS_USES`。同一被邀请人再核销，邀请人不再加。加成上限改成 30，避免邀请人加到 5 次就被卡住。`/faq` 放客服定稿的四条。弹窗、复制文案、注册提示都写成双方各加 5 次。已合 master，未部署。
- 改了哪些文件：`lib/invite-store.ts`、`lib/invite-copy.ts`、`lib/site-faq.ts`、`app/faq/page.tsx`、`components/invite-modal.tsx`、`components/auth-page.tsx`、`components/account-layout.tsx`、`public/app.js`、`app/home-landing.tsx`、`app/home.css`、`app/account.css`、`scripts/check-invite.ts`、`handoff-log.md`、`handoff-archive.md`、`workUp.md`。
- 如何验证：`npx tsx scripts/check-invite.ts`、`scripts/check-unlimited-uses.ts`、`scripts/check-account-admin.ts` 通过。本地打开 `/faq`、`/register` 和首页页脚。没有部署。
- 待办/风险：上线前已经核销过的次数，不会补发给邀请人。一码仍最多 5 次。部署由阿超本机 EdgeOne 做。

### 2026-10-19 登录用户的排版历史

- 想做什么：登录后能看到自己做过的排版，点开可以回到工作台继续改。未登录不展示。
- 做成了什么：之前成功排版只留在这台浏览器，不进账号库。现在登录用户每次优化成功写一条到 EdgeOne Blob（本机没有 Blob 时记在这次运行的内存里）。工作台顶栏「历史」打开玻璃侧栏。列表给标题、主题、时间和一句原文。点开载入正文和样式。每人最多 30 条，正文超过 4 万字会截断。另一账号看不到。
- 改了哪些文件：`lib/layout-history.ts`、`app/api/history/route.ts`、`app/api/history/[id]/route.ts`、`public/studio.html`、`public/app.js`、`public/studio-ui.css`、`scripts/check-layout-history.ts`、`tsconfig.json`、`CONTEXT.md`、`handoff-log.md`、`handoff-archive.md`、`workUp.md`。
- 如何验证：`npx tsx scripts/check-layout-history.ts` 通过。本地 5174 用两个账号打接口：未登录 401；甲能存、能列表、能点开；乙看甲的编号是 404，自己的列表是空的。浏览器里未登录没有「历史」；登录后列表能点开并回到预览。模拟一次优化成功后，新的一条出现在列表里。没有部署。
- 待办/风险：线上要等部署后才会进 Blob。更早的排版没有补录。正文只留优化后的那一版，原文只留一句摘要。超过 30 条或单条太长，更早的会被丢掉。

### 2026-10-19 精品模板 02～05 补原文

- 想做什么：首页另外 4 张精品模板弹窗左栏补上配套原文。右栏排版成品不动。06～10 先不动。
- 做成了什么：「本期目录」「周末去哪儿」「夜间构建」「十分钟装好」各有一份 `plain`。句子和各自 blocks 一致，换行跟「少说一句」一样。没有眉标、列表符、引用竖线和 YOOCO · FIN.。
- 改了哪些文件：`lib/works.ts`、`handoff-log.md`、`handoff-archive.md`。
- 如何验证：对照 blocks 逐句相同。本地 5174 打开首页，点开前 5 张。左栏是终稿纯文本，没有列表符、引用竖线和 YOOCO。右栏标题和小标题仍是原来的排版，页脚仍是 YOOCO · FIN.。作品页 06～10 左栏仍是「这套模板还没有配套原文。」没有部署。
- 待办/风险：06～10 左栏仍是「这套模板还没有配套原文。」做同款仍用原来的 markdown，不是左栏这份纯文本。

### 2026-10-19 生产构建不再被验证码检查脚本挡住

- 想做什么：EdgeOne 的 `npm run build:edgeone` 卡在类型检查。不要改注册和发信。
- 做成了什么：`scripts/check-otp.ts` 跟其它本地检查脚本一样，不参加 Next 的类型检查。脚本本身没改。本地开发用的 vite 配置函数补了返回类型，否则构建会停在下一个类型错误。
- 改了哪些文件：`tsconfig.json`、`vite.config.ts`、`handoff-log.md`、`handoff-archive.md`。
- 如何验证：`npm run build:edgeone` 通过，类型检查完成，页面也生成了。`npx tsx scripts/check-otp.ts` 仍通过。没有部署。
- 待办/风险：还没合并，也没部署。这条检查脚本仍用 `npx tsx scripts/check-otp.ts` 单独跑。

### 2026-10-19 卡片详情改成原文和排版后两列

- 想做什么：精品模板弹窗中间大预览改成两列，左栏原文，右栏排版后。最右侧标题、说明、色板、做同款、下载配置、关闭都不动。首页大标题不要动。
- 做成了什么：「少说一句」左栏用阿超给的纯文本，换行保留。右栏仍按克制高级那张纸渲染。其它模板左栏只写「这套模板还没有配套原文。」宽屏两列，1100 像素以下上下叠，右侧栏仍占固定宽度。
- 改了哪些文件：`lib/works.ts`、`components/work-modal.tsx`、`app/works.css`、`handoff-log.md`、`handoff-archive.md`。
- 如何验证：本地 5174。宽屏 1440 打开「少说一句」，左栏原文和给的纯文本逐字一致，右栏是克制高级成品，右侧栏标题、说明、三颗色、做同款、下载都在，信息栏宽 304。800 宽两列上下叠，信息栏仍在右边，两列都能滚到结尾。390 宽信息栏在上面，按钮还在，没有横向溢出。「本期目录」左栏只有一句占位。首页仍是「好文章」「值得好排版」。没有部署。
- 待办/风险：另外 9 套还没有配套原文。做同款仍用原来的 markdown，不是左栏这份纯文本。

### 2026-10-19 首页标题裁切、眼睛感应和卡片悬停

- 想做什么：首页「版」字右侧不要被裁掉。气泡眼睛的感应距离加大约 100 像素。底部卡片悬停时除了摆正，还要浮起，旁边的卡片轻轻让开。
- 做成了什么：斜体渐变给字盒留出右侧，笔画画全。眼睛在 logo 边缘外再感应 100 像素，写着的半径从 320 改成 420。悬停的卡片上移并加重阴影，左右卡片各让开约 14 像素。离开后回到原来的倾斜。
- 改了哪些文件：`app/home.css`、`app/home-landing.tsx`、`components/eye-tracker.tsx`、`handoff-log.md`、`handoff-archive.md`。
- 如何验证：本地 5174。1440 宽「版」字右侧尖端还在，320 到 1440 宽标题都在卡片里面，页面没有横向溢出。眼睛在离 logo 中心大约 120 像素内会跟着，大约 150 像素外回正。桌面悬停中间卡片会上浮 16 像素并压在最上面，两边卡片向外让。390 宽布局没坏。没有部署。
- 待办/风险：还没部署。真正的手机没有悬停，让开动画不会出现。若希望眼睛跟得更远（按 420 像素那一档），要再说一声。

### 2026-10-18 注册验证码改用腾讯云邮件推送

- 想做什么：注册邮箱验证码不再走 Resend，改走腾讯云邮件推送。手机验证码先不做。不要动注册、本地账号、邀请加成和管理员后台。
- 做成了什么：配齐密钥、发信地址和模板 ID 后，`POST /api/auth/send-code` 用 SendEmail 发模板邮件，变量名是 `code`，触发类型是验证码。地域默认香港。四项都没配时，开发环境仍回显验证码。只配一部分、或地域不对，不会回显也不会发信。`RESEND_API_KEY` 不再读取。接到 #32 之后，会员保底名单还在。
- 改了哪些文件：`lib/tencent-ses.ts`、`lib/otp-mail.ts`、`scripts/check-otp.ts`、`vite.config.ts`、`README.md`、`handoff-log.md`、`handoff-archive.md`。
- 如何验证：`npx tsx scripts/check-otp.ts` 通过。脚本模拟了腾讯云接口，核对了官方签名示例，并走了发码接口：没配邮件时开发环境回显的码能通过校验；发信失败会作废这张码。没有真发信，没有部署。
- 待办/风险：线上要在腾讯云建好发信域名、发信地址和带 `{{code}}` 的模板，再在 EdgeOne 配 `TENCENT_SECRET_ID`、`TENCENT_SECRET_KEY`、`SES_FROM_EMAIL`、`SES_TEMPLATE_ID`。`SES_REGION` 不填就是香港，必须和域名所在地域一致。模板没审核、地址没验证，注册会停在发码这一步。

### 2026-10-18 指定邮箱写入会员保底

- 想做什么：把 `ycheng0208@foxmail.com` 先写进代码。没有这个账号就建一个会员，每天 30 次；已经有了就把权益补到这份保底。不要不限次数。初始密码用和注册一样的哈希，明文不进仓库。
- 做成了什么：读账号库（登录、注册、后台）时补保底。新建带密码哈希。已有账号不改密码。等级低于会员或额度低于 30 才抬。管理员、更高额度、不限次数保持原样。再注册同一邮箱会提示已经注册过，用初始密码登录。
- 改了哪些文件：`lib/local-accounts.ts`、`scripts/check-known-accounts.ts`、`tsconfig.json`、`README.md`、`CONTEXT.md`、`docs/adr/0001-manual-account-entitlements.md`、`handoff-log.md`、`handoff-archive.md`。
- 如何验证：`npx tsx scripts/check-known-accounts.ts` 通过。原有的账号后台和不限次数检查也通过。没有部署，也没有把明文密码写进提交或说明。
- 待办/风险：还没部署。线上要等下次读到账号库才会把这个人写进 Blob。后台如果把这个人改低，下次读取仍会抬回保底。

### 2026-10-18 账号权限后台

- 想做什么：站长能在后台给已注册用户人工开等级和每天排版次数。普通用户进不去。不收款。
- 做成了什么：`/admin` 列出邮箱、称呼、等级、每日额度、不限次数、邀请加成和创建时间，可按邮箱搜索。保存写回账号库。改等级或不限次数要再确认。审计写 Blob，写不上就打日志。登录用户按账号计每天次数，访客仍按 IP。
- 改了哪些文件：`lib/local-accounts.ts`、`lib/admin-audit.ts`、`lib/edgeone-rate-limit.ts`、`lib/invite-store.ts`、`app/api/admin/accounts/route.ts`、`app/admin/page.tsx`、`app/admin/admin-accounts.tsx`、`app/admin/admin.css`、`components/auth-page.tsx`、`vite.config.ts`、`scripts/check-account-admin.ts`、`tsconfig.json`、`README.md`、`CONTEXT.md`、`docs/adr/0001-manual-account-entitlements.md`、`handoff-log.md`、`handoff-archive.md`、`workUp.md`。
- 如何验证：`npx tsx scripts/check-account-admin.ts` 和 `npx tsx scripts/check-unlimited-uses.ts` 通过。本地 `ADMIN_EMAILS=owner@example.com npm run dev`（5174）：未登录跳登录；普通用户页面写「进不了后台」，接口 403；站长能搜索并改每日额度。额度改成 1 后，该账号第一次剩余 1，用掉一次后剩余 0，同一 IP 的访客仍是 3。打开不限次数并确认后，配额变成不限。浏览器里登录站长，搜索、改等级后点取消、390 宽没有横向溢出，都对过。
- 待办/风险：还没部署。线上要让名单里的人进后台，需在 EdgeOne 配 `ADMIN_EMAILS`。种子站长不配也能进。本地预览只把写进启动配置的环境变量交给页面服务，所以 `ADMIN_EMAILS` 要在 `vite.config.ts` 里转一手。同一分钟每个 IP 仍最多排版 2 次，这是原来的防刷，每日额度改不掉它。

### 2026-10-14 配置台滑动条改成低对比深灰

- 想做什么：工作室右侧滑动条不要再是刺眼白线配几乎看不见的暗色圆点，看起来要接近 Superdesign 那种深灰侧栏。
- 做成了什么：所有配置台滑动条共用一套样式。轨道是半透明浅灰，已填充段是带一点青柠的灰，滑块是浅色圆点。拖动时填充段跟着走。内容组件没有加回来。
- 改了哪些文件：`public/studio-ui.css`、`public/app.js`、`public/studio.html`、`handoff-log.md`、`handoff-archive.md`。
- 如何验证：待浏览器打开「标题层级」核对轨道和滑块。
- 待办/风险：还没部署。填充段靠样式变量画在轨道上，旧浏览器若不算这个变量，轨道仍是整段柔和灰，滑块仍是浅色。

### 2026-10-13 管理员账号排版不限次数

- 想做什么：`admin@yoooco.com` 这类已经标了 `unlimitedUses` 的账号，登录后排版不扣次数。工作台不要再显示剩余 3 次。
- 做成了什么：读写账号时留下这个字段。查看和扣减配额时，若当前登录账号是不限次数，直接返回 `unlimited: true`，不写试用计数，也不扣邀请加成。顶栏显示「不限次数」。
- 改了哪些文件：`lib/local-accounts.ts`、`lib/edgeone-rate-limit.ts`、`public/app.js`、`public/studio.html`、`scripts/check-unlimited-uses.ts`、`tsconfig.json`、`handoff-log.md`、`handoff-archive.md`、`workUp.md`。
- 如何验证：`node_modules/.bin/tsx scripts/check-unlimited-uses.ts` 通过。未登录打开工作台仍是「剩余 3 次」。接口返回不限次数时顶栏是「不限次数」，优化仍会发出请求。邀请加成文案和用尽横幅没坏。没有部署，也没有用线上密码登录。
- 待办/风险：要同事看到，需要再部署一次。部署前用管理员账号登录确认顶栏。普通账号逻辑没改，但线上 blob 下次登录保存时会按原样写回 `unlimitedUses: true`。

### 2026-10-12 注册加上邮箱验证码

- 想做什么：注册必须先收到 6 位邮箱验证码，对上才建号。邀请码仍选填。
- 做成了什么：`POST /api/auth/send-code` 发码，约 1 分钟 1 次、同一 IP 约 1 小时 10 次。码存哈希，约 5 分钟过期。错 5 次锁约 15 分钟。注册接口要带 `code`。有 `RESEND_API_KEY` 走 Resend；没有时只有开发环境或非生产的 `OTP_DEV_ECHO=1` 才回显。生产不回显。
- 改了哪些文件：`lib/email-otp.ts`、`lib/otp-mail.ts`、`lib/email-address.ts`、`lib/local-accounts.ts`、`app/api/auth/send-code/route.ts`、`app/api/auth/register/route.ts`、`components/auth-page.tsx`、`app/account.css`、`README.md`、`scripts/check-otp.ts`、`handoff-log.md`、`handoff-archive.md`、`workUp.md`。
- 如何验证：`npx tsx scripts/check-otp.ts` 通过。本地 5174：不填码、错码不能建号；不填邀请码能注册；填对邀请码多 5 次；填错邀请码不建号，码还在，去掉邀请码仍能注册。1 分钟内重发被拒绝。浏览器打开 `/register`，390 宽没有横向溢出，开发环境提示里能看到验证码，填完跳到 `/studio.html`。登录页没有「获取验证码」。没有部署。
- 待办/风险：发信后来改成腾讯云 SES。线上要配 SES 的密钥、发信地址和模板，不再用 `RESEND_API_KEY`。

### 2026-10-12 深色复制稿接到最新 master

- 想做什么：#22、#23 已经合进 master。这支要接到最新 master。精品模板和微信文字对齐留下，深色复制的留白和成功提示也留下。
- 做成了什么：外层仍是上下 40px、左右 32px。深色再加最小高度 240px，并对齐写成 `left`。复制成功时仍提示后台可能白底。`start` / `end` 仍会收成左对齐或右对齐。侧栏仍是「精品模板」。
- 改了哪些文件：`public/app.js`、`public/studio.html`、`handoff-log.md`、`handoff-archive.md`。
- 冲突怎么解：外层样式把留白、最小高度和 `text-align:left` 写在一起，复制前仍走 `stripLogicalTextAlign`。脚本版本号用 `text-align-dark-pad-v1`，主题脚本仍是 `text-align-v1`。导航文案仍是「精品模板」。
- 如何验证：深空青复制 HTML 外层含 `padding:40px 32px`、`min-height:240px`、`background-color:#1a1a1a` 和 `text-align:left`。清氧绿有留白，没有最小高度。复制稿里没有 `text-align:start` 或 `text-align:end`。没有部署。
- 待办/风险：公众号后台会不会剥掉最外层留白，还要人去贴一次。

### 2026-10-12 公众号复制不再使用 start/end 对齐

- 想做什么：复制排版到公众号时，不再被「文字对齐异常」拦住。微信不接受 `text-align: start` / `end`。#22 进 master 后，这支接到最新 master，精品模板一起留下。
- 做成了什么：标题、目录、引用、代码这些块都写上具体对齐。正文的 `start` 收成左对齐，`end` 收成右对齐。复制时把我们生成的 HTML 放进剪贴板。配置台正文对齐可以选左、中、右、两端。侧栏仍是「精品模板」，做同款仍按主题恢复皮肤。
- 改了哪些文件：`public/app.js`、`public/themes.js`、`public/studio.html`、`lib/deepseek-normalizer.js`、`handoff-log.md`、`handoff-archive.md`。
- 冲突怎么解：`app.js` 里 #22 的皮肤恢复留着，文字对齐的导出和剪贴板留着。`studio.html` 导航仍是「精品模板」，正文对齐多了居中和右对齐。
- 如何验证：工作台贴一段带小标题的文章，点「复制排版」。剪贴板 HTML 里的 `text-align` 只有 left、right、center、justify。把正文对齐临时改成 start、end 再导出，也没有这两个词。侧栏链接仍是「精品模板」。没有部署。
- 待办/风险：还没在公众号后台粘贴确认弹窗消失。

### 2026-10-12 作品改成精品模板，十个主题各一套

- 想做什么：用户能看到的「作品」改成「精品模板」。清掉旧样张，按工作台现在的 10 个主题各做 1 个精品模板。
- 做成了什么：侧栏、首页、登录注册、直接打开的工作台都写成「精品模板」。路径还是 `/works`。样张正好 10 个，标题和短说明是可读中文。前四个气质点「做同款」会选中克制高级、杂志编辑部、活泼小红书、暗黑科技，不会误套成手札橙。后六个套对应主题，含深空青。
- 改了哪些文件：`lib/works.ts`、`components/work-modal.tsx`、`components/works-frame.tsx`、`components/works-gallery.tsx`、`components/works-rail.tsx`、`components/account-layout.tsx`、`components/subscribe-page.tsx`、`app/home-landing.tsx`、`app/works/page.tsx`、`app/works.css`、`public/app.js`、`public/studio.html`、`public/brand-vi.html`、`handoff-log.md`、`handoff-archive.md`。
- 如何验证：`npx vinext dev --port 5174`，打开 http://localhost:5174/works 。侧栏是「精品模板」，列表 10 张，顺序与主题列表一致。筛「深空青」只剩「模型怎么选」。做同款后工作台选中对应主题。首页导航是「精品模板」，链接是「全部精品模板」。390 宽没有横向溢出。没有部署。
- 待办/风险：首页扇形仍只展示前 5 张。`public/works/` 里 7 张旧图没有删，页面已经不用。窄屏登录顶栏会藏起第一项「精品模板」，这是原来的窄屏规则。

### 2026-10-12 注册深空青主题，并接到最新 master

- 想做什么：工作台加上夜间主题「深空青」（nocturne）。#20 合进 master 后，这支要接到最新 master，玻璃横幅和深空青都留下。
- 做成了什么：主题芯片里有「深空青」。配色、造型和七类文章配方按规格写进主题表。夜间样式沿用 deep-night。次数用尽横幅仍是黑底玻璃条，文案没改。
- 改了哪些文件：`public/themes.js`、`public/app.js`、`public/styles.css`、`public/studio-ui.css`、`public/studio.html`、`lib/deepseek-normalizer.js`、`CONTEXT.md`、`README.md`、`handoff-log.md`、`handoff-archive.md`。
- 冲突怎么解：`studio.html` 的样式和脚本版本号合成 `nocturne-glass-v1`，玻璃横幅的 HTML 用 master 的。`app.js`、`styles.css`、`studio-ui.css` 自动合并，玻璃横幅样式留着，深空青样式加在后面。
- 如何验证：打开 `/studio.html`，在「主题」里点「深空青」。已核对芯片能选中；预览底 #1a1a1a，标题 #f3f4f6，序号和加粗关键词 #3ddc97，黄条 #f6d35a 配黑字 #1a1a1a，代码底 #141414、浅绿字。复制稿外层是炭黑底。390 宽没有横向溢出。次数用尽横幅仍是黑底玻璃条。没有部署，也没有贴进公众号后台。
- 待办/风险：还没部署。公众号后台实贴仍要人去贴一次。暗黑科技那两套旧皮肤的代码色没改。

### 2026-10-12 次数用尽横幅改成黑底玻璃条

- 想做什么：按设计稿 A 改工作室次数用尽后的留邮箱横幅。去掉橄榄色胶囊和粗描边。文案和提交不要变。
- 做成了什么：横幅是黑底半透明玻璃条，细荧光绿边。宽屏左文案、右邮箱和「留下邮箱」。成功后说明变淡，下面是勾和「已记下。开放订阅后通知你。」没加英文 Trial Exhausted，按钮也没改成「已订阅」。窄屏上下排，不再被撑得很高。
- 改了哪些文件：`public/studio.html`、`public/studio-ui.css`、`public/styles.css`、`public/app.js`、`handoff-log.md`、`handoff-archive.md`。
- 如何验证：浏览器打开工作台，把当天试用记成已用完。1440 宽横幅左右排列，390 宽上下排列且没有横向溢出。错邮箱看到「请填写有效的邮箱。」成功提交看到「已记下。开放订阅后通知你。」按钮仍是「留下邮箱」。没有部署。
- 待办/风险：要同事看到，需要再部署一次。成功后仍可以再留一次邮箱，不是锁死的「已订阅」。

### 2026-10-12 藏起订阅，并改邀请码复制文案

- 想做什么：导航里先不要「订阅」。复制邀请码时带上固定的三行介绍。
- 做成了什么：首页、登录、注册导航去掉「订阅」。`/subscribe` 打开后回到首页。方案页文件还在。作品页和工作台点「复制邀请码」，剪贴板是三行文案，中间那行是「快来https://yoooco.com/一起体验排版的乐趣吧！」，最后一行是真实邀请码。弹窗原文没改。
- 改了哪些文件：`app/home-landing.tsx`、`components/account-layout.tsx`、`app/subscribe/page.tsx`、`components/invite-modal.tsx`、`public/app.js`、`public/studio.html`、`handoff-log.md`、`handoff-archive.md`。
- 如何验证：1440 宽首页导航是「作品」「工作室」，没有「订阅」，免费试用还在。登录、注册、作品、工作台导航也没有「订阅」。打开 `/subscribe` 回到首页。工作台脚本里复制的是那三行。没有部署。
- 待办/风险：要重新露出订阅，把导航链接接回去，并让 `/subscribe` 再渲染原来的方案页。

### 2026-10-10 首页加上备案号

- 想做什么：首页页脚加上广东主体的 ICP 备案号，不要抢第一屏的试用按钮。
- 做成了什么：页脚有「粤ICP备2026141208号」，打开 https://beian.miit.gov.cn/ 。宽屏原来整行页脚仍隐藏，只露出这行小字。窄屏跟在页脚内容下面。公安备案号还没有，注释留在链接旁边。
- 改了哪些文件：`app/home-landing.tsx`、`app/home.css`、`handoff-log.md`、`handoff-archive.md`。
- 如何验证：1440 宽首页不用滚动，备案号在最底下，不盖住「免费试用」。390 宽备案号在页脚，没有横向溢出。没有部署。
- 待办/风险：公安备案号下来后再放到这个链接旁边。

### 2026-10-10 去掉登录测试说明，气质并进主题

- 想做什么：登录和注册删掉本机测试那句提示。工作台只留一个「主题」，四套旧气质并进去，点了仍套默认外观。
- 做成了什么：登录、注册都没有那句 Edge 提示。文章属性分组改叫「主题」，九项：克制高级、杂志编辑部、活泼小红书、暗黑科技、清氧绿、素墨、静山、票据卡、手札橙。没有「气质与皮肤」，也没有皮肤色块和内容组件。邀请码和每天 3 次没动。
- 改了哪些文件：`components/auth-page.tsx`、`app/account.css`、`public/studio.html`、`public/app.js`、`CONTEXT.md`、`handoff-log.md`、`handoff-archive.md`。
- 如何验证：浏览器打开登录、注册，提示没有了，注册的邀请码还在。工作台点九项，每次只有一项选中，文章颜色和标题造型跟着变。恢复默认回到克制高级。剩余次数仍是 3 次。390 宽没有横向溢出。
- 待办/风险：还没部署。旧配置如果存了非默认皮肤，打开后仍用那套颜色，列表只高亮对应气质；再点一次会回到该气质的默认皮肤。

### 2026-10-10 邀请好友对齐每天 3 次

- 想做什么：#16 已经进 master。邀请好友这支要合进去，每天免费仍是 3 次，邀请加成加在外面。
- 做成了什么：访客每天 3 次没改回去。填对邀请码的账号，剩余次数是当天剩下的加上最多 5 次加成。邀请文案和 `invite_share`、`invite_redeem` 还在。
- 改了哪些文件：合入 master 时解开 `lib/edgeone-rate-limit.ts`、`public/app.js`、`public/studio.html`、`handoff-log.md`、`workUp.md`。
- 如何验证：`lib/trial-quota.js` 里是 3。规则脚本会检查每天 3 次加邀请 5 次等于 8。
- 待办/风险：还没部署。本机重启后，内存里的邀请码会丢。

### 2026-10-10 邀请好友

- 想做什么：账号菜单加「邀请好友」，注册可以填邀请码。一码最多用 5 次，好友多 5 次免费优化。
- 做成了什么：作品页和工作台菜单能打开发码弹窗，文案用张默那句。注册页有选填邀请码。码和次数存在 EdgeOne 那一类存储里；本机没有 Blob 时记在这次运行的内存里。剩余次数 = 当天这个 IP 还剩的免费次数 + 账号上的邀请加成。先扣当天的，再扣加成。
- 改了哪些文件：`lib/invite-store.ts`、`lib/invite-quota.ts`、`lib/edgeone-rate-limit.ts`、`lib/local-accounts.ts`、`lib/analytics-store.ts`、`app/api/invite/route.ts`、`app/api/auth/register/route.ts`、`components/invite-modal.tsx`、`components/account-menu.tsx`、`components/auth-page.tsx`、`components/works-frame.tsx`、`public/studio.html`、`public/app.js`、`public/analytics.js`、`app/metrics/page.tsx`，以及对应样式。
- 如何验证：注册页能看到邀请码。登录后点「邀请好友」能看到邀请码。错码不会建账号。第 6 次会说用满。
- 待办/风险：还没部署。本机重启后，内存里的邀请码会丢。没登录的人没有加成。注册时没填码，之后不能再补填。

### 2026-10-09 试用改为 3 次，并拦住凭空大标题

- 想做什么：未登录免费优化从 10 次改成 3 次。原文里没有的大标题不要出现在预览上。优化失败时把接口的错误码和说明显示出来。
- 做成了什么：次数统一到 `lib/trial-quota.js`。用尽后仍是留邮箱。模型返回的标题或开头小标题如果对不上原文，会丢掉，预览不再画巨大标题。失败时工具栏显示「错误码：说明」；没有这些字段时仍是「暂时无法完成优化，请稍后重试。」
- 改了哪些文件：`lib/trial-quota.js`、`lib/edgeone-rate-limit.ts`、`lib/deepseek-normalizer.js`、`public/ground-title.js`、`public/app.js`、`public/studio.html`、`public/styles.css`、`public/studio-ui.css`、`components/subscribe-page.tsx`、`app/home-landing.tsx`、`handoff-log.md`、`handoff-archive.md`、`workUp.md`。
- 如何验证：无标题正文预览没有大标题；原文里的 `# 周末去爬山` 仍会显示。模拟接口返回不存在的 OpenAI 标题，预览和原文都没有这句话。失败时能看到 `DEEPSEEK_TIMEOUT：…`。次数用尽出现邮箱框和指定那句话。已进 master。
- 待办/风险：次数仍是每个 IP 每个北京日 3 次，不是一辈子只给 3 次。要同事看到，需要再部署一次。

### 2026-10-09 EdgeOne 没部署成

- 想做什么：把当前首页和候补邮箱发到 EdgeOne 项目 `yooco`。
- 做成了什么：没有部署。命令行未登录，环境里也没有 `EDGEONE_PAGES_API_TOKEN`。没有跑构建。
- 改了哪些文件：`handoff-log.md`、`handoff-archive.md`。
- 如何验证：`edgeone whoami` 提示未登录。线上预览仍是旧页面。
- 待办/风险：要在已登录的电脑上部署，或给这个环境配好 Token 后再发。不要把 Token 写进仓库。

### 2026-10-09 预览地址打得开

- 想做什么：前端页面在预览地址打不开。
- 做成了什么：开发服务允许非本机域名访问。以前这种地址会被拦住，现在能打开首页。服务改在 5174。
- 改了哪些文件：`vite.config.ts`、`handoff-log.md`、`handoff-archive.md`。
- 如何验证：用非本机域名访问 `http://127.0.0.1:5174/` 返回页面，浏览器能看到「免费试用」。
- 待办/风险：这只影响本地开发服务，不改变线上部署。

### 2026-10-09 首页免费试用和候补邮箱

- 想做什么：首页标题改成和页面大标题一样的中文。第一屏主按钮改成「免费试用」并进入工作台。免费次数用尽时留下邮箱，不要只说订阅没开放。
- 做成了什么：标题和说明去掉旧逗号。主按钮是「免费试用」；贴了文章会带进工作台并自动排版，没贴也能进。次数用尽出现指定那句话和邮箱框。提交后写入名单，并记 `waitlist_email_submit`。没有开收款，价格数字没动。
- 改了哪些文件：`app/layout.tsx`、`app/home-landing.tsx`、`app/metrics/page.tsx`、`app/api/track/route.ts`、`app/api/waitlist/route.ts`、`lib/analytics-store.ts`、`lib/waitlist-store.ts`、`public/studio.html`、`public/app.js`、`public/analytics.js`、`public/styles.css`、`public/studio-ui.css`、`handoff-log.md`、`handoff-archive.md`、`workUp.md`。
- 如何验证：看首页标题和第一屏按钮。空着或贴一段字点「免费试用」都进工作台，贴过的会开始排版。把试用次数用完后，横幅是指定那句话，填邮箱能看到「已记下」。
- 待办/风险：要同事看到，需要再部署一次。本地开发时邮箱只留在这次运行的内存里；EdgeOne 上写入 Blob。生产环境如果存不进去，页面会说没记下，不会假装成功。

### 2026-10-09 工作台去掉内容组件和皮肤色块

- 想做什么：删掉「内容组件」整块面板。气质与皮肤里删掉那排皮肤胶囊，四张气质卡留下。
- 做成了什么：工作台打不开内容组件，优化后也不会再自动套组件。点气质卡仍套该方向的第一套皮肤。旧配置和 AI 若自带某一套皮肤，仍会用上。
- 改了哪些文件：`public/studio.html`、`public/app.js`、`public/styles.css`、`public/studio-ui.css`、`public/content-components.js`（删除）、`CONTEXT.md`、`handoff-log.md`、`handoff-archive.md`。
- 如何验证：本地打开工作台。右侧没有「内容组件」。气质与皮肤展开后只有四张卡，没有皮肤胶囊。四张卡分别套上墨黑米白、复古墨绿、橙粉活力、深空荧光，示例文章还在。点精选主题再回经典，气质卡还在。没有页面报错。未部署。
- 待办/风险：要同事看到，需要再部署一次。以前存过的组件选择会丢掉，文章回到普通排版。

### 2026-10-09 首页眼睛放回标题中间

- 想做什么：荧光绿眼睛不要放在句末，要回到「好文章」和「值得好排版」中间。
- 做成了什么：标题仍是一行「好文章值得好排版」，没有逗号。眼睛在两句中间，整行仍在页面中间。一屏和半露卡片没动。
- 改了哪些文件：`app/home-landing.tsx`、`handoff-log.md`、`handoff-archive.md`。
- 如何验证：本地 1440×900，眼睛左边是「好文章」，右边是「值得好排版」。页面没有滚动条。正中间那张卡仍露出一半。未部署。
- 待办/风险：要同事看到，需要再部署一次。

### 2026-10-09 首页收成一屏

- 想做什么：1440×900 不用往下滚就能看完首页。底部作品卡只露上半截。标题去掉中间的逗号。
- 做成了什么：导航、标题、粘贴、上传和「优化排版」都在第一屏里。五张卡贴在屏幕底边，只露出上半截。标题是「好文章值得好排版」，眼睛在句末。页脚那一行收起来了，顶上导航仍有「工作室」。深色底、圆角和悬停抬起都还在。
- 改了哪些文件：`app/home-landing.tsx`、`app/home.css`、`handoff-log.md`、`handoff-archive.md`。
- 如何验证：本地 1440×900 页面高度和窗口一样，没有滚动条。正中间那张卡露出的高度是整张的一半。空着点「优化排版」会提示先贴文章。390 宽标题仍是一行，没有横向溢出。未部署。
- 待办/风险：要同事看到，需要再部署一次。窄屏仍可以往下滚，页脚在窄屏还在。

### 2026-10-09 首页版式区改成深色底

- 想做什么：去掉「没有创意？试试下方的版式」后面的浅色底。卡片要圆角，悬停弹起留着。
- 做成了什么：这一块背景和页面一样是深色。文案还是「没有创意？试试下方的版式」和「全部作品」。卡片圆角 1.5rem，各自主题颜色还在。悬停仍会缓动抬起。
- 改了哪些文件：`app/home.css`、`handoff-log.md`。
- 如何验证：本地截图里这一块底色是深色，卡片是圆角。未部署。
- 待办/风险：要同事看到，需要再部署一次。

### 2026-10-08 首页标题改成一行

- 想做什么：「好文章，值得好排版」不要分成上下两行。
- 做成了什么：整句在同一行，气泡夹在逗号后面。输入框仍在标题下面、页面中间。
- 改了哪些文件：`app/home-landing.tsx`、`app/home.css`、`handoff-log.md`。
- 如何验证：本地 1440 和 390 宽都是一行，没有横向溢出。未部署。
- 待办/风险：要同事看到，需要再部署一次。

### 2026-10-08 首页标题和输入框居中

- 想做什么：输入框不要靠右。「好文章，值得好排版」放到中间，当欢迎语和主标题。
- 做成了什么：标题在上，输入框在标题正下方，两边对齐页面中间。粘贴、上传和「优化排版」都还在。
- 改了哪些文件：`app/home.css`、`handoff-log.md`。
- 如何验证：本地 1440 宽，标题和输入卡的中心都在页面中间。390 宽没有横向溢出。未部署。
- 待办/风险：要同事看到，需要再部署一次。

### 2026-10-08 左上角标志改回绿色气泡

- 想做什么：左上角不要方块 Y，改回那颗绿气泡。
- 做成了什么：首页、作品、登录和工作台左上角都是绿色气泡加 Yooco。气泡大约 43×34，不是正方形。
- 改了哪些文件：`components/brand-logo.tsx`、`components/works-frame.tsx`、`public/yooco-mark-lime.svg`、`public/obsidian-lime.css`、`public/studio.html`、`app/works.css`、`handoff-log.md`。
- 如何验证：本地看过首页、作品、登录和静态工作台的左上角。标志是气泡，字还在。未部署。
- 待办/风险：要同事看到，需要再部署一次。

### 2026-10-08 改掉审阅里的四处外观

- 想做什么：眼睛别压住输入卡，页脚不要第二颗主按钮，折叠图标要看得见，登录左标题上移。
- 做成了什么：眼睛跟在「好文章，」后面。页脚「进入工作台」改成普通文字链接，主按钮只剩「优化排版」。作品页和工作台外壳的折叠图标改成浅色。登录左标题和右边「欢迎回来」大致齐平。文章纸张没改黑。静态工作台文件没动。
- 改了哪些文件：`app/home-landing.tsx`、`app/home.css`、`app/works.css`、`app/account.css`、`handoff-log.md`。
- 如何验证：本地 1440 宽看过首页、作品、嵌在作品里的工作台和登录。眼睛不压输入卡。页脚没有荧光绿大按钮。折叠图标颜色是浅色。登录两边标题差大约 8 像素。手机宽度首页没有横向溢出。未部署。
- 待办/风险：订阅页仍是浅色。要同事看到，需要再部署一次。

### 2026-10-08 四页本地审阅，只圈不改

- 想做什么：在本地看完首页、作品、工作台和登录，把不满意的位置圈出来。
- 做成了什么：圈了四处。折叠图标仍是旧灰绿色。首页眼睛压在输入卡右上角。页脚「进入工作台」和「优化排版」抢主按钮。登录左标题掉在卡片半空。静态工作台外壳没圈。没有改页面，没有部署。
- 改了哪些文件：`handoff-log.md`、`handoff-archive.md`。
- 如何验证：本地 1440 宽打开四页，用页面上的真实位置对照红圈。折叠图标颜色是 rgb(98, 107, 97)。
- 待办/风险：这四处还没改。订阅页仍是浅色。

### 2026-10-08 Obsidian & Lime 视觉改版

- 想做什么：把首页、作品页、工作台和登录改成黑底荧光绿，控件和流程不动。
- 做成了什么：四页都换成 Obsidian & Lime。中文标题、粘贴、优化排版、复制排版、九件作品和登录用词都还在。价格仍隐藏。没有部署，没有改密钥、支付、次数限制和统计。
- 改了哪些文件：`app/home-landing.tsx`、`app/home.css`、`app/works.css`、`app/account.css`、`components/brand-logo.tsx`、`components/works-frame.tsx`、`components/account-layout.tsx`、`components/auth-page.tsx`、`public/obsidian-lime.css`、`public/studio.html`、`public/studio-ui.css`、`handoff-log.md`。
- 如何验证：本地打开首页、作品、工作台和登录。空着点优化会提示先贴文章；贴上文字后进入工作台。作品仍是九篇，筛「步骤图解」只剩一件。工作台能切到原文、打开暗色预览。手机宽度首页仍能看到粘贴和优化排版。未部署。
- 待办/风险：订阅页仍是原来的浅色。公众号粘贴还要人来贴。要同事看到，需要再部署一次。

### 2026-09-28 去掉文章类型选项

- 想做什么：删掉工作台里「文章类型」这个配置。
- 做成了什么：下拉框没了。结尾签名开关留着，这一组改叫「结尾」。打开开关后，预览底部会出现签名。
- 改了哪些文件：`public/studio.html`、`handoff-log.md`、`handoff-archive.md`。
- 如何验证：打开工作台，原来的下拉框不在了。点「结尾」能开关签名，预览里出现「—— {{作者名}}」。已部署 `dps63w6tv2in`。
- 待办/风险：文章类型不再能手改。排版还是按识别结果走。

### 2026-09-28 作品页补四件图文排版

- 想做什么：作品页再增加一些图文排版案例。
- 做成了什么：大图叙事、图文并置、双图对照、步骤图解各一件。筛选里能单独点开。首页扇形那一排没动。
- 改了哪些文件：`lib/works.ts`、`components/work-modal.tsx`、`app/works.css`、`public/works/`、`handoff-log.md`、`handoff-archive.md`。
- 如何验证：作品页从 5 件变成 9 件。点开大图叙事能看到山路图。筛「步骤图解」只剩 1 件。390px 窄屏没有横向溢出。未部署。
- 待办/风险：图是示意插画，不是实拍。点「做同款」会带上这些图进工作台，还没在工作台里逐件套组件。

### 2026-09-28 侧边栏头像和折叠图标

- 想做什么：登录后，外面这层侧边栏左下角要显示头像和名字。折叠图标放到 logo 右边，去掉「折叠」两个字。
- 做成了什么：头像、名字、免费版和「…」菜单做在作品页侧边栏上。折叠只留图标，点一下仍能收起、展开。
- 改了哪些文件：`components/works-frame.tsx`、`app/works.css`、`handoff-log.md`。
- 如何验证：登录后打开工作台，左下角是「同事 / 免费版」。logo 右边只有折叠图标。点「…」能看到个人信息和退出登录。点图标可以收起再展开。未部署。
- 待办/风险：本机服务重启后，旧登录会失效，需要再登一次。个人信息页面还没做。

### 2026-09-28 复制按钮、优化按钮和登录菜单

- 想做什么：复制排版改黑底白字。优化排版加大、加长，底色用绿到青的渐变。未登录时右上角有 Log in。登录后左下角头像旁用「…」弹出个人信息和退出登录。
- 做成了什么：两个按钮按这个改了。Log in 在工作台右上角，登录后会藏起来。点「…」出现两项。个人信息先不打开页面。退出登录会退出并回到登录页。
- 改了哪些文件：`public/studio.html`、`public/studio-ui.css`、`public/app.js`、`handoff-log.md`。
- 如何验证：宽屏下 Log in 在右上角。登录后左下角是名字和免费版。菜单两项都点过，退出后回到登录页，再进工作台能看到 Log in。未部署。
- 待办/风险：个人信息页面还没做。网上那版还是旧样子。

### 2026-09-28 工作台头像和底部按钮

- 想做什么：登录后侧边栏显示圆形头像、名字和免费版。优化排版和暗色预览放到文章右下角。恢复、导出、导入加图标放到左下角。
- 做成了什么：头像用气泡标志，颜色按邮箱区分。底部左边是恢复、导出、导入；右边是暗色预览和优化排版。
- 改了哪些文件：`public/studio.html`、`public/studio-ui.css`、`public/app.js`、`handoff-log.md`。
- 如何验证：本地登录后侧边栏看到「同事 / 免费版 / 升级」。文章底部按钮位置和文案已核对。未部署。
- 待办/风险：网上那版还是旧按钮位置。要同事看到，需要再部署一次。

### 2026-09-28 邮箱注册登录并部署 EdgeOne

- 想做什么：每人用自己的邮箱和密码注册。本地测通后再部署，同事才能各自注册。
- 做成了什么：注册、登录、退出。工作台顶栏显示邮箱。部署号 `dp6wvucpmznp`。
- 改了哪些文件：`lib/local-accounts.ts`、`app/api/auth/`、`components/auth-page.tsx`、`components/account-menu.tsx`、`components/account-layout.tsx`、`app/home-landing.tsx`、`public/studio.html`、`public/app.js`、`handoff-log.md`。
- 如何验证：本地注册 `colleague@yooco.test` 后进入工作台，顶栏有邮箱和退出。错误密码会拒绝，重复邮箱会提示去登录。部署命令返回 Deploy Success。
- 待办/风险：预览链接带时效。同事要打开这次的预览地址再进注册页。未提交 Git。

### 2026-09-28 眼睛停两秒回正，标题两边加间距

- 想做什么：鼠标停两秒，或者离 logo 太远，眼睛慢慢回到正中。`Best lay` 和 `ut with AI` 左右各加 4 像素。
- 做成了什么：停 2 秒回正。距离气泡超过 320 像素也回正。标题气泡左右各留 4 像素。
- 改了哪些文件：`components/eye-tracker.tsx`、`app/home-landing.tsx`、`app/home.css`、`handoff-log.md`、`handoff-archive.md`。
- 如何验证：近处眼睛会偏；停约 2 秒后回到正中；往下 520 像素不再跟着。`y` 到 `u` 的间距比原来多 8 像素。未提交。
- 待办/风险：320 像素是现在定的“太远”。想再近或再远，可以说一声。

### 2026-09-28 首页大标题的 o 换成会看鼠标的绿色气泡

- 想做什么：把 Bencho 的眼睛跟随组件放进项目，用在首页大标题 `layout` 的 o 上，做成绿色 logo。
- 做成了什么：组件在 `components/eye-tracker.tsx`。颜色用站点已有的纸色、白底和墨色，不另开全局变量。标题里的 o 换成绿色气泡，眼睛跟着鼠标，字间距仍按原来的 o。
- 改了哪些文件：`components/eye-tracker.tsx`、`app/home-landing.tsx`、`app/home.css`、`handoff-log.md`、`handoff-archive.md`。
- 如何验证：本地首页桌面和 390px 窄屏都看过。气泡和字母 o 一样高，左右各压邻近字母大约 6 像素。鼠标移到右侧，眼睛跟着偏；离开页面后往回正。标题读出来仍是 “Best layout with AI”。
- 待办/风险：眼睛那一圈动画一直在跑，没有停。未提交、未部署。

### 2026-09-28 优化之后只给合适的段落自动套上内容组件

- 想做什么：做 GitHub #9。点优化后，只给对得上的段落自动套内容组件，其余保持普通正文。
- 做成了什么：开头用书刊开篇，问答用问答对谈，已有步骤和图用步骤图解，两张图用双图对照，一张图加短文用图文并置或大图叙事，长段用侧注长段，已有引用用观点摘录。不编步骤、引语或图片。右侧仍可换一款或恢复普通排版。
- 改了哪些文件：`public/app.js`、`handoff-log.md`、`handoff-archive.md`。
- 如何验证：用一篇含开头、问答、长段、短句、引用、无图步骤、两张图和一张图加说明的稿子套用。对得上的套上了，短句和无图步骤保持普通正文，原文没有多出图片。`node --check public/app.js` 通过。没有走真实的优化接口。
- 待办/风险：议题 #9 还开着。优化失败时不会自动套。#10 要阿超自己贴进公众号。

### 2026-09-28 编辑后内容组件还留在原来的段落上

- 想做什么：做 GitHub #8。改字、改旁边的段、刷新之后，内容组件还在原来的段落上。删掉那些段，组件就去掉。
- 做成了什么：组件不再因为旁边有一句相同的话就跑过去。装饰标签和边注不写进原文。换一篇差别很大的文章，不会带上上一篇的组件。
- 改了哪些文件：`public/app.js`、`handoff-log.md`、`handoff-archive.md`。
- 如何验证：两句相同的话，组件套在第一句。改第一句后，组件还在改过的那句上，没有跑到第二句。改旁边的段，也不跑。刷新后还在。删掉那句，组件消失，后面的段还在。换一篇四段新文章，没有带上组件。标签和边注不在原文里。`node --check public/app.js` 通过。
- 待办/风险：议题 #8 还开着。#9 可以开始做。

### 2026-09-28 把剪贴板里的图片贴进文章

- 想做什么：做 GitHub #7。把剪贴板图片贴进文章，预览能看到，图文组件能用。不另做图床。
- 做成了什么：原文框和左侧预览都可以贴 png、jpeg、gif、webp。图片留在文章里。原来的文字还在。单张超过 2MB 不贴。
- 改了哪些文件：`public/app.js`、`handoff-log.md`、`handoff-archive.md`。
- 如何验证：工作台贴入两段文字，再贴一张小图和一句文字。预览出现这张图，两段原文和新句子都在。选中图片和后面那段，套上大图叙事。只贴文字不会多出一张图。`node --check public/app.js` 通过。
- 待办/风险：议题 #7 还开着。太大的图刷新后可能存不住。公众号能不能留下这种图，等 #10。

### 2026-09-28 左侧预览滑动选中相邻内容块

- 想做什么：做 GitHub #6。在左侧排版预览里按住鼠标滑过相邻内容块，一起选中，最多 4 块。
- 做成了什么：滑过的相邻内容块会一起选中。点一下仍只选一块。选中后可以给这一组套内容组件，原文不丢。
- 改了哪些文件：`public/app.js`、`public/styles.css`、`handoff-log.md`、`handoff-archive.md`。
- 如何验证：工作台贴入六段文字。滑两段，状态是「已选 2 个内容块」。从第一段滑到第六段只选中前四段。点第五段只剩那一段。给前两段套书刊开篇后，两句原文还在。`node --check public/app.js` 通过。
- 待办/风险：议题 #6 还开着。示例文章不能滑选。按住滑的时候不能同时拖选文字。

### 2026-09-28 内容组件缺口拆成五张议题

- 想做什么：把还没验收的缺口拆成议题，并补上自动套组件、滑动多选、贴图片。八款已有组件不再开实现票。
- 做成了什么：GitHub #6 到 #10。#9 被 #8 挡住，#10 被 #7、#8、#9 挡住。#10 标签是要人来做。
- 改了哪些文件：`docs/content-component-spec.md`、`handoff-log.md`、`handoff-archive.md`。
- 如何验证：五张议题都开着；#9 显示被 1 张挡住，#10 显示被 3 张挡住。未改工作台代码，未提交。
- 待办/风险：#6、#7、#8 可以先做。自动套用改掉了「AI 只推荐、不替用户套上」的旧规矩，要等 #8 做完再做 #9。

### 2026-09-28 配好工程技能的议题追踪

- 想做什么：给仓库配好 GitHub 议题标签，至少要有 `ready-for-agent`。不发新功能。
- 做成了什么：写了 `AGENTS.md` 和 `docs/agents/` 三份说明。GitHub 上新建四张标签，原有 `wontfix` 保留。
- 改了哪些文件：`AGENTS.md`、`docs/agents/issue-tracker.md`、`docs/agents/triage-labels.md`、`docs/agents/domain.md`、`docs/content-component-spec.md`、`handoff-log.md`、`handoff-archive.md`。
- 如何验证：`gh label list` 能看到五张分拣标签。未开议题，未提交。
- 待办/风险：内容组件规格还没发成议题。`origin` 不是 GitHub，开议题要用 `github` 远程那个仓库。

### 2026-09-28 Yooco 公众号项目分享文章

- 想做什么：用 HumanWriting 写一篇当前项目的公众号分享文章。
- 做成了什么：以写作者的排版流程为主线，写成一篇中文项目介绍，讲清主题、局部组件与当前验收边界。
- 改了哪些文件：`articles/yooco-project-share-20260928.md`、`handoff-log.md`、`handoff-archive.md`。
- 如何验证：与当前首页、工作台、内容组件源码及交接摘要核对功能和状态；未作公众号后台粘贴或发布验证。
- 待办/风险：八款局部组件仍待公众号后台粘贴验收；文章未发布。

### 2026-09-24 Logo 眼睛跟随鼠标

- 想做什么：用现有气泡标志做一页眼睛跟着鼠标的动态效果。
- 做成了什么：`public/yooco-eyes.html`。气泡不动，两只眼睛和高光跟着指针，大约每 4 秒眨一次。
- 改了哪些文件：`public/yooco-eyes.html`、`handoff-log.md`。
- 如何验证：打开 `http://localhost:5174/yooco-eyes.html`，指针在右上时眼睛往右上偏。
- 待办/风险：还没放进首页，也没提交、没部署。

### 2026-09-24 提交并部署首页布局

- 想做什么：提交首页布局改动，并部署到 EdgeOne。
- 做成了什么：提交 `7f43e89`。生产部署成功，部署号 `dpy43bkul7qd`。
- 改了哪些文件：`handoff-log.md`。
- 如何验证：部署命令返回 Deploy Success。控制台：`https://console.cloud.tencent.com/edgeone/pages/project/makers-8cjhosfqcnmc/deployment/dpy43bkul7qd`。
- 待办/风险：没有推送到 GitHub。预览链接带时效 token。

### 2026-09-24 首页改成居中输入和斜排版式

- 想做什么：首页布局参考 Pippit 的居中结构，配色仍用现在的纸色和浅绿。
- 做成了什么：副标题「好文章，值得好排版」用宋体放在主标题上方。主标题改为 Best layout with AI。输入框圆角加大。下方一句「没有创意？试试下方的版式」，五张版式卡片斜着排开。
- 改了哪些文件：`app/home-landing.tsx`、`app/home.css`、`app/layout.tsx`、`components/works-rail.tsx`、`app/works.css`、`handoff-log.md`。
- 如何验证：`http://localhost:5174/` 能看到居中标题、圆角输入框和斜卡片。空着点优化排版不会跳走。
- 待办/风险：还没提交、没部署。

### 2026-09-24 提交并部署 EdgeOne

- 想做什么：提交当前站点改动，并部署到 EdgeOne。
- 做成了什么：提交 `005b4ee`。生产部署成功，部署号 `dputygug5ajo`。
- 改了哪些文件：`handoff-log.md`。
- 如何验证：部署命令返回 Deploy Success。控制台：`https://console.cloud.tencent.com/edgeone/pages/project/makers-8cjhosfqcnmc/deployment/dputygug5ajo`。
- 待办/风险：没有推送到 GitHub。预览链接带时效 token。品牌手册和设计稿没进这次提交。

### 2026-09-24 Yooco 品牌 VI 手册

- 想做什么：使用网站现有 Logo，研究企业 VI 内容并交付专业 HTML 手册。
- 做成了什么：11 章可浏览规范，提供品牌色值复制、Logo 多版本下载、网站/封面/名片/演示稿示例与打印入口；已有规范和新建议明确区分。
- 改了哪些文件：`public/brand-vi.html`、`public/brand-vi-assets/` 下六个 SVG、交接日志与阶段复盘。
- 如何验证：官网资料核对 VI 范围与文字对比标准；浏览器检查桌面及 390/320px 宽度、目录和复制反馈；27 张图片均加载，9 条本地素材路径返回 200，脚本语法与页面控制台无错误。
- 待办/风险：本地未部署；印刷 CMYK/Pantone 需根据纸张与工艺打样确定，实体物料尺寸仍是示意。

### 2026-09-23 首批八款内容排版组件

- 想做什么：按已确认的文章流程，让用户为整段文字或相邻图文直接选用高级排版组件。
- 做成了什么：八款组件、真实原文预览、兼容提示、局部应用/切换/撤销、可选标签与边注、AI 结果后的结构排序、保存及配置导入导出、富文本/纯文本复制；快速编辑后移除不丢字，复制图文在窄屏自动换行。
- 改了哪些文件：`public/content-components.js`、`public/app.js`、`public/studio.html`、`public/styles.css`、`CONTEXT.md`、交接日志与阶段复盘。
- 如何验证：浏览器核对八款应用与复制、相邻选择、标签回写、换序绑定、390px 预览、375px 复制稿和快速编辑后撤销；真实 AI 样稿分析后出现「书刊开篇」推荐并应用成功；JS 语法、定向 lint 与 `npm run build` 通过。
- 待办/风险：本地未部署；公众号后台粘贴仍需验收。全量 lint 扫入既有构建目录而失败；`npx tsc --noEmit` 被 `.next/types/validator.ts` 缺少路由类型导出阻断。

### 2026-09-23 内容排版组件规格草案

- 想做什么：把纯文字和图文的整段排版做成可选、可复用的内容组件。
- 做成了什么：依据现有内容块、主题、预览及复制流程起草首批八款组件规格，覆盖用户故事、交互、内容保真、兼容与测试入口；按阿超反馈把 AI 分析明确放在组件选择之前。
- 改了哪些文件：`docs/content-component-spec.md`、`handoff-log.md`、`handoff-archive.md`。
- 如何验证：核对当前工作台的内容块解析、预览编辑和富文本复制路径；核对 GitHub Issues 与标签。
- 待办/风险：`ready-for-agent` 标签与项目议题配置尚缺，未发布 GitHub Issue；主要测试入口已按阿超反馈调整。

### 2026-09-23 移除朱白评论与标题菜单序号

- 想做什么：移除效果不理想的「朱白评论」主题配置；去掉标题样式菜单选项前的数字编号。
- 做成了什么：主题注册、预览样式、AI 候选及作品样例同步移除；不支持的旧主题配置恢复或导入时回到经典主题；九款标题选项只显示名称，保留原样式标识和效果。
- 改了哪些文件：`public/themes.js`、`public/app.js`、`public/styles.css`、`public/studio.html`、`lib/deepseek-normalizer.js`、`lib/works.ts`、`app/works.css`、`components/work-modal.tsx`、交接日志与阶段复盘。
- 如何验证：JS 语法、`npm run build`、`git diff --check` 通过；浏览器确认工作台为五个精选主题、标题菜单无编号，作品页为五件作品且不含朱白评论；用旧主题 JSON 实际导入，显示已切换经典主题且旧红色没有保留。
- 待办/风险：本地待部署；已保存的旧主题恢复分支已核对代码，尚未单独模拟旧浏览器存储。

### 2026-09-23 九款标题样式加入工作台

- 想做什么：仅将样式册中的 01、06、07、08、14、15、18、21、22 加入「标题样式」。
- 做成了什么：菜单可选九款；二级标题的预览 CSS、复制 HTML 的内联样式和预览编辑回写已同步；保留既有七款和三级标题行为。
- 改了哪些文件：`public/studio.html`、`public/app.js`、`public/styles.css`、`handoff-log.md`、`handoff-archive.md`、`workUp.md`。
- 如何验证：九款逐项在 390px 宽度检查，二级标题无横向溢出；检查暗色预览、清氧绿主题、预览编辑回写及半幅荧光/竖排边签的实际复制 HTML。JS 语法、`git diff --check` 和生产构建通过。
- 待办/风险：本地待部署；公众号后台粘贴会不会保留宋体、竖排与半幅渐变仍需用真实编辑器验证。

### 2026-09-23 重启本地服务

- 想做什么：重启本地开发服务。
- 做成了什么：停掉 5174 上的旧进程，重新启动。5173 上是别的项目，没动。
- 改了哪些文件：`handoff-log.md`。
- 如何验证：`http://localhost:5174/api/health` 返回 `ok: true`，DeepSeek 已配置。
- 待办/风险：提示词改动还没提交、没部署。

### 2026-09-23 C 灵感气泡精修与资产交付

- 想做什么：选择 C 方案继续精修。
- 做成了什么：保留气泡双眼，调整字重、字距与内部留白；制作字体无依赖的矢量与透明 PNG，包含横版、上下组合、独立图案、黑白版与 16–512px 图标。
- 改了哪些文件：`design/yooco-rounded-logo-20260923/c-final/`、设计简报和日志。
- 如何验证：目视检查 16/24/32/48/64px 图标和 120/160/192px 横版；独立验收通过 10 个核心 SVG、透明通道、边界、8 个图标尺寸与黑白眼睛镂空。展示板说明文字仍用系统字体，不属于 Logo 字形。
- 待办/风险：16px 尾部细节较弱，常规图标建议至少 24px；网站接入与浏览器标签实测待做，未部署。

### 2026-09-23 精简工作台文案

- 想做什么：去掉工作台里反复解释功能的文字，保留必要操作提示。
- 做成了什么：清理首屏说明和参数复述；换成短示例文章；语法和风险处理建议收进悬停/聚焦提示；署名的预览与复制稿统一。
- 改了哪些文件：`public/studio.html`、`public/app.js`、`public/styles.css`、`handoff-log.md`、`handoff-archive.md`、`workUp.md`。
- 如何验证：浏览器检查默认页、主题、署名和复制反馈；JS 语法、生产构建、`git diff --check` 通过。
- 待办/风险：改动仍在本地，未部署；浏览器显示复制成功，但剪贴板内容未能通过浏览器工具读取，真实公众号粘贴仍待验收。

### 2026-09-23 提示词改成按主题拆文章

- 想做什么：第一版按文章选题并按配方拆块；没改参数时再优化随机换主题并重拆；改过就锁定；恢复默认后重新按文章选；抽到经典时气质和皮肤仍按文章选。
- 做成了什么：系统提示词不再要求模型填颜色。工作台把本次主题规则发给接口。选中主题后只用主题表里的颜色和造型。
- 改了哪些文件：`lib/deepseek-normalizer.js`、`app/api/normalize/route.ts`、`public/app.js`、`public/studio.html`、`CONTEXT.md`、`handoff-log.md`。
- 如何验证：刷新工作台。第一次优化按文章选题。不改参数再点一次，主题从七个里换。改过滑杆后再点，主题不动。
- 待办/风险：还没提交、没部署。要刷新工作台才加载新脚本。

### 2026-09-23 作品差异、长文、Logo 与按钮统一

- 目标：扩大六件作品的排版差异、延长点开后的文章、设计 Logo，并按主次统一按钮颜色。
- 完成：六种杂志/路书/评论/留白/山景/票据版式与完整示例长文；纸页 Y 矢量标志覆盖三页及浏览器图标；主操作按钮用首页浅绿渐变，导航、切换、上传、轮播、关闭、下载配置及工作台次要按钮用高级灰。
- 文件：`lib/works.ts`、`components/work-modal.tsx`、`app/works.css`、`components/brand-logo.tsx`、`public/yooco-mark.svg`、`public/favicon.svg`、主页/工作台样式与入口、按钮组件、交接日志。
- 验证：`npm run build:edgeone`、`npx tsc --noEmit`、相关文件定向 ESLint 通过；浏览器检查作品封面、长文弹窗滚动、做同款进入工作台，以及首页、作品弹窗、工作台主绿次灰的实际颜色。全量 ESLint 中 metrics 旧 useEffect 警告未处理。
- 待办：正式部署、真实 AI 请求及公众号粘贴未验收；当前改动未提交。

### 2026-09-22 主标题改用官方文字动画

- 想做什么：不要粒子，改用 https://demos.gsap.com/demo/animate-text/ 。
- 做成了什么：删掉粒子。标题和副标题按官方三种方式轮播：逐字从右滑入、逐词落下并旋转、逐行翻转。每种播完停约 2 秒。
- 改了哪些文件：`app/hero-type-morph.tsx`、`app/home.css`、`handoff-log.md`。
- 如何验证：`http://localhost:5174/`。动画中字在动（例如「把」的透明度从淡到实，位置从右侧归位）。左上小字会在「逐字 / 逐词 / 逐行」之间换。
- 待办/风险：还没提交、没部署。中文没有空格，逐词是按我插的看不见的断点分成几段，不是英文那种按空格分词。



### 2026-09-22 对照 GSAP 官方文字案例

- 想做什么：现有粒子不好看。先找官方相近案例，再汇报，先不改代码。
- 做成了什么：官方没有「文字化成粒子再聚合成新排版」。官方文字是 SplitText（真字错位再归位）、ScrambleText（字符打乱再显出）、遮罩逐行升起。粒子飞字是别人用 WebGL 画的，GSAP 只负责把进度从 0 拨到 1。
- 改了哪些文件：`handoff-log.md`。
- 如何验证：看汇报里的官方链接。首页粒子代码没动。
- 待办/风险：等阿超选方向。别再在现有小黑点上改。



### 2026-09-22 主标题按约定重做粒子

- 想做什么：按写好的需求做主标题粒子。前 2 秒是能读的两行字，只是摆得乱；中间逐字化成粒子飞走，飞到就消失并淡入排好的字；最后只留两行干净的字，没有黑点。
- 做成了什么：一轮 10 秒。0–2 秒两句原文。2–6.5 秒逐字飞，每字大约 30 个点，后面再跟两批晚出现的点。6.5–10 秒强制收成成品。四种样式轮流。
- 改了哪些文件：`app/hero-type-morph.tsx`、`app/home.css`、`handoff-log.md`。
- 如何验证：`http://localhost:5174/`。乱放时两句是整句，不是散字。飞行中大约同时只有几个字在飞。收尾截图是「左齐绿线」，只有标题和绿字副标题，没有黑点。
- 待办/风险：还没提交、没部署。作品区没改。



### 2026-09-22 标题粒子放慢并加长拖尾

- 想做什么：整段动画慢一倍，粒子拖尾更长。
- 做成了什么：去掉单粒子画线拖尾。每个点后面再跟三批粒子，出现更晚，活得更久，走同一条路。
- 改了哪些文件：`app/hero-type-morph.tsx`、`handoff-log.md`。
- 如何验证：刷新首页，粒子后面还有更晚出现的点在跟着飞，没有画出来的线尾巴。
- 待办/风险：还没提交、没部署。最晚的跟随粒子大约在 6 秒多消失，10 秒换样式还赶得上。



### 2026-09-22 主标题改成粒子换样式

- 想做什么：去掉「三步发出去」整块，作品区上移。主标题和副标题用粒子从乱放收成排好的版，每 5 秒换一种样式。
- 做成了什么：删掉三步模块和黑底演示。标题区四种成品：居中衬线、左齐绿线、朱红、素墨。乱放的字逐个消失，粒子飞到新位置，再出现排好的字。
- 改了哪些文件：`app/hero-type-morph.tsx`、`app/home-landing.tsx`、`app/home.css`、`app/works.css`、`handoff-log.md`。
- 如何验证：打开首页，没有「三步发出去」；标题上方小字会在四种样式间换；作品栏紧跟输入框下面。
- 待办/风险：四种样式是我按现有主题定的，阿超可以改。还没提交、没部署。



### 2026-09-22 首页作品集和作品页

- 想做什么：首页一行作品，悬停停住；点开看排好的版，能做同款、下载配置；查看更多进作品页，左侧只有 logo 和工作台。
- 做成了什么：首页作品栏自动横滑，悬停暂停，一屏大约 4 张。弹窗有「做同款」「下载此排版配置」。作品页 `/works` 左侧 Yooco 回首页，工作台进 `/studio`。
- 改了哪些文件：`lib/works.ts`、`components/works-rail.tsx`、`components/works-gallery.tsx`、`components/works-frame.tsx`、`components/work-modal.tsx`、`app/works/page.tsx`、`app/works.css`、`app/home-landing.tsx`、`handoff-log.md`。
- 如何验证：`http://localhost:5174/` 有「查看更多」和作品卡片；点卡片出现两个按钮；`/works` 有 Yooco 和「工作台」。
- 待办/风险：还没提交，也没部署。作品是六套主题的示例文，不是用户真实稿。



### 2026-09-22 动效改成黑底逐字移动

- 想做什么：演示区改黑底、加线条纹理，文字改成一个字一个字地动。
- 做成了什么：演示改成真文字。散落的字逐个消失，粒子从字上飞向排好的位置，排好的字再逐个出现。结束时是正常文字，不是点阵字。
- 改了哪些文件：`app/format-morph.tsx`、`app/home.css`、`handoff-log.md`。
- 如何验证：打开 `/#yooco-flow`。先看到正常的散落文字，再看到粒子飞过去，最后出现排好的标题、正文、引用。
- 待办/风险：还没提交，也没部署。5173 被别的项目占用，本地预览在 5174。



### 2026-09-22 首页加上排版动效

- 想做什么：用 GSAP 做一段杂乱文字收成排好版式的过程。
- 做成了什么：在「三步发出去」标题下加了循环演示。同一段短文先散开，再收回白卡片（标题、正文、绿竖线引用）。输入框仍在第一屏。系统开启「减少动态效果」时只显示排好的样子。
- 改了哪些文件：`app/format-morph.tsx`、`app/home-landing.tsx`、`app/home.css`、`package.json`、`package-lock.json`、`handoff-log.md`。
- 如何验证：打开 `/#yooco-flow`，先看到「没排版」的散字，再收成「排好了」的卡片，然后循环。
- 待办/风险：还没提交，也没部署到 EdgeOne。



### 2026-09-22 首页副文案改短

- 想做什么：主句下面那句改成「粘贴文章，优化排版」。
- 做成了什么：首页副文案和页面描述都改了。三步模块里的「Markdown 进来」没动。
- 改了哪些文件：`app/home-landing.tsx`、`app/layout.tsx`、`handoff-log.md`。
- 如何验证：打开 `/`，主句下是「粘贴文章，优化排版」。
- 待办/风险：还没提交，也没部署到 EdgeOne。



### 2026-09-22 提交并部署 EdgeOne

- 想做什么：提交首页改动，部署到 EdgeOne。
- 做成了什么：提交 `a1ea53b`。生产部署成功，部署号 `dpbhekkirxkc`，项目 ID 现为 `makers-8cjhosfqcnmc`。预览页已是新首页：有输入框和「三步发出去」，没有「免费试用 10 次」和价格板块。
- 改了哪些文件：`handoff-log.md`（部署记录）。代码提交见上一则。
- 如何验证：预览页 HTML 含「开始一篇」「优化排版」，不含「免费试用 10 次」。
- 待办/风险：未推送到 GitHub。预览链接带时效 token。



### 2026-09-22 首页输入框上到第一屏

- 想做什么：输入框放到第一屏；「三步发出去」往下；先藏价格；去掉「免费试用 10 次」按钮。
- 做成了什么：输入框跟在主句下面；三步模块在输入框之后；价格板块和顶栏价格入口用开关藏起；两个试用按钮和底部「现在就排一版看看」去掉。
- 改了哪些文件：`app/home-landing.tsx`、`app/home.css`、`handoff-log.md`。
- 如何验证：桌面和窄屏第一屏都能看到输入框；页面上没有「免费试用 10 次」和「价格」；空着点「优化排版」会提示先输入。
- 待办/风险：价格文案还在代码里，`SHOW_PRICING` 改成 `true` 可恢复。页脚仍有「符合条件可申请退款」。



### 2026-09-22 启动本机开发服务

- 想做什么：切到本机后启动本地版本。
- 做成了什么：去掉 `vite.config.ts` 里重复的 `nodejs_compat`（`wrangler.jsonc` 已有）。`npm run dev` 已在 http://localhost:5173/ 跑起来，并读到 `.dev.vars`。
- 改了哪些文件：`vite.config.ts`、`handoff-log.md`。
- 如何验证：`/api/health` 为 `deepseekConfigured:true`；首页和工作室都是 200。
- 待办/风险：未在浏览器里点「优化排版」走完整请求；启动日志仍有代理环境变量警告。



### 2026-09-18 首页主句改回中文

- 想做什么：增长/内容反馈纯英文 H1 不利于公众号作者第一眼理解，主句改回中文。
- 做成了什么：H1 改为「把一篇好文章，排成读者愿意读完的样子」；hero 不再放英文；字体用站点已有中文友好衬线栈，不用 Playfair italic。绿色试用 CTA、三档价、退款小字、visit/trial_click 未动。
- 改了哪些文件：`app/home-landing.tsx`、`app/home.css`、`app/layout.tsx`、`docs/pr-preview/homepage_hero_desktop.webp`、`docs/pr-preview/homepage_hero_mobile.webp`、`handoff-log.md`。
- 如何验证：打开 `/` 主句为中文；点「免费试用 10 次」仍进工作室；`npm run build` 与 `npm run build:edgeone` 通过。
- 待办/风险：无。



### 2026-09-18 主句改英文 Playfair italic

- 想做什么：主句贴近用户给的 John Doe 字体气质；中文没有合适连笔钢笔体，所以主句改英文。
- 做成了什么：H1 改为 “Make a good article worth finishing.”，Playfair Display italic；绿色试用 CTA、三档价、退款小字、visit/trial_click 未动。
- 改了哪些文件：`app/home-landing.tsx`、`app/home.css`、`app/layout.tsx`、`docs/pr-preview/`、`handoff-log.md`。
- 如何验证：打开 `/` 主句为英文斜体衬线；点「免费试用 10 次」仍进工作室。
- 待办/风险：中文用户要靠副句理解产品；未改工作室示例标题。



### 2026-09-18 首页改干净 SaaS 落地页

- 想做什么：对比图观感差，先拿掉；首页改成 Nextly 式大留白落地页，增长 CTA/价格/漏斗埋点不动。
- 做成了什么：去掉前后对比；hero + 三步 + 粘贴入口 + 价格 + 底部同一试用按钮；继续挂 analytics.js 和 trial_click。未改定价、未接支付、未加评价墙。
- 改了哪些文件：`app/home-landing.tsx`、`app/home.css`、删 `public/cases/wechat-before-after-01/*.png`、`handoff-log.md`。
- 如何验证：打开 `/` 应无对比图；可见绿色「免费试用 10 次」、价格三档、退款小字；点 CTA 进 `/studio`。
- 待办/风险：对比图以后有更好版本再加；粘贴框仍保留在主 CTA 下方较远位置，避免抢主按钮。



### 2026-09-18 最小漏斗统计

- 想做什么：增长能看 访问 → 试用 CTA 点击 → 排版成功。
- 做成了什么：三个事件；POST `/api/track`、GET `/api/metrics`（口令）、`/metrics` 页；首页和工作室埋点。未改定价、未接支付、未动试用门槛。
- 改了哪些文件：`lib/analytics-store.ts`、`app/api/track/route.ts`、`app/api/metrics/route.ts`、`app/metrics/*`、`public/analytics.js`、`app/home-landing.tsx`、`public/studio.html`、`public/app.js`、`lib/runtime-env.ts`、`vite.config.ts`、`handoff-log.md`。
- 如何验证：点绿色「免费试用 10 次」后 metrics 出现 trial_click；工作室优化成功出现 optimize_ok；`/metrics?token=` 能打开。
- 待办/风险：Blob 写失败会丢数但不挡用户；未配 `ANALYTICS_TOKEN` 时 `/api/metrics` 返回 503。



### 2026-09-18 首页嵌入前后对比图

- 想做什么：首页主句/试用 CTA 下方、价格区之前加原稿 vs 清氧绿对照。
- 做成了什么：左右并排（窄屏上下叠）；未遮挡「免费试用 10 次」；未接支付。
- 改了哪些文件：`app/home-landing.tsx`、`app/home.css`、`public/cases/wechat-before-after-01/`、`handoff-log.md`。
- 如何验证：打开 `/`，CTA 下方应看到左原稿、右清氧绿+本文脉络；再往下才是价格区。
- 待办/风险：无。



### 2026-09-18 增长首页文案 + 试用 10 次

- 想做什么：首页换成锁定增长文案；主按钮「免费试用 10 次」进工作室；AI 优化上限 10 次并显示剩余。
- 做成了什么：品牌统一 Yooco；主标题/副文案/价格/退款开票说明落地；`/studio` 在本地、Next、Workers 都能打开；normalize 用尽返回升级提示；工作室顶栏显示剩余次数。未做真实支付。
- 改了哪些文件：`app/home-landing.tsx`、`app/home.css`、`app/layout.tsx`、`app/api/normalize/route.ts`、`lib/edgeone-rate-limit.ts`、`public/studio.html`、`public/app.js`、`public/styles.css`、`next.config.ts`、`vite.config.ts`、`wrangler.jsonc`、`handoff-log.md`。
- 如何验证：`npm run build` / `npm run build:edgeone`；本地打开 `/` 点「免费试用 10 次」应到工作室；工作室可见「试用剩余 n 次」。
- 待办/风险：未接支付；次数按 IP 每天 10 次，清 localStorage 不能绕过线上配额。



### 2026-09-16 首页方案 C：shadcn 产品页重做

- 想做什么：按用户选 C，用 shadcn 整页重做首页。
- 做成了什么：去掉 Smart Text Lab 发光大标题与鼠标方格；Yooco 作主品牌；输入区用 Card/Textarea/Button/Alert；下方「三步发出去」；青绿强调色对齐清氧绿。
- 改了哪些文件：`app/home-landing.tsx`、`app/home.css`、`handoff-log.md`。
- 如何验证：`npm run dev` 打开 `/`，粘贴文字点「优化排版」应进工作室；上传 txt/docx；空提交有红色提示。
- 待办/风险：工作室页仍是旧 Dimensional 壳，首页与工作室视觉尚未统一。



### 2026-09-16 EdgeOne 免登录限流（中档）

- 想做什么：不上登录，控 DeepSeek 用量；只做 EdgeOne。
- 做成了什么：`POST /api/normalize` 按北京时间记次——同一 IP 每天 10 次、每分钟 2 次、全站每天 500 次；记在 EdgeOne Blob（`yooco-rate-limit`）。Cloudflare / 本地 Wrangler 因 `caches.default` 自动跳过。Blob 挂了则放行（不挡正常用）。
- 改了哪些文件：`lib/edgeone-rate-limit.ts`（新）、`app/api/normalize/route.ts`、`public/app.js`、`package.json`（`@edgeone/pages-blob`）、`handoff-log.md`。
- 如何验证：本地/Cloudflare 不限流；EdgeOne 已重新部署（`dpb2qme52j7s`）。
- 待办/风险：强一致仍可能并发少记 1 次；同一 Wi‑Fi 共用额度。Blob 若未自动建命名空间，第一次优化后看控制台「Blob 存储」。



### 2026-09-16 公众号重写：写完不等于发得出去

- 想做什么：按 wechat-writing + PM 博主人设，重写一篇讲 Yooco 的产品稿（与上一篇双钩子 Seed 长节区分）。
- 做成了什么：目录 `articles/yooco-last-mile/`：简报、证据、正文、6 张真截图、封面、质量分 82、公众号正文/预览 HTML；主轴「最后一公里」三决策；Seed 仅短边界。
- 改了哪些文件：`articles/yooco-last-mile/**`、`.baoyu-skills/baoyu-image-gen/EXTEND.md`、`handoff-log.md`。
- 如何验证：打开 `写完不等于发得出去_公众号预览.html`；线上 health 已复验 DeepSeek。
- 待办/风险：飞书需用户完成 device 授权后再 `docs +create`；发公众号前本地图换素材库。



### 2026-09-16 更新 wechat-writing：默认 PM 博主人设

- 想做什么：把「10年AI产品经理博主」第一人称改写规则写入 skill。
- 做成了什么：新增 `references/pm-blogger-voice.md`；`SKILL.md` / `persona-voice.md` / `quality-checklist.md` 已对齐。
- 改了哪些文件：wechat-writing skill 目录；`handoff-log.md`。
- 如何验证：下一篇 `/wechat-writing` 默认读 `pm-blogger-voice.md`。
- 待办/风险：其它机器 skill 副本需手动同步。



### 2026-09-16 公众号稿：拆100篇10万+做成 Yooco

- 想做什么：产品分享稿「分析了100篇10万+之后做了个工具」。
- 做成了什么：`articles/analyzed-100-viral/` 成稿约 80 分；含 Seed 0915 长节。
- 改了哪些文件：`articles/analyzed-100-viral/**`。
- 如何验证：预览 HTML；官方稿 https://mp.weixin.qq.com/s/Fp_mgF6wxMk0bkUVBqOKqA。
- 待办/风险：飞书待授权。



### 2026-09-16 EdgeOne Makers 适配并部署

- 想做什么：部署到 EdgeOne 便于国内访问。
- 做成了什么：runtime-env + edgeone 构建部署；DeepSeek 生产变量已配。
- 改了哪些文件：`lib/runtime-env.ts`、health/normalize、`db/index.ts`、`package.json`、`edgeone.json`。
- 如何验证：预览 URL `/api/health` → deepseekConfigured:true。
- 待办/风险：未备案依赖控制台预览链；绑域名需 ICP。



### 2026-09-16 Cloudflare Workers 免费上线

- 想做什么：部署到 `*.workers.dev`。
- 做成了什么：`https://yooco.yooco-lab.workers.dev/` 可用。
- 改了哪些文件：`wrangler.jsonc`。
- 如何验证：`/api/health` → deepseekConfigured:true。
- 待办/风险：国内常需代理。



### 2026-09-15 修复 studio.html 编码损坏

- 想做什么：用户反馈页面乱码/标签断裂；只需保留右键改类型。
- 做成了什么：从本地历史还原中文完好结构，按 Dimensional 壳重写 `studio.html`；右键菜单逻辑未动。
- 改了哪些文件：`public/studio.html`、`handoff-log.md`。
- 如何验证：`/studio.html` 中文正常。
- 待办：无。



### 2026-09-15 预览右键改文本类型

- 想做什么：在文章预览里右键改变文本块类型。
- 做成了什么：右键弹出「改为」菜单（6 种结构类型）。
- 改了哪些文件：`public/app.js`、`public/styles.css`、`public/studio.html`。
- 如何验证：预览正文右键。
- 待办：无。



### 归档：2026-09-15 首页工具栏「+」上传 txt/docx

- 想做什么：工具栏左侧加「+」，支持 .txt / .docx。
- 做成了什么：上传并写入输入框。
- 改了哪些文件：`app/home-landing.tsx`、`app/home.css`、`package.json`。
- 如何验证：首页「+」。
- 待办：其它格式后续。



### 归档：2026-09-15 首页标题字体 + Lab 青渐变 + 副文案

- 想做什么：改标题字体与 Lab 渐变；副文案改文案。
- 做成了什么：已落地。
- 改了哪些文件：`app/home-landing.tsx`、`app/home.css`。
- 如何验证：刷新 `/`。
- 待办：无。



### 2026-09-15 用 gzh-design 摸鱼绿排版体验稿

- 想做什么：用外部 skill gzh-design 的「摸鱼绿」把 `articles/yooco-lab-experience/article.md` 排成可粘公众号 HTML。
- 做成了什么：按官方工作流产出干净正文 + 带「复制到公众号」按钮的预览页；杂志封面/横滑目录/5 编号章节/金句卡/胶囊列表/2 深色代码块/5 张实测图/黄警告/三连区；官方校验 182 处 leaf、0 ERROR。注意：用的是外部 skill 原版摸鱼绿(#059669)，与 Yooco 内部 v19 改名后的「清氧绿」(#0A9D75) 无关。
- 改了哪些文件：新增 `article_排版_摸鱼绿(moyu-green).html` 与同名 `_预览.html`（均在文章目录）；未动产品代码。
- 如何验证：`validate_gzh_html.py` EXIT=0；临时 http.server:5199 打开预览页，5 张图 naturalWidth=784 全加载，快照含复制按钮与全部章节（验证完已关服务）。
- 待办/风险：①图为相对路径，发公众号前需在后台上传图床换 URL；②签名 `{{作者名}}/{{简介}}` 待替换；③按钮名按产品现状用「优化排版」；④未真实粘贴后台，建议本机贴一次确认。



### 2026-09-14 融合 gzh-design-skill 六套精选主题（v18，三阶段全部完成）

- 想做什么：参考开源项目 isjiamu/gzh-design-skill，把「摸鱼绿/红白/石墨极简/留白禅意/摸鱼票据/橄榄手记」6 套厚组件库并入：AI 先判主题+文章类型，面板可手动覆盖；旧 4 方向 11 皮肤保留为「经典」。
- 做成了什么：
  - 新增主题注册表 `public/themes.js`：6 主题设计变量（映射现有 state 键）+ 7 文章类型配方 + buildThemeState。
  - AI 契约 `lib/deepseek-normalizer.js`：加 theme/articleType/showSignature 枚举与默认值；系统提示词新增「第〇步」题材→主题决策表，组件 HTML 不进提示词。
  - 前端 `public/app.js`：applyTheme 切换、`data-gzh-theme` 盖层、AI 应用分支、自动目录（前 3 个二级标题，纯派生不写回）、可选结尾签名、`buildCopyHtml` 六主题内联版（引言卡/目录/签名/票据虚线硬阴影）、localStorage 与导入导出兼容。
  - 面板 `public/studio.html`：顶部主题选择（6+经典）、文章类型下拉、签名开关；样式进 `styles.css`。
- 改了哪些文件：`public/themes.js`（新增）、`public/app.js`、`public/studio.html`、`public/styles.css`、`lib/deepseek-normalizer.js`。
- 如何验证：三个 JS 文件 `node --check` 通过；浏览器对 6 主题客观核对主色/圆角/对齐/硬阴影/虚线；复制 HTML 无 class/id/grid/媒体查询/CSS 变量等禁用项且含引言卡/目录/签名；classic 无盖层无目录无签名、旧选择器正常（零回归）；禅意截图人工确认。
- 待办/风险：① 许可证经核实为 GNU **AGPL-3.0**（比 GPL 更严，网络服务也触发），组件外观移植属衍生作品，需保留来源声明（已写进 themes.js/styles.css 注释）；若闭源须只用色值事实、组件重新原创。② 英文章节标签（CHAPTER ONE 等）未做——需 AI 逐标题生成的新字段，本期未加。③ 禅意衬线感贴公众号会回落系统宋体（沿用去字体策略）。④ 真实粘贴公众号仍建议逐主题抽查。



### 2026-09-14 安装外部 skill：gzh-design（公众号排版）

- 想做什么：安装 https://github.com/isjiamu/gzh-design-skill ，把 Markdown 一键排成可粘公众号的 HTML。
- 做成了什么：手动浅克隆官方仓库到 `C:\Users\huyoc\.claude\skills\gzh-design`（含 SKILL.md、6 主题库、4 个 py 脚本）；该目录被 Cursor 自动扫描，重开会话后可触发（说"公众号排版/gzh"）。未执行其 `npx skills add`。
- 改了哪些文件：仅新增上述 skill 目录（在 yooco 仓库外），未动产品代码。
- 如何验证：SKILL.md/脚本/references 下 8 个 theme-*.md 齐全；Read 读中文正常（PowerShell 显示乱码仅是 GBK 控制台问题）。
- 待办/风险：Python 已用 winget 装好（Python.Python.3.13，用户级，3.13.15）；已设用户环境变量 `PYTHONUTF8=1` 解决中文控制台 emoji 报错；实测 component_lint（ERROR×0）与 validate_gzh_html（好/坏样本退出码 0/1）均正常。协议 AGPL-3.0，仅本地排版无影响。重开会话后该 skill 才会被 Cursor 识别。



### 2026-09-14 按钮「优化版本」改名「优化排版」

- 想做什么：用户要求把主按钮文案从「优化版本」改为「优化排版」。
- 做成了什么：按钮文案 + 输入框 placeholder 里对按钮的称呼一并改掉；逻辑/按钮 id 未动。
- 改了哪些文件：`public/studio.html`（第 28、31 行各一处文案）。
- 如何验证：刷新 5173 studio，快照中按钮名与 placeholder 均为「优化排版」。
- 待办/风险：无；全仓搜索确认再无「优化版本」残留。



### 2026-09-14 修复「序号大字」标题序号竖排

- 想做什么：标题样式选「序号大字」(index) 时，序号「02」被竖排成上下两行。
- 做成了什么：根因是「左竖条」基础规则给 `.section-title::before` 定死了 17px×4px 的横条尺寸，index 规则只换了 content 没重置尺寸，两位数字被挤到换行。已在 index 的 `::before` 显式重置 `width/height:auto;margin:0;border-radius:0;background:none;flex:0 0 auto;white-space:nowrap`。复制到公众号的内联 HTML 用的是真 `<span>`，本来就不受影响，无需改。
- 改了哪些文件：`public/styles.css`（index 标题 `::before` 一条规则）。
- 如何验证：5173 studio 选 index，CDP 量得 ::before 从 17×4 变为 45×36.5、white-space:nowrap；高清截图「01」横排正常。
- 待办/风险：仅预览 CSS 修复；真实公众号粘贴用内联方案，建议用户顺带扫一眼。



### 2026-09-14 P3 步骤块与数据亮点块

- 想做什么：开始 P3（步骤块、数据亮点块）。
- 做成了什么：新增 `:::steps` / `:::stat`；打通解析、预览、复制、AI 白名单与提示词。未做表格等平台组件。
- 改了哪些文件：`public/app.js`、`public/styles.css`、`public/studio.html`、`lib/deepseek-normalizer.js`、`CONTEXT.md`（v17）。
- 如何验证：注入样例可见步骤与数据块；复制 HTML 含内容且无 ul/ol；`node --check` 通过。
- 待办/风险：AI 是否主动输出 steps/stat 需实文验证；stat 禁止编造数字已写入提示词。

## 归档



### 2026-09-14 P2 暗色预览 + 合规面板 + 预览对齐复制

- 想做什么：开始 P2。
- 做成了什么：预览效果与复制对齐；暗色预览；合规面板；复制可加 data-no-dark。
- 改了哪些文件：`public/app.js`、`public/styles.css`、`public/studio.html`（v16）。
- 如何验证：页面出现合规条与暗色预览；marker 无渐变；勾选锁定后复制 HTML 含 data-no-dark；`node --check` 通过。
- 待办/风险：暗色预览是实验室模拟，非微信真实算法；data-no-dark 对子节点带内联色仍有限。



### 2026-09-14 P1 列表/代码/图片复制合规

- 想做什么：接着做 P1（列表、代码块、图片）。
- 做成了什么：复制不再输出 ul/ol；代码显式换行空格；外链图与占位有提示；预览图可读时写 data-w/data-ratio。
- 改了哪些文件：`public/app.js`、`public/studio.html`（v15）。
- 如何验证：浏览器注入样例 HTML，确认无 ul/ol、有 br/nbsp、外链提示；`node --check` 通过。
- 待办/风险：图片未加载时无 data-w；外链仍可能被公众号拦，需用户换素材库。



### 2026-09-14 写项目体验分享稿（wechat-writing）

- 想做什么：用 wechat-writing skill 写一篇本项目的体验分析文章用于分享，造物者第一人称。
- 做成了什么：亲手在 5173 走完整流程（贴文→AI 优化判「克制高级」→换 3 方向→暗色预览），截 5 张真图；产出正文+简报+证据底稿+评分（88 分达标）。
- 改了哪些文件：新增 `articles/yooco-lab-experience/`（article.md、writing-brief.md、facts-evidence.md、quality-score.md、imgs/outline.md、imgs/screenshots/S01–S05.png）。未改任何产品代码。
- 如何验证：5 张截图均本机实测；事实分官方/实测/编造边界，测试文案的「40 分钟/99%」未当功效；评分 88。
- 待办/风险：产品暂无公开链接，文末未给试用入口；真实粘贴公众号后台仍缺一张后台截图；用户暂未要封面/飞书。测试文已从 5173 的 localStorage 清除，5174 原文未受影响。



### 2026-09-14 P0 合规复制配置（不接 CLI）

- 想做什么：P0 不接官方 CLI，直接让一键复制输出更易过规范。
- 做成了什么：`buildCopyHtml` 去掉自定义字体、固定内容宽；分隔线与半透明序号按规范改写。
- 改了哪些文件：`public/app.js`、`public/studio.html`（v14）。
- 如何验证：`node --check public/app.js`；需用户本机复制贴公众号确认。
- 待办/风险：预览字体与粘贴字体可能不一致（刻意为之）。P1 已继续完成。



### 2026-09-14 公众号编辑器规范对照清单

- 想做什么：结合官方插件规范与 verify-article-structure-spec，列出可完美复制 / 有问题 / 可新增能力。
- 做成了什么：完成对照分析与画布清单；明确 P0=字体/宽度/CLI 自检。未改业务代码。
- 改了哪些文件：无产品代码；画布 `canvases/wechat-editor-compat.canvas.tsx`（Cursor 侧）。
- 如何验证：对照 `verify_article_structure.md` + `buildCopyHtml` 审阅；未本机跑 CLI。
- 待办/风险：落地前需用户确认优先修哪几项；真实粘贴仍需本机+公众号后台确认。



### 2026-09-14 一键复制排版挪到预览标题右侧

- 想做什么：红框位置（「01 最终预览」右侧原「点击文字即可修改」）改成「一键复制排版」，点完可贴到公众号。
- 做成了什么：标题行右侧放复制按钮；文章底部旧按钮去掉；复制逻辑仍走 `copyRichText`。
- 改了哪些文件：`public/studio.html`、`public/styles.css`。
- 如何验证：刷新 `studio.html` 后右上角有按钮；点击有反馈。自动化浏览器剪贴板被拦，需用户本机点一次再贴到公众号确认。
- 待办/风险：真实粘贴到公众号仍需用户本机确认。



### 2026-09-14 一期：4 方向 11 皮肤 9 造型 + AI 两轴判方向 + 样式锁定

- 想做什么：让提示词输出更好看的排版。拷问后定方案：4 气质方向、每方向 2~3 皮肤、3×造型，AI 判方向定基调，用户调过就锁定。
- 做成了什么：`app.js` 建 MOODS/SKINS（替代 5 个旧预设），state 加 headingStyle/cardStyle/listStyle/mood/skin；右栏加方向卡+皮肤胶囊+造型下拉；CSS 用 data-attribute 实现 4×3 造型；复制公众号 HTML 全部内联适配；normalizer 白名单新字段；系统提示词重写为三步（两轴判 mood→选 skin→给造型）；旧 localStorage 配置自动迁移。
- 改了哪些文件：`public/app.js`、`public/studio.html`、`public/styles.css`、`lib/deepseek-normalizer.js`、`CONTEXT.md`。
- 如何验证：三篇测试文（MetaRSI 硬科技/排版 skill 教程/K3 种草）AI 分别判 deep/editorial/lively，全对（教程文首判 lively，加「≥3 编号小节优先 editorial」规则后修正）；造型 computed style 确认生效；手动切暗黑后再优化样式不被覆盖（锁定生效）；`node --check` 通过。
- 待办/风险：列表序号在公众号靠内联 span 实现（非真计数器）；每篇 AI 约 9~14 秒、偶尔 502 需重试；测试用临时 JSON 已删。



### 2026-09-14 网页预览 + 文章内复制按钮

- 想做什么：去掉手机预览外壳，改成网页预览；「一键复制到公众号」放到文章右下角。
- 做成了什么：预览为白底文档；复制按钮在正文下方右侧；底栏只留字号摘要。复制内容仍是内联 HTML，不含按钮。
- 改了哪些文件：`public/studio.html`、`public/styles.css`、`public/app.js`。
- 如何验证：浏览器无 9:41/手机边框；按钮在文章右下；点击后出现反馈（自动化环境剪贴板被拦，需用户本地点一次）。
- 待办/风险：真实粘贴到公众号仍需用户本机确认。



### 2026-09-13 预览内编辑 + 新布局

- 想做什么：内容编辑与最终预览合并；Hero 输入框 +「优化版本」；点击后下方展示最新排版；布局按草图（上宽输入、下左预览、下右参数）。
- 做成了什么：去掉左栏 Markdown 编辑/结构列表；预览标题和正文可 contenteditable；点按钮先出本地排版再调 `/api/normalize`；滑杆只改 CSS 变量不冲掉光标。
- 改了哪些文件：`public/studio.html`、`public/app.js`、`public/styles.css`。
- 如何验证：填「春日散步」点优化 → 手机预览出现正文；改标题为「春日散步（预览里改过）」仍保留；DeepSeek 返回后高亮/卡片生效；状态「下方预览已更新为优化后的排版」。
- 待办/风险：预览改字回写 Markdown 对复杂 HTML 可能不稳；Hero 输入不再实时刷新预览（必须点按钮）。



### 2026-09-13 去掉右栏网页风格卡片

- 想做什么：删除「03 网页风格」整块，避免和模板参数重复。
- 做成了什么：移除风格卡片 UI；5 套预设仍可通过「选择排版风格」下拉使用；原「04 模板参数」改编号为 03。
- 改了哪些文件：`public/studio.html`、`public/styles.css`、`public/app.js`。
- 如何验证：页面无「网页风格」文案；下拉切到「深夜科技杂志」后预览底色变为深色；恢复默认后回到清爽科技。
- 待办/风险：未同步 `wechat-style-lab` 源项目。



### 2026-09-13 增加复制文章到公众号

- 想做什么：一键复制文章，粘贴到微信公众号发布页并保留当前样式。
- 做成了什么：左栏和预览栏都有「复制文章」；复制 HTML 改为公众号更易接受的内联 `section/p` 样式，去掉实验室水印；首页 iframe 允许写入剪贴板。
- 改了哪些文件：`public/studio.html`、`public/app.js`、`public/styles.css`、`app/page.tsx`。
- 如何验证：页面出现两个「复制文章」按钮；生成 HTML 含字号颜色且无 aside/grid/实验室水印。自动化浏览器因权限拦了真实剪贴板，需用户在自己浏览器点一次再贴到公众号后台确认。
- 待办/风险：公众号编辑器可能改写渐变、部分字体；粘贴后需人工看一眼。



### 2026-09-13 修复 normalize 503 与 favicon 404

- 想做什么：排查控制台 404 / 503。
- 做成了什么：503 是缺 `DEEPSEEK_API_KEY`；已从旁边 `wechat-style-lab` 复制本地密钥到 gitignore 文件，并让 Vite/Wrangler 读入 Worker 环境。补了 `public/favicon.ico` 和页面图标引用。已重启 5174。
- 改了哪些文件：`vite.config.ts`、`app/layout.tsx`、`public/studio.html`、`.gitignore`、`public/favicon.ico`；本地密钥文件未入库。
- 如何验证：`/api/health` → `deepseekConfigured:true`；空文章 POST `/api/normalize` → 400 `EMPTY_INPUT`（不再是 503）；`/favicon.ico` → 200。
- 待办/风险：托管站点仍未配置密钥，需用户明确授权后才能上传。



### 2026-09-14 重启本地开发服务

- 想做什么：重新启动本地预览服务。
- 做成了什么：旧进程已不在；`npm run dev -- --port 5174` 已重新拉起。
- 改了哪些文件：无业务代码。
- 如何验证：`curl.exe --noproxy "*" http://localhost:5174/` → HTTP 200。
- 待办/风险：启动日志仍有代理环境变量警告；请用 localhost 不要用 127.0.0.1。



### 2026-09-13 启动本地开发服务

- 想做什么：启动 yooco-sites 本地预览。
- 做成了什么：`npm run dev -- --port 5174` 已在跑，`http://localhost:5174/` 返回 200。
- 改了哪些文件：无业务代码改动；新建本接手日志。
- 如何验证：`curl --noproxy "*" http://localhost:5174/` → HTTP 200。127.0.0.1:5174 连不上（服务只听 localhost）。
- 待办/风险：5173 被 `ai-audit` 前端占用；启动日志有代理环境变量警告。

### 2026-09-22 每轮换排版，停 5 秒

- 想做什么：进场动画保持官方那种，但每一轮排版要不一样，停顿改成 5 秒。
- 做成了什么：进场仍是逐字、逐词、逐行。排版轮流换成居中衬线、左齐绿线、朱红副标题、素墨细线。播完停 5 秒。
- 改了哪些文件：`app/hero-type-morph.tsx`、`app/home.css`、`handoff-log.md`。
- 如何验证：`http://localhost:5174/`。约十几秒内看到居中衬线、朱红副标题、素墨细线来回换。朱红是左齐、副标题红色。
- 待办/风险：还没提交、没部署。
### 2026-09-22 首页灰色点阵，鼠标周围变蓝

- 想做什么：背景加灰色点矩阵。鼠标经过时，以鼠标为圆心，周围一圈点辐射状变成蓝色。
- 做成了什么：点阵组件放在 `components/ui/dot-pattern.tsx`。首页铺满灰点，鼠标周围大约 200 像素内的点变成蓝色，越远越淡。
- 改了哪些文件：`components/ui/dot-pattern.tsx`、`components/home-dot-field.tsx`、`app/home-landing.tsx`、`handoff-log.md`。
- 如何验证：`http://localhost:5174/`。空白处能看到灰点。鼠标移到左边空白处，出现一圈蓝点。
- 待办/风险：还没提交、没部署。输入卡片和作品卡片是白底，点在卡片下面，不会盖住字。
### 2026-09-22 灰点减淡，蓝点加大

- 想做什么：灰色点透明度降低 50%，蓝色点放大 10%。
- 做成了什么：灰点从不透明度 80% 降到 40%。蓝点半径从 1.35 放到 1.485。
- 改了哪些文件：`components/home-dot-field.tsx`、`handoff-log.md`。
- 如何验证：`http://localhost:5174/`。灰点更淡。鼠标停在空白处，蓝点比灰点略大。
- 待办/风险：还没提交、没部署。
### 2026-09-22 输入框收成一块，按钮改绿渐变

- 想做什么：去掉「开始一篇」，整块做成一个输入框。「优化排版」用上传的那张绿渐变。
- 做成了什么：标题条删了，输入区直接从占位文字开始。按钮从左 `#A9FD83` 过渡到右 `#98F68D`。
- 改了哪些文件：`app/home-landing.tsx`、`handoff-log.md`。
- 如何验证：`http://localhost:5174/`。页面上没有「开始一篇」。按钮是浅绿色，字是深色。
- 待办/风险：还没提交、没部署。渐变左右很接近，看起来接近一块浅绿。
### 2026-09-23 页面设计参考第一轮筛选

- 想做什么：从七个参考网站筛选适合主页、作品页、作品弹窗与工作台的设计，并按 grill-with-docs 分轮讨论。
- 已完成：核对四页实现与公开来源，建议 Osmo + Obys 为主，Made With GSAP 补充横轨交互。方案未确认，未修改页面代码。
- 文件：docs/design-reference-review.md、handoff-log.md、handoff-archive.md（超出最近五次的记录归档）。
- 验证：源码与公开网页内容核对；浏览器截图连续超时，具体视觉与动态效果尚未验证。
- 后续确认：两轮主要选择已记录于当前摘要和讨论稿；新增标题中英文六版提案待确认。ADHD 抓取失败，Bleibt Gleich 当前内容与预期可能不一致；参考站具体动效仍待浏览器核验。

### 2026-09-23 四页设计实现与本地验收

- 目标：按已确认的杂志气质、暖白墨黑绿色、电脑优先方案实现四类页面。
- 完成：六版中英标题、横轨拖拽、网格筛选、大预览与焦点返回、工作台外壳精修；修正手机双列和复制提示溢出、做同款标题同步。
- 文件：app/hero-type-morph.tsx、app/home.css、app/works.css；components/work-modal.tsx、works-gallery.tsx、works-rail.tsx；public/styles.css、studio.html、app.js；lib/works.ts；设计稿、交接与复盘记录。
- 验证：生产构建、类型、定向 ESLint、JS 语法；1440/375/320 浏览器检查；标题固定高度、筛选、拖拽防误触、弹窗退出、做同款、暗色预览、复制通过。
- 待办：配置下载触发但未收到下载事件，文件落盘未确认；真实 AI 与公众号粘贴未验收；未提交、未部署。本地使用 next start --port 5174，避免与 vinext 同时改写 .next 类型。

### 2026-09-23 工作台配置框层级

- 目标：配置框之间有间距，未展开为白色，展开为淡灰色。
- 完成：右侧参数框统一留 10px 间距，独立细边框；按展开状态切换白/淡灰背景，原有选项布局与交互保留。
- 文件：`public/styles.css`、`handoff-log.md`。
- 验证：浏览器检查默认、展开及切换后的背景色和实际间距；`git diff --check` 通过。
- 待办：未提交、未部署。

### 2026-09-23 精简轮播提示与配置选中态

- 目标：移除首页标题和作品横轨的轮播控件；换页脚文案、弹窗关闭 X、工作台选中项绿底深字。
- 完成：两组控件与提示行移除，自动播放/拖动保留；页脚为「你的最佳排版助理」；关闭按钮显示 X 并保留中文无障碍名称；主题、气质、皮肤选中项用绿渐变和深色字。
- 文件：`app/hero-type-morph.tsx`、`app/home.css`、`components/works-rail.tsx`、`app/works.css`、`app/home-landing.tsx`、`components/work-modal.tsx`、`public/styles.css`、日志。
- 验证：生产构建与相关文件 ESLint 通过；浏览器确认控件消失、页脚新文案、X、三类选中项实际颜色。
- 待办：未提交、未部署；真实 AI 与公众号粘贴仍未验收。

### 2026-09-23 登录、注册与订阅页设计预览

- 目标：重新参考最初的网站，为 Yooco 增加登录、注册和订阅页。
- 完成：三页采用书刊式大标题、绿底品牌封面、清晰的账号表单和月/年方案切换；入口连到首页与工作台额度提示；未接入的账号与付款状态清楚标注。
- 文件：`app/login/page.tsx`、`app/register/page.tsx`、`app/subscribe/page.tsx`、`app/account.css`、`components/account-layout.tsx`、`components/auth-page.tsx`、`components/subscribe-page.tsx`、`app/home-landing.tsx`、`public/studio.html`、`public/app.js`、`public/styles.css`、设计记录与日志。
- 验证：Next 生产构建通过；浏览器查看三页和月/年价格切换、注册密码不一致提示；表单无原生提交路径。
- 待办：尚无账号、支付、订单和订阅后端；部署后的本地安全与文案修正尚未再次部署。电脑效果已浏览器核对，手机宽度需继续实测。

### 2026-09-23 提交并部署 EdgeOne

- 想做什么：把当前代码提交，并部署到 EdgeOne。
- 做成了什么：提交 `209c406`、`a9f9b27`、`df82a9a`。生产部署成功，部署号 `dp4dkt9dz1fh`。
- 改了哪些文件：`handoff-log.md`。代码提交见上面三个提交号。
- 如何验证：部署命令返回 Deploy Success。控制台：`https://console.cloud.tencent.com/edgeone/pages/project/makers-8cjhosfqcnmc/deployment/dp4dkt9dz1fh`。
- 待办/风险：没有推送到 GitHub。预览链接带时效 token。稿件、视频、页脚草稿没进这次提交。

### 2026-09-23 排查 EdgeOne 预览链 504

- 想做什么：Edge 打开预览链，控制台出现 504 Gateway Time-out。
- 做成了什么：用新的预览口令打开首页，页面正常。首页文件、登录、订阅、工作室、健康检查、访问统计都是 200。这次没有复现 504。
- 改了哪些文件：无代码改动。
- 如何验证：浏览器打开预览首页，标题和输入框都在；逐个请求资源看状态码。
- 待办/风险：504 是网关等太久。若失败地址是 `/api/normalize`，是点「优化排版」后 AI 超时。需要失败那条请求的网址才能继续修。


### 2026-09-23 展开参数卡片改白底

- 想做什么：把截图中展开的参数设置卡片改为白色背景。
- 做成了什么：展开卡片改为纯白，悬停只用很浅的灰绿；选中项绿色和卡片间距保持不变。
- 改了哪些文件：`public/styles.css`、`public/studio.html`、`handoff-log.md`、`handoff-archive.md`。
- 如何验证：浏览器检查展开背景为白色、收起和展开正常、选中项仍为绿渐变；`git diff --check` 通过。
- 待办/风险：仍在本地，未部署。

### 2026-09-23 工作台预览改为整块画布

- 想做什么：让截图红框里的预览区成为完整的文本画布，去掉像外框的灰色留边。
- 做成了什么：预览背景与文章背景同色同宽，去掉纸页阴影；深色预览也保持整块背景，正文宽度控制和编辑保留。
- 改了哪些文件：`public/styles.css`、`public/app.js`、`public/studio.html`、`handoff-log.md`、`handoff-archive.md`。
- 如何验证：浏览器在手机和电脑宽度检查画布边界，并切换暗色预览、深色皮肤；JS 语法、生产构建、`git diff --check` 通过。
- 待办/风险：仍在本地，未部署；真实公众号粘贴待验收。

### 2026-09-23 Yooco 折页 Logo

- 想做什么：重设计截图中的网站 Logo，并用于全站。
- 做成了什么：把柔和书页改成奶白与浅绿的几何折页 Y；统一字标，更新首页、作品、账号页、工作台和 favicon；提供独立横版 SVG。
- 改了哪些文件：`public/yooco-mark.svg`、`public/favicon.svg`、`public/yooco-logo.svg`、`components/brand-logo.tsx`、`app/globals.css`、`app/layout.tsx`、`public/studio.html`、`public/styles.css`、日志。
- 如何验证：浏览器核对首页导航和横版图形；三个 SVG 可解析；生产构建、`git diff --check` 通过。
- 待办/风险：仍在本地，未部署；未制作印刷版与黑白版。


### 2026-09-23 Yooco 圆润 Logo 三方向提案

- 想做什么：先学习专业 Logo 流程，再设计荧光绿、柔和圆角图案与圆润 Yooco 字标。
- 做成了什么：核对参考图与用途，研究设计指南，生成三方案板；修正首轮过度发光，推荐 A 双 o 小伙伴。
- 改了哪些文件：`design/yooco-rounded-logo-20260923/brief.md`、`prompts.md`、`yooco-concepts-v1.png` 与日志。
- 如何验证：目视检查准确拼写、图文组合、单色与反白示例；设计图已存入项目。
- 待办/风险：待阿超选型；字标偏厚需精修；小尺寸实测、矢量稿、透明独立资产未完成。未改网站、未部署。

### 2026-09-23 工作台并进作品页侧边栏

- 想做什么：工作台不再单独一页，在作品页左侧切换。顶栏只留按钮。侧边栏可折叠。
- 做成了什么：`/works` 用侧边栏切作品和工作台。`/studio` 会跳到 `/works?panel=studio`。工作台顶上只留优化、恢复默认、导出、导入。折叠后只留 logo、两个图标和折叠按钮。
- 改了哪些文件：`components/works-frame.tsx`、`app/works/page.tsx`、`app/works.css`、`public/studio.html`、`public/styles.css`、`app/home-landing.tsx`、`lib/works.ts`、`components/account-layout.tsx`、`components/auth-page.tsx`、`components/subscribe-page.tsx`、`next.config.ts`、`vite.config.ts`、`handoff-log.md`。
- 如何验证：打开 `http://localhost:5174/works`，点工作台能看到预览和参数；点折叠只剩图标；再点展开。
- 待办/风险：还没提交、没部署。

### 2026-09-23 文字排版样式汇总 HTML

- 想做什么：从阿超给出的 40 个网站寻找标题排版灵感，输出可浏览 HTML。
- 做成了什么：24 款中文提案，分文章章节、封面专题、个性表达；附来源、适用场景、参数及证据状态，支持试字、筛选、搜索、收藏、复制清单和窄版。
- 改了哪些文件：`public/typography-atlas.html`、交接日志与阶段复盘。
- 如何验证：JS 语法通过；浏览器确认 24 款/40 来源，分类、搜索与空态、长标题、收藏、复制、390px 窄版；手机宽度无横向溢出、无控制台错误。单文件无外部字体和脚本依赖。
- 待办/风险：多数参考站只确认文本结构，Getty 实看画面，证据不足站已逐条注明。设计为中文适配提案；未接入工作台、未部署，公众号粘贴兼容性待选型后验证。
