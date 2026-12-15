/**
 * Google Analytics 4 统计代码（可选）。
 * gaId 来自 WP 后台 SEO 设置，留空则不注入，不产生任何外部请求。
 * 用原生 script + dangerouslySetInnerHTML，与 JsGate / FaqSchema 同一模式，
 * 避免 next/script 在 Turbopack 开发模式下的渲染报错。
 */
export function Analytics({ gaId }: { gaId: string }) {
  if (!gaId || !/^G-[A-Z0-9]+$/i.test(gaId)) return null;
  const inline = `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${gaId}');`;
  return (
    <>
      <script async src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`} />
      <script dangerouslySetInnerHTML={{ __html: inline }} />
    </>
  );
}
