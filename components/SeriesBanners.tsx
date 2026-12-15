"use client";

import type { SeriesBanner } from "@/lib/wp";
import { Reveal } from "@/components/Reveal";

/**
 * 首屏下方的产品系列推广横幅（对标 SADOER 首页 banner 下四张系列图）。
 * 图文分层：图片铺底，左侧渐变遮罩上叠系列标题 + 卖点 + 按钮。
 * 文案与图片全部来自 WP 后台「网站内容 → 产品系列横幅」，可增删、可排序。
 * 每张滚动进入视口时淡入上移，交错出现。
 */
export function SeriesBanners({ items }: { items: SeriesBanner[] }) {
  if (!items.length) return null;

  return (
    <section className="series-banners" aria-label="Product collections">
      {items.map((b, i) => {
        if (!b.title && !b.image) return null;
        const inner = (
          <>
            {b.image ? (
              <img
                src={b.image}
                alt={b.title}
                className="sb-img"
                loading={i < 2 ? "eager" : "lazy"}
              />
            ) : null}
            <span className="sb-veil" aria-hidden="true" />
            <div className="sb-copy">
              <span className="sb-index">{String(i + 1).padStart(2, "0")} / COLLECTION</span>
              {b.title ? <h3 className="sb-title">{b.title}</h3> : null}
              {b.sub ? <p className="sb-sub">{b.sub}</p> : null}
              {b.cta ? (
                <span className="sb-btn">
                  {b.cta}
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
              ) : null}
            </div>
          </>
        );
        const cls = `sb-item ${b.href ? "sb-link" : ""} ${b.side === "right" ? "sb-right" : ""}`;
        const node = b.href ? (
          <a href={b.href} className={cls}>
            {inner}
          </a>
        ) : (
          <div className={cls}>
            {inner}
          </div>
        );
        return (
          <Reveal key={b.href || b.title || i} delay={i * 90}>
            {node}
          </Reveal>
        );
      })}
    </section>
  );
}
