import { ProductCatalog } from "@/components/ProductCatalog";
import { ProductArt } from "@/components/ProductArt";
import { SplitHero, CtaBand } from "@/components/PageParts";
import { fieldStr, type WPPage, type HomeContent } from "@/lib/wp";
import type { Product as ProductType } from "@/lib/products";

export function ProductsPage({ page, c, products, initialFilter }: {
  page: WPPage;
  c: HomeContent;
  products: ProductType[];
  initialFilter?: string;
}) {
  const a = page.acf;
  // 首屏右侧展示 2–3 款产品：后台勾选的 SKU（用 | 分隔，顺序即展示顺序）；留空取目录前 3 款。
  const heroSkus = fieldStr(a, "hero_product_sku")
    .split("|")
    .map((s) => s.trim())
    .filter(Boolean);
  const picked = heroSkus
    .map((sku) => products.find((p) => p.id === sku))
    .filter((p): p is ProductType => Boolean(p));
  const heroProducts = (picked.length ? picked : products.slice(0, 3)).slice(0, 3);
  const heroVisual = heroProducts.length ? (
    <div className="flex flex-wrap justify-center gap-3">
      {heroProducts.map((p, i) => (
        <a
          key={p.id}
          href={`/product/${p.slug || p.id}`}
          className="group block w-[140px] rounded-xl bg-white p-3 shadow-[0_10px_30px_rgba(32,58,52,0.08)] transition-[transform,box-shadow] duration-200 hover:-translate-y-1 hover:shadow-[0_16px_38px_rgba(32,58,52,0.16)] sm:w-[160px] xl:w-[180px]"
        >
          <ProductArt
            art={p.art}
            label={p.name.split(":")[0].toUpperCase().replace(/\s+/g, " ").slice(0, 18)}
            badge={i === 0 ? p.badge || "30+ SKUs" : undefined}
            image={p.image}
            className="h-[165px] sm:h-[190px] xl:h-[215px] img-fade"
          />
          <div className="mt-3 line-clamp-2 text-center text-[13px] font-medium leading-snug text-ink group-hover:text-green">
            {p.name.split(":")[0].trim()}
          </div>
          <div className="mt-1 text-center text-[12px] uppercase tracking-wider text-muted">
            {p.categoryLabel}
          </div>
        </a>
      ))}
    </div>
  ) : undefined;

  return (
    <>
      {/* 左文右产品视觉：右侧产品来自 WP 目录，可在后台「产品目录页」切换 */}
      <SplitHero
        eyebrow={fieldStr(a, "hero_eyebrow", "The catalogue")}
        title={fieldStr(a, "hero_title", "Skincare your shelves can stand behind.")}
        desc={fieldStr(a, "hero_desc")}
        art="blue"
        artLabel="AESTHTANY|THE RANGE"
        badge="30+ SKUs"
        right={heroVisual}
        facts={[["30+", "Formulas"], ["200", "Typical MOQ"], ["7", "Concerns covered"]]}
      >
        <div className="mt-6 flex flex-wrap gap-3">
          <a href="/wholesale" className="btn btn-primary">How wholesale works →</a>
          <a href="/contact" className="btn btn-ghost">Request full terms &amp; MOQs</a>
        </div>
      </SplitHero>

      <ProductCatalog
        products={products}
        eyebrow={fieldStr(a, "hero_eyebrow", "The catalogue")}
        title={c.catalog_title || "Products built to move"}
        desc={fieldStr(a, "note", c.catalog_desc)}
        filters={c.catalog_filters}
        moqLabel={c.catalog_moq_label}
        cardCta={c.catalog_card_cta}
        initialFilter={initialFilter}
      />

      <CtaBand
        title={fieldStr(a, "cta_title", "Need the full catalogue?")}
        desc={fieldStr(a, "cta_desc")}
        btn={fieldStr(a, "cta_btn", "Request a quotation")}
        href="/contact"
      />
    </>
  );
}
