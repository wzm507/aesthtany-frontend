import { notFound } from "next/navigation";
import { Nav } from "@/components/Nav";
import { SiteFooter } from "@/components/SiteFooter";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { ProductsPage } from "@/components/pages/ProductsPage";
import { WholesalePage } from "@/components/pages/WholesalePage";
import { AboutPage } from "@/components/pages/AboutPage";
import { ContactPage } from "@/components/pages/ContactPage";
import { ResourcesPage } from "@/components/pages/ResourcesPage";
import { IngredientsPage } from "@/components/pages/IngredientsPage";
import { QualityPage } from "@/components/pages/QualityPage";
import { BlogPage } from "@/components/pages/BlogPage";
import {
  getHomeContent, getPageBySlug, getProductsFromWP, getPostsFromWP,
  fieldStr, type HomeContent, type WPPage,
} from "@/lib/wp";
import { getSeoSettings, buildSeoMetadata, getSiteOrigin } from "@/lib/seo";
import { BreadcrumbSchema } from "@/components/JsonLd";
import type { Product } from "@/lib/products";

// 内页内容需实时读 WP，禁用静态预渲染
export const instant = false;

const KNOWN = ["products", "wholesale", "about", "contact", "resources", "ingredients", "quality", "blog"];

// 兜底文案（WP 不可达时页面不崩）
const NAV_FALLBACK = {
  links: [["/products", "Products"], ["/wholesale", "Wholesale"], ["/ingredients", "Ingredients"], ["/about", "About"], ["/blog", "Insights"], ["/contact", "Contact"]] as string[][],
  brand: "AESTHTANY",
  cta: "Get a quote",
  productsMenu: [["/products", "All products", "The complete range"]] as string[][],
  productsMenuLabel: "Shop by concern",
};

type PageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ cat?: string }>;
};

// 兜底标题：WP 不可达时仍给每页一个合理的搜索标题
const TITLE_FALLBACK: Record<string, string> = {
  products: "Wholesale Skincare Catalogue",
  wholesale: "Wholesale Program & Partnership Terms",
  about: "About AESTHTANY",
  contact: "Contact & Request a Quote",
  resources: "Buyer Resources",
  ingredients: "Ingredients & Formulation Approach",
  quality: "Quality & Compliance",
  blog: "Wholesale Skincare Insights",
};

export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params;
  const [seo, page] = await Promise.all([
    getSeoSettings(),
    getPageBySlug(slug).catch(() => null),
  ]);
  const acf = page?.acf ?? {};
  const brand = seo.site_name || "AESTHTANY";
  // 后台 SEO 标题优先（已含品牌名，absolute 直接用）；留空则用兜底标题补品牌名。
  // 描述同理：seo_desc → hero_desc → 首页描述。
  const savedTitle = fieldStr(acf, "seo_title");
  const title = savedTitle || `${TITLE_FALLBACK[slug] || "AESTHTANY"} | ${brand}`;
  const description = fieldStr(acf, "seo_desc") || fieldStr(acf, "hero_desc") || seo.home_desc;
  return buildSeoMetadata({
    seo, title, description, path: `/${slug}`, absolute: true,
  });
}

export default async function InnerPage({ params, searchParams }: PageProps) {
  const { slug } = await params;
  const { cat } = await searchParams;
  if (!KNOWN.includes(slug)) notFound();

  let c: HomeContent | null = null;
  let page: WPPage | null = null;
  let products: Product[] = [];
  let posts: Awaited<ReturnType<typeof getPostsFromWP>> = [];
  const seoForPage = await getSeoSettings();
  try {
    const [content, wpPage] = await Promise.all([
      getHomeContent(),
      getPageBySlug(slug),
    ]);
    c = content;
    page = wpPage;
    if (slug === "products") products = await getProductsFromWP();
    if (slug === "blog") posts = await getPostsFromWP();
  } catch (err) {
    console.error("内页数据读取失败:", err);
  }

  if (!page || !c) notFound();

  let body: React.ReactNode;
  switch (slug) {
    case "products":
      body = <ProductsPage page={page} c={c} products={products} initialFilter={cat} />;
      break;
    case "wholesale":
      body = <WholesalePage page={page} />;
      break;
    case "about":
      body = <AboutPage page={page} />;
      break;
    case "contact":
      body = <ContactPage page={page} c={c} />;
      break;
    case "resources":
      body = <ResourcesPage page={page} />;
      break;
    case "ingredients":
      body = <IngredientsPage page={page} />;
      break;
    case "quality":
      body = <QualityPage page={page} />;
      break;
    case "blog":
      body = <BlogPage page={page} posts={posts} />;
      break;
    default:
      notFound();
  }

  return (
    <>
      <Nav
        links={c.nav_links?.length ? c.nav_links : NAV_FALLBACK.links}
        brand={c.nav_brand || NAV_FALLBACK.brand}
        cta={c.nav_cta || NAV_FALLBACK.cta}
        productsMenu={c.nav_products_menu?.length ? c.nav_products_menu : NAV_FALLBACK.productsMenu}
        productsMenuLabel={c.nav_products_menu_label || NAV_FALLBACK.productsMenuLabel}
      />
      <BreadcrumbSchema
        origin={getSiteOrigin(seoForPage)}
        items={[["Home", "/"], [(TITLE_FALLBACK[slug] || slug).split(" | ")[0], `/${slug}`]]}
      />
      <main id="main">{body}</main>
      <SiteFooter c={c} />
      <WhatsAppButton
        number={c.whatsapp_number} message={c.whatsapp_message} label={c.whatsapp_label}
      />
    </>
  );
}
