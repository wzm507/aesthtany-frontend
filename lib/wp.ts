// WordPress REST API 客户端（Headless 架构：WP 只做后台/内容中心）
// 产品、页面、文案均从 WP REST 读取，后台改动前端实时生效。
// 连接地址由环境变量 NEXT_PUBLIC_WP_API 决定：
//   - 本地开发：不配置则用 http://localhost:8081/wp-json
//   - 正式环境：在 .env.local（或主机面板）设 NEXT_PUBLIC_WP_API=https://你的域名/wp-json
// 详见项目根目录《部署与后台一致性说明.md》。

import type { Product, Category } from "./products";

export const WP_API = process.env.NEXT_PUBLIC_WP_API || "http://localhost:8081/wp-json";

/**
 * 把 WP 返回的绝对图片地址（http://localhost:8081/wp-content/... 或正式域名）
 * 统一转成同源相对路径 /wp-content/...。
 * 配合 next.config 的服务端 rewrite，图片在「本地 / 穿透隧道 / 正式域名」三种访问方式下都能显示，
 * 不会因图片 URL 写死 localhost 而在外部电脑裂图。
 */
export function toMediaPath(url?: string): string | undefined {
  if (!url) return url;
  const i = url.indexOf("/wp-content/");
  return i >= 0 ? url.slice(i) : url;
}

// ---------- 通用文章/页面 ----------
export interface WPPost {
  id: number;
  slug: string;
  title: { rendered: string };
  content: { rendered: string };
  excerpt: { rendered: string };
  date: string;
  modified: string;
}

async function fetchWP<T>(path: string): Promise<T> {
  const res = await fetch(`${WP_API}${path}`, {
    next: { revalidate: 60 }, // ISR：60 秒重新验证
  });
  if (!res.ok) throw new Error(`WP API 请求失败: ${res.status} ${path}`);
  return res.json() as Promise<T>;
}

// ---------- 博客文章：从 WP「文章」实时读取 ----------
export interface BlogPost {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  date: string;
  readMin: number;
}

function stripHtml(s: string): string {
  return s.replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();
}

