"use client";

import { useState } from "react";
import { ProductArt } from "@/components/ProductArt";

/**
 * 产品图集：主图 + 介绍图，点击缩略图切换大图。
 * 服务端 SSR 时默认显示第一张（主图），无 JS 也能看到主图。
 */
export function ProductGallery({
  cover,
  gallery,
  art,
  label,
  badge,
  theme = "default",
}: {
  cover?: string;
  gallery?: string[];
  art: "blue" | "pink" | "cream" | "green";
  label: string;
  badge?: string;
  theme?: "default" | "sado";
}) {
  const images = [cover, ...(gallery || [])].filter(Boolean) as string[];
  const [active, setActive] = useState(0);
  const showThumbs = images.length > 1;

  return (
    <div className={theme === "sado" ? "sado-gallery" : "overflow-hidden rounded-lg"}>
      {/* 主图固定为正方形尺寸（与 yellow-peeling-oil 详情页一致）：图片完整显示不裁切，超出自动缩小，背景纯白 */}
      <div
        className={
          theme === "sado"
            ? "sado-mainframe relative aspect-square w-full overflow-hidden bg-white"
            : "w-full overflow-hidden bg-white"
        }
      >
        {images.length > 0 ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={images[active]}
            alt={label}
            className={
              theme === "sado"
                ? "absolute inset-0 block h-full w-full object-contain"
                : "block h-auto w-full object-contain"
            }
          />
        ) : (
          <ProductArt art={art} label={label} badge={badge} className="aspect-square w-full !rounded-none" />
        )}
      </div>

      {/* 详情图在主图下方：等宽网格，始终整齐排列不溢出 */}
      {showThumbs && (
        <div
          className={theme === "sado" ? "sado-thumbs" : "grid grid-cols-5 gap-2 border-t border-line bg-white p-3 sm:grid-cols-8"}
          role="tablist"
          aria-label="Product images"
        >
          {images.map((src, i) => (
            <button
              key={i}
              type="button"
              role="tab"
              aria-selected={active === i}
              aria-label={`View product image ${i + 1}`}
              onClick={() => setActive(i)}
              className={
                theme === "sado"
                  ? `sado-thumb ${active === i ? "is-active" : ""}`
                  : `aspect-square w-full overflow-hidden rounded border-2 bg-white transition-colors ${
                      active === i ? "border-rose" : "border-line hover:border-muted"
                    }`
              }
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt="" className="h-full w-full object-contain" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
