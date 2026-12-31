import { groundAiDocument } from '../public/ground-title.js';
import { applyEmojiTheme, EMOJI_BRIEF } from '../public/emoji-theme.js';
import { restoreSourceMedia } from '../public/source-media.js';
import { normalizeTableBlock, splitTextWithTables } from '../public/article-table.js';
import { settleModelUsage } from './model-usage.js';

const MAX_SOURCE_CHARS = 160_000;
// 整次优化自己停在 120 秒。Cloud Functions 不按运行时配置时，默认大约 30 秒就会 504。
// edgeone.json 里 nodejs.maxDuration 也是 120。这项配置上限就是 120 秒，不能再加大。
// 格式或空内容失败时，剩下的时间够再跑一轮才再请求一次。
const NORMALIZE_TIMEOUT_MS = 120_000;
const NORMALIZE_RETRY_MIN_MS = 5_000;
const OUTPUT_SNIPPET = 16;
const USER_NETWORK = '网络异常，请再试一次！';
const USER_TOO_LONG = '您的文章可能过长了，缩短一点再试一次吧！';
const USER_BUSY = '网站处理业务过多，请再试一次！';

const DEFAULT_AI_PARAMS = {
  textColor: '#3f3f3f', accentColor: '#6e8e23', highlightColor: '#d7fa5c', highlightTextColor: '#20231f',
  cardColor: '#f0f4e5', quoteColor: '#f7f8f1', cardTitleColor: '#6e8e23', pageColor: '#ffffff',
  linkColor: '#3f6f9f', codeBackground: '#edf0e5', codeColor: '#2c4030', dividerColor: '#6e8e23',
  bodyFont: 'system', headingFont: 'system', textAlign: 'left', textIndent: 0,
  fontSize: 16, lineHeight: 1.75, letterSpacing: 0.3, paragraphSpacing: 18, contentWidth: 620,
  // 大标题字距，单位 em。-0.04em 等于字距 -40。正文仍用 letterSpacing。
  headingLetterSpacing: -0.04,
  readingDensity: 'standard', titleSize: 26, headingSize: 27, subheadingSize: 23, minorHeadingSize: 20,
  headingWeight: 800, headingLineHeight: 1.35, headingSpacingBefore: 32, headingSpacingAfter: 12,
  headingStyle: 'bar', cardStyle: 'border', listStyle: 'dot',
  mood: 'minimal', skin: 'ink-cream',
  highlightStyle: 'background', highlightRadius: 3, highlightPadding: 2,
  listIndent: 1.5, listItemSpacing: 6, linkUnderline: true,
  quoteTitleSize: 11, cardTitleSize: 11, cardBorderWidth: 1,
  dividerThickness: 1, dividerMargin: 28, codeFontSize: 13, codeLineHeight: 1.6, captionSize: 11,
  cardRadius: 12, cardPadding: 20, imageRadius: 12,
  showQuote: true, showDivider: true, showImage: true,
  theme: 'classic', articleType: 'auto', showSignature: false,
};

const THEME_IDS = ['fresh', 'mono', 'serene', 'stub', 'editorial', 'nocturne', 'citrus', 'playful', 'grunge', 'flat', 'newsprint', 'bauhaus', 'emoji', 'texture', 'island', 'business', 'classic'];
const ARTICLE_TYPE_IDS = ['tutorial', 'checklist', 'opinion', 'interview', 'dataReport', 'lifestyle', 'caseStudy', 'auto'];
const MOOD_IDS = ['minimal', 'editorial', 'lively', 'deep'];
const SKIN_IDS = [
  'ink-cream', 'mist-blue', 'warm-paper',
  'retro-green', 'brick-red', 'navy-ink',
  'orange-pop', 'lemon-fresh', 'berry-soda',
  'deep-matrix', 'cyber-blue',
];
const MOOD_SHAPES = {
  minimal: { headingStyle: 'line', cardStyle: 'outline', listStyle: 'dot' },
  editorial: { headingStyle: 'index', cardStyle: 'band', listStyle: 'circle' },
  lively: { headingStyle: 'block', cardStyle: 'soft', listStyle: 'check' },
  deep: { headingStyle: 'bar', cardStyle: 'soft', listStyle: 'ghost' },
};

const TEXTURE_BRIEF = '仅当 theme=texture（质感）时附上这份配方，其它主题不要套用。配置用途：告诉结构编辑，这篇会用质感版式画出来。颜色、编号、短线和引号由前端主题表画，你不要输出 HTML、CSS 或颜色。视觉映射：二级标题渲染时会在左上垫浅色斜体编号，编号不写进 text，也不要删掉原文标题里已有的字。英文小字只在标题原文已经写成「中文 | ENGLISH」时保留那截英文，不要翻译，不要写 NEW STYLES，也不要写 PART。三级及以下标题不要加大编号。引用只用原文里的引语；title 只填原文写出的出处，没有就留空，不要写「引用」。分隔只用原文已有的分隔，不要为了装饰加一条。highlight 只加粗，不画底色、不画底框、不画芯片。质感成稿大约只留三成自动重点，而且只留核心结论、关键数字或关键词；另外、然后、接下来、最后这类过渡句，以及跟标题重复的短语，都不要当重点。原文里已经写成 ==重点== 的必须保留。bold 会画成淡金到浅绿的底，留给术语，不要把加粗改成绿底，也不要为了少标重点去删加粗。不要把每段都收成卡片。图片和链接照旧保留。';
const ISLAND_BRIEF = '仅当 theme=island（动森）时附上这份配方，其它主题不要输出这些标签，也不要套用。不要输出 HTML、style、颜色代码或 clip-path。标签写在 class 字段，前端画成静态样式。大标题写在 document.decor：ac-title ac-title-ribbon。二级标题的 class 用 ac-title ac-title-layer。三级及以下用 ac-title ac-title-tab。颜色只许再加一个：ac-green（默认）、ac-yellow、ac-peach、ac-brown。不要每个标题都换色，默认全绿，全文最多 1 个非绿色标题。标签只标真正的关键词，全文最多 4 个。脸可以是 solid、outline、soft、dashed，默认 soft。关键词用 soft，真正重要的词才用 solid，次要词用 outline 或 dashed。class 用 ac-tag ac-tag-solid、ac-tag ac-tag-outline、ac-tag ac-tag-soft 或 ac-tag ac-tag-dashed，再加 ac-green、ac-yellow、ac-peach、ac-brown 里的一个。写在 paragraph、list、quote、card 的 tags：{"text":"原文连续的词","face":"soft","color":"green"}。不要做成按钮或链接，不要关闭钮。分割线只用在原文已有的大章节之间，class 只能是 ac-divider ac-divider-thin、ac-divider ac-divider-hairline、ac-divider ac-divider-dash、ac-divider ac-divider-wave、ac-divider ac-divider-squiggle。黄浪和薄荷浪全文最多 2 条，其余用细线、hairline 或虚线。不要动画，不要图标循环，不要 SVG。quote 的 class 写 ac-card。要点和总结的 card 也写 ac-card。需要更轻时再加 ac-card-dash。偶尔一张浅色纸再加 ac-card-soft 和上述四色里的一个，一篇最多 1 张，用浅底，不要实心色块，不要白字大色块。原文明确是提醒的句子才用 card，class 写成 ac-callout ac-callout-tip、ac-callout ac-callout-warn 或 ac-callout ac-callout-ok，全文最多 2 条。不要当弹窗，不要关闭。重点仍用 highlight，不要改成标签。不要输出这四色以外的颜色名。';

