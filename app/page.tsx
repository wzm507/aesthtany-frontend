import { connection } from "next/server";

import { Nav } from "@/components/Nav";
import { ProductCatalog } from "@/components/ProductCatalog";
import { HeroRotator } from "@/components/HeroRotator";
import { InquiryForm } from "@/components/InquiryForm";
import { SiteFooter } from "@/components/SiteFooter";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { Reveal } from "@/components/Reveal";
import { CountUp } from "@/components/CountUp";
import { FaqSchema } from "@/components/FaqSchema";
import { FaqAccordion } from "@/components/FaqAccordion";
import { HeroMagazine } from "@/components/HeroMagazine";
import { SeriesBanners } from "@/components/SeriesBanners";
import { getProductsFromWP, getHomeContent, type HomeContent } from "@/lib/wp";
import { getSeoSettings, buildSeoMetadata } from "@/lib/seo";

// 首页 SEO metadata：域名/标题/描述/分享图全部来自 WP 后台 SEO 设置
export async function generateMetadata() {
  const [seo, c] = await Promise.all([
    getSeoSettings(),
    getHomeContent().catch(() => null),
  ]);
  const heroImage = c?.hero_scene_images?.find(Boolean) || "";
  return buildSeoMetadata({
    seo,
    title: seo.home_title,
    description: seo.home_desc,
    path: "/",
    image: seo.default_og_image || heroImage,
    absolute: true,
  });
}

// 产品与首页文案都来自 WP 且需即时可见，禁用静态预渲染（Next 16 要求显式声明）
export const instant = false;

