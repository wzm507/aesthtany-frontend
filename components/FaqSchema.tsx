/**
 * FAQPage 结构化数据（JSON-LD）。
 * 让 Google 等搜索引擎识别首页问答的语义，用于富媒体摘要 / AI 搜索引用。
 * 用 type="application/ld+json" 的数据脚本（非可执行 JS），符合 Next.js 官方 JSON-LD 注入方式，
 * 不会触发 Turbopack 对「组件内渲染 script 标签」的报错。
 * 内容与页面可见的 FAQ 完全同源（来自 WP 后台 faq_items），保证结构化数据与展示一致。
 */
export function FaqSchema({ items }: { items: string[][] }) {
  const mainEntity = items
    .filter(([q, a]) => q && a)
    .map(([q, a]) => ({
      "@type": "Question",
      name: q,
      acceptedAnswer: { "@type": "Answer", text: a },
    }));

  if (mainEntity.length === 0) return null;

  const json = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity,
  }).replace(/</g, "\\u003c");

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: json }}
    />
  );
}