const THEME_RECIPE_TEXT = `十六套主题的内容块配方。core 是优先使用的块，accent 是原文确实有时才加。没有原文依据的步骤、代码、数字不要为了凑配方去编。
- fresh 清氧绿：教程 core=steps,code,card accent=quote,list；盘点 core=list,card accent=stat,quote；观点 core=paragraph,quote,card accent=divider；访谈 core=paragraph,quote accent=card,divider；数据 core=stat,list accent=card；生活 core=paragraph,card accent=quote；案例 core=steps,list accent=code,quote。
- mono 素墨：观点 core=paragraph,quote accent=card；教程 core=steps,code,list accent=card；盘点 core=list,card accent=stat；访谈 core=paragraph,quote accent=card；数据 core=stat,list accent=card；生活 core=paragraph,quote accent=card；案例 core=steps,list accent=quote。
- serene 静山：观点 core=paragraph,quote accent=card；生活 core=paragraph accent=quote；访谈 core=paragraph,quote accent=card；盘点 core=paragraph,list accent=card；数据 core=paragraph,stat accent=card；教程 core=paragraph,list,card accent=steps；案例 core=paragraph,list accent=quote。少用大色块。
- stub 票据卡：教程 core=list,steps,card accent=code,image；盘点 core=list,card accent=image；观点 core=paragraph,card accent=list；访谈 core=paragraph,steps,card accent=quote；数据 core=card,list accent=code；生活 core=paragraph,card accent=list；案例 core=steps,image,card,list accent=quote。
- editorial 手札橙：教程 core=steps,code,paragraph,list accent=card,image；盘点 core=list,card accent=image,stat；观点 core=paragraph,card,quote accent=list；数据 core=stat,card,list accent=code；访谈 core=paragraph,quote,list accent=card；生活 core=paragraph,card accent=divider；案例 core=list,card accent=stat,quote。
- nocturne 深空青：观点 core=paragraph,quote,card accent=list,highlight；教程 core=steps,list,code accent=card,quote；盘点 core=list,card accent=stat；访谈 core=paragraph,quote accent=card；数据 core=stat,list,card accent=highlight；生活 core=paragraph,card accent=quote；案例 core=steps,list,card accent=code,quote。适合 AI 工具评测、开源解读、科技深度；不适合情感随笔。
- citrus 柠边：教程 core=steps,list,card accent=highlight,code；盘点 core=list,card accent=highlight；观点 core=paragraph,card accent=list,highlight；访谈 core=paragraph,quote,card accent=list；数据 core=card,list accent=stat,highlight；生活 core=paragraph,card accent=highlight；案例 core=steps,card,list accent=highlight,quote。适合产品发布、增长笔记、工具安利、创业复盘。
- playful 乐几：生活 core=paragraph,card,highlight accent=list,quote；教程 core=paragraph,list,card accent=highlight,quote；观点 core=paragraph,card,highlight accent=list,quote；盘点 core=list,card,highlight accent=paragraph；访谈 core=paragraph,quote,card accent=list,highlight；数据 core=paragraph,card,list accent=highlight；案例 core=paragraph,card,list accent=highlight,quote。适合产品介绍、活动安利、品牌故事、轻松教程。不要为凑配方编步骤和数字。
- grunge 撕贴：观点 core=paragraph,quote,card accent=highlight,list；生活 core=paragraph,card accent=highlight,quote；盘点 core=list,card accent=highlight；教程 core=paragraph,list,card accent=highlight；访谈 core=paragraph,quote accent=card；数据 core=paragraph,list,card accent=highlight；案例 core=paragraph,card,list accent=quote。适合活动海报、摇滚独立、反叛口吻。不要编步骤和数字。
- flat 平涂：教程 core=steps,list,card accent=paragraph,highlight；盘点 core=list,card accent=paragraph,highlight；观点 core=paragraph,list,card accent=highlight；访谈 core=paragraph,quote,list accent=card,highlight；数据 core=list,card accent=paragraph,highlight；生活 core=paragraph,list accent=card,highlight；案例 core=list,card,paragraph accent=quote,highlight。适合产品说明、SaaS 教程、清晰清单。重点是蓝色加粗字，不要编数字。
- newsprint 报章：观点 core=paragraph,quote accent=list,card,highlight；访谈 core=paragraph,quote,list accent=card,highlight；盘点 core=list,paragraph accent=card,highlight；教程 core=paragraph,list accent=card,highlight；数据 core=paragraph,list accent=quote,highlight；生活 core=paragraph,quote accent=list,highlight；案例 core=paragraph,list,quote accent=card,highlight。适合深度评论、行业快讯、权威口吻。绯红只做下划线和链接，不要编数字。
- bauhaus 包豪：观点 core=paragraph,card,highlight accent=list；盘点 core=list,card accent=highlight；教程 core=list,card,paragraph accent=highlight；生活 core=paragraph,card accent=highlight；访谈 core=paragraph,quote,card accent=list；数据 core=list,card accent=highlight；案例 core=paragraph,card,list accent=highlight。适合设计宣言、几何海报、品牌主张。不要编数字。
- emoji 表情：生活 core=paragraph,heading,list accent=divider,quote；教程 core=heading,list,paragraph accent=divider；盘点 core=heading,list,card accent=paragraph；观点 core=heading,paragraph,quote accent=list,divider；访谈 core=paragraph,quote accent=list；数据 core=paragraph,list accent=card；案例 core=heading,list,paragraph accent=quote。适合旅行打卡、读书笔记、生活随笔、科普小文。小节标题必须用 heading。说明性分点用无序列表。有序列表只留给真步骤。${EMOJI_BRIEF}
- texture 质感：观点 core=paragraph,quote accent=divider,highlight；教程 core=heading,paragraph,list accent=quote,divider；盘点 core=list,paragraph accent=quote,highlight；访谈 core=paragraph,quote accent=divider；数据 core=paragraph,list accent=quote,highlight；生活 core=paragraph,quote accent=divider；案例 core=paragraph,quote,list accent=divider。适合设计感笔记、工具方法、金句评论。不要编步骤和数字。英文副标不翻译。
- island 动森：生活 core=paragraph,quote accent=card,highlight；教程 core=paragraph,list accent=card,highlight；盘点 core=list,card accent=paragraph,highlight；观点 core=paragraph,quote accent=card,highlight；访谈 core=paragraph,quote accent=list；数据 core=paragraph,list accent=card,highlight；案例 core=paragraph,list accent=quote,highlight。适合生活随笔、旅行手记、轻松分享。纯白纸，不要改成炭黑底。不要编步骤和数字。
- business 商业：观点 core=paragraph,quote accent=card,highlight；教程 core=paragraph,list accent=card,quote；盘点 core=list,card accent=paragraph；访谈 core=paragraph,quote accent=card；数据 core=paragraph,list accent=stat,card；生活 core=paragraph,quote accent=card；案例 core=paragraph,list,card accent=quote。适合商业评论、产品评测、行业观察。深灰底、浅灰正文、亮橙小节标题。不要编步骤和数字。`;

function normalizeAssignment(body) {
  const raw = body?.assignment;
  if (!raw || raw.mode !== 'fixed') return { mode: 'choose' };
  const theme = THEME_IDS.includes(raw.theme) ? raw.theme : '';
  if (!theme) return { mode: 'choose' };
  const assignment = { mode: 'fixed', theme };
  if (theme === 'classic') {
    if (MOOD_IDS.includes(raw.mood)) assignment.mood = raw.mood;
    if (SKIN_IDS.includes(raw.skin)) assignment.skin = raw.skin;
  }
  return assignment;
}

const HIGHLIGHT_BRIEF = '重点是硬性验收：paragraph、quote、card 都要有 highlight 标记。去掉空白和标点后不足 12 字可以不标；12 字及以上至少 1 处；80 字及以上要有 1 至 2 处。每处只标原文里连续的 4 至 16 字，禁止整句整段刷黄。结论、行动、关键数字、金句用 highlight，术语和概念用 bold，禁止只给 bold 不给 highlight。原文已有 ==重点== 时，被等号包住的原文必须原样出现在 text 里，并写成 {"text":"这段原文","type":"highlight"}。text 对不上原文、或满 12 字的段落里看不见 highlight，这次输出就是失败。highlight 是 marks 的 type，不是新的块类型。';

function assignmentBrief(assignment) {
  if (!assignment || assignment.mode !== 'fixed') {
    return `本次没有指定主题。请按文章从 fresh、mono、serene、stub、editorial、nocturne、citrus、playful、grunge、flat、newsprint、bauhaus、emoji、texture、island、business、classic 里选最贴的一套。拿不准用 fresh。AI 工具评测、开源解读、科技深度优先 nocturne。产品发布、增长笔记、工具安利、创业复盘优先 citrus。产品介绍、活动安利、品牌故事、轻松教程优先 playful。活动海报、摇滚独立、反叛口吻优先 grunge。产品说明、SaaS 教程、清晰清单优先 flat。深度评论、行业快讯、权威口吻优先 newsprint。设计宣言、几何海报、品牌主张优先 bauhaus。旅行打卡、读书笔记、生活随笔、科普小文可以选 emoji。设计感笔记、工具方法、金句评论可以选 texture。生活随笔、旅行手记、轻松分享可以选 island。商业评论、产品评测、行业观察可以选 business。只有这些新主题都不贴时才选 classic。其它主题不要加表情图标。${HIGHLIGHT_BRIEF}`;
  }
  if (assignment.theme === 'emoji') {
    return `本次主题已指定为 emoji。不要改主题，不要输出颜色。按表情主题的配方重拆。小节标题必须用 heading，可以带【标签】。说明性分点优先无序列表。不要把整篇收成有序列表，有序只留给真步骤「第一步」「第二步」。小标题前面看不见图标，这次输出就是失败。配方里的 highlight 只表示要标重点，不是新的块类型；配方没写 highlight 也要标。${HIGHLIGHT_BRIEF}${EMOJI_BRIEF}`;
  }
  if (assignment.theme === 'texture') {
    return `本次主题已指定为 texture。不要改主题，不要输出颜色，不要输出 HTML 或 CSS。按质感配方重拆。不要加表情主题的小图标。配方里的 highlight 只表示要标重点，不是新的块类型；配方没写 highlight 也要标。${HIGHLIGHT_BRIEF}${TEXTURE_BRIEF}`;
  }
  if (assignment.theme === 'island') {
    return `本次主题已指定为 island。不要改主题，不要输出颜色代码，不要输出 HTML 或 CSS。按动森配方重拆。不要加表情主题的小图标。配方里的 highlight 只表示要标重点，不是新的块类型；配方没写 highlight 也要标。${HIGHLIGHT_BRIEF}${ISLAND_BRIEF}`;
  }
  if (assignment.theme !== 'classic') {
    return `本次主题已指定为 ${assignment.theme}。不要改主题，不要输出颜色。按这套主题对应文章类型的配方重拆。不要加表情主题的小图标。配方里的 highlight 只表示要标重点，不是新的块类型；配方没写 highlight 也要标。${HIGHLIGHT_BRIEF}`;
  }
  if (assignment.mood && assignment.skin) {
    return `本次已指定 classic，气质 ${assignment.mood}，皮肤 ${assignment.skin}。不要改这三项，不要输出颜色。只重拆文字。造型必须用该气质的招牌。${HIGHLIGHT_BRIEF}`;
  }
  return `本次主题已指定为 classic。不要改成新主题，不要输出颜色。请按文章选 mood 和 skin，造型必须用该气质的招牌。${HIGHLIGHT_BRIEF}`;
}

