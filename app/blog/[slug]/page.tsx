import { notFound } from "next/navigation";
import { Nav } from "@/components/Nav";
import { SiteFooter } from "@/components/SiteFooter";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { BlogArticle } from "@/components/pages/BlogArticle";
import { getHomeContent, getPostBySlug, getPostsFromWP, getProductsFromWP, type HomeContent } from "@/lib/wp";
import { getSeoSettings, buildSeoMetadata } from "@/lib/seo";
import { ArticleSchema, BreadcrumbSchema } from "@/components/JsonLd";
import { getSiteOrigin } from "@/lib/seo";

export const instant = false;

type Props = { params: Promise<{ slug: string }> };

const NAV_FALLBACK = {
  links: [["/products", "Products"], ["/wholesale", "Wholesale"], ["/ingredients", "Ingredients"], ["/about", "About"], ["/blog", "Insights"], ["/contact", "Contact"]] as string[][],
  brand: "AESTHTANY", cta: "Get a quote",
  productsMenu: [["/products", "All products", "The complete range"]] as string[][],
  productsMenuLabel: "Shop by concern",
};

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const [seo, post] = await Promise.all([
    getSeoSettings(),
    getPostBySlug(slug).catch(() => null),
  ]);
  const brand = seo.site_name || "AESTHTANY";
  return buildSeoMetadata({
    seo,
    title: post ? `${post.title} | ${brand}` : `${brand} Insights`,
    description: post?.excerpt || seo.home_desc,
    path: `/blog/${slug}`,
    image: seo.default_og_image || undefined,
    type: "article",
    publishedTime: post?.date,
    absolute: true,
  });
}

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params;
  let c: HomeContent | null = null;
  let post: Awaited<ReturnType<typeof getPostBySlug>> = null;
  let allPosts: Awaited<ReturnType<typeof getPostsFromWP>> = [];
  let allProducts: Awaited<ReturnType<typeof getProductsFromWP>> = [];
  const seoForPage = await getSeoSettings();
  try {
    [c, post, allPosts, allProducts] = await Promise.all([
      getHomeContent(),
      getPostBySlug(slug),
      getPostsFromWP(100).catch(() => []),
      getProductsFromWP().catch(() => []),
    ]);
  } catch (err) {
    console.error("文章读取失败:", err);
  }
  if (!c || !post) notFound();

  // 内链：更多文章（排除自己，取最近 3 篇）+ 热门产品（取前 4 款，后台可调顺序）
  const morePosts = allPosts.filter((p) => p.id !== post.id).slice(0, 3);
  const featuredProducts = allProducts.slice(0, 4);

  return (
    <>
      <ArticleSchema
        seo={seoForPage}
        headline={post.title}
        description={post.excerpt || post.title}
        image={seoForPage.default_og_image || undefined}
        datePublished={post.date}
        path={`/blog/${slug}`}
      />
      <BreadcrumbSchema
        origin={getSiteOrigin(seoForPage)}
        items={[["Home", "/"], ["Insights", "/blog"], [post.title, `/blog/${slug}`]]}
      />
      <Nav
        links={c.nav_links?.length ? c.nav_links : NAV_FALLBACK.links}
        brand={c.nav_brand || NAV_FALLBACK.brand}
        cta={c.nav_cta || NAV_FALLBACK.cta}
        productsMenu={c.nav_products_menu?.length ? c.nav_products_menu : NAV_FALLBACK.productsMenu}
        productsMenuLabel={c.nav_products_menu_label || NAV_FALLBACK.productsMenuLabel}
      />
      <main id="main">
        <BlogArticle post={post} morePosts={morePosts} featuredProducts={featuredProducts} />
      </main>
      <SiteFooter c={c} />
      <WhatsAppButton
        number={c.whatsapp_number} message={c.whatsapp_message} label={c.whatsapp_label}
      />
    </>
  );
}
