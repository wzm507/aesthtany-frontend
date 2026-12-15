// SEO 数据层：所有字段来自 WordPress 后台（/aesthtany/v1/seo 与各页面 acf）
// 后台改完前端刷新即生效；域名未填时用环境变量或当前访问域名兜底。

import { cache } from "react";
import type { Metadata } from "next";
import { WP_API, toMediaPath } from "./wp";

export interface SeoSettings {
  site_url: string;
  site_name: string;
  home_title: string;
  home_desc: string;
  default_og_image: string;
  org_legal_name: string;
  org_email: string;
  org_logo: string;
  twitter_handle: string;
  ga_id: string;
}

const FALLBACK: SeoSettings = {
  site_url: "",
  site_name: "AESTHTANY",
  home_title: "AESTHTANY | Skincare Wholesale for Global Partners",
  home_desc:
    "Wholesale botanical skincare direct from the source. Face masks, serums, creams, body wash and more — documented quality, low trial MOQs and full partner support.",
  default_og_image: "",
  org_legal_name: "AESTHTANY",
  org_email: "",
  org_logo: "",
  twitter_handle: "",
  ga_id: "",
};

// React cache：同一次渲染里 layout 与 page 都读取时只请求一次 WP
export const getSeoSettings = cache(async (): Promise<SeoSettings> => {
  try {
    const res = await fetch(`${WP_API}/aesthtany/v1/seo`, { cache: "no-store" });
    if (!res.ok) return FALLBACK;
    const data = (await res.json()) as Partial<SeoSettings>;
    // 图片字段转同源相对路径，交给 metadataBase / getSiteOrigin 拼绝对地址
    return {
      ...FALLBACK,
      ...data,
      default_og_image: toMediaPath(data.default_og_image) || FALLBACK.default_og_image,
      org_logo: toMediaPath(data.org_logo) || FALLBACK.org_logo,
    };
  } catch {
    return FALLBACK;
  }
});

/** metadataBase：后台正式域名优先，其次环境变量，最后本地兜底 */
export function getMetadataBase(seo: SeoSettings): URL {
  const raw = seo.site_url || process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  try {
    return new URL(raw);
  } catch {
    return new URL("http://localhost:3000");
  }
}

/** sitemap / robots 用的站点绝对地址（无尾斜杠） */
export function getSiteOrigin(seo: SeoSettings): string {
  return getMetadataBase(seo).origin;
}

interface SeoMetaInput {
  seo: SeoSettings;
  title: string;
  description: string;
  /** 页面路径，以 / 开头；canonical 与 og:url 用它拼成绝对地址 */
  path: string;
  /** 社交分享图；留空用后台默认分享图 */
  image?: string;
  type?: "website" | "article";
  publishedTime?: string;
  noindex?: boolean;
  /** 标题已是完整版（含品牌名）时设为 true，避免被 layout 的 title template 重复拼接 */
  absolute?: boolean;
}

/** 统一的 metadata 构造器：canonical + OG + Twitter + robots 一次配齐 */
export function buildSeoMetadata({
  seo, title, description, path, image, type = "website", publishedTime, noindex = false, absolute = false,
}: SeoMetaInput): Metadata {
  const base = getMetadataBase(seo);
  const ogImage = image || seo.default_og_image || "";
  const images = ogImage ? [{ url: ogImage, width: 1200, height: 630, alt: title }] : undefined;
  const twitterSite = seo.twitter_handle
    ? (seo.twitter_handle.startsWith("@") ? seo.twitter_handle : `@${seo.twitter_handle}`)
    : undefined;

  return {
    metadataBase: base,
    title: absolute ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    robots: noindex
      ? { index: false, follow: false }
      : { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
    openGraph: {
      type,
      title,
      description,
      url: path,
      siteName: seo.site_name || "AESTHTANY",
      locale: "en_US",
      ...(images ? { images } : {}),
      ...(publishedTime ? { publishedTime } : {}),
    },
    twitter: {
      card: images ? "summary_large_image" : "summary",
      title,
      description,
      ...(images ? { images: images.map((i) => i.url) } : {}),
      ...(twitterSite ? { site: twitterSite } : {}),
    },
  };
}