function buildNormalizationPrompt(assignment) {
  return `你是 Yooco 的公众号文章结构编辑。用户会提交纯文本、Markdown、网页富文本转出的文本，或 HTML 源码。

你的任务只做两件事：选定主题与文章类型，并把已有内容拆成内容块。必须忠实保留原文的含义和已有信息；不得补写事实、作者、数据、图片、链接或结论，不得删除实质内容。颜色、字号、圆角由前端主题表决定，你不要输出这些字段。

${assignmentBrief(assignment)}

文章类型 articleType 只能是 tutorial、checklist、opinion、interview、dataReport、lifestyle、caseStudy。取主导类型。

主题标识：fresh 清氧绿（教程、测评、清单、工具盘点，拿不准用它）；mono 素墨（设计、科技评论、克制专业）；serene 静山（随笔、冥想、读书笔记）；stub 票据卡（工具对比、轻松测评）；editorial 手札橙（内刊、案例复盘、说明文档）；nocturne 深空青（AI 工具评测、开源解读、科技深度，夜间炭黑）；citrus 柠边（产品发布、增长笔记、工具安利、创业复盘，黄墨硬边）；playful 乐几（产品介绍、活动安利、品牌故事、轻松教程，紫强调、琥珀高亮、圆角硬边）；grunge 撕贴（活动海报、摇滚独立、反叛口吻，黄纸绯红硬边）；flat 平涂（产品说明、SaaS 教程、清晰清单，蓝强调、无硬投影）；newsprint 报章（深度评论、行业快讯、权威口吻，衬线标题、绯红点睛）；bauhaus 包豪（设计宣言、几何海报、品牌主张，红黄蓝直角硬边）；emoji 表情（旅行打卡、读书笔记、生活随笔、科普小文，浅纸色，小标题和列表前加小图标）；texture 质感（设计感笔记、工具方法、金句评论）；island 动森（生活随笔、旅行手记、轻松分享，纯白纸、薄荷青）；business 商业（商业评论、产品评测、行业观察，深灰底、浅灰正文、亮橙小节标题）；classic 旧体系。

${THEME_RECIPE_TEXT}

只有 theme=classic 时才选气质和皮肤，不要自造标识。
气质 mood：硬且冷 → deep；硬或中、偏冷且克制 → minimal；有 3 个及以上编号小节的教程、方法、工具或产品说明 → editorial，即使语气口语化；编号少于 3 个且以个人体验、情绪、种草为主 → lively。拿不准用 minimal。轻松热闹的科技体验文判 lively，不判 deep。
皮肤 skin 只能从该气质里选：minimal=ink-cream（默认）、mist-blue、warm-paper；editorial=retro-green（默认）、brick-red、navy-ink；lively=orange-pop（默认）、lemon-fresh、berry-soda；deep=deep-matrix（默认）、cyber-blue。不看品牌色。造型必须是：minimal → headingStyle line、cardStyle outline、listStyle dot；editorial → index、band、circle；lively → block、soft、check；deep → bar、soft、ghost。

内容标注规则：
1. document.title 只能照抄原文里已经写明的主标题。去掉空格和标点后，必须能在原文中找到。原文没有单独标题时填空字符串。禁止编造标题，禁止把正文改写成新闻标题。
2. blocks 使用 type: heading、paragraph、quote、card、steps、stat、list、divider、image、code、table。heading 的 level 只能是 2 至 6。不要新增原文里没有的 heading，尤其不要把编造的大标题放在第一块。${assignment?.theme === 'emoji' ? '表情主题例外：原文里的小节标题必须收成 heading，可以带【标签】，这不算编造大标题。说明性分点用无序列表。不要把整篇收成有序列表，有序只留给「第一步」「第二步」这种真步骤。小标题前面看不见图标，这次输出就是失败。' : ''}
3. 只有原文明确是引语才用 quote。只有内容本身有独立提示、总结或强边界时才用 card。
4. 原文有明确操作顺序时才用 steps（title + items 字符串数组）。items 每项一句，不得补写步骤。
5. 原文已有成对的数字和含义时才用 stat（title + items，每项 {"value":"原文数字或短词","label":"原文含义"}）。严禁编造数字。
6. list 使用 items 和 ordered。原文已有图片时，image 只保留已有的 http/https URL。没有图片但配图能帮助理解时，可插入少量 image 占位：url 留空，alt 以“配图建议：”开头，并填写 placementHint。不得虚构 URL。图片和链接必须留下：Markdown 图片、单独成行的图片地址，收成 image，url 原样照抄。普通链接 [文字](url) 和正文里的 http/https 地址留在所在块的 text 或 list items 里，不要改成纯文字，不要删掉，也不要拿去当 highlight。
7. marks 只用于 paragraph、quote、card 的 text 内，格式 {"text":"原文连续片段","type":"bold"} 或 {"text":"原文连续片段","type":"highlight"}。text 必须逐字出现在所在 block.text，不能编造。steps、stat、list、heading、table 不要写 marks。
所有主题都要标 highlight：fresh、mono、serene、stub、editorial、nocturne、classic、citrus、playful、grunge、flat、newsprint、bauhaus、emoji、texture、island、business。配方里写没写 highlight 都一样，不能只给其中六套。
- 读者要能看见重点。只要有满 12 字的 paragraph、quote 或 card 却没有 highlight，这次输出就是失败，不许交。
- 密度：去掉空白和标点后不足 12 字可不标。普通段至少 1 处 highlight。长段（80 字及以上）1 至 2 处。每块最多 2 处。每处 4 至 16 字，必须是原文连续片段，禁止整句、整段刷黄。
- 分工：结论、行动、关键数字、金句用 highlight。术语、概念用 bold。先写 highlight，再在不重叠的位置加 bold。禁止只给 bold 不给 highlight。
- 加粗幅度仍比原先「每块标记合计 1 至 3 处」上调一档：短句 bold 1 处，普通段 bold 2 至 3 处，长段 bold 3 至 4 处；加粗字数合计大约占该块两成。不要整句加粗，不要和 highlight 重叠。
- 原文里的 ==重点== 必须留下：等号中间的文字原样放进 text，并加一条 type 为 highlight 的 mark。不要改写，不要丢掉。
- highlight 不是新的块类型。
8. paragraph、heading、quote、card、code 的文字放 text。card、quote、steps、stat 可选 title。code 可选 language。
9. 不要删掉原文里的 ~~删除线~~、++下划线++、~波浪强调~、**加粗**、*斜体*、\`代码\`。这些记号留在 text 或 list items 里。==重点== 不要把等号留在 paragraph、quote、card 的 text 里，改成第 7 条的 highlight 标记，被包住的原文仍留在 text 里；list items 里的 ==重点== 原样保留。嵌套列表的子项在 items 字符串开头保留两个空格。原文里的表格单独用 type 为 table 的块，不要放进 paragraph 的 text，也不要改成列表，更不要把几列粘成一行。headers 是表头字符串数组，rows 是数据行，每一行是和表头等长的字符串数组。单元格照抄原文，不要并列，不要删列，不要补原文没有的数字。看不出列界时不要编造表格。table 不要写 marks。示例：{"type":"table","headers":["列一","列二"],"rows":[["甲","乙"]]}。

严格只输出一个 JSON 对象，不要解释或代码围栏。非 classic 时 params 只有 theme 和 articleType。classic 时再加 mood、skin、headingStyle、cardStyle、listStyle：
{
  "version": 2,
  "template": { "type": "universal", "name": "不超过24字", "params": { "theme": "fresh", "articleType": "tutorial" } },
  "document": { "title": "", "blocks": [{ "type": "paragraph", "text": "" }] },
  "summary": { "titleCount": 0, "headingCount": 0, "paragraphCount": 0, "quoteCount": 0, "cardCount": 0, "listCount": 0, "imageCount": 0 }
}`;
}

