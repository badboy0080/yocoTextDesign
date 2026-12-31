/**
 * MCP 列主题用的标识和显示名。
 * 十六套跟 public/themes.js 的 THEME_ORDER 一致。classic 是旧气质，工作台仍能选。
 */
export const MCP_THEMES = [
  { id: "fresh", label: "清氧绿", fit: "教程 · 测评 · 清单 · 工具盘点" },
  { id: "mono", label: "素墨", fit: "设计 · 科技评论 · 克制专业" },
  { id: "serene", label: "静山", fit: "随笔 · 冥想 · 读书笔记" },
  { id: "stub", label: "票据卡", fit: "工具对比 · 轻松测评" },
  { id: "editorial", label: "手札橙", fit: "内刊 · 案例复盘 · 说明文档" },
  { id: "nocturne", label: "深空青", fit: "AI 工具评测 · 开源解读 · 科技深度" },
  { id: "citrus", label: "柠边", fit: "产品发布 · 增长笔记 · 工具安利 · 创业复盘" },
  { id: "playful", label: "乐几", fit: "产品介绍 · 活动安利 · 品牌故事 · 轻松教程" },
  { id: "grunge", label: "撕贴", fit: "活动海报 · 摇滚独立 · 反叛口吻" },
  { id: "flat", label: "平涂", fit: "产品说明 · SaaS 教程 · 清晰清单" },
  { id: "newsprint", label: "报章", fit: "深度评论 · 行业快讯 · 权威口吻" },
  { id: "bauhaus", label: "包豪", fit: "设计宣言 · 几何海报 · 品牌主张" },
  { id: "emoji", label: "表情", fit: "旅行打卡 · 读书笔记 · 生活随笔 · 科普小文" },
  { id: "texture", label: "质感", fit: "设计感笔记 · 工具方法 · 金句评论" },
  { id: "island", label: "动森", fit: "生活随笔 · 旅行手记 · 轻松分享" },
  { id: "business", label: "商业", fit: "商业评论 · 产品评测 · 行业观察" },
  { id: "classic", label: "经典", fit: "旧的气质和皮肤。拿不准可以不填主题，让服务自己选。" },
];

export const THEME_IDS = MCP_THEMES.map((theme) => theme.id);
