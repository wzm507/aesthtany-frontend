import type { Product } from "@/lib/products";

// CSS 绘制的产品占位图，沿用用户认可的原方案（真实产品图有防盗链，后续可替换）
const artBg: Record<Product["art"], string> = {
  blue: "#EAF0F5",
  pink: "#F5E6EC",
  cream: "#F3EFE9",
  green: "#E9EFE9",
};

export function ProductArt({
  art,
  label,
  badge,
  image,
  className = "",
}: {
  art: Product["art"];
  label: string;
  badge?: string;
  /** 后台「特色图片」上传的产品图 URL；留空回退到 CSS 占位瓶身 */
  image?: string;
  className?: string;
}) {
  const lines = label.split("|");
  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden rounded-md ${className}`}
      style={{ background: artBg[art] }}
      aria-hidden="true"
    >
      {badge && (
        <span className="absolute top-2 left-2 z-10 rounded-sm bg-rose px-1.5 py-0.5 text-[10px] font-medium text-white">
          {badge}
        </span>
      )}
      {image ? (
        // 后台上传的真实产品图：等比完整显示，不裁切；懒加载
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={image}
          alt=""
          loading="lazy"
          className="h-full w-full object-contain p-2"
        />
      ) : (
      <div
        className="relative rounded-lg"
        style={{
          width: 74,
          height: lines.length > 2 ? 118 : 92,
          background:
            "linear-gradient(90deg,#D5DEE8 0%,#F6F9FC 40%,#DDE6EE 100%)",
          boxShadow:
            "inset 0 -8px 14px rgba(80,110,140,.12), 0 8px 16px rgba(60,90,120,.15)",
        }}
      >
        <span
          className="absolute left-1/2 rounded-sm"
          style={{
            top: -16,
            width: 34,
            height: 18,
            transform: "translateX(-50%)",
            background: "linear-gradient(90deg,#B8912F,#E3C468 45%,#B8912F)",
          }}
        />
        <span
          className="absolute flex flex-col items-center justify-center rounded-sm bg-white px-1 text-center"
          style={{
            left: 7,
            right: 7,
            top: "36%",
            height: "38%",
            color: "var(--green)",
            fontFamily: "var(--font-serif)",
            fontSize: 8,
            letterSpacing: "0.06em",
            lineHeight: 1.25,
          }}
        >
          {lines.map((l, i) => (
            <span key={i}>{l}</span>
          ))}
        </span>
      </div>
      )}
    </div>
  );
}