class AppError extends Error {
  constructor(code, message, status = 500) {
    super(message);
    this.code = code;
    this.status = status;
  }
}

function validateRequest(body) {
  if (!body || typeof body.source !== 'string') {
    throw new AppError('INVALID_INPUT', '请先粘贴需要整理的文章内容。', 400);
  }
  const source = body.source.trim();
  if (!source) throw new AppError('EMPTY_INPUT', '请先粘贴需要整理的文章内容。', 400);
  if (source.length > MAX_SOURCE_CHARS) {
    throw new AppError('SOURCE_TOO_LARGE', '文章过长，请分段整理或控制在 160,000 个字符以内。', 413);
  }
  return { source, assignment: normalizeAssignment(body) };
}

function normalizeSummary(summary) {
  const fields = ['titleCount', 'headingCount', 'paragraphCount', 'quoteCount', 'cardCount', 'listCount', 'imageCount'];
  return fields.reduce((result, field) => {
    result[field] = Number.isFinite(summary?.[field]) ? Math.max(0, Number(summary[field])) : 0;
    return result;
  }, {});
}

function clampNumber(value, min, max, fallback) {
  const numeric = Number(value);
  return Number.isFinite(numeric) ? Math.min(max, Math.max(min, numeric)) : fallback;
}

function clampStepped(value, min, max, step, fallback) {
  const clamped = clampNumber(value, min, max, fallback);
  return Number((min + Math.round((clamped - min) / step) * step).toFixed(4));
}

function normalizeColor(value, fallback) {
  return /^#[0-9a-f]{6}$/i.test(String(value || '').trim()) ? String(value).trim().toLowerCase() : fallback;
}

function normalizeEnum(value, allowed, fallback) {
  return allowed.includes(value) ? value : fallback;
}

function normalizeTextAlign(value, fallback) {
  const raw = String(value || '').trim().toLowerCase();
  if (raw === 'start') return 'left';
  if (raw === 'end') return 'right';
  return normalizeEnum(raw, ['left', 'right', 'center', 'justify'], fallback);
}

function normalizeParams(params) {
  return {
    textColor: normalizeColor(params?.textColor, DEFAULT_AI_PARAMS.textColor),
    accentColor: normalizeColor(params?.accentColor, DEFAULT_AI_PARAMS.accentColor),
    highlightColor: normalizeColor(params?.highlightColor, DEFAULT_AI_PARAMS.highlightColor),
    highlightTextColor: normalizeColor(params?.highlightTextColor, DEFAULT_AI_PARAMS.highlightTextColor),
    cardColor: normalizeColor(params?.cardColor, DEFAULT_AI_PARAMS.cardColor),
    quoteColor: normalizeColor(params?.quoteColor, DEFAULT_AI_PARAMS.quoteColor),
    cardTitleColor: normalizeColor(params?.cardTitleColor, DEFAULT_AI_PARAMS.cardTitleColor),
    pageColor: normalizeColor(params?.pageColor, DEFAULT_AI_PARAMS.pageColor),
    linkColor: normalizeColor(params?.linkColor, DEFAULT_AI_PARAMS.linkColor),
    codeBackground: normalizeColor(params?.codeBackground, DEFAULT_AI_PARAMS.codeBackground),
    codeColor: normalizeColor(params?.codeColor, DEFAULT_AI_PARAMS.codeColor),
    dividerColor: normalizeColor(params?.dividerColor, DEFAULT_AI_PARAMS.dividerColor),
    bodyFont: normalizeEnum(params?.bodyFont, ['system', 'serif', 'modern'], DEFAULT_AI_PARAMS.bodyFont),
    headingFont: normalizeEnum(params?.headingFont, ['system', 'serif', 'modern'], DEFAULT_AI_PARAMS.headingFont),
    textAlign: normalizeTextAlign(params?.textAlign, DEFAULT_AI_PARAMS.textAlign),
    textIndent: Number(clampNumber(params?.textIndent, 0, 2, DEFAULT_AI_PARAMS.textIndent).toFixed(2)),
    fontSize: Math.round(clampNumber(params?.fontSize, 14, 22, DEFAULT_AI_PARAMS.fontSize)),
    lineHeight: clampStepped(params?.lineHeight, 1.35, 2.2, 0.05, DEFAULT_AI_PARAMS.lineHeight),
    letterSpacing: Number(clampNumber(params?.letterSpacing, -0.5, 2, DEFAULT_AI_PARAMS.letterSpacing).toFixed(1)),
    headingLetterSpacing: Number(clampNumber(params?.headingLetterSpacing, -0.08, 0.08, DEFAULT_AI_PARAMS.headingLetterSpacing).toFixed(2)),
    paragraphSpacing: clampStepped(params?.paragraphSpacing, 4, 40, 2, DEFAULT_AI_PARAMS.paragraphSpacing),
    contentWidth: clampStepped(params?.contentWidth, 280, 680, 10, DEFAULT_AI_PARAMS.contentWidth),
    readingDensity: normalizeEnum(params?.readingDensity, ['compact', 'standard', 'comfortable', 'custom'], DEFAULT_AI_PARAMS.readingDensity),
    titleSize: Math.round(clampNumber(params?.titleSize, 22, 36, DEFAULT_AI_PARAMS.titleSize)),
    headingSize: Math.round(clampNumber(params?.headingSize, 20, 34, DEFAULT_AI_PARAMS.headingSize)),
    subheadingSize: Math.round(clampNumber(params?.subheadingSize, 18, 30, DEFAULT_AI_PARAMS.subheadingSize)),
    minorHeadingSize: Math.round(clampNumber(params?.minorHeadingSize, 16, 26, DEFAULT_AI_PARAMS.minorHeadingSize)),
    headingWeight: Math.round(clampNumber(params?.headingWeight, 500, 900, DEFAULT_AI_PARAMS.headingWeight) / 100) * 100,
    headingLineHeight: clampStepped(params?.headingLineHeight, 1.1, 1.7, 0.05, DEFAULT_AI_PARAMS.headingLineHeight),
    headingSpacingBefore: clampStepped(params?.headingSpacingBefore, 8, 48, 2, DEFAULT_AI_PARAMS.headingSpacingBefore),
    headingSpacingAfter: clampStepped(params?.headingSpacingAfter, 4, 32, 2, DEFAULT_AI_PARAMS.headingSpacingAfter),
    headingStyle: normalizeEnum(params?.headingStyle, ['bar', 'line', 'index', 'block'], DEFAULT_AI_PARAMS.headingStyle),
    cardStyle: normalizeEnum(params?.cardStyle, ['border', 'outline', 'soft', 'band'], DEFAULT_AI_PARAMS.cardStyle),
    listStyle: normalizeEnum(params?.listStyle, ['dot', 'circle', 'ghost', 'check'], DEFAULT_AI_PARAMS.listStyle),
    mood: normalizeEnum(params?.mood, ['minimal', 'editorial', 'lively', 'deep'], DEFAULT_AI_PARAMS.mood),
    skin: normalizeEnum(params?.skin, [
      'ink-cream', 'mist-blue', 'warm-paper',
      'retro-green', 'brick-red', 'navy-ink',
      'orange-pop', 'lemon-fresh', 'berry-soda',
      'deep-matrix', 'cyber-blue',
    ], DEFAULT_AI_PARAMS.skin),
    highlightStyle: normalizeEnum(params?.highlightStyle, ['background', 'marker', 'underline', 'bold', 'strikethrough', 'text-underline', 'wavy'], DEFAULT_AI_PARAMS.highlightStyle),
    highlightRadius: Math.round(clampNumber(params?.highlightRadius, 0, 12, DEFAULT_AI_PARAMS.highlightRadius)),
    highlightPadding: Math.round(clampNumber(params?.highlightPadding, 0, 8, DEFAULT_AI_PARAMS.highlightPadding)),
    listIndent: clampStepped(params?.listIndent, 1, 3, 0.25, DEFAULT_AI_PARAMS.listIndent),
    listItemSpacing: Math.round(clampNumber(params?.listItemSpacing, 0, 20, DEFAULT_AI_PARAMS.listItemSpacing)),
    linkUnderline: typeof params?.linkUnderline === 'boolean' ? params.linkUnderline : DEFAULT_AI_PARAMS.linkUnderline,
    quoteTitleSize: Math.round(clampNumber(params?.quoteTitleSize, 10, 18, DEFAULT_AI_PARAMS.quoteTitleSize)),
    cardTitleSize: Math.round(clampNumber(params?.cardTitleSize, 10, 18, DEFAULT_AI_PARAMS.cardTitleSize)),
    cardBorderWidth: Math.round(clampNumber(params?.cardBorderWidth, 0, 4, DEFAULT_AI_PARAMS.cardBorderWidth)),
    dividerThickness: Math.round(clampNumber(params?.dividerThickness, 1, 4, DEFAULT_AI_PARAMS.dividerThickness)),
    dividerMargin: clampStepped(params?.dividerMargin, 8, 48, 2, DEFAULT_AI_PARAMS.dividerMargin),
    codeFontSize: Math.round(clampNumber(params?.codeFontSize, 11, 18, DEFAULT_AI_PARAMS.codeFontSize)),
    codeLineHeight: Number(clampNumber(params?.codeLineHeight, 1.2, 2, DEFAULT_AI_PARAMS.codeLineHeight).toFixed(1)),
    captionSize: Math.round(clampNumber(params?.captionSize, 9, 16, DEFAULT_AI_PARAMS.captionSize)),
    cardRadius: Math.round(clampNumber(params?.cardRadius, 0, 24, DEFAULT_AI_PARAMS.cardRadius)),
    cardPadding: clampStepped(params?.cardPadding, 12, 32, 2, DEFAULT_AI_PARAMS.cardPadding),
    imageRadius: Math.round(clampNumber(params?.imageRadius, 0, 24, DEFAULT_AI_PARAMS.imageRadius)),
    showQuote: typeof params?.showQuote === 'boolean' ? params.showQuote : DEFAULT_AI_PARAMS.showQuote,
    showDivider: typeof params?.showDivider === 'boolean' ? params.showDivider : DEFAULT_AI_PARAMS.showDivider,
    showImage: typeof params?.showImage === 'boolean' ? params.showImage : DEFAULT_AI_PARAMS.showImage,
    showSignature: typeof params?.showSignature === 'boolean' ? params.showSignature : DEFAULT_AI_PARAMS.showSignature,
    theme: normalizeEnum(params?.theme, THEME_IDS, DEFAULT_AI_PARAMS.theme),
    articleType: normalizeEnum(params?.articleType, ARTICLE_TYPE_IDS, DEFAULT_AI_PARAMS.articleType),
  };
}

