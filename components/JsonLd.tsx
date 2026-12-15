/**
 * 结构化数据（JSON-LD）集合。
 * 与 FaqSchema 同一套安全注入方式：type="application/ld+json" 数据脚本，
 * 用 dangerouslySetInnerHTML 避免 Turbopack 对「组件内 script 标签」的报错。
 * 所有内容来自 WordPress 后台，保证结构化数据与页面可见内容同源。
 */

import type { SeoSettings } from "@/lib/seo";
import { getSiteOrigin } from "@/lib/seo";

function JsonLd({ data }: { data: Record<string, unknown> | Record<string, unknown>[] }) {
  const json = JSON.stringify(data).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}

/** 全站：Organization（放 layout）+ WebSite */
export function OrgSchema({ seo }: { seo: SeoSettings }) {
  const origin = getSiteOrigin(seo);
  const org: Record<string, unknown> = {
    "@type": "Organization",
    "@id": `${origin}/#organization`,
    name: seo.org_legal_name || "AESTHTANY",
    url: origin,
  };
  if (seo.org_logo) org.logo = seo.org_logo;
  if (seo.org_email) {
    org.email = seo.org_email;
    org.contactPoint = {
      "@type": "ContactPoint",
      contactType: "sales",
      email: seo.org_email,
      availableLanguage: ["English"],
    };
  }
  const website: Record<string, unknown> = {
    "@type": "WebSite",
    "@id": `${origin}/#website`,
    url: origin,
    name: seo.site_name || "AESTHTANY",
    publisher: { "@id": `${origin}/#organization` },
    inLanguage: "en",
  };
  return <JsonLd data={{ "@context": "https://schema.org", "@graph": [org, website] }} />;
}

/** 面包屑：items = [[名称, 路径], ...]，最后一项为当前页 */
export function BreadcrumbSchema({ items, origin }: { items: [string, string][]; origin: string }) {
  const itemList = items.map(([name, path], i) => ({
    "@type": "ListItem",
    position: i + 1,
    name,
    item: path.startsWith("http") ? path : `${origin}${path.startsWith("/") ? "" : "/"}${path}`,
  }));
  return (
    <JsonLd data={{ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: itemList }} />
  );
}

/** 产品详情页：Product 结构化数据（批发站，刻意不放 price/offer） */
export function ProductSchema({
  seo, name, description, image, sku, category,
}: {
  seo: SeoSettings;
  name: string;
  description: string;
  image?: string;
  sku: string;
  category: string;
}) {
  const origin = getSiteOrigin(seo);
  const product: Record<string, unknown> = {
    "@type": "Product",
    "@id": `${origin}/#product-${sku}`,
    name,
    description,
    sku,
    category,
    brand: { "@type": "Brand", name: "AESTHTANY" },
    publisher: { "@id": `${origin}/#organization` },
    audience: { "@type": "BusinessAudience", audienceType: "Wholesale buyers, importers and retail partners" },
  };
  if (image) product.image = image;
  return <JsonLd data={{ "@context": "https://schema.org", ...product }} />;
}

/** 博客文章：BlogPosting */
export function ArticleSchema({
  seo, headline, description, image, datePublished, path,
}: {
  seo: SeoSettings;
  headline: string;
  description: string;
  image?: string;
  datePublished: string;
  path: string;
}) {
  const origin = getSiteOrigin(seo);
  const article: Record<string, unknown> = {
    "@type": "BlogPosting",
    "@id": `${origin}${path}#article`,
    headline,
    description,
    datePublished,
    inLanguage: "en",
    mainEntityOfPage: `${origin}${path}`,
    author: { "@id": `${origin}/#organization` },
    publisher: { "@id": `${origin}/#organization` },
  };
  if (image) article.image = image;
  return <JsonLd data={{ "@context": "https://schema.org", ...article }} />;
}
