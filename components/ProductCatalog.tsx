"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { products as fallbackProducts, OTHER_CATEGORIES, type Product } from "@/lib/products";
import { ProductArt } from "./ProductArt";
import { Reveal } from "./Reveal";

type Filter = string;

export function ProductCatalog({ products, eyebrow, title, desc, filters, moqLabel, cardCta, initialFilter, limit, viewAllHref, viewAllLabel }: {
  products: Product[];
  eyebrow?: string;
  title?: string;
  desc?: string;
  filters?: string[][];
  moqLabel?: string;
  cardCta?: string;
  initialFilter?: string;
  /** 首页只展示前 N 个产品；筛选某分类时仍显示该分类全部 */
  limit?: number;
  /** 提供后在底部渲染「查看全部产品」按钮 */
  viewAllHref?: string;
  viewAllLabel?: string;
}) {
  const [filter, setFilter] = useState<Filter>(initialFilter || "All");
  const router = useRouter();
  const pathname = usePathname();

  // 顶部导航下拉带的 ?cat= 参数 → 选中对应筛选
  useEffect(() => {
    if (initialFilter) setFilter(initialFilter);
  }, [initialFilter]);

  // 点击筛选时把状态写进 URL（可分享 / 可后退），用 replace 避免堆叠历史
  function applyFilter(key: string) {
    setFilter(key);
    const params = new URLSearchParams(window.location.search);
    if (key === "All") params.delete("cat");
    else params.set("cat", key);
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }
  const all = products.length ? products : fallbackProducts; // WP 为空时用静态兜底
  // All 且设置了 limit 时只取前 N 个（首页预览）；选中具体分类时显示该分类全部，避免因截断漏掉产品
  const source = filter === "All" && limit ? all.slice(0, limit) : all;
  const shown = filter === "All"
    ? source
    : filter === "Other"
      ? source.filter((p) => OTHER_CATEGORIES.includes(p.category))
      : source.filter((p) => p.category === filter);

  const filterList = filters && filters.length ? filters : [["All", "All products"]];
  const moq = moqLabel ?? "MOQ";
  const cta = cardCta ?? "Request quote";

  return (
    <section id="products" className="bg-cream py-20">
      <div className="wrap">
        <Reveal className="mx-auto mb-10 max-w-3xl text-center">
          <span className="eyebrow">{eyebrow || "The catalogue"}</span>
          <h2 className="mt-3 text-4xl font-medium sm:text-5xl">{title || "Products built to move"}</h2>
          <p className="mt-4 text-base text-muted">{desc || "Explore the full catalogue. Terms and MOQs are shared in your quotation."}</p>
        </Reveal>

        {/* 分类筛选：URL 无关的简单筛选，按钮组可键盘操作 */}
        <div className="mb-10 flex flex-wrap justify-center gap-2.5" role="group" aria-label="Filter products by category">
          {filterList.map(([key, name], i) => {
            const active = filter === key;
            return (
              <button
                key={`${key}-${i}`}
                type="button"
                aria-pressed={active}
                onClick={() => applyFilter(key)}
                className={`min-h-11 touch-manipulation rounded-full border px-5 text-sm transition-colors ${
                  active
                    ? "border-rose bg-rose text-white"
                    : "border-line bg-white text-ink hover:border-green hover:text-green"
                }`}
              >
                {name}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {shown.map((p, i) => (
            <Reveal key={p.id} delay={(i % 4) * 70} className="h-full">
              <article className="group h-full overflow-hidden rounded-lg border border-line bg-white transition-[box-shadow,border-color,transform] duration-200 hover:-translate-y-0.5 hover:border-green/25 hover:shadow-[0_12px_30px_rgba(32,58,52,0.11)]">
                <a href={`/product/${p.slug || p.id}`} className="block focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose">
                  <ProductArt
                    art={p.art}
                    label={p.name.split(":")[0].toUpperCase().replace(/\s+/g, " ").slice(0, 18)}
                    badge={p.badge}
                    image={p.image}
                    className="h-[180px] !rounded-none img-fade"
                  />
                  <div className="p-5 pb-3">
                    <div className="text-xs uppercase tracking-wider text-muted">{p.categoryLabel}</div>
                    <h3 className="mt-1.5 min-h-[42px] text-[15px] font-medium leading-snug text-ink group-hover:text-green">{p.name}</h3>
                    <div className="mt-3 border-t border-line pt-3">
                      <span className="tabular text-[13px] text-muted">
                        {moq} {p.moq} {p.moqUnit}
                      </span>
                    </div>
                  </div>
                </a>
                <div className="px-5 pb-5">
                  <a
                    href={`/contact?product=${encodeURIComponent(p.name)}`}
                    className="flex min-h-11 items-center justify-center rounded border border-green text-sm text-green transition-colors hover:bg-green hover:text-white"
                  >
                    {cta}
                  </a>
                </div>
              </article>
            </Reveal>
          ))}
        </div>

        {viewAllHref && (
          <div className="mt-10 text-center">
            <a href={viewAllHref} className="btn btn-ghost">
              {viewAllLabel || "View all products"} →
            </a>
          </div>
        )}
      </div>
    </section>
  );
}