function trimText(value, limit = 20_000) {
  return typeof value === 'string' ? value.trim().slice(0, limit) : '';
}

function normalizeLabel(value, limit) {
  return trimText(value, limit).replace(/\s+/g, ' ').trim();
}

function safeRemoteImageUrl(value) {
  try {
    const url = new URL(String(value || '').trim());
    return ['http:', 'https:'].includes(url.protocol) ? url.href : '';
  } catch {
    return '';
  }
}

function normalizeListItem(item) {
  if (typeof item !== 'string') return '';
  const nested = /^\s{2,}/.test(item);
  let text = trimText(item, 3_000);
  if (nested) text = text.replace(/^(?:[-*+]|\d+[.)])\s+/, '');
  if (!text) return '';
  return nested ? `  ${text}` : text;
}

const HIGHLIGHT_BLOCK_TYPES = new Set(['paragraph', 'quote', 'card']);
const HIGHLIGHT_EXEMPT_CHARS = 12;
const HIGHLIGHT_LONG_CHARS = 80;
const CUE_PATTERN = /不宜|务必|必须|应当|应该|建议|记住|注意|关键|核心|所以|因此|结论|一定|千万|不要|先别/;
const DIGIT_PATTERN = /[0-9０-９]+(?:[.,，．][0-9０-９]+)?\s*(?:%|％|万|亿|元|人|次|年|月|日|天|倍|个)?/;

function countableChars(text) {
  return (String(text || '').match(/[\u4e00-\u9fffA-Za-z0-9]/g) || []).length;
}

function touchesUrl(text, piece) {
  const start = String(text || '').indexOf(piece);
  if (start < 0) return false;
  const end = start + String(piece || '').length;
  const re = /https?:\/\/[^\s<>\])）]+/gi;
  let match;
  while ((match = re.exec(String(text || '')))) {
    if (start < match.index + match[0].length && end > match.index) return true;
  }
  return false;
}

function liftExplicitHighlights(text) {
  const explicit = [];
  const next = String(text).replace(/==([^=\n]+)==/g, (_, inner) => {
    const piece = String(inner).trim();
    if (piece) explicit.push(piece);
    return inner;
  });
  return { text: next, explicit };
}

function isYellowWall(span, text) {
  if (span.trim() === text.trim()) return true;
  const spanLen = countableChars(span);
  const textLen = countableChars(text);
  if (spanLen > 16) return true;
  if (textLen >= HIGHLIGHT_EXEMPT_CHARS && spanLen > Math.floor(textLen * 0.7)) return true;
  return false;
}

function maxSpanChars(text) {
  const count = countableChars(text);
  return Math.min(16, Math.max(4, Math.floor(count * 0.7)));
}

function scoreSpan(slice) {
  let score = 0;
  if (CUE_PATTERN.test(slice)) score += 5;
  if (DIGIT_PATTERN.test(slice)) score += 4;
  const count = countableChars(slice);
  if (count >= 6 && count <= 14) score += 2;
  else if (count >= 4 && count <= 16) score += 1;
  return score;
}

function clipAround(clause, anchorIndex, anchorLen, maxChars) {
  const start = Math.max(0, anchorIndex - 4);
  const end = Math.min(clause.length, anchorIndex + anchorLen + 8);
  let slice = clause.slice(start, end).replace(/^[\s，。；、！？]+|[\s，。；、！？]+$/g, '');
  while (countableChars(slice) > maxChars && slice.length > 4) {
    slice = slice.slice(0, -1).replace(/[\s，。；、！？]+$/g, '');
  }
  return slice.trim();
}

function clipCount(text, count) {
  const chars = [...String(text || '')];
  let start = 0;
  while (start < chars.length && !/[\u4e00-\u9fffA-Za-z0-9]/.test(chars[start])) start += 1;
  let end = start;
  let seen = 0;
  while (end < chars.length && seen < count) {
    if (/[\u4e00-\u9fffA-Za-z0-9]/.test(chars[end])) seen += 1;
    end += 1;
  }
  return chars.slice(start, end).join('').trim();
}

