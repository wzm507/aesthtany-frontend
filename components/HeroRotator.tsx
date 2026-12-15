"use client";

import { useEffect, useState } from "react";
import { ProductArt } from "./ProductArt";
import type { Product } from "@/lib/products";

/**
 * 首页 banner 右侧主推产品轮播。
 * 每 intervalMs 自动切换一组（两张卡），打开页面即开始，无需手动触发。
 * 保留圆点手动切换；尊重 prefers-reduced-motion（系统减少动效偏好）。
 */
export function HeroRotator({
  products,
  intervalMs = 5000,
  card1Title, card1Sub,
}: {
  products: Product[];
  intervalMs?: number;
  card1Title?: string;
  card1Sub?: string;
}) {
  // 每两张一组；产品不足时用静态兜底已保证至少 2 个
  const groups: Product[][] = [];
  for (let i = 0; i < products.length; i += 2) groups.push(products.slice(i, i + 2));
  const groupCount = Math.max(1, groups.length);

  const [index, setIndex] = useState(0);
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduceMotion(mq.matches);
    const onChange = () => setReduceMotion(mq.matches);
    mq.addEventListener?.("change", onChange);
    return () => mq.removeEventListener?.("change", onChange);
  }, []);

  useEffect(() => {
    if (reduceMotion || groupCount <= 1) return;
    const id = window.setInterval(() => {
      setIndex((i) => (i + 1) % groupCount);
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [reduceMotion, groupCount, intervalMs]);

  const current = groups[index % groupCount] || [];
  const showControls = groupCount > 1;

  return (
    <div className="panel relative !py-8">
      <div className="flex justify-center gap-4" aria-live="off">
        {current.map((p, i) => (
          <a
            key={`${index}-${p.id}-${i}`}
            href={`/product/${p.slug || p.id}`}
            className={`w-[170px] rounded-xl bg-white p-4 shadow-[0_6px_24px_rgba(32,58,52,0.06)] transition-[transform,box-shadow] duration-200 hover:-translate-y-1 hover:shadow-[0_12px_32px_rgba(32,58,52,0.14)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose ${
              i === 1 ? "mt-8" : ""
            } hero-rotator-card`}
          >
            <ProductArt
              art={p.art}
              label={p.name.split(":")[0].toUpperCase().replace(/\s+/g, " ").slice(0, 18)}
              badge={p.badge}
              image={p.image}
              className="h-[200px] img-fade"
            />
            <div className="mt-3 text-center text-sm text-ink">
              {i === 0 && card1Title ? card1Title : p.name.split(":")[0].trim()}
            </div>
            <div className="mt-1 text-center text-[12px] uppercase tracking-wider text-muted">
              {i === 0 && card1Sub ? card1Sub : p.categoryLabel}
            </div>
          </a>
        ))}
      </div>

      {showControls && (
        <div className="mt-5 flex justify-center gap-2" role="group" aria-label="Choose featured products">
          {groups.map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Show featured products ${i + 1} of ${groupCount}`}
              aria-current={i === index ? "true" : undefined}
              className={`h-2.5 min-w-2.5 rounded-full transition-[width,background-color] duration-200 ${
                i === index ? "w-7 bg-rose" : "bg-line hover:bg-gold"
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
