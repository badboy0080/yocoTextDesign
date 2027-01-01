/*
 * Yooco 精选主题注册表（主题盖层的单一事实来源）。
 *
 * 每套主题是一组完整的设计变量（配色 / 字号 / 节奏 / 造型）加一份
 * 「文章类型 → 组件配方」。主题只决定参数，具体排版由本项目引擎统一渲染。
 *
 * params 的键必须与 public/app.js 的 TEMPLATE_DEFAULTS 对齐，
 * styleVariant / mutedColor / titleColor / borderColor 是前端专属字段（AI 不下发）。
 * 本文件依赖 app.js 先加载（使用其中的 TEMPLATE_DEFAULTS）。
 */

/* 七类文章类型（AI 判定 articleType，用户也可在面板手动覆盖）。 */
const ARTICLE_TYPES = {
  tutorial: { label: "教程 / 操作指南" },
  checklist: { label: "盘点 / 工具清单" },
  opinion: { label: "观点 / 深度分析" },
  interview: { label: "访谈 / 人物特稿" },
  dataReport: { label: "数据复盘 / 报告" },
  lifestyle: { label: "生活 / 情感随笔" },
  caseStudy: { label: "案例实战 / 复盘" },
};

/* 十六套精选主题。classic 不在这里，沿用旧的 4 方向 11 皮肤体系。 */
const THEMES = {
  // 清氧绿：教程测评，明亮高效，信息密度高
  fresh: {
    label: "清氧绿",
    en: "FRESH",
    primary: "#0a9d75",
    fit: "教程 · 测评 · 清单 · 工具盘点",
    params: {
      styleVariant: "standard",
      textColor: "#374151", accentColor: "#0a9d75",
      highlightColor: "#d6f5ea", highlightTextColor: "#0b5f49",
      cardColor: "#effbf6", quoteColor: "#f4fdf9", cardTitleColor: "#0a9d75",
      pageColor: "#ffffff", linkColor: "#0a9d75",
      codeBackground: "#f3f4f6", codeColor: "#1f2937", dividerColor: "#d1d5db",
      mutedColor: "#9ca3af", titleColor: "#111827", borderColor: "#e5e7eb",
      bodyFont: "system", headingFont: "system", textAlign: "justify",
      fontSize: 14, lineHeight: 1.9, letterSpacing: 0.5, paragraphSpacing: 20,
      headingSize: 26, headingWeight: 850, headingSpacingBefore: 36, headingSpacingAfter: 14,
      headingStyle: "index", cardStyle: "soft", listStyle: "circle",
      highlightStyle: "marker", cardRadius: 20, imageRadius: 12, cardPadding: 20,
      showDivider: true,
    },
    recipe: {
      tutorial: { core: ["steps", "code", "card"], accent: ["quote", "list"] },
      checklist: { core: ["list", "card"], accent: ["stat", "quote"] },
      opinion: { core: ["paragraph", "quote", "card"], accent: ["divider"] },
      interview: { core: ["paragraph", "quote"], accent: ["card", "divider"] },
      dataReport: { core: ["stat", "list"], accent: ["card", "highlight"] },
      lifestyle: { core: ["paragraph", "card"], accent: ["quote"] },
      caseStudy: { core: ["steps", "list"], accent: ["code", "quote"] },
    },
  },

  // 素墨：极简专业，全灰阶，大留白，点睛暖橙走强调色变量
  mono: {
    label: "素墨",
    en: "MONO",
    primary: "#52525b",
    fit: "设计 · 科技评论 · 专业观点",
    params: {
      styleVariant: "standard",
      textColor: "#52525b", accentColor: "#52525b",
      highlightColor: "#f4f4f5", highlightTextColor: "#27272a",
      cardColor: "#fafafa", quoteColor: "#fafafa", cardTitleColor: "#3f3f46",
      pageColor: "#ffffff", linkColor: "#52525b",
      codeBackground: "#f4f4f5", codeColor: "#27272a", dividerColor: "#e4e4e7",
      mutedColor: "#a1a1aa", titleColor: "#27272a", borderColor: "#e4e4e7",
      bodyFont: "system", headingFont: "system", textAlign: "left",
      fontSize: 15, lineHeight: 1.8, letterSpacing: 0.3, paragraphSpacing: 22,
      headingSize: 27, headingWeight: 800, headingSpacingBefore: 56, headingSpacingAfter: 16,
      headingStyle: "line", cardStyle: "outline", listStyle: "dot",
      highlightStyle: "underline", cardRadius: 4, imageRadius: 4, cardPadding: 22,
      showDivider: true,
    },
    recipe: {
      opinion: { core: ["paragraph", "quote"], accent: ["card"] },
      tutorial: { core: ["steps", "code", "list"], accent: ["card"] },
      checklist: { core: ["list", "card"], accent: ["stat"] },
      interview: { core: ["paragraph", "quote"], accent: ["card"] },
      dataReport: { core: ["stat", "list"], accent: ["card"] },
      lifestyle: { core: ["paragraph", "quote"], accent: ["card"] },
      caseStudy: { core: ["steps", "list"], accent: ["quote"] },
    },
  },

  // 静山：东方留白，衬线大字，细线分层，几乎无色块
  serene: {
    label: "静山",
    en: "SERENE",
    primary: "#476055",
    fit: "深度随笔 · 极简生活 · 读书笔记",
    params: {
      styleVariant: "standard",
      textColor: "#4f5550", accentColor: "#476055",
      highlightColor: "#edf2ef", highlightTextColor: "#385045",
      cardColor: "#ffffff", quoteColor: "#ffffff", cardTitleColor: "#476055",
      pageColor: "#ffffff", linkColor: "#476055",
      codeBackground: "#f3f5f3", codeColor: "#3d5046", dividerColor: "#e9eae6",
      mutedColor: "#a3a3a3", titleColor: "#2b2b2b", borderColor: "#e9eae6",
      bodyFont: "system", headingFont: "serif", textAlign: "justify",
      fontSize: 15, lineHeight: 1.92, letterSpacing: 0.3, paragraphSpacing: 26,
      headingSize: 26, headingWeight: 700, headingSpacingBefore: 64, headingSpacingAfter: 32,
      headingStyle: "line", cardStyle: "outline", listStyle: "dot",
      highlightStyle: "underline", cardRadius: 0, imageRadius: 0, cardPadding: 24,
      showDivider: true,
    },
    recipe: {
      opinion: { core: ["paragraph", "quote"], accent: ["card"] },
      lifestyle: { core: ["paragraph"], accent: ["quote"] },
      interview: { core: ["paragraph", "quote"], accent: ["card"] },
      checklist: { core: ["paragraph", "list"], accent: ["card"] },
      dataReport: { core: ["paragraph", "stat"], accent: ["card"] },
      tutorial: { core: ["paragraph", "list", "card"], accent: ["steps"] },
      caseStudy: { core: ["paragraph", "list"], accent: ["quote"] },
    },
  },

  // 票据卡：米白纸张、深色描边、实心投影、虚线装订
  stub: {
    label: "票据卡",
    en: "STUB",
    primary: "#0f9d8a",
    fit: "测评 · 工具对比 · 创意评测",
    params: {
      styleVariant: "standard",
      textColor: "#555555", accentColor: "#0f9d8a",
      highlightColor: "#d6f3ee", highlightTextColor: "#0b5e52",
      cardColor: "#f0faf8", quoteColor: "#fffef9", cardTitleColor: "#26231f",
      pageColor: "#fffef9", linkColor: "#0f9d8a",
      codeBackground: "#f3f4f6", codeColor: "#1f2937", dividerColor: "#a9e3d9",
      mutedColor: "#999999", titleColor: "#26231f", borderColor: "#26231f",
      bodyFont: "system", headingFont: "system", textAlign: "left",
      fontSize: 14, lineHeight: 1.9, letterSpacing: 0.5, paragraphSpacing: 20,
      headingSize: 26, headingWeight: 900, headingSpacingBefore: 36, headingSpacingAfter: 16,
      headingStyle: "block", cardStyle: "outline", listStyle: "circle",
      highlightStyle: "marker", cardRadius: 10, imageRadius: 10, cardPadding: 20,
      showDivider: true,
    },
    recipe: {
      tutorial: { core: ["list", "steps", "card"], accent: ["code", "image"] },
      checklist: { core: ["list", "card"], accent: ["image"] },
      opinion: { core: ["paragraph", "card"], accent: ["list"] },
      interview: { core: ["paragraph", "steps", "card"], accent: ["quote"] },
      dataReport: { core: ["card", "list"], accent: ["code"] },
      lifestyle: { core: ["paragraph", "card"], accent: ["list"] },
      caseStudy: { core: ["steps", "image", "card", "list"], accent: ["quote"] },
    },
  },

  // 手札橙：编辑部内刊，墨黑+橙，统一小圆角，细边框分层
  editorial: {
    label: "手札橙",
    en: "JOURNAL",
    primary: "#1e1f23",
    fit: "内刊手记 · 深度评测 · 案例复盘",
    params: {
      styleVariant: "standard",
      textColor: "#4d4f46", accentColor: "#e07b2c",
      highlightColor: "#e7e8e1", highlightTextColor: "#23251d",
      cardColor: "#eff0ea", quoteColor: "#fdfdf8", cardTitleColor: "#1e1f23",
      pageColor: "#fdfdf8", linkColor: "#b17816",
      codeBackground: "#eeefe9", codeColor: "#23251d", dividerColor: "#bfc1b7",
      mutedColor: "#9ea096", titleColor: "#23251d", borderColor: "#bfc1b7",
      bodyFont: "system", headingFont: "system", textAlign: "left",
      fontSize: 14, lineHeight: 1.9, letterSpacing: 0.3, paragraphSpacing: 20,
      headingSize: 26, headingWeight: 800, headingSpacingBefore: 24, headingSpacingAfter: 14,
      headingStyle: "bar", cardStyle: "border", listStyle: "circle",
      highlightStyle: "underline", cardRadius: 6, imageRadius: 6, cardPadding: 20,
      showDivider: true,
    },
    recipe: {
      tutorial: { core: ["steps", "code", "paragraph", "list"], accent: ["card", "image"] },
      checklist: { core: ["list", "card"], accent: ["image", "stat"] },
      opinion: { core: ["paragraph", "card", "quote"], accent: ["list"] },
      dataReport: { core: ["stat", "card", "list"], accent: ["code"] },
      interview: { core: ["paragraph", "quote", "list"], accent: ["card"] },
      lifestyle: { core: ["paragraph", "card"], accent: ["divider"] },
      caseStudy: { core: ["list", "card"], accent: ["stat", "quote"] },
    },
  },

  // 深空青：夜间炭黑，青绿关键词，黄条黑字亮点。适合 AI 工具评测和科技深度。
  nocturne: {
    label: "深空青",
    en: "NOCTURNE",
    primary: "#3ddc97",
    fit: "AI 工具评测 · 开源解读 · 科技深度",
    params: {
      styleVariant: "deep-night",
      textColor: "#d1d5db", accentColor: "#3ddc97",
      highlightColor: "#f6d35a", highlightTextColor: "#1a1a1a",
      cardColor: "#242424", quoteColor: "#1f1f1f", cardTitleColor: "#3ddc97",
      pageColor: "#1a1a1a", linkColor: "#4fd1c5",
      codeBackground: "#141414", codeColor: "#a7f3d0", dividerColor: "#333333",
      mutedColor: "#9ca3af", titleColor: "#f3f4f6", borderColor: "#333333",
      bodyFont: "system", headingFont: "system", textAlign: "left",
      fontSize: 15, lineHeight: 1.88, letterSpacing: 0.2, paragraphSpacing: 22,
      headingSize: 24, headingWeight: 750, headingSpacingBefore: 40, headingSpacingAfter: 16,
      headingStyle: "index", cardStyle: "soft", listStyle: "circle",
      highlightStyle: "marker", cardRadius: 12, imageRadius: 12, cardPadding: 20,
      showDivider: true,
    },
    recipe: {
      opinion: { core: ["paragraph", "quote", "card"], accent: ["list", "highlight"] },
      tutorial: { core: ["steps", "list", "code"], accent: ["card", "quote"] },
      checklist: { core: ["list", "card"], accent: ["stat"] },
      interview: { core: ["paragraph", "quote"], accent: ["card"] },
      dataReport: { core: ["stat", "list", "card"], accent: ["highlight"] },
      lifestyle: { core: ["paragraph", "card"], accent: ["quote"] },
      caseStudy: { core: ["steps", "list", "card"], accent: ["code", "quote"] },
    },
  },

  // 柠边：奶油纸、亮黄强调、墨黑硬边。适合产品发布、增长笔记和创业复盘。
  citrus: {
    label: "柠边",
    en: "CITRUS",
    primary: "#E8B006",
    fit: "产品发布 · 增长笔记 · 工具安利 · 创业复盘",
    params: {
      styleVariant: "standard",
      textColor: "#3F3F46", accentColor: "#E8B006",
      highlightColor: "#FFE566", highlightTextColor: "#1A1A1A",
      cardColor: "#FFFFFF", quoteColor: "#FFF6D8", cardTitleColor: "#111111",
      pageColor: "#FFFDF5", linkColor: "#E8B006",
      codeBackground: "#F4F4F5", codeColor: "#111111", dividerColor: "#111111",
      mutedColor: "#71717A", titleColor: "#111111", borderColor: "#111111",
      bodyFont: "system", headingFont: "system", textAlign: "left",
      fontSize: 16, lineHeight: 1.75, letterSpacing: 0.5, paragraphSpacing: 12,
      titleSize: 34, headingSize: 22, subheadingSize: 18, minorHeadingSize: 16,
      headingWeight: 900, headingLineHeight: 1.2, headingLetterSpacing: -0.04,
      headingSpacingBefore: 20, headingSpacingAfter: 8,
      headingStyle: "block", cardStyle: "outline", listStyle: "circle",
      highlightStyle: "underline", highlightRadius: 0, highlightPadding: 0,
      cardRadius: 6, imageRadius: 6, cardPadding: 20,
      cardBorderWidth: 2, dividerThickness: 2,
      showDivider: true,
    },
    recipe: {
      tutorial: { core: ["steps", "list", "card"], accent: ["highlight", "code"] },
      checklist: { core: ["list", "card"], accent: ["highlight"] },
      opinion: { core: ["paragraph", "card"], accent: ["list", "highlight"] },
      interview: { core: ["paragraph", "quote", "card"], accent: ["list"] },
      dataReport: { core: ["card", "list"], accent: ["stat", "highlight"] },
      lifestyle: { core: ["paragraph", "card"], accent: ["highlight"] },
      caseStudy: { core: ["steps", "card", "list"], accent: ["highlight", "quote"] },
    },
  },

  // 乐几：奶油纸、紫强调、琥珀高亮、板岩硬边。圆角比柠边大。适合产品介绍和轻松教程。
  playful: {
    label: "乐几",
    en: "PLAYFUL",
    primary: "#8B5CF6",
    fit: "产品介绍 · 活动安利 · 品牌故事 · 轻松教程",
    params: {
      styleVariant: "standard",
      textColor: "#334155", accentColor: "#8B5CF6",
      highlightColor: "#FBBF24", highlightTextColor: "#1E293B",
      cardColor: "#FFFFFF", quoteColor: "#F1F5F9", cardTitleColor: "#8B5CF6",
      pageColor: "#FFFDF5", linkColor: "#8B5CF6",
      codeBackground: "#F1F5F9", codeColor: "#1E293B", dividerColor: "#E2E8F0",
      mutedColor: "#64748B", titleColor: "#1E293B", borderColor: "#1E293B",
      bodyFont: "system", headingFont: "system", textAlign: "left",
      fontSize: 17, lineHeight: 2.05, letterSpacing: 0.2, paragraphSpacing: 32,
      titleSize: 28, headingSize: 20, subheadingSize: 18, minorHeadingSize: 16,
      headingWeight: 800, headingLineHeight: 1.4, headingLetterSpacing: -0.02,
      headingSpacingBefore: 40, headingSpacingAfter: 16,
      headingStyle: "block", cardStyle: "outline", listStyle: "check",
      highlightStyle: "marker", highlightRadius: 12, highlightPadding: 6,
      cardRadius: 16, imageRadius: 16, cardPadding: 20,
      cardBorderWidth: 2,
      showDivider: true,
    },
    recipe: {
      lifestyle: { core: ["paragraph", "card", "highlight"], accent: ["list", "quote"] },
      tutorial: { core: ["paragraph", "list", "card"], accent: ["highlight", "quote"] },
      opinion: { core: ["paragraph", "card", "highlight"], accent: ["list", "quote"] },
      checklist: { core: ["list", "card", "highlight"], accent: ["paragraph"] },
      interview: { core: ["paragraph", "quote", "card"], accent: ["list", "highlight"] },
      dataReport: { core: ["paragraph", "card", "list"], accent: ["highlight"] },
      caseStudy: { core: ["paragraph", "card", "list"], accent: ["highlight", "quote"] },
    },
  },

  // 撕贴：黄纸、绯红强调、暗金点缀、墨黑硬边。适合活动海报和反叛口吻。不要纹理和抖动。
  grunge: {
    label: "撕贴",
    en: "GRUNGE",
    primary: "#DC143C",
    fit: "活动海报感 · 摇滚/独立 · 反叛口吻稿",
    params: {
      styleVariant: "standard",
      textColor: "#1A1A1A", accentColor: "#DC143C",
      highlightColor: "#C5A945", highlightTextColor: "#1A1A1A",
      cardColor: "#F7F2E3", quoteColor: "#E4DCC4", cardTitleColor: "#DC143C",
      pageColor: "#F0EAD6", linkColor: "#DC143C",
      codeBackground: "#E8E0C8", codeColor: "#1A1A1A", dividerColor: "#1A1A1A",
      mutedColor: "#6E6758", titleColor: "#1A1A1A", borderColor: "#1A1A1A",
      bodyFont: "system", headingFont: "system", textAlign: "left",
      fontSize: 16, lineHeight: 1.55, letterSpacing: 0.8, paragraphSpacing: 18,
      titleSize: 36, headingSize: 32, subheadingSize: 26, minorHeadingSize: 22,
      headingWeight: 900, headingLineHeight: 1.15, headingLetterSpacing: -0.06,
      headingSpacingBefore: 28, headingSpacingAfter: 8,
      headingStyle: "block", cardStyle: "outline", listStyle: "circle",
      highlightStyle: "marker", highlightRadius: 2, highlightPadding: 2,
      cardRadius: 3, imageRadius: 3, cardPadding: 20,
      cardBorderWidth: 2, dividerThickness: 2,
      showDivider: true,
    },
    recipe: {
      opinion: { core: ["paragraph", "quote", "card"], accent: ["highlight", "list"] },
      lifestyle: { core: ["paragraph", "card"], accent: ["highlight", "quote"] },
      checklist: { core: ["list", "card"], accent: ["highlight"] },
      tutorial: { core: ["paragraph", "list", "card"], accent: ["highlight"] },
      interview: { core: ["paragraph", "quote"], accent: ["card"] },
      dataReport: { core: ["paragraph", "list", "card"], accent: ["highlight"] },
      caseStudy: { core: ["paragraph", "card", "list"], accent: ["quote"] },
    },
  },

  // 平涂：白底、蓝强调、琥珀高亮、灰底软卡。没有硬边投影。
  flat: {
    label: "平涂",
    en: "FLAT",
    primary: "#3B82F6",
    fit: "产品说明 · SaaS 教程 · 清晰清单",
    params: {
      styleVariant: "standard",
      textColor: "#374151", accentColor: "#3B82F6",
      highlightColor: "#3B82F6", highlightTextColor: "#3B82F6",
      cardColor: "#F3F4F6", quoteColor: "#F3F4F6", cardTitleColor: "#3B82F6",
      pageColor: "#FFFFFF", linkColor: "#3B82F6",
      codeBackground: "#F3F4F6", codeColor: "#111827", dividerColor: "#E5E7EB",
      mutedColor: "#6B7280", titleColor: "#111827", borderColor: "#E5E7EB",
      bodyFont: "system", headingFont: "system", textAlign: "left",
      fontSize: 15, lineHeight: 1.6, letterSpacing: 0, paragraphSpacing: 8,
      titleSize: 24, headingSize: 20, subheadingSize: 18, minorHeadingSize: 16,
      headingWeight: 700, headingLineHeight: 1.45, headingLetterSpacing: 0,
      headingSpacingBefore: 12, headingSpacingAfter: 6,
      headingStyle: "block", cardStyle: "soft", listStyle: "check",
      highlightStyle: "bold", highlightRadius: 0, highlightPadding: 0,
      cardRadius: 8, imageRadius: 8, cardPadding: 20,
      showDivider: true,
    },
    recipe: {
      tutorial: { core: ["steps", "list", "card"], accent: ["paragraph", "highlight"] },
      checklist: { core: ["list", "card"], accent: ["paragraph", "highlight"] },
      opinion: { core: ["paragraph", "list", "card"], accent: ["highlight"] },
      interview: { core: ["paragraph", "quote", "list"], accent: ["card", "highlight"] },
      dataReport: { core: ["list", "card"], accent: ["paragraph", "highlight"] },
      lifestyle: { core: ["paragraph", "list"], accent: ["card", "highlight"] },
      caseStudy: { core: ["list", "card", "paragraph"], accent: ["quote", "highlight"] },
    },
  },

  // 报章：暖灰纸、衬线标题、绯红只做点睛、墨黑硬边。直角。
  newsprint: {
    label: "报章",
    en: "PRESS",
    primary: "#CC0000",
    fit: "深度评论 · 行业快讯 · 权威口吻",
    params: {
      styleVariant: "standard",
      textColor: "#404040", accentColor: "#CC0000",
      highlightColor: "#CC0000", highlightTextColor: "#111111",
      cardColor: "#FFFFFF", quoteColor: "#F5F5F5", cardTitleColor: "#111111",
      pageColor: "#F9F9F7", linkColor: "#CC0000",
      codeBackground: "#F5F5F5", codeColor: "#111111", dividerColor: "#E5E5E0",
      mutedColor: "#737373", titleColor: "#111111", borderColor: "#111111",
      bodyFont: "system", headingFont: "serif", textAlign: "justify",
      fontSize: 15, lineHeight: 2, letterSpacing: 0.3, paragraphSpacing: 28,
      titleSize: 36, headingSize: 30, subheadingSize: 24, minorHeadingSize: 20,
      headingWeight: 700, headingLineHeight: 1.25, headingLetterSpacing: -0.03,
      headingSpacingBefore: 36, headingSpacingAfter: 14,
      headingStyle: "line", cardStyle: "outline", listStyle: "dot",
      highlightStyle: "underline", highlightRadius: 0, highlightPadding: 0,
      cardBorderWidth: 2,
      showDivider: true,
    },
    recipe: {
      opinion: { core: ["paragraph", "quote"], accent: ["list", "card", "highlight"] },
      interview: { core: ["paragraph", "quote", "list"], accent: ["card", "highlight"] },
      checklist: { core: ["list", "paragraph"], accent: ["card", "highlight"] },
      tutorial: { core: ["paragraph", "list"], accent: ["card", "highlight"] },
      dataReport: { core: ["paragraph", "list"], accent: ["quote", "highlight"] },
      lifestyle: { core: ["paragraph", "quote"], accent: ["list", "highlight"] },
      caseStudy: { core: ["paragraph", "list", "quote"], accent: ["card", "highlight"] },
    },
  },

  // 包豪：灰底 #F0F0F0。红 #D02020 做标题块和卡片标题，蓝 #1040C0 做加粗、链接和重点底（白字），黄 #F0C020 只做引导段，黑 #121212 做正文、描边和硬投影。直角，不渐变，不纹理。
  bauhaus: {
    label: "包豪",
    en: "BAUHAUS",
    primary: "#D02020",
    fit: "设计宣言 · 几何海报 · 品牌主张",
    params: {
      styleVariant: "standard",
      textColor: "#121212", accentColor: "#D02020",
      highlightColor: "#1040C0", highlightTextColor: "#FFFFFF",
      cardColor: "#FFFFFF", quoteColor: "#FFFFFF", cardTitleColor: "#D02020",
      pageColor: "#F0F0F0", linkColor: "#1040C0",
      codeBackground: "#FFFFFF", codeColor: "#121212", dividerColor: "#121212",
      mutedColor: "#5C5C5C", titleColor: "#121212", borderColor: "#121212",
      bodyFont: "system", headingFont: "system", textAlign: "left",
      fontSize: 16, lineHeight: 1.45, letterSpacing: -0.2, paragraphSpacing: 22,
      titleSize: 30, headingSize: 26, subheadingSize: 22, minorHeadingSize: 18,
      headingWeight: 900, headingLineHeight: 1.1, headingLetterSpacing: -0.06,
      headingSpacingBefore: 32, headingSpacingAfter: 10,
      headingStyle: "block", cardStyle: "outline", listStyle: "circle",
      highlightStyle: "marker", highlightRadius: 0, highlightPadding: 2,
      cardBorderWidth: 2, dividerThickness: 2,
      showDivider: true,
    },
    recipe: {
      opinion: { core: ["paragraph", "card", "highlight"], accent: ["list"] },
      checklist: { core: ["list", "card"], accent: ["highlight"] },
      tutorial: { core: ["list", "card", "paragraph"], accent: ["highlight"] },
      lifestyle: { core: ["paragraph", "card"], accent: ["highlight"] },
      interview: { core: ["paragraph", "quote", "card"], accent: ["list"] },
      dataReport: { core: ["list", "card"], accent: ["highlight"] },
      caseStudy: { core: ["paragraph", "card", "list"], accent: ["highlight"] },
    },
  },

  // 表情：浅纸色，图标自己说话。不要硬边，不要抢图标的颜色。
  emoji: {
    label: "表情",
    en: "EMOJI",
    primary: "#C4A574",
    fit: "旅行打卡 · 读书笔记 · 生活随笔 · 科普小文",
    params: {
      styleVariant: "standard",
      textColor: "#3E3832", accentColor: "#8C7355",
      highlightColor: "#F3E4C4", highlightTextColor: "#3E3832",
      cardColor: "#F7F1E8", quoteColor: "#F7F1E8", cardTitleColor: "#6E5B45",
      pageColor: "#FBF7F2", linkColor: "#6E5B45",
      codeBackground: "#F4EFE7", codeColor: "#3E3832", dividerColor: "#E6DCCA",
      mutedColor: "#9A9084", titleColor: "#2C2824", borderColor: "#E6DCCA",
      bodyFont: "system", headingFont: "system", textAlign: "left",
      fontSize: 16, lineHeight: 1.85, letterSpacing: 0.4, paragraphSpacing: 20,
      titleSize: 26, headingSize: 22, subheadingSize: 18, minorHeadingSize: 16,
      headingWeight: 700, headingLineHeight: 1.45, headingLetterSpacing: 0,
      headingSpacingBefore: 28, headingSpacingAfter: 10,
      headingStyle: "line", cardStyle: "soft", listStyle: "dot",
      highlightStyle: "marker", highlightRadius: 3, highlightPadding: 2,
      cardRadius: 12, imageRadius: 10, cardPadding: 18,
      showDivider: true,
    },
    recipe: {
      lifestyle: { core: ["paragraph", "list"], accent: ["divider", "quote", "highlight"] },
      tutorial: { core: ["list", "paragraph"], accent: ["divider", "highlight"] },
      checklist: { core: ["list", "card"], accent: ["paragraph", "highlight"] },
      opinion: { core: ["paragraph", "quote"], accent: ["list", "divider", "highlight"] },
      interview: { core: ["paragraph", "quote"], accent: ["list", "highlight"] },
      dataReport: { core: ["paragraph", "list"], accent: ["card", "highlight"] },
      caseStudy: { core: ["list", "paragraph"], accent: ["quote", "highlight"] },
    },
  },

  /*
   * 质感：对照 lqshow/wechat-article-skills（MIT，Copyright (c) 2026 林月半子）
   * skills/wechat-article-layout/scripts/layout.py 的风格 neo、配色 forest（松柏金）。
   * 提交 b00a018c439e4cff1b9668de1078169eb8186a7b。
   * 这里不搬脚本，只按公开数值在 Yooco 自己的渲染里重画。
   * 不画动画横幅，不画互动 SVG。英文副标没有原文就不显示。
   * main #184731 / soft #F5F8F6 / tint #E0EAE2 / line #CAAD71 / mark #F3E0B0
   * 正文 #3F3F46，标题字 #111827。
   */
  texture: {
    label: "质感",
    en: "TEXTURE",
    primary: "#184731",
    fit: "设计感笔记 · 工具方法 · 金句评论",
    params: {
      styleVariant: "standard",
      textColor: "#3F3F46", accentColor: "#184731",
      highlightColor: "#184731", highlightTextColor: "#FFFFFF",
      cardColor: "#F5F8F6", quoteColor: "#F5F8F6", cardTitleColor: "#184731",
      pageColor: "#FFFFFF", linkColor: "#184731",
      codeBackground: "#F5F8F6", codeColor: "#184731", dividerColor: "#184731",
      mutedColor: "#94A3B8", titleColor: "#111827", borderColor: "#E0EAE2",
      bodyFont: "system", headingFont: "system", textAlign: "justify",
      fontSize: 16, lineHeight: 1.9, letterSpacing: 0.5, paragraphSpacing: 22,
      titleSize: 26, headingSize: 23, subheadingSize: 18, minorHeadingSize: 16,
      headingWeight: 900, headingLineHeight: 1.4, headingLetterSpacing: 0,
      headingSpacingBefore: 56, headingSpacingAfter: 30,
      headingStyle: "line", cardStyle: "soft", listStyle: "dot",
      highlightStyle: "background", highlightRadius: 3, highlightPadding: 6,
      cardRadius: 22, imageRadius: 14, cardPadding: 28,
      showDivider: true,
    },
    recipe: {
      opinion: { core: ["paragraph", "quote"], accent: ["divider", "highlight"] },
      tutorial: { core: ["heading", "paragraph", "list"], accent: ["quote", "divider"] },
      checklist: { core: ["list", "paragraph"], accent: ["quote", "highlight"] },
      interview: { core: ["paragraph", "quote"], accent: ["divider"] },
      dataReport: { core: ["paragraph", "list"], accent: ["quote", "highlight"] },
      lifestyle: { core: ["paragraph", "quote"], accent: ["divider"] },
      caseStudy: { core: ["paragraph", "quote", "list"], accent: ["divider"] },
    },
  },

  /*
   * 动森：配色、圆角和阴影对照 guokaigdg/animal-island-ui（MIT）。
   * Copyright (c) 2026 guokaigdg
   * https://github.com/guokaigdg/animal-island-ui/blob/main/LICENSE
   * 只取令牌，不装组件库，不搬 Nunito。公众号复制稿用系统中文字体栈，样式写成内联。
   * primary #19c8b9 / text #794f27 / secondary #9f927d
   * 库里的纸是 #f8f8f0。文章纸面改成 #ffffff。引用仍是 #f8f8f0，要点卡仍是 #f0e8d8。
   * 标签另有浅底和虚线。一篇最多一张浅色纸，提醒是静止色条。分隔线另有一条更淡的虚线。
   * border #e8e2d6 / warning #f5c31c / radius 24 / shadow rgba(61, 52, 40, 0.1)
   * 纸色固定纯白，不跟网站日夜外壳变，也不铺炭黑。
   */
  island: {
    label: "动森",
    en: "ISLAND",
    primary: "#19c8b9",
    fit: "生活随笔 · 旅行手记 · 轻松分享",
    params: {
      styleVariant: "standard",
      textColor: "#794f27", accentColor: "#19c8b9",
      highlightColor: "#f5c31c", highlightTextColor: "#794f27",
      cardColor: "#f0e8d8", quoteColor: "#f8f8f0", cardTitleColor: "#794f27",
      pageColor: "#ffffff", linkColor: "#50b9ab",
      codeBackground: "#f0e8d8", codeColor: "#794f27", dividerColor: "#dcd8d1",
      mutedColor: "#9f927d", titleColor: "#794f27", borderColor: "#e8e2d6",
      bodyFont: "system", headingFont: "system", textAlign: "left",
      fontSize: 16, lineHeight: 1.75, letterSpacing: 0.3, paragraphSpacing: 20,
      titleSize: 28, headingSize: 22, subheadingSize: 18, minorHeadingSize: 16,
      headingWeight: 800, headingLineHeight: 1.45, headingLetterSpacing: 0,
      headingSpacingBefore: 28, headingSpacingAfter: 12,
      headingStyle: "line", cardStyle: "soft", listStyle: "dot",
      highlightStyle: "marker", highlightRadius: 12, highlightPadding: 8,
      cardRadius: 24, imageRadius: 18, cardPadding: 20,
      cardBorderWidth: 2,
      showDivider: true,
    },
    recipe: {
      lifestyle: { core: ["paragraph", "quote"], accent: ["card", "highlight"] },
      tutorial: { core: ["paragraph", "list"], accent: ["card", "highlight"] },
      checklist: { core: ["list", "card"], accent: ["paragraph", "highlight"] },
      opinion: { core: ["paragraph", "quote"], accent: ["card", "highlight"] },
      interview: { core: ["paragraph", "quote"], accent: ["list"] },
      dataReport: { core: ["paragraph", "list"], accent: ["card", "highlight"] },
      caseStudy: { core: ["paragraph", "list"], accent: ["quote", "highlight"] },
    },
  },

  // 商业：深灰底、浅灰正文、亮橙加粗小节标题。图注小号灰色、靠左。适合商业评论、产品评测、行业观察。
  business: {
    label: "商业",
    en: "BUSINESS",
    primary: "#fe4706",
    fit: "商业评论 · 产品评测 · 行业观察",
    params: {
      styleVariant: "standard",
      textColor: "#989898", accentColor: "#fe4706",
      highlightColor: "#3a241c", highlightTextColor: "#fe4706",
      cardColor: "#222222", quoteColor: "#1f1f1f", cardTitleColor: "#fe4706",
      pageColor: "#191919", linkColor: "#fe4706",
      codeBackground: "#141414", codeColor: "#d4d4d4", dividerColor: "#333333",
      mutedColor: "#989898", titleColor: "#fe4706", borderColor: "#333333",
      bodyFont: "system", headingFont: "system", textAlign: "left",
      fontSize: 16, lineHeight: 1.9, letterSpacing: 0.2, paragraphSpacing: 28,
      titleSize: 28, headingSize: 26, subheadingSize: 22, minorHeadingSize: 18,
      headingWeight: 800, headingLineHeight: 1.4, headingLetterSpacing: 0,
      headingSpacingBefore: 42, headingSpacingAfter: 16,
      headingStyle: "line", cardStyle: "soft", listStyle: "dot",
      highlightStyle: "underline", cardRadius: 12, imageRadius: 14, cardPadding: 20,
      captionSize: 12,
      showDivider: true,
    },
    recipe: {
      opinion: { core: ["paragraph", "quote"], accent: ["card", "highlight"] },
      tutorial: { core: ["paragraph", "list"], accent: ["card", "quote"] },
      checklist: { core: ["list", "card"], accent: ["paragraph"] },
      interview: { core: ["paragraph", "quote"], accent: ["card"] },
      dataReport: { core: ["paragraph", "list"], accent: ["stat", "card"] },
      lifestyle: { core: ["paragraph", "quote"], accent: ["card"] },
      caseStudy: { core: ["paragraph", "list", "card"], accent: ["quote"] },
    },
  },
};

const THEME_ORDER = ["fresh", "mono", "serene", "stub", "editorial", "nocturne", "citrus", "playful", "grunge", "flat", "newsprint", "bauhaus", "emoji", "texture", "island", "business"];
const THEME_IDS = THEME_ORDER.concat(["classic"]);
const ARTICLE_TYPE_IDS = Object.keys(ARTICLE_TYPES);

/* 主题态：在通用默认值上铺整套主题参数；theme 字段记录当前盖层。 */
function themeTextAlign(value) {
  if (value === "start") return "left";
  if (value === "end") return "right";
  if (value === "left" || value === "right" || value === "center" || value === "justify") return value;
  return "left";
}

function buildThemeState(themeId) {
  const theme = THEMES[themeId];
  if (!theme) return null;
  return { ...TEMPLATE_DEFAULTS, ...theme.params, textAlign: themeTextAlign(theme.params.textAlign), theme: themeId, articleType: "auto" };
}