function collectHighlightCandidates(text) {
  const maxChars = maxSpanChars(text);
  const found = [];
  const seen = new Set();
  const add = (slice) => {
    const trimmed = String(slice || '').trim();
    if (!trimmed || seen.has(trimmed)) return;
    if (/[*_`~=#]/.test(trimmed)) return;
    if (touchesUrl(text, trimmed)) return;
    const count = countableChars(trimmed);
    if (count < 4 || count > maxChars) return;
    if (trimmed === text.trim()) return;
    if (!text.includes(trimmed)) return;
    seen.add(trimmed);
    found.push({ text: trimmed, index: text.indexOf(trimmed), score: scoreSpan(trimmed) });
  };
  const clauseRe = /[^，。；！？、\n]+/g;
  let match;
  while ((match = clauseRe.exec(text))) {
    const clause = match[0].trim();
    if (!clause) continue;
    add(clause);
    for (const re of [new RegExp(CUE_PATTERN.source, 'g'), new RegExp(DIGIT_PATTERN.source, 'g')]) {
      let hit;
      while ((hit = re.exec(clause))) add(clipAround(clause, hit.index, hit[0].length, maxChars));
    }
  }
  if (!found.length) add(clipCount(text, Math.min(8, maxChars)));
  found.sort((a, b) => b.score - a.score || a.index - b.index);
  return found;
}

function markRanges(text, marks) {
  return marks.map((mark) => {
    const start = text.indexOf(mark.text);
    return start < 0 ? null : { start, end: start + mark.text.length };
  }).filter(Boolean);
}

function rangesOverlap(ranges, start, end) {
  return ranges.some((range) => start < range.end && end > range.start);
}

function highlightTarget(text, explicitCount) {
  const count = countableChars(text);
  if (count < HIGHLIGHT_EXEMPT_CHARS) return explicitCount;
  const floor = count >= HIGHLIGHT_LONG_CHARS ? 2 : 1;
  return Math.max(floor, explicitCount);
}

function capHighlights(highlights, explicitPieces) {
  const explicitSet = new Set(explicitPieces.map((piece) => String(piece).trim()));
  const explicit = highlights.filter((mark) => explicitSet.has(mark.text));
  const rest = highlights.filter((mark) => !explicitSet.has(mark.text));
  return [...explicit, ...rest.slice(0, Math.max(0, 2 - explicit.length))];
}

// 模型少标重点时，从本段原文里补 1 到 2 处短片段。不编造，不整段刷黄。
function fillHighlightMarks(text, modelMarks) {
  const lifted = liftExplicitHighlights(text);
  const highlights = [];
  const bolds = [];
  const seenHighlight = new Set();
  const seenBold = new Set();
  const explicitSet = new Set(lifted.explicit.map((piece) => piece.trim()));
  const takeHighlight = (piece, explicit) => {
    const value = String(piece || '').trim();
    if (!value || seenHighlight.has(value) || !lifted.text.includes(value)) return;
    if (!explicit && (isYellowWall(value, lifted.text) || touchesUrl(lifted.text, value))) return;
    seenHighlight.add(value);
    highlights.push({ text: value, type: 'highlight' });
  };
  for (const piece of lifted.explicit) takeHighlight(piece, true);
  const raw = Array.isArray(modelMarks) ? modelMarks.slice(0, 20) : [];
  for (const mark of raw) {
    const value = trimText(mark?.text, 220);
    if (!value || !lifted.text.includes(value)) continue;
    if (mark?.type === 'highlight') takeHighlight(value, explicitSet.has(value));
    if (mark?.type === 'bold' && !seenBold.has(value)) {
      if (touchesUrl(lifted.text, value)) continue;
      seenBold.add(value);
      bolds.push({ text: value, type: 'bold' });
    }
  }
  const explicitCount = new Set(
    lifted.explicit.map((piece) => String(piece).trim()).filter((piece) => lifted.text.includes(piece)),
  ).size;
  const chosen = capHighlights(highlights, lifted.explicit);
  const target = highlightTarget(lifted.text, explicitCount);
  const limit = Math.max(2, explicitCount);
  for (const candidate of collectHighlightCandidates(lifted.text)) {
    if (chosen.length >= target || chosen.length >= limit) break;
    const start = lifted.text.indexOf(candidate.text);
    if (start < 0) continue;
    if (rangesOverlap(markRanges(lifted.text, chosen), start, start + candidate.text.length)) continue;
    chosen.push({ text: candidate.text, type: 'highlight' });
  }
  const highlightSpans = markRanges(lifted.text, chosen);
  const keptBolds = bolds.filter((bold) => {
    const start = lifted.text.indexOf(bold.text);
    if (start < 0) return false;
    return !rangesOverlap(highlightSpans, start, start + bold.text.length);
  });
  return { text: lifted.text, marks: [...chosen, ...keptBolds].slice(0, 20) };
}

function normalizeMarks(marks, text) {
  if (!Array.isArray(marks) || !text) return [];
  return marks.slice(0, 20).flatMap((mark) => {
    const markedText = trimText(mark?.text, 220);
    return markedText && text.includes(markedText) && ['bold', 'highlight'].includes(mark?.type)
      ? [{ text: markedText, type: mark.type }]
      : [];
  });
}

function finishProseBlock(type, text, block) {
  let nextText = text;
  let filledMarks = null;
  if (HIGHLIGHT_BLOCK_TYPES.has(type)) {
    const filled = fillHighlightMarks(nextText, block?.marks);
    if (!filled.text) return [];
    nextText = filled.text;
    filledMarks = filled.marks;
  }
  const normalized = { type, text: nextText };
  if (type === 'heading') normalized.level = Math.round(clampNumber(block?.level, 2, 6, 2));
  if (type === 'quote' || type === 'card') normalized.title = normalizeLabel(block?.title, 80) || (type === 'card' ? '重点提示' : '引用');
  if (type === 'code') normalized.language = normalizeLabel(block?.language, 32);
  const className = trimText(block?.class || block?.className, 80);
  if (className && type !== 'code') normalized.className = className;
  if (Array.isArray(block?.tags) && type !== 'code' && type !== 'heading') normalized.tags = block.tags.slice(0, 8);
  if (filledMarks) normalized.marks = filledMarks;
  else if (type !== 'code') normalized.marks = normalizeMarks(block?.marks, nextText);
  return [normalized];
}

function normalizeDocument(document) {
  const allowedTypes = new Set(['heading', 'paragraph', 'quote', 'card', 'steps', 'stat', 'list', 'divider', 'image', 'code', 'table']);
  if (!Array.isArray(document?.blocks) || !document.blocks.length) {
    throw new AppError('DEEPSEEK_INVALID_DOCUMENT', USER_NETWORK, 502);
  }
  const blocks = document.blocks.slice(0, 260).flatMap((block) => {
    const type = allowedTypes.has(block?.type) ? block.type : 'paragraph';
    if (type === 'divider') {
      const divider = { type };
      const className = trimText(block?.class || block?.className, 80);
      if (className) divider.className = className;
      return [divider];
    }
    if (type === 'list') {
      const items = Array.isArray(block?.items) ? block.items.map(normalizeListItem).filter(Boolean).slice(0, 80) : [];
      if (!items.length) return [];
      const list = { type, items, ordered: Boolean(block?.ordered) };
      if (Array.isArray(block?.tags)) list.tags = block.tags.slice(0, 8);
      return [list];
    }
    if (type === 'steps') {
      const fromItems = Array.isArray(block?.items)
        ? block.items.map((item) => trimText(item, 3_000)).filter(Boolean)
        : [];
      const fromText = !fromItems.length && block?.text
        ? String(block.text).split(/\n+/).map((line) => trimText(line.replace(/^[-*+]|\d+[.)]\s*/g, ''), 3_000)).filter(Boolean)
        : [];
      const items = (fromItems.length ? fromItems : fromText).slice(0, 40);
      return items.length
        ? [{ type, title: normalizeLabel(block?.title, 80) || '操作步骤', items }]
        : [];
    }
    if (type === 'stat') {
      const rawItems = Array.isArray(block?.items) ? block.items : [];
      const items = rawItems.slice(0, 12).map((item) => {
        if (item && typeof item === 'object') {
          const value = trimText(item.value, 80);
          const label = trimText(item.label, 120);
          return value ? { value, label } : null;
        }
        const text = trimText(item, 200);
        if (!text) return null;
        const parts = text.split(/\s*[|｜／/—–-]\s+/);
        if (parts.length >= 2) return { value: parts[0], label: parts.slice(1).join(' ') };
        const spaced = text.match(/^(\S+)\s+(.+)$/);
        return spaced ? { value: spaced[1], label: spaced[2] } : { value: text, label: '' };
      }).filter(Boolean);
      return items.length
        ? [{ type, title: normalizeLabel(block?.title, 80) || '关键数据', items }]
        : [];
    }
    if (type === 'image') {
      const url = safeRemoteImageUrl(block?.url);
      const alt = normalizeLabel(block?.alt, 240) || '文章配图';
      const placementHint = normalizeLabel(block?.placementHint, 240);
      return url || placementHint ? [{ type, url, alt, placementHint }] : [];
    }
    if (type === 'table') {
      const table = normalizeTableBlock(block);
      return table ? [table] : [];
    }
    let text = trimText(block?.text);
    if (!text) return [];
    if (type === 'paragraph' || type === 'quote' || type === 'card') {
      const pieces = splitTextWithTables(text);
      if (pieces.some((piece) => piece.type === 'table')) {
        return pieces.flatMap((piece) => {
          if (piece.type === 'table') {
            const table = normalizeTableBlock(piece);
            return table ? [table] : [];
          }
          return finishProseBlock(type, piece.text, block);
        });
      }
    }
    return finishProseBlock(type, text, block);
  });
  if (!blocks.length) throw new AppError('DEEPSEEK_INVALID_DOCUMENT', USER_NETWORK, 502);
  const next = { title: normalizeLabel(document?.title, 160), blocks };
  const decor = trimText(document?.decor || document?.className, 80);
  if (decor) next.decor = decor;
  return next;
}

function normalizeTemplate(template, legacyParams) {
  return {
    type: 'universal',
    name: normalizeLabel(template?.name, 24) || 'AI 通用阅读模板',
    params: normalizeParams(template?.params || legacyParams),
  };
}

function normalizeAiResult(result, source) {
  const document = groundAiDocument(normalizeDocument(result?.document), source);
  if (!document.blocks.length) {
    throw new AppError('DEEPSEEK_INVALID_DOCUMENT', USER_NETWORK, 502);
  }
  return {
    version: 2,
    template: normalizeTemplate(result?.template, result?.params),
    document,
    summary: normalizeSummary(result?.summary),
  };
}

function enforceAssignment(result, assignment) {
  if (!assignment || assignment.mode !== 'fixed') return result;
  const params = result.template.params;
  params.theme = assignment.theme;
  if (assignment.theme !== 'classic') return result;
  if (assignment.mood) params.mood = assignment.mood;
  if (assignment.skin) params.skin = assignment.skin;
  const shapes = MOOD_SHAPES[params.mood];
  if (shapes) Object.assign(params, shapes);
  return result;
}

const TEXTURE_CORE = /必须|务必|应当|应该|建议|记住|注意|关键|核心|所以|因此|一定|千万|先别/;
const TEXTURE_TRANSITION = /^(另外|然后|接下来|同时|此外|与此同时|一方面|另一方面|首先|其次|最后|再看|我们再|下面|顺便|不过|而且|并且|这里先|今天先)/;

function explicitHighlightPieces(source) {
  const found = [];
  const re = /==([^=\n]+)==/g;
  let match;
  const text = String(source || '');
  while ((match = re.exec(text))) {
    const piece = match[1].trim();
    if (piece) found.push(piece);
  }
  return found;
}

function textureHighlightScore(span, headings) {
  const value = String(span || '').trim();
  if (!value || TEXTURE_TRANSITION.test(value)) return 0;
  if (headings.some((title) => String(title || '').trim() === value)) return 0;
  let score = 0;
  if (TEXTURE_CORE.test(value)) score += 5;
  if (DIGIT_PATTERN.test(value)) score += 6;
  if (!score) return 0;
  const count = countableChars(value);
  if (count >= 6 && count <= 14) score += 2;
  else if (count >= 4 && count <= 16) score += 1;
  return score;
}

function textureAutoKeepCount(autoCount) {
  if (autoCount <= 1) return autoCount;
  return Math.round(autoCount * 0.3);
}

// 总规则先补满。质感再按核心短语留下大约三成，原文 ==重点== 不参与删减。
function applyTextureHighlightDensity(document, source) {
  if (!document || !Array.isArray(document.blocks)) return document;
  const explicit = new Set(explicitHighlightPieces(source));
  const headings = document.blocks.filter((block) => block.type === 'heading').map((block) => block.text);
  const autos = [];
  document.blocks.forEach((block, blockIndex) => {
    if (!Array.isArray(block.marks)) return;
    block.marks.forEach((mark, markIndex) => {
      if (mark?.type !== 'highlight' || explicit.has(mark.text)) return;
      autos.push({
        blockIndex,
        markIndex,
        score: textureHighlightScore(mark.text, headings),
      });
    });
  });
  const cap = textureAutoKeepCount(autos.length);
  const kept = new Set(
    autos
      .filter((item) => item.score > 0)
      .sort((a, b) => b.score - a.score || a.blockIndex - b.blockIndex || a.markIndex - b.markIndex)
      .slice(0, cap)
      .map((item) => `${item.blockIndex}:${item.markIndex}`),
  );
  const blocks = document.blocks.map((block, blockIndex) => {
    if (!Array.isArray(block.marks)) return block;
    const marks = block.marks.filter((mark, markIndex) => {
      if (mark?.type !== 'highlight') return true;
      if (explicit.has(mark.text)) return true;
      return kept.has(`${blockIndex}:${markIndex}`);
    });
    return { ...block, marks };
  });
  return { ...document, blocks };
}

function islandClassToken(value, kind) {
  const raw = String(value || '');
  if (kind === 'title') {
    const shape = /ac-title-ribbon/.test(raw) ? 'ac-title-ribbon' : /ac-title-layer/.test(raw) ? 'ac-title-layer' : /ac-title-tab/.test(raw) ? 'ac-title-tab' : '';
    if (!shape) return '';
    const color = /ac-yellow/.test(raw) ? 'ac-yellow' : /ac-peach/.test(raw) ? 'ac-peach' : /ac-brown/.test(raw) ? 'ac-brown' : 'ac-green';
    return `ac-title ${shape} ${color}`;
  }
  if (kind === 'divider') {
    const tone = /ac-divider-hairline/.test(raw)
      ? 'ac-divider-hairline'
      : /ac-divider-dash/.test(raw)
        ? 'ac-divider-dash'
        : /ac-divider-wave/.test(raw)
          ? 'ac-divider-wave'
          : /ac-divider-squiggle/.test(raw)
            ? 'ac-divider-squiggle'
            : 'ac-divider-thin';
    return `ac-divider ${tone}`;
  }
  return '';
}

function islandAccentName(raw) {
  const value = ` ${String(raw || '')} `;
  if (value.includes(' ac-yellow ')) return 'yellow';
  if (value.includes(' ac-peach ')) return 'peach';
  if (value.includes(' ac-brown ')) return 'brown';
  if (value.includes(' ac-green ')) return 'green';
  return '';
}

function islandCalloutTone(raw) {
  const value = ` ${String(raw || '')} `;
  if (value.includes(' ac-callout-warn ')) return 'warn';
  if (value.includes(' ac-callout-tip ')) return 'tip';
  if (value.includes(' ac-callout-ok ')) return 'ok';
  return '';
}

function islandPaperClass(raw, budgets) {
  const value = ` ${String(raw || '')} `;
  const parts = ['ac-card'];
  if (value.includes(' ac-card-dash ')) parts.push('ac-card-dash');
  const color = islandAccentName(value);
  if (value.includes(' ac-card-soft ') && color && budgets.soft < 1) {
    budgets.soft += 1;
    parts.push('ac-card-soft', `ac-${color}`);
  }
  return parts.join(' ');
}

function islandCardClass(raw, budgets) {
  const tone = islandCalloutTone(raw);
  if (tone) {
    if (budgets.callouts >= 2) return 'ac-card';
    budgets.callouts += 1;
    return `ac-callout ac-callout-${tone}`;
  }
  return islandPaperClass(raw, budgets);
}

function islandBlockText(block) {
  if (block?.type === 'list') {
    return (block.items || []).map((item) => (typeof item === 'string' ? item : '')).join('\n');
  }
  return String(block?.text || '');
}

function clampIslandTags(block, budget) {
  if (!budget || !Array.isArray(block?.tags)) return [];
  const text = islandBlockText(block);
  const tags = [];
  for (const tag of block.tags) {
    if (tags.length >= budget) break;
    const word = trimText(tag?.text, 16);
    if (!word || !text.includes(word)) continue;
    const face = ['solid', 'outline', 'soft', 'dashed'].includes(tag?.face) ? tag.face : 'soft';
    tags.push({
      text: word,
      face,
      color: ['yellow', 'peach', 'brown', 'green'].includes(tag?.color) ? tag.color : 'green',
    });
  }
  return tags;
}

function applyIslandDecor(document) {
  if (!document || !Array.isArray(document.blocks)) return document;
  let accentUsed = false;
  const paint = (token) => {
    const color = /ac-yellow/.test(token) ? 'ac-yellow' : /ac-peach/.test(token) ? 'ac-peach' : /ac-brown/.test(token) ? 'ac-brown' : 'ac-green';
    const next = token.replace(/ac-yellow|ac-peach|ac-brown|ac-green/g, color);
    if (color === 'ac-green') return next;
    if (accentUsed) return next.replace(/ac-yellow|ac-peach|ac-brown/, 'ac-green');
    accentUsed = true;
    return next;
  };
  const rawTitle = islandClassToken(document.decor, 'title') || 'ac-title ac-title-ribbon ac-green';
  const decor = paint(rawTitle.replace(/ac-title-layer|ac-title-tab/, 'ac-title-ribbon'));
  let tagBudget = 4;
  let fancyDividers = 0;
  const paperBudgets = { soft: 0, callouts: 0 };
  const blocks = document.blocks.map((block) => {
    if (block.type === 'heading') {
      const shape = Number(block.level) >= 3 ? 'ac-title-tab' : 'ac-title-layer';
      const token = islandClassToken(block.className, 'title') || `ac-title ${shape} ac-green`;
      return { ...block, className: paint(token.replace(/ac-title-ribbon|ac-title-layer|ac-title-tab/, shape)) };
    }
    if (block.type === 'divider') {
      let token = islandClassToken(block.className, 'divider');
      if (/ac-divider-wave|ac-divider-squiggle/.test(token)) {
        fancyDividers += 1;
        if (fancyDividers > 2) token = 'ac-divider ac-divider-thin';
      }
      return { ...block, className: token };
    }
    if (block.type === 'quote' || block.type === 'card' || block.type === 'paragraph' || block.type === 'list') {
      const tags = clampIslandTags(block, tagBudget);
      tagBudget -= tags.length;
      const next = { ...block };
      if (tags.length) next.tags = tags;
      else delete next.tags;
      if (block.type === 'quote') next.className = islandPaperClass(block.className, paperBudgets);
      else if (block.type === 'card') next.className = islandCardClass(block.className, paperBudgets);
      else delete next.className;
      return next;
    }
    const plain = { ...block };
    delete plain.className;
    delete plain.tags;
    return plain;
  });
  return { ...document, decor, blocks };
}

function stripIslandDecor(document) {
  if (!document || !Array.isArray(document.blocks)) return document;
  const blocks = document.blocks.map((block) => {
    const next = { ...block };
    delete next.className;
    delete next.tags;
    return next;
  });
  const next = { ...document, blocks };
  delete next.decor;
  return next;
}

function finishAiResult(result, assignment, source) {
  const next = enforceAssignment(result, assignment);
  if (next?.template?.params?.theme === 'emoji' && next.document) {
    next.document = applyEmojiTheme(next.document);
  }
  if (next?.document) next.document = restoreSourceMedia(next.document, source || '');
  if (next?.template?.params?.theme === 'texture' && next.document) {
    next.document = applyTextureHighlightDensity(next.document, source || '');
  }
  if (next?.document) {
    next.document = next?.template?.params?.theme === 'island'
      ? applyIslandDecor(next.document)
      : stripIslandDecor(next.document);
  }
  return next;
}

function stripCodeFence(text) {
  const trimmed = String(text || '').trim();
  const fenced = trimmed.match(/^```[A-Za-z0-9_-]*[ \t]*\r?\n([\s\S]*?)\r?\n?```[ \t]*$/);
  return fenced ? fenced[1].trim() : trimmed;
}

function parseModelContent(content) {
  if (typeof content !== 'string') return { ok: false };
  const stripped = stripCodeFence(content);
  const candidates = [];
  if (stripped) candidates.push(stripped);
  const start = stripped.indexOf('{');
  const end = stripped.lastIndexOf('}');
  if (start >= 0 && end > start) {
    const sliced = stripped.slice(start, end + 1);
    if (sliced !== stripped) candidates.push(sliced);
  }
  for (const candidate of candidates) {
    try {
      return { ok: true, value: JSON.parse(candidate) };
    } catch {
      /* 围栏或前后说明剥掉后再试下一种 */
    }
  }
  return { ok: false };
}

function classifyOutputFailure(content, finishReason) {
  if (finishReason === 'length') return 'truncated';
  const trimmed = typeof content === 'string' ? content.trim() : '';
  if (!trimmed) return 'empty';
  const fenced = trimmed.startsWith('```');
  const stripped = fenced ? stripCodeFence(trimmed) : trimmed;
  if (!stripped) return 'empty';
  const start = stripped.indexOf('{');
  const end = stripped.lastIndexOf('}');
  const proseAround = start > 0 || (start >= 0 && end >= start && end < stripped.length - 1);
  if (fenced || proseAround) return 'wrapped';
  return 'invalid';
}

function outputFailureError(kind) {
  const table = {
    empty: ['DEEPSEEK_EMPTY_OUTPUT', USER_NETWORK],
    truncated: ['DEEPSEEK_OUTPUT_TRUNCATED', USER_TOO_LONG],
    wrapped: ['DEEPSEEK_OUTPUT_WRAPPED', USER_NETWORK],
    invalid: ['DEEPSEEK_INVALID_OUTPUT', USER_NETWORK],
  };
  const picked = table[kind] || table.invalid;
  return new AppError(picked[0], picked[1], 502);
}

function redactFlat(text) {
  return String(text || '')
    .replace(/\s+/g, ' ')
    .replace(/sk-[A-Za-z0-9_-]+/g, '[redacted]')
    .replace(/Bearer\s+\S+/gi, '[redacted]')
    .trim();
}

function logParseFailure(fields) {
  const flat = redactFlat(fields.content);
  const head = flat.slice(0, OUTPUT_SNIPPET);
  const tail = flat.length > OUTPUT_SNIPPET ? flat.slice(-OUTPUT_SNIPPET) : '';
  const finish = String(fields.finishReason || '').replace(/\s+/g, ' ').slice(0, 32);
  console.warn(
    '[normalize] parse failed'
    + ` attempt=${fields.attempt}`
    + ` len=${typeof fields.content === 'string' ? fields.content.length : 0}`
    + ` finish=${finish}`
    + ` kind=${fields.kind}`
    + ` head=${JSON.stringify(head)}`
    + ` tail=${JSON.stringify(tail)}`
    + ` reasoning=${fields.hasReasoning ? 'yes' : 'no'}`
    + ` retry=${fields.retry}`,
  );
}

async function requestNormalization({ source, apiKey, model, assignment, fetchImpl, timeoutMs, usageChannel }) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  let response;
  try {
    response = await fetchImpl('https://api.deepseek.com/chat/completions', {
      method: 'POST',
      signal: controller.signal,
      headers: {
        'content-type': 'application/json',
        authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.1,
        stream: false,
        // Flash 默认先想再写，想的时间会把网关拖成 504。排版只要 JSON，直接写。
        thinking: { type: 'disabled' },
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: buildNormalizationPrompt(assignment) },
          { role: 'user', content: `${assignmentBrief(assignment)}\n\n${source}` },
        ],
      }),
    });
  } catch (error) {
    await settleModelUsage('normalize', usageChannel, null, false);
    if (error?.name === 'AbortError') {
      throw new AppError('DEEPSEEK_TIMEOUT', USER_TOO_LONG, 503);
    }
    throw new AppError('DEEPSEEK_UNREACHABLE', USER_NETWORK, 502);
  } finally {
    clearTimeout(timeout);
  }

  if (!response.ok) {
    let errorPayload = null;
    let readable = false;
    try {
      errorPayload = await response.json();
      readable = true;
    } catch {
      readable = false;
    }
    await settleModelUsage('normalize', usageChannel, errorPayload, readable);
    const providerStatus = response.status;
    const code = providerStatus === 429 ? 'DEEPSEEK_RATE_LIMITED' : 'DEEPSEEK_REQUEST_FAILED';
    const message = providerStatus === 429 ? USER_BUSY : USER_NETWORK;
    throw new AppError(code, message, providerStatus === 429 ? 429 : 502);
  }

  let payload;
  try {
    payload = await response.json();
  } catch {
    await settleModelUsage('normalize', usageChannel, null, false);
    return {
      failure: { kind: 'invalid', content: '', finishReason: '', hasReasoning: false },
    };
  }
  await settleModelUsage('normalize', usageChannel, payload, true);

  const choice = payload?.choices?.[0];
  const message = choice?.message;
  const content = message?.content;
  const finishReason = typeof choice?.finish_reason === 'string' ? choice.finish_reason : '';
  const parsed = parseModelContent(content);
  if (parsed.ok) return { value: parsed.value };
  const reasoning = message?.reasoning_content;
  return {
    failure: {
      kind: classifyOutputFailure(content, finishReason),
      content: typeof content === 'string' ? content : '',
      finishReason,
      hasReasoning: typeof reasoning === 'string' && reasoning.length > 0,
    },
  };
}

