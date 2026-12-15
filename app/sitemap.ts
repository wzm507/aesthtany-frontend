// 动态站点地图：从 WordPress 读取页面、产品、文章，全部后台可改、自动同步。
// Next.js App Router 特殊文件，输出 /sitemap.xml。域名取后台 SEO 设置。
import type { MetadataRoute } from "next";
import {
  getWpPages, getProductsFromWP, getPostsFromWP,
} from "@/lib/wp";
import { getSeoSettings, getSiteOrigin } from "@/lib/seo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const seo = await getSeoSettings();
  const origin = getSiteOrigin(seo);

  // 任一数据源失败都不应让整个 sitemap 挂掉：各自兜底为空
  const [pages, products, posts] = await Promise.all([
    getWpPages().catch(() => []),
    getProductsFromWP().catch(() => []),
    getPostsFromWP(100).catch(() => []),
  ]);

  const home: MetadataRoute.Sitemap[number] = {
    url: origin || "/",
    lastModified: new Date(),
    changeFrequency: "weekly",
    priority: 1,
  };

  // 主导航内页：用 WP 页面 slug，排除首页占位
  const pageUrls: MetadataRoute.Sitemap = pages
    .filter((p) => p.slug && p.slug !== "home")
    .map((p) => ({
      url: `${origin}/${p.slug}`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.8,
    }));

  // 产品详情页：批发目录页较多，优先级略低
  const productUrls: MetadataRoute.Sitemap = products
    .filter((p) => p.slug)
    .map((p) => ({
      url: `${origin}/product/${p.slug}`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.6,
    }));

  // 博客文章
  const postUrls: MetadataRoute.Sitemap = posts
    .filter((p) => p.slug)
    .map((p) => ({
      url: `${origin}/blog/${p.slug}`,
      lastModified: p.date ? new Date(p.date) : new Date(),
      changeFrequency: "yearly" as const,
      priority: 0.5,
    }));

  return [home, ...pageUrls, ...productUrls, ...postUrls];
}
