import type { NextConfig } from "next";

// WP 源站 origin：本地用 http://localhost:8081，正式部署由 NEXT_PUBLIC_WP_API 推导。
// 图片统一走同源相对路径 /wp-content/...，由服务端代理到源站，
// 这样外部隧道/正式域名访问时图片不会被浏览器解析成「访客本机的 localhost:8081」。
const wpApi = process.env.NEXT_PUBLIC_WP_API || "http://localhost:8081/wp-json";
const wpOrigin = wpApi.replace(/\/wp-json\/?$/, "");

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // 同源图片代理：/wp-content/* → WP 源站。穿透/正式域名访问时图片随同源域名走，不再裂图。
  async rewrites() {
    return [
      { source: "/wp-content/:path*", destination: `${wpOrigin}/wp-content/:path*` },
    ];
  },
};

export default nextConfig;