async function normalizeWithDeepSeek(source, apiKey, model = 'deepseek-flash', assignment = { mode: 'choose' }, options = {}) {
  if (!apiKey) {
    throw new AppError('DEEPSEEK_API_KEY_MISSING', USER_NETWORK, 503);
  }

  const fetchImpl = options.fetchImpl || fetch;
  const usageChannel = options.usageChannel === 'mcp' ? 'mcp' : 'studio';
  const attemptCap = options.timeoutMs || NORMALIZE_TIMEOUT_MS;
  const totalBudgetMs = options.totalBudgetMs ?? attemptCap;
  const minRetryMs = options.minRetryMs ?? NORMALIZE_RETRY_MIN_MS;
  const started = Date.now();

  const run = () => {
    const remain = totalBudgetMs - (Date.now() - started);
    const timeoutMs = Math.min(attemptCap, remain);
    if (timeoutMs <= 0) {
      throw new AppError('DEEPSEEK_TIMEOUT', USER_TOO_LONG, 503);
    }
    return requestNormalization({ source, apiKey, model, assignment, fetchImpl, timeoutMs, usageChannel });
  };

  const first = await run();
  if (!first.failure) return finishAiResult(normalizeAiResult(first.value, source), assignment, source);

  const canRetry = totalBudgetMs - (Date.now() - started) >= minRetryMs;
  logParseFailure({ ...first.failure, attempt: 1, retry: canRetry ? 'yes' : 'skipped-budget' });
  if (!canRetry) throw outputFailureError(first.failure.kind);

  const second = await run();
  if (!second.failure) return finishAiResult(normalizeAiResult(second.value, source), assignment, source);
  logParseFailure({ ...second.failure, attempt: 2, retry: 'no' });
  throw outputFailureError(second.failure.kind);
}

export { AppError, normalizeWithDeepSeek, validateRequest };
