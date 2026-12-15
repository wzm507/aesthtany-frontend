// 产品数据来源：aesthtany.store 官网真实产品
// moq 为起订量信息；本站不对外展示任何价格
// 后续接入 WordPress：产品录入 WP 后台后，可用 lib/wp.ts 的 getProducts() 替换本静态数据

export type Category =
  | "FaceMasks" | "Scrubs" | "Creams" | "BodyWash" | "Serums" | "HandFoot"
  | "Cleansers" | "BodyCare" | "MaskPowder" | "Soap" | "HandCream" | "HairCare";

/** 首页与产品页露出的 6 个主分类；“其他”合并剩余 6 类 */
export const OTHER_CATEGORIES: Category[] = [
  "Cleansers", "BodyCare", "MaskPowder", "Soap", "HandCream", "HairCare",
];

export interface Product {
  id: string;
  name: string;
  category: Category;
  categoryLabel: string;
  benefit: string;
  keyIngredient: string;
  size: string;
  moq: number;
  moqUnit: string;
  art: "blue" | "pink" | "cream" | "green";
  badge?: string;
  /** 后台上传的产品图 URL（列表卡用较小尺寸），留空时用 CSS 占位瓶身 */
  image?: string;
  /** 原始高清图 URL，详情页优先用它显示，避免缩略图模糊 */
  imageFull?: string;
  /** WP 文章 slug，用于详情页 /product/[slug]；静态兜底时用 id */
  slug?: string;
  /** 详情页介绍，留空时前端用 benefit+ingredient 兜底 */
  detailIntro?: string;
  /** 详情页卖点列表，留空时前端自动生成 */
  detailHighlights?: string[];
  /** 同产品不同功效/规格的变体，详情页可切换 */
  variants?: ProductVariant[];
  /** 详情页介绍图集 URL 列表（主图之外的细节图） */
  gallery?: string[];
}

/** 产品变体：一个 SKU 下的不同功效/规格，各自有 MOQ 与 SKU */
export interface ProductVariant {
  name: string;
  moq: number;
  sku?: string;
}