/** 从 WP 读取文章列表（含正文，实时不缓存） */
export async function getPostsFromWP(perPage = 30): Promise<BlogPost[]> {
  const res = await fetch(
    `${WP_API}/wp/v2/posts?per_page=${perPage}&_fields=id,slug,title,excerpt,content,date,modified`,
    { cache: "no-store" }
  );
  if (!res.ok) throw new Error(`WP 文章读取失败: ${res.status}`);
  const data = (await res.json()) as WPPost[];
  // 正文 HTML 里的图片也转成相对路径（只替换 src/href 里的绝对 WP 地址，保证外部访问不裂图）
  const relHtml = (html: string) => html.replace(/https?:\/\/[^"'\s)]+\/wp-content\//g, "/wp-content/");
  return data.map((p) => {
    const content = relHtml(p.content?.rendered || "");
    const words = stripHtml(content).split(/\s+/).filter(Boolean).length;
    return {
      id: p.id,
      slug: p.slug,
      title: decodeEntities(stripHtml(p.title?.rendered || "")),
      excerpt: decodeEntities(stripHtml(p.excerpt?.rendered || "")),
      content,
      date: p.date,
      readMin: Math.max(1, Math.round(words / 200)),
    };
  });
}

/** 按 slug 读取单篇文章（实时不缓存） */
export async function getPostBySlug(slug: string): Promise<BlogPost | null> {
  const all = await getPostsFromWP(100);
  return all.find((p) => p.slug === slug) ?? null;
}

export async function getPages(perPage = 10): Promise<WPPost[]> {
  return fetchWP<WPPost[]>(`/wp/v2/pages?per_page=${perPage}`);
}

// ---------- 产品：从 WordPress 读取 ----------
interface WPProductACF {
  sku: string;
  category: string;
  cat_label: string;
  benefit: string;
  ingredient: string;
  size: string;
  moq: string | number;
  moq_unit: string;
  art: string;
  badge: string;
  image: string;
  image_full?: string;
  detail_intro: string;
  detail_highlights: string[];
  variants: { name: string; moq: string | number; sku: string }[];
  gallery: string[];
}

interface WPProduct {
  id: number;
  slug: string;
  title: { rendered: string };
  acf: WPProductACF;
}

const VALID_CATEGORIES: Category[] = [
  "FaceMasks", "Scrubs", "Creams", "BodyWash", "Serums", "HandFoot",
  "Cleansers", "BodyCare", "MaskPowder", "Soap", "HandCream", "HairCare",
];

// WP 会把 & 转义成 &#038;、引号转义成 &#8217; 等，做基本解码
function decodeEntities(s: string): string {
  if (!s) return s;
  return s
    .replace(/&#0?38;/g, "&").replace(/&amp;/g, "&")
    .replace(/&#8217;/g, "’").replace(/&#8216;/g, "‘")
    .replace(/&#8220;/g, "“").replace(/&#8221;/g, "”")
    .replace(/&#8211;/g, "–").replace(/&#8212;/g, "—")
    .replace(/&#039;/g, "'").replace(/&quot;/g, '"')
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(parseInt(n, 10)));
}

function acfToProduct(wp: WPProduct): Product {
  const a = wp.acf || ({} as WPProductACF);
  const cat = VALID_CATEGORIES.includes(a.category as Category)
    ? (a.category as Category)
    : "FaceMasks";
  const art = ["blue", "pink", "cream", "green"].includes(a.art)
    ? (a.art as Product["art"])
    : "cream";
  return {
    id: a.sku || String(wp.id),
    name: decodeEntities(wp.title?.rendered || ""),
    category: cat,
    categoryLabel: decodeEntities(a.cat_label || ""),
    benefit: decodeEntities(a.benefit || ""),
    keyIngredient: decodeEntities(a.ingredient || ""),
    size: decodeEntities(a.size || ""),
    moq: Number(a.moq) || 0,
    moqUnit: a.moq_unit || "pcs",
    art,
    badge: a.badge ? decodeEntities(a.badge) : undefined,
    image: a.image ? toMediaPath(decodeEntities(a.image)) : undefined,
    imageFull: a.image_full ? toMediaPath(decodeEntities(a.image_full)) : undefined,
    slug: wp.slug || a.sku || String(wp.id),
    detailIntro: a.detail_intro ? decodeEntities(a.detail_intro) : undefined,
    detailHighlights: a.detail_highlights?.length ? a.detail_highlights.map(decodeEntities) : undefined,
    variants: a.variants?.length
      ? a.variants.map((v) => ({
          name: decodeEntities(v.name),
          moq: Number(v.moq) || 0,
          sku: v.sku ? decodeEntities(v.sku) : undefined,
        }))
      : undefined,
    gallery: a.gallery?.length ? a.gallery.map((u) => toMediaPath(decodeEntities(u))!) : undefined,
  };
}

/**
 * 从 WordPress 读取全部产品。
 * cache: "no-store" —— 后台每次改产品，前端刷新即可看到，不吃构建缓存。
 */
export async function getProductsFromWP(): Promise<Product[]> {
  const base = `${WP_API}/wp/v2/products?per_page=100&_fields=id,slug,title,acf`;
  // WP REST 每页上限 100，按 X-WP-TotalPages 取完所有页（当前 124 款 = 2 页）
  const first = await fetch(`${base}&page=1`, { cache: "no-store" });
  if (!first.ok) throw new Error(`WP 产品读取失败: ${first.status}`);
  const totalPages = Math.max(1, Number(first.headers.get("x-wp-totalpages") || "1"));
  const all: WPProduct[] = (await first.json()) as WPProduct[];
  for (let page = 2; page <= totalPages; page++) {
    const res = await fetch(`${base}&page=${page}`, { cache: "no-store" });
    if (!res.ok) break;
    all.push(...((await res.json()) as WPProduct[]));
  }
  return all.map(acfToProduct);
}

/** 按 WP slug（或 sku/id）取单个产品，供详情页用 */
export async function getProductBySlug(slug: string): Promise<Product | null> {
  const all = await getProductsFromWP();
  return all.find((p) => p.slug === slug || p.id === slug) ?? null;
}

// ---------- 首页内容：从 WordPress 读取 ----------
// 所有前端可见文案都在这里，后台「网站内容」可改。新增字段都带可选默认值，
// 避免旧缓存 / 后台未保存时前端出现 undefined。
/** 首屏下方的产品系列推广横幅 */
export interface SeriesBanner {
  title: string; sub: string; cta: string; href: string; image: string;
  /** 文案压在图片哪一侧：left（默认）/ right（产品偏左时用） */
  side?: 'left' | 'right';
}

export interface HomeContent {
  /** 首页区块从上到下的顺序；缺失时按默认顺序渲染 */
  section_order?: string[];
  // 顶部导航（nav_ribbon 已停用：顶部提示条已移除，保留字段仅兼容旧数据）
  nav_ribbon?: string; nav_links: string[][]; nav_brand: string; nav_cta: string;
  nav_products_menu: string[][]; nav_products_menu_label: string;
  // 首屏
  hero_eyebrow: string; hero_title: string; hero_desc: string;
  hero_btn1: string; hero_btn2: string; hero_note: string;
  /** 方案8 杂志封面主视觉：图片 URL 数组，留空则回退到产品小卡轮播 */
  hero_scene_images?: string[];
  /** 压图大标题（每行 | 分隔），空则用 hero_title */
  hero_scene_title?: string[];
  hero_scene_kicker?: string;
  hero_scene_badge?: string;
  hero_card1_label: string; hero_card1_badge: string;
  hero_card1_title: string; hero_card1_sub: string;
  hero_card2_label: string;
  hero_card2_title: string; hero_card2_sub: string;
  /** 后台勾选的轮播产品 SKU（有序）；留空则默认取产品列表前 8 款 */
  hero_rotator?: string[];
  /** 首屏下方产品系列横幅（后台可增删改） */
  series_banners?: SeriesBanner[];
  // 分类导航
  cat_eyebrow: string; cat_title: string; cat_desc: string;
  cat_items: string[][]; cat_card_link: string;
  // 产品目录
  catalog_eyebrow: string; catalog_title: string; catalog_desc: string;
  catalog_filters: string[][]; catalog_moq_label: string;
  catalog_card_cta: string; catalog_showing: string;
  catalog_view_all?: string;
  // 数据背书 / 权益 / FAQ
  stats_items: string[][];
  ben_eyebrow: string; ben_title: string; ben_desc: string;
  ben_items: string[][];
  faq_eyebrow: string; faq_title: string; faq_desc: string;
  faq_items: string[][];
  // 询盘表单
  form_title: string; form_desc: string;
  form_name_label: string; form_name_ph: string;
  form_company_label: string; form_company_ph: string;
  form_email_label: string; form_email_ph: string;
  form_country_label: string; form_country_ph: string;
  form_business_label: string; form_business_types: string[];
  form_products_label: string; form_optional: string; form_products_ph: string;
  form_notes_label: string; form_notes_ph: string;
  form_submit: string; form_sending: string; form_footnote: string;
  form_success_title: string; form_success_msg: string; form_success_again: string;
  // 页脚
  foot_tagline: string; foot_copyright: string;
  foot_explore_title: string; foot_explore_links: string[][];
  foot_partners_title: string; foot_partners_links: string[][];
  foot_contact_title: string; foot_contact_links: string[][];
  // WhatsApp 悬浮按钮
  whatsapp_number?: string; whatsapp_message?: string; whatsapp_label?: string;
}

/** 从 WordPress 读取全站文案，实时不缓存。 */
export async function getHomeContent(): Promise<HomeContent> {
  const res = await fetch(`${WP_API}/aesthtany/v1/home`, { cache: "no-store" });
  if (!res.ok) throw new Error(`WP 首页内容读取失败: ${res.status}`);
  const c = (await res.json()) as Record<string, unknown>;
  // 图片地址统一转同源相对路径，配合 next.config rewrite 保证外部访问不裂图。
  // 递归处理所有字段：新结构 series_banners[]/hero_scene_images[] 与旧结构 sb1_image~sb4_image 一并覆盖，
  // 避免任何绝对 localhost 地址被序列化进 RSC payload 后在外部电脑裂图。
  const normalize = (v: unknown): unknown => {
    if (typeof v === "string") return toMediaPath(v) ?? v;
    if (Array.isArray(v)) return v.map(normalize);
    if (v && typeof v === "object") {
      for (const k of Object.keys(v)) (v as Record<string, unknown>)[k] = normalize((v as Record<string, unknown>)[k]);
    }
    return v;
  };
  normalize(c);
  return c as unknown as HomeContent;
}

// ---------- 内页：从 WordPress「页面」读取 ----------
export interface WPPage {
  id: number;
  slug: string;
  title: { rendered: string };
  acf: Record<string, string | string[][] | string[]>;
}

/** 按 slug 读取一个 WP 页面（含结构化字段 acf），实时不缓存。 */
export async function getPageBySlug(slug: string): Promise<WPPage | null> {
  const res = await fetch(
    `${WP_API}/wp/v2/pages?slug=${encodeURIComponent(slug)}&_fields=id,slug,title,acf`,
    { cache: "no-store" }
  );
  if (!res.ok) throw new Error(`WP 页面读取失败: ${res.status} (${slug})`);
  const arr = (await res.json()) as WPPage[];
  return arr[0] ?? null;
}

/** 读取所有已发布页面（用于生成静态参数/导航等）。 */
export async function getWpPages(): Promise<WPPage[]> {
  const res = await fetch(
    `${WP_API}/wp/v2/pages?status=publish&per_page=100&_fields=id,slug,title,acf`,
    { cache: "no-store" }
  );
  if (!res.ok) throw new Error(`WP 页面列表读取失败: ${res.status}`);
  return res.json() as Promise<WPPage[]>;
}

// 读取 acf 里的字符串（带默认值）
export function fieldStr(acf: WPPage["acf"], key: string, fallback = ""): string {
  const v = acf?.[key];
  return typeof v === "string" && v !== "" ? decodeEntities(v) : fallback;
}

// 读取 acf 里的二维列表（带默认值）
export function fieldList(acf: WPPage["acf"], key: string, fallback: string[][] = []): string[][] {
  const v = acf?.[key];
  if (Array.isArray(v) && v.length && Array.isArray(v[0])) {
    return (v as string[][]).map((row) => row.map((cell) => decodeEntities(String(cell))));
  }
  return fallback;
}

/** 格式化文章日期（英文站，Intl 统一处理，避免硬编码格式） */
export function formatPostDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric", month: "short", year: "numeric", timeZone: "UTC",
  }).format(d);
}

// 读取 acf 里的一维列表
export function fieldItems(acf: WPPage["acf"], key: string, fallback: string[] = []): string[] {
  const v = acf?.[key];
  if (Array.isArray(v) && v.length && typeof v[0] === "string") {
    return (v as string[]).map((s) => decodeEntities(String(s)));
  }
  return fallback;
}
