import type { Metadata } from "next";
import { SITE_CONFIG } from "@/lib/site-config";

/** 搜索标题和说明。标题保留可搜的排版词；说明只讲这个网站是什么工具。 */
export const HOME_TITLE = "公众号排版 · AI 文章排版 | Yooco";
export const HOME_DESCRIPTION =
  "Yooco 是公众号排版工具：粘贴或上传文章，一键优化排版、换主题，复制到微信公众号就能发。免费试用。";

export const WORKS_TITLE = "微信文章排版模板 | Yooco";
export const WORKS_DESCRIPTION =
  "给要发微信文章的人：Yooco 精品模板页集中看微信文章排版模板，点开预览，做同款后去独立工作台继续改。";

export const FAQ_TITLE = "公众号排版工具常见问题 | Yooco";
export const FAQ_DESCRIPTION =
  "用 Yooco 这款公众号排版工具前，先看试用积分、验证码和邀请：登录后复制邀请码发给朋友，注册成功双方各 +5 积分。";

export const LANDING_PATH = "/gongzhonghao-paiban";
export const LANDING_TITLE = "公众号排版工具怎么用？粘贴原文一键优化｜Yooco";
export const LANDING_DESCRIPTION =
  "Yooco 是公众号排版工具：粘贴或上传文章，点「优化排版」、换主题，复制到微信公众号就能发。免费试用。适合写完正文、不想手工调格式的人。";

/** 允许搜索引擎收录的公开页。后台、统计和接口不放进来。 */
export const INDEXABLE_PATHS = ["/", LANDING_PATH, "/works", "/faq", "/changelog", "/mcp-guide", "/studio.html", "/login", "/register"] as const;

/** robots.txt 里明确不抓的路径。订阅页会跳回首页，不在这里挡。 */
export const ROBOTS_DISALLOW = ["/admin", "/metrics", "/api/"] as const;

export function absoluteUrl(path: string) {
  if (path === "/") return SITE_CONFIG.siteUrl;
  return `${SITE_CONFIG.siteUrl}${path}`;
}

export const homeMetadata: Metadata = {
  title: { absolute: HOME_TITLE },
  description: HOME_DESCRIPTION,
  alternates: { canonical: absoluteUrl("/") },
  openGraph: {
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    url: absoluteUrl("/"),
    siteName: "Yooco",
    locale: "zh_CN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
  },
};

/** 首页给搜索引擎的软件说明。没有单独的分享图，不编图片地址。 */
export const homeJsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "Yooco",
  description: HOME_DESCRIPTION,
  url: SITE_CONFIG.siteUrl,
  applicationCategory: "BusinessApplication",
  operatingSystem: "Web",
};

export const worksMetadata: Metadata = {
  title: { absolute: WORKS_TITLE },
  description: WORKS_DESCRIPTION,
  alternates: { canonical: absoluteUrl("/works") },
};

export const faqMetadata: Metadata = {
  title: { absolute: FAQ_TITLE },
  description: FAQ_DESCRIPTION,
  alternates: { canonical: absoluteUrl("/faq") },
};

export const landingMetadata: Metadata = {
  title: { absolute: LANDING_TITLE },
  description: LANDING_DESCRIPTION,
  alternates: { canonical: absoluteUrl(LANDING_PATH) },
  robots: { index: true, follow: true },
};