export const products: Product[] = [
  {
    id: "ghk-cu-cream",
    name: "GHK-Cu Copper Peptide Firming Cream 60g",
    category: "Serums",
    categoryLabel: "Face · Moisturizer",
    benefit: "Firming, dullness, visible lift",
    keyIngredient: "GHK-Cu copper peptide",
    size: "60 g",
    moq: 300,
    moqUnit: "pcs",
    art: "blue",
    badge: "BEST",
  },
  {
    id: "pdrn-serum",
    name: "PDRN Salmon DNA Repair Serum",
    category: "Serums",
    categoryLabel: "Face · Serum",
    benefit: "Skin recovery, elasticity, repair",
    keyIngredient: "PDRN (salmon DNA)",
    size: "30 ml",
    moq: 300,
    moqUnit: "pcs",
    art: "pink",
  },
  {
    id: "5in1-serum",
    name: "5-in-1 Facial Serum: Fix Dullness & Fine Lines",
    category: "Serums",
    categoryLabel: "Face · Serum",
    benefit: "Dullness, fine lines, simplified routine",
    keyIngredient: "Multi-peptide complex",
    size: "30 ml",
    moq: 300,
    moqUnit: "pcs",
    art: "blue",
  },
  {
    id: "vitc-ha-set",
    name: "5-Piece Vitamin C & Hyaluronic Acid Set",
    category: "HandCream",
    categoryLabel: "Face · Sets",
    benefit: "Dull, dehydrated skin; all-in-one routine",
    keyIngredient: "Vitamin C + hyaluronic acid",
    size: "5-piece set",
    moq: 200,
    moqUnit: "sets",
    art: "cream",
    badge: "SET",
  },
  {
    id: "copper-lotion",
    name: "Blue Copper Peptide Soothing Lotion",
    category: "FaceMasks",
    categoryLabel: "Body · Lotion",
    benefit: "Redness, damaged barrier, soothing",
    keyIngredient: "Blue copper peptide",
    size: "150 ml",
    moq: 300,
    moqUnit: "pcs",
    art: "blue",
  },
  {
    id: "capsule-cream",
    name: "Capsule Face Cream Gel for Dryness & Anti-Aging",
    category: "FaceMasks",
    categoryLabel: "Face · Moisturizer",
    benefit: "Dryness, dull skin, anti-aging",
    keyIngredient: "Capsule encapsulated actives",
    size: "50 g",
    moq: 300,
    moqUnit: "pcs",
    art: "pink",
  },
  {
    id: "cherry-blossom-set",
    name: "Cherry Blossom 8-Piece Deep Hydration Set",
    category: "HandCream",
    categoryLabel: "Face · Sets",
    benefit: "Dry, dull skin; deep hydration",
    keyIngredient: "Cherry blossom extract",
    size: "8-piece set",
    moq: 200,
    moqUnit: "sets",
    art: "pink",
    badge: "SET",
  },
  {
    id: "copper-repair-set",
    name: "Copper Peptide Repair Set (Serum + Cream + Lotion)",
    category: "HandCream",
    categoryLabel: "Face · Sets",
    benefit: "Saggy, dull, damaged skin barrier",
    keyIngredient: "Copper peptide",
    size: "3-piece set",
    moq: 200,
    moqUnit: "sets",
    art: "blue",
  },
  {
    id: "rice-hydration-set",
    name: "6-Piece Rice Hydration Gift Set for Sensitive Skin",
    category: "FaceMasks",
    categoryLabel: "Face · Sets",
    benefit: "Dry, flaky skin; sensitive complexions",
    keyIngredient: "Rice ferment",
    size: "6-piece set",
    moq: 200,
    moqUnit: "sets",
    art: "cream",
  },
  {
    id: "hand-mask",
    name: "10-Minute Hand Mask for Dry, Rough, Aging Hands",
    category: "HandFoot",
    categoryLabel: "Hand · Mask",
    benefit: "Dry, cracked, rough hands",
    keyIngredient: "Botanical oils",
    size: "pair",
    moq: 500,
    moqUnit: "pairs",
    art: "green",
  },
  {
    id: "soap-set-12",
    name: "12-Piece Gentle Botanical Soap Set",
    category: "BodyWash",
    categoryLabel: "Body · Soap",
    benefit: "Dry, tired skin; gentle cleansing",
    keyIngredient: "Botanical extracts",
    size: "12-piece set",
    moq: 300,
    moqUnit: "sets",
    art: "green",
  },
  {
    id: "fruit-soap-box",
    name: "12-Piece Handmade Fruit Soap Box",
    category: "BodyWash",
    categoryLabel: "Body · Soap",
    benefit: "Itchy skin; sensitive skin cleansing",
    keyIngredient: "Rose & kiwi extracts",
    size: "12-piece box",
    moq: 300,
    moqUnit: "boxes",
    art: "green",
  },
  {
    id: "fruit-body-scrub",
    name: "Fruit Exfoliating Body Scrub 280g",
    category: "BodyWash",
    categoryLabel: "Body · Scrub",
    benefit: "Rough skin, dry skin, glow",
    keyIngredient: "Fruit acids",
    size: "280 g",
    moq: 300,
    moqUnit: "pcs",
    art: "cream",
  },
  {
    id: "aha-body-oil",
    name: "No-Scrub AHA Body Peeling Oil for Bright Skin",
    category: "FaceMasks",
    categoryLabel: "Body · Oil",
    benefit: "Dark elbows, rough knees, brightening",
    keyIngredient: "AHA",
    size: "120 ml",
    moq: 300,
    moqUnit: "pcs",
    art: "cream",
  },
  {
    id: "foot-hand-mask",
    name: "Nourishing Foot & Hand Mask for Cracked Skin",
    category: "HandFoot",
    categoryLabel: "Body · Mask",
    benefit: "Cracked heels, rough hands",
    keyIngredient: "Nourishing botanical blend",
    size: "40 g",
    moq: 500,
    moqUnit: "pcs",
    art: "green",
  },
  {
    id: "hand-cream-set",
    name: "5-Piece Moisturizing Hand Cream Set",
    category: "HandFoot",
    categoryLabel: "Hand · Sets",
    benefit: "Dry hands, daily moisture",
    keyIngredient: "Shea & botanical oils",
    size: "5-piece set",
    moq: 300,
    moqUnit: "sets",
    art: "pink",
  },
];

export const categories: { key: Category | "All"; name: string; blurb: string }[] = [
  { key: "All", name: "All products", blurb: "The full range, ready for your shelves." },
  { key: "FaceMasks", name: "Face masks", blurb: "Sheet, gel, peel-off and mud masks." },
  { key: "Scrubs", name: "Scrubs", blurb: "Fruity exfoliators and peeling care." },
  { key: "Creams", name: "Creams & lotions", blurb: "Daily moisture, capsule creams and neck care." },
  { key: "BodyWash", name: "Body wash", blurb: "Nourishing and brightening body washes." },
  { key: "Serums", name: "Serums", blurb: "Peptides, vitamin C and targeted actives." },
  { key: "HandFoot", name: "Hand & foot masks", blurb: "Masks for hard-working hands and feet." },
];
