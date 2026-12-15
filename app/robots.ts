// robots.txt：允许搜索引擎抓取全站，指向动态 sitemap。
// 域名取后台 SEO 设置；后台填了正式域名后这里自动更新。
import type { MetadataRoute } from "next";
import { getSeoSettings, getSiteOrigin } from "@/lib/seo";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const seo = await getSeoSettings();
  const origin = getSiteOrigin(seo);
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/"],
    },
    sitemap: `${origin}/sitemap.xml`,
  };
}
