import { connection } from "next/server";
import { notFound } from "next/navigation";
import { Nav } from "@/components/Nav";
import { SiteFooter } from "@/components/SiteFooter";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { ProductDetailPage } from "@/components/pages/ProductDetailPage";
import { getHomeContent, getProductBySlug, getProductsFromWP } from "@/lib/wp";
import type { HomeContent } from "@/lib/wp";
import { getSeoSettings, buildSeoMetadata, getSiteOrigin } from "@/lib/seo";
import { ProductSchema, BreadcrumbSchema } from "@/components/JsonLd";

export const instant = false;

const NAV_FALLBACK = {
  links: [["/products", "Products"], ["/wholesale", "Wholesale"], ["/ingredients", "Ingredients"], ["/about", "About"], ["/blog", "Insights"], ["/contact", "Contact"]] as string[][],
  brand: "AESTHTANY",
  cta: "Get a quote",
  productsMenu: [["/products", "All products", "The complete range"]] as string[][],
  productsMenuLabel: "Shop by concern",
};

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const [seo, product] = await Promise.all([
    getSeoSettings(),
    getProductBySlug(slug).catch(() => null),
  ]);
  const title = product
    ? `${product.name} | ${seo.site_name || "AESTHTANY"} Wholesale`
    : `Product | ${seo.site_name || "AESTHTANY"}`;
  const description = product?.detailIntro || product?.benefit || "Wholesale skincare from AESTHTANY.";
  return buildSeoMetadata({
    seo, title, description,
    path: `/product/${slug}`,
    image: product?.imageFull || product?.image || seo.default_og_image,
    absolute: true,
  });
}

export default async function ProductDetailRoute({ params }: Props) {
  const { slug } = await params;
  await connection();

  let c: HomeContent | null = null;
  let product = null;
  let all: Awaited<ReturnType<typeof getProductsFromWP>> = [];
  const seoForPage = await getSeoSettings();
  try {
    [c, all] = await Promise.all([getHomeContent(), getProductsFromWP()]);
    product = all.find((p) => p.slug === slug || p.id === slug) ?? null;
  } catch (err) {
    console.error("产品详情数据读取失败:", err);
  }

  if (!c || !product) notFound();

  // 相关产品：优先同分类，不足则用同一货盘补齐，排除自己，最多 4 个
  const sameCategory = all.filter((p) => p.id !== product.id && p.category === product.category);
  const others = all.filter((p) => p.id !== product.id && p.category !== product.category);
  const related = [...sameCategory, ...others].slice(0, 4);

  return (
    <>
      <ProductSchema
        seo={seoForPage}
        name={product.name}
        description={product.detailIntro || product.benefit || ""}
        image={product.imageFull || product.image}
        sku={product.id}
        category={product.categoryLabel || product.category}
      />
      <BreadcrumbSchema
        origin={getSiteOrigin(seoForPage)}
        items={[
          ["Home", "/"],
          ["Products", "/products"],
          [product.name, `/product/${slug}`],
        ]}
      />
      <Nav
        links={c.nav_links?.length ? c.nav_links : NAV_FALLBACK.links}
        brand={c.nav_brand || NAV_FALLBACK.brand}
        cta={c.nav_cta || NAV_FALLBACK.cta}
        productsMenu={c.nav_products_menu?.length ? c.nav_products_menu : NAV_FALLBACK.productsMenu}
        productsMenuLabel={c.nav_products_menu_label || NAV_FALLBACK.productsMenuLabel}
      />
      <main id="main">
        <ProductDetailPage
          product={product}
          related={related}
          whatsappNumber={c.whatsapp_number}
          whatsappMessage={c.whatsapp_message}
        />
      </main>
      <SiteFooter c={c} />
      <WhatsAppButton
        number={c.whatsapp_number} message={c.whatsapp_message} label={c.whatsapp_label}
      />
    </>
  );
}