// 兜底内容：WP 不可达时保证页面正常显示（与 WP 插件默认值一致）
const FALLBACK: HomeContent = {
  nav_links: [["/products", "Products"], ["/wholesale", "Wholesale"], ["/ingredients", "Ingredients"], ["/about", "About"], ["/blog", "Insights"], ["/contact", "Contact"]],
  nav_brand: "AESTHTANY", nav_cta: "Get a quote",
  nav_products_menu_label: "Shop by category",
  nav_products_menu: [
    ["/products", "All products", "The complete range"],
    ["/products?cat=FaceMasks", "Face masks", "Sheet, gel and mud masks"],
    ["/products?cat=Scrubs", "Scrubs", "Fruity exfoliators"],
    ["/products?cat=Creams", "Creams & lotions", "Moisture and neck care"],
    ["/products?cat=BodyWash", "Body wash", "Nourishing washes"],
    ["/products?cat=Serums", "Serums", "Peptides and vitamin C"],
    ["/products?cat=HandFoot", "Hand & foot masks", "Masks for hands and feet"],
    ["/products?cat=Other", "More ranges", "Cleansers, body care, soaps and more"],
  ],
  hero_eyebrow: "Global efficacy & botanical beauty · Wholesale",
  hero_title: "Real formulas. Reliable supply. Repeat business.",
  hero_desc: "AESTHTANY pairs botanical extracts with modern skincare science — a complete range of face, sun, body and colour cosmetics, backed by our own production base. Direct-from-source supply, documented quality and trademark protection across 20+ markets, built for distributors and retail partners.",
  hero_btn1: "Browse the range", hero_btn2: "Apply for wholesale",
  hero_note: "Trade only · Low trial MOQs, territory protection and full marketing assets for qualified partners.",
  hero_scene_images: [],
  hero_scene_title: ["Real formulas.", "Reliable supply.", "Repeat business."],
  hero_scene_kicker: "Global efficacy & botanical beauty · wholesale",
  hero_scene_badge: "",
  series_banners: [
    { title: "Face Mask Collection", sub: "Sheet, gel & hydrogel masks for every shelf", cta: "Explore masks", href: "/products?cat=FaceMasks", image: "/series/2.webp", side: "right" },
    { title: "Serum Collection", sub: "Copper peptide, PDRN & vitamin C concentrates", cta: "Explore serums", href: "/products?cat=Serums", image: "/series/1.webp", side: "left" },
    { title: "Face Cream Collection", sub: "Barrier repair and daily moisture that sells", cta: "Explore creams", href: "/products?cat=Creams", image: "/series/3.webp", side: "left" },
    { title: "Body Scrub Collection", sub: "Fruity exfoliators with shelf-stopping colour", cta: "Explore scrubs", href: "/products?cat=Scrubs", image: "/series/4.webp", side: "left" },
  ],
  hero_card1_label: "GHK-Cu|COPPER|SERUM", hero_card1_badge: "NEW",
  hero_card1_title: "Blue Copper Peptide Serum", hero_card1_sub: "Anti-aging · Serum",
  hero_card2_label: "PDRN|SALMON|CREAM",
  hero_card2_title: "PDRN Salmon DNA Cream", hero_card2_sub: "Repair · Cream",
  cat_eyebrow: "One brand, every category", cat_title: "A full range that hangs together",
  cat_desc: "Face, body, hand and gift sets — built around ingredients your buyers already ask for.",
  cat_items: [
    ["01", "Face masks", "Sheet, gel, peel-off and mud masks for every shelf."],
    ["02", "Scrubs", "Fruity exfoliators that keep shelves moving."],
    ["03", "Creams & lotions", "Daily moisture, capsule creams and neck care."],
    ["04", "Body wash", "Nourishing and brightening washes in volume."],
  ],
  cat_card_link: "View products →",
  catalog_eyebrow: "The catalogue", catalog_title: "Products built to move",
  catalog_desc: "Explore the full catalogue. Terms and MOQs are shared in your quotation.",
  catalog_filters: [["All", "All products"], ["FaceMasks", "Face masks"], ["Scrubs", "Scrubs"], ["Creams", "Creams & lotions"], ["BodyWash", "Body wash"], ["Serums", "Serums"], ["HandFoot", "Hand & foot masks"], ["Other", "Other"]],
  catalog_moq_label: "MOQ", catalog_card_cta: "Request quote",
  catalog_showing: "Showing {shown} of {total} products · Full catalogue shared after registration",
  catalog_view_all: "View all products",
  stats_items: [["30+", "Formulas in the range"], ["200", "Pieces typical MOQ"], ["20+", "Markets supplied"], ["25", "Days standard lead time"]],
  ben_eyebrow: "Why partners choose us", ben_title: "A brand built for long-term shelf space",
  ben_desc: "Factory-direct supply, registered trademarks and a range that re-orders — here is what partners get.",
  ben_items: [
    ["01", "Volume terms", "Conditions improve as volume grows. Full terms are set out in your written quotation."],
    ["02", "Territory protection", "Exclusive rights are discussed per market and confirmed in writing."],
    ["03", "Marketing kit", "Product shots, English copy and shelf assets, ready for your listings."],
    ["04", "First-order incentive", "Samples and priority support on your first container."],
    ["05", "Dedicated contact", "One person who knows the range and answers in your time zone."],
    ["06", "Stable supply", "In-house production, documented batches, predictable lead times."],
  ],
  faq_eyebrow: "Wholesale", faq_title: "Before you write to us",
  faq_desc: "The questions we get asked first — answered up front.",
  faq_items: [
    ["Are you a manufacturer or a trading company?", "AESTHTANY is developed and manufactured in our own modern production base in China. We control formulation, production standards and delivery from the source — so partners get dependable supply and consistent quality."],
    ["Is the brand legally registered for export to my market?", "The brand is registered in multiple countries and regions, with complete qualification documents and a mature cross-border foundation. This gives distributors a compliant base for selling through offline supermarkets, beauty chains and major e-commerce platforms."],
    ["What product categories can I source from you?", "A complete matrix across face care (efficacy serums, anti-aging sets, masks), sun care, body care (AHA scrubs, body lotions, body oils, hand & foot care) and colour cosmetics — available as single items and gift sets for every channel."],
    ["What is the minimum order quantity?", "Most products start at 200–300 pieces per SKU. Exact MOQs are confirmed for each product in your quotation, and we support flexible stock-to-order arrangements."],
    ["Can I start with a small trial order?", "Yes. We offer low-threshold trial orders so you can test your market first, then scale with volume tiers and better terms. Samples are arranged before terms, with all details confirmed up front."],
    ["Do you offer exclusivity in my territory?", "Territorial rights are granted through a written agreement tied to a volume commitment. Nothing is reserved by email alone — terms are agreed in writing."],
    ["How does payment work?", "Wholesale orders are handled outside standard checkout. No online payment and no transaction fees — payment terms are agreed in writing per order."],
    ["Which markets do you supply?", "Recent orders cover 20+ markets across Europe, North America and Asia. Ask us about your specific market and we will confirm what is already registered and shipping."],
  ],
  form_title: "Become a stockist",
  form_desc: "Tell us about your business. We reply within 2–3 working days.",
  form_name_label: "Contact name", form_name_ph: "Your name…",
  form_company_label: "Company name", form_company_ph: "Registered company…",
  form_email_label: "Business email", form_email_ph: "name@company.com",
  form_country_label: "Country / market", form_country_ph: "e.g. Germany",
  form_business_label: "Business type",
  form_business_types: ["Distributor / importer", "Retail chain", "E-commerce operator", "Salon / spa", "Other"],
  form_products_label: "Products of interest", form_optional: "(optional)", form_products_ph: "e.g. copper peptide cream, PDRN serum…",
  form_notes_label: "Import experience / customs requirements", form_notes_ph: "Tell us what you need…",
  form_submit: "Send wholesale enquiry", form_sending: "Sending…",
  form_footnote: "No online payment. We review every enquiry and reply with terms.",
  form_success_title: "Enquiry received",
  form_success_msg: "Thanks — your enquiry has been received. Our team will reply within 2–3 working days.",
  form_success_again: "Send another enquiry",
  foot_tagline: "AESTHTANY — a globally positioned modern efficacy & botanical beauty brand. Wholesale worldwide.",
  foot_copyright: "© 2026 AESTHTANY · Trade only. Terms are confirmed in writing.",
  foot_explore_title: "Explore",
  foot_explore_links: [["/products", "All products"], ["/ingredients", "Ingredients"], ["/about", "About us"], ["/blog", "Insights"], ["/resources", "Resources"]],
  foot_partners_title: "For partners",
  foot_partners_links: [["/wholesale", "Wholesale program"], ["/quality", "Quality & compliance"], ["/contact", "Request a quote"]],
  foot_contact_title: "Contact",
  foot_contact_links: [["/contact", "Email the team"], ["/contact", "WhatsApp"]],
  whatsapp_number: "",
  whatsapp_message: "Hi, I would like to enquire about your wholesale skincare range.",
  whatsapp_label: "Chat on WhatsApp",
};

