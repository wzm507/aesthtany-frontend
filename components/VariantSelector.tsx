"use client";

import { useState } from "react";
import type { Product } from "@/lib/products";

/**
 * 产品详情页的功效变体选择器。
 * 像衣服选颜色/尺码：点选不同功效类型，MOQ 与 SKU 随之更新，
 * 「Request a quotation」带上所选类型预填到询盘表单。无变体时不渲染。
 */
export function VariantSelector({
  product,
  ctaLabel = "Request a quotation",
}: {
  product: Product;
  ctaLabel?: string;
}) {
  const variants = product.variants ?? [];
  const [index, setIndex] = useState(0);
  if (!variants.length) return null;

  const active = variants[index];
  const moq = active.moq > 0 ? active.moq : product.moq;
  const chosenName = `${product.name.split(":")[0].trim()} — ${active.name}`;
  const quoteHref = `/contact?product=${encodeURIComponent(chosenName)}`;

  return (
    <div className="mt-7">
      <div className="mb-3 flex items-baseline justify-between gap-4">
        <span className="text-xs font-medium uppercase tracking-wider text-muted">Available types</span>
        <span className="text-[13px] text-muted">{variants.length} options</span>
      </div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Choose product type">
        {variants.map((v, i) => (
          <button
            key={`${v.name}-${i}`}
            type="button"
            aria-pressed={i === index}
            onClick={() => setIndex(i)}
            className={`min-h-11 touch-manipulation rounded-full border px-4 text-[13px] transition-colors ${
              i === index
                ? "border-rose bg-rose text-white"
                : "border-line bg-white text-ink hover:border-green hover:text-green"
            }`}
          >
            {v.name}
          </button>
        ))}
      </div>

      {/* 选中变体的 MOQ 与 SKU —— 用显眼的实时面板 */}
      <div className="mt-6 flex flex-wrap items-end gap-x-10 gap-y-4 rounded-lg border border-line bg-white p-6">
        <div>
          <div className="text-xs uppercase tracking-wider text-muted">Typical MOQ</div>
          <div className="mt-1 text-2xl font-medium text-green">{moq} {product.moqUnit}</div>
        </div>
        {active.sku && (
          <div className="ml-auto text-right">
            <div className="text-xs uppercase tracking-wider text-muted">SKU</div>
            <div className="mt-1 text-sm text-ink">{active.sku}</div>
          </div>
        )}
      </div>
      <p className="mt-2 text-[13px] text-muted">
        Selected: <span className="font-medium text-ink">{active.name}</span>. Terms and MOQs are confirmed in your written quotation.
      </p>

      <div className="mt-6 flex flex-wrap gap-3">
        <a href={quoteHref} className="btn btn-primary">{ctaLabel} →</a>
        <a href="/products" className="btn btn-ghost">Back to catalogue</a>
      </div>
    </div>
  );
}
