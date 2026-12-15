import type { Metadata } from "next";
import { DM_Sans, Fraunces } from "next/font/google";
import { JsGate } from "@/components/JsGate";
import { Analytics } from "@/components/Analytics";
import { OrgSchema } from "@/components/JsonLd";
import { getSeoSettings } from "@/lib/seo";
import "./globals.css";

// 标题字体 Fraunces（温和衬线，用于 section 标题，避开默认 Georgia 大标题的俗套）
const heading = Fraunces({
  subsets: ["latin"],
  variable: "--font-heading",
  display: "swap",
  weight: ["400", "500", "600"],
});

// 正文字体 DM Sans（几何无衬线，清晰专业，适合 B2B 目录）
const body = DM_Sans({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
  weight: ["400", "500", "600"],
});

// 全站默认 metadata 从 WP SEO 设置读取；各页面 generateMetadata 会覆盖 title/description/canonical。
// 关键词已移除「private label / OEM」等与自有品牌批发定位冲突的词。
export async function generateMetadata(): Promise<Metadata> {
  const seo = await getSeoSettings();
  return {
    metadataBase: (() => {
      try { return new URL(seo.site_url || process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"); }
      catch { return new URL("http://localhost:3000"); }
    })(),
    title: { default: seo.home_title, template: `%s | ${seo.site_name || "AESTHTANY"}` },
    description: seo.home_desc,
    applicationName: seo.site_name || "AESTHTANY",
    keywords: [
      "skincare wholesale",
      "botanical skincare distributor",
      "wholesale face masks",
      "copper peptide cream wholesale",
      "PDRN serum distributor",
      "skincare supplier for retailers",
    ],
    robots: { index: true, follow: true },
  };
}

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const seo = await getSeoSettings();
  return (
    <html lang="en" className={`${heading.variable} ${body.variable}`} suppressHydrationWarning>
      <body>
        <OrgSchema seo={seo} />
        <Analytics gaId={seo.ga_id} />
        {/* 标记 JS 可用：滚动动效只在有 JS 时隐藏元素（无 JS 时内容照常显示）。
            用客户端组件在 effect 里加类，避免 script 标签触发 Next15/Turbopack 的开发报错。 */}
        <JsGate />
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-[100] focus:bg-green focus:text-white focus:px-4 focus:py-2 focus:rounded"
        >
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