/** 首页区块默认顺序（后台未配置或配置非法时使用） */
const DEFAULT_SECTION_ORDER = ["hero", "series", "categories", "products", "stats", "benefits", "faq"];
type SectionKey = (typeof DEFAULT_SECTION_ORDER)[number];

/** 品类卡片 → 目录筛选链接。优先用后台 cat_items 第 4 列填的分类 key；
 *  未填则按名称匹配，匹配不到回退到 /products，保证卡片不会链错。 */
function categoryHref(name: string, fourth?: string): string {
  if (fourth && /^(All|FaceMasks|Scrubs|Creams|BodyWash|Serums|HandFoot|Other)$/.test(fourth)) {
    return fourth === "All" ? "/products" : `/products?cat=${fourth}`;
  }
  const n = name.toLowerCase();
  if (/mask/.test(n)) return "/products?cat=FaceMasks";
  if (/scrub|exfoliat/.test(n)) return "/products?cat=Scrubs";
  if (/cream|lotion|moistur/.test(n)) return "/products?cat=Creams";
  if (/wash|body/.test(n)) return "/products?cat=BodyWash";
  if (/serum/.test(n)) return "/products?cat=Serums";
  if (/hand|foot/.test(n)) return "/products?cat=HandFoot";
  return "/products";
}

export default async function Home() {
  // 首页内容全部来自 WP，必须按请求取数；避免 Cache Components 在预渲染阶段
  // 读取时钟而触发 Date.now() 拦截（后台改内容也能即时生效）。
  await connection();

  let c = FALLBACK;
  let wpProducts: Awaited<ReturnType<typeof getProductsFromWP>> = [];
  try {
    const [content, products] = await Promise.all([getHomeContent(), getProductsFromWP()]);
    c = content;
    wpProducts = products;
  } catch (err) {
    console.error("WP 数据读取失败，使用静态兜底:", err);
  }

  // 轮播产品：后台勾选的 SKU 列表（有序）优先；留空或全部无效时回退到产品列表前 8 款
  const pickedSkus = c.hero_rotator ?? [];
  const picked = pickedSkus.length
    ? pickedSkus.map((sku) => wpProducts.find((p) => p.id === sku)).filter((p): p is NonNullable<typeof p> => Boolean(p))
    : [];
  const heroProducts = picked.length ? picked : wpProducts.slice(0, 8);

  // 后台配置的顺序 → 过滤非法/重复 key；未列出的合法区块补到末尾，保证不丢内容
  const configured = (c.section_order ?? []).filter(
    (k): k is SectionKey => (DEFAULT_SECTION_ORDER as string[]).includes(k),
  );
  const order = [
    ...configured.filter((k, i) => configured.indexOf(k) === i),
    ...DEFAULT_SECTION_ORDER.filter((k) => !configured.includes(k)),
  ];

  // 各区块渲染器：与后台排序 key 一一对应
  const sections: Record<SectionKey, React.ReactNode> = {
    /* 1. 首屏：方案8 杂志封面（主推品场景大图铺底 + 压图标题） */
    hero: (
      <header className="bg-cream">
        {(c.hero_scene_images?.length ?? 0) > 0 ? (
          <HeroMagazine
            images={c.hero_scene_images ?? []}
            titleLines={c.hero_scene_title?.length ? c.hero_scene_title : [c.hero_title]}
            kicker={c.hero_scene_kicker || c.hero_eyebrow}
            badge={c.hero_scene_badge}
            desc={c.hero_desc}
            btn1={c.hero_btn1}
            btn2={c.hero_btn2}
            note={c.hero_note}
          />
        ) : (
          <div className="wrap grid items-center gap-10 py-14 md:grid-cols-2 md:py-20">
            <Reveal>
              <span className="eyebrow">{c.hero_eyebrow}</span>
              <h1 className="mt-5 text-[46px] font-medium leading-[1.12] sm:text-[60px]">{c.hero_title}</h1>
              <p className="mt-6 max-w-xl text-[18px] leading-[1.8] text-muted">{c.hero_desc}</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <a href="/products" className="btn btn-primary">{c.hero_btn1}</a>
                <a href="/wholesale" className="btn btn-ghost">{c.hero_btn2}</a>
              </div>
              <p className="mt-7 text-[14px] text-muted">{c.hero_note}</p>
            </Reveal>
            <Reveal delay={120}>
              <HeroRotator
                products={heroProducts}
                card1Title={picked.length ? undefined : c.hero_card1_title}
                card1Sub={picked.length ? undefined : c.hero_card1_sub}
              />
            </Reveal>
          </div>
        )}
      </header>
    ),
    /* 1b. 产品系列横幅：四张系列推广位，后台可增删改 */
    series: <SeriesBanners items={c.series_banners ?? []} />,
    /* 2. 品类导航（按功效）—— 卡片容器，统一背景 */
    categories: (
      <section id="categories" className="bg-cream pb-10 pt-4 sm:pb-16 sm:pt-4">
        <div className="wrap">
          <Reveal className="mx-auto mb-12 max-w-3xl text-center">
            <span className="eyebrow">{c.cat_eyebrow}</span>
            <h2 className="mt-3 text-[38px] font-medium sm:text-[46px]">{c.cat_title}</h2>
            <p className="mt-4 text-[17px] text-muted">{c.cat_desc}</p>
          </Reveal>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {c.cat_items.map(([n, name, desc, fourth], i) => (
              <Reveal key={i} delay={i * 80} className="h-full">
                <a href={categoryHref(name, fourth)}
                  className="group block h-full rounded-lg border border-line bg-white p-7 transition-[transform,border-color] duration-200 hover:-translate-y-0.5 hover:border-rose">
                  <span className="font-serif text-base text-gold-deep">{n}</span>
                  <h3 className="mt-3 text-xl font-medium">{name}</h3>
                  <p className="mt-3 text-[16px] leading-relaxed text-muted">{desc}</p>
                  <span className="mt-5 inline-block text-[13px] text-rose opacity-0 transition-opacity group-hover:opacity-100">{c.cat_card_link}</span>
                </a>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    ),
    /* 3. 产品目录【核心】—— 文案与数据都来自 WordPress 后台 */
    products: (
      <ProductCatalog products={wpProducts} limit={12}
        eyebrow={c.catalog_eyebrow} title={c.catalog_title} desc={c.catalog_desc}
        filters={c.catalog_filters} moqLabel={c.catalog_moq_label}
        cardCta={c.catalog_card_cta}
        viewAllHref="/products" viewAllLabel={c.catalog_view_all} />
    ),
    /* 4. 数据背书 —— 白卡容器，金色数字吸眼 */
    stats: (
      <section id="about" className="bg-cream py-8">
        <div className="wrap">
          <Reveal>
            <div className="panel !py-10">
              <div className="grid grid-cols-2 gap-8 text-center md:grid-cols-4">
                {c.stats_items.map(([num, label], i) => {
                  // 带单位或过长的值（如 220,000 ft²）不做滚动动画，避免宽度跳动；改用小字号类保证放得下
                  const isLong = /[a-zA-Z]/.test(num) || num.length > 6;
                  return (
                    <div key={i}>
                      <div className={`stat-num${isLong ? " stat-num-long" : ""}`}>
                        {isLong ? <span className="tabular">{num}</span> : <CountUp value={num} delay={i * 120} />}
                      </div>
                      <div className="mt-2 text-sm text-muted">{label}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    ),
    /* 5. 合作权益 —— 独立容器重点展示 */
    benefits: (
      <section className="bg-cream py-10 sm:py-16">
        <div className="wrap">
          <div className="panel">
            <Reveal className="mx-auto mb-12 max-w-3xl text-center">
              <span className="eyebrow">{c.ben_eyebrow}</span>
              <h2 className="mt-3 text-[38px] font-medium sm:text-[46px]">{c.ben_title}</h2>
              <p className="mt-4 text-[17px] text-muted">{c.ben_desc}</p>
            </Reveal>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {c.ben_items.map(([n, title, desc], i) => (
                <Reveal key={i} delay={i * 80} className="h-full">
                  <div className="h-full rounded-lg border border-line bg-cream p-7">
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-blush font-serif text-base text-rose" aria-hidden="true">{n}</span>
                    <h3 className="mt-4 text-lg font-medium">{title}</h3>
                    <p className="mt-2 text-[16px] leading-relaxed text-muted">{desc}</p>
                  </div>
                </Reveal>
              ))}
            </div>
            <Reveal className="mt-8 text-center">
              <a href="/wholesale" className="btn btn-ghost">See the full wholesale program →</a>
            </Reveal>
          </div>
        </div>
      </section>
    ),
    /* 6. FAQ + 询盘表单【核心转化点】 */
    faq: (
      <section id="wholesale" className="bg-cream pb-10 sm:pb-16">
        <div className="wrap grid gap-6 md:grid-cols-2">
          <Reveal id="faq" className="panel">
            <span className="eyebrow">{c.faq_eyebrow}</span>
            <h2 className="mt-3 text-[36px] font-medium sm:text-[44px]">{c.faq_title}</h2>
            <p className="mt-4 text-[16px] text-muted">{c.faq_desc}</p>
            <div className="mt-8">
              <FaqAccordion items={c.faq_items} />
            </div>
          </Reveal>
          <Reveal className="panel" delay={100}>
            <InquiryForm c={c} />
          </Reveal>
        </div>
      </section>
    ),
  };

  return (
    <>
      {/* SEO：首页问答的 FAQPage 结构化数据，与下方可见 FAQ 同源，供 Google 抓取 */}
      <FaqSchema items={c.faq_items} />
      <Nav
        links={c.nav_links} brand={c.nav_brand} cta={c.nav_cta}
        productsMenu={c.nav_products_menu} productsMenuLabel={c.nav_products_menu_label}
      />
      <main id="main">
        {/* 首页区块按后台「首页区块顺序」配置渲染；未列出的区块自动补到末尾 */}
        {order.map((key) => (
          <div key={key} data-section={key}>{sections[key]}</div>
        ))}
      </main>

      <SiteFooter c={c} />
      <WhatsAppButton
        number={c.whatsapp_number} message={c.whatsapp_message} label={c.whatsapp_label}
      />
    </>
  );
}
