"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

export function Nav({
  links, brand, cta, productsMenu = [], productsMenuLabel = "Shop by concern",
}: {
  links: string[][];
  brand: string;
  cta: string;
  productsMenu?: string[][];
  productsMenuLabel?: string;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [productsOpen, setProductsOpen] = useState(false);
  const [mobileProductsOpen, setMobileProductsOpen] = useState(false);
  const [atTop, setAtTop] = useState(true);
  const productsRef = useRef<HTMLDivElement>(null);
  const productsBtnRef = useRef<HTMLButtonElement>(null);
  const pathname = usePathname();

  const hasDropdown = productsMenu.length > 0;

  // 首页顶部：导航浮在 banner 大图上，用透明磨砂玻璃；滚动后或内页恢复实色
  useEffect(() => {
    const onScroll = () => setAtTop(window.scrollY <= 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  const glass = pathname === "/" && atTop && !mobileOpen;

  // Escape 关闭下拉并把焦点还给触发按钮；点击外部关闭
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        if (productsOpen) {
          setProductsOpen(false);
          productsBtnRef.current?.focus();
        }
        if (mobileOpen) setMobileOpen(false);
      }
    }
    function onClick(e: PointerEvent) {
      if (productsRef.current && !productsRef.current.contains(e.target as Node)) {
        setProductsOpen(false);
      }
    }
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onClick);
    };
  }, [productsOpen, mobileOpen]);

  // 路由变化时关闭所有菜单
  useEffect(() => {
    setMobileOpen(false);
    setProductsOpen(false);
  }, [pathname]);

  return (
    <nav
      aria-label="Main navigation"
      className={`nav-root sticky top-0 z-50 border-b transition-[background-color,border-color,box-shadow,backdrop-filter] duration-300 ${
        glass ? "nav-glass" : "border-line bg-cream/95 backdrop-blur"
      }`}
    >
      {/* 三栏等宽 grid：左品牌 / 中菜单（精确居中）/ 右 CTA，视觉平衡 */}
      <div className="wrap grid h-[72px] grid-cols-[1fr_auto_1fr] items-center gap-4">
        {/* 左：汉堡（移动端）+ 品牌 */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            className="inline-flex min-h-11 min-w-11 items-center justify-center md:hidden"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            aria-controls="mobile-menu"
            onClick={() => setMobileOpen((v) => !v)}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              {mobileOpen ? (
                <path d="M5 5l14 14M19 5L5 19" stroke="currentColor" strokeWidth="1.5" />
              ) : (
                <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="1.5" />
              )}
            </svg>
          </button>
          <a
            href="/"
            className="font-serif text-[22px] tracking-[0.2em] text-green transition-colors hover:text-rose"
            translate="no"
            aria-label={`${brand} — home`}
          >
            {brand}
          </a>
        </div>

        {/* 中：桌面菜单（在整页正中） */}
        <div className="hidden items-center justify-center gap-1.5 md:flex">
          {links.map(([href, label], i) => {
            const isProducts = href === "/products" && hasDropdown;
            const active = pathname === href || (isProducts && pathname.startsWith("/products"));

            if (!isProducts) {
              return (
                <a
                  key={`${href}-${i}`}
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={`rounded-lg px-3.5 py-2.5 text-[15px] transition-colors hover:text-rose ${
                    active ? "font-medium text-rose" : "text-ink"
                  }`}
                >
                  {label}
                </a>
              );
            }

            // Products 带下拉：hover / focus 打开，点击切换，键盘 Escape 关闭
            return (
              <div
                key={`${href}-${i}`}
                ref={productsRef}
                className="relative"
                onMouseEnter={() => setProductsOpen(true)}
                onMouseLeave={() => setProductsOpen(false)}
              >
                <button
                  ref={productsBtnRef}
                  type="button"
                  aria-haspopup="true"
                  aria-expanded={productsOpen}
                  aria-controls="products-mega-menu"
                  onClick={() => setProductsOpen((v) => !v)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2.5 text-[15px] transition-colors hover:text-rose ${
                    active ? "font-medium text-rose" : "text-ink"
                  }`}
                >
                  {label}
                  <svg
                    width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true"
                    className={`transition-transform duration-200 ${productsOpen ? "rotate-180" : ""}`}
                  >
                    <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>

                {productsOpen && (
                  <div
                    id="products-mega-menu"
                    className="absolute left-1/2 top-full w-[600px] -translate-x-1/2 pt-2"
                  >
                    <div className="rounded-xl border border-line bg-white p-6 shadow-[0_16px_40px_rgba(32,58,52,0.12)]">
                      <p className="mb-4 text-xs uppercase tracking-[0.14em] text-gold-deep">
                        {productsMenuLabel}
                      </p>
                      <div className="grid grid-cols-2 gap-2">
                        {productsMenu.map(([menuHref, name, sub], j) => (
                          <a
                            key={`${menuHref}-${j}`}
                            href={menuHref}
                            className="group rounded-lg px-4 py-3 transition-colors hover:bg-blush"
                          >
                            <span className="block text-[15px] font-medium text-green group-hover:text-rose">{name}</span>
                            {sub && <span className="mt-1 block text-xs leading-snug text-muted">{sub}</span>}
                          </a>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* 右：CTA */}
        <div className="flex justify-end">
          <a href="/contact" className="btn btn-primary !min-h-11 !px-5 !py-2.5 !text-[13px]">
            {cta}
          </a>
        </div>
      </div>

      {/* 移动端菜单 */}
      {mobileOpen && (
        <div id="mobile-menu" className="border-t border-line bg-cream px-5 py-3 md:hidden">
          {links.map(([href, label], i) => {
            const isProducts = href === "/products" && hasDropdown;
            if (!isProducts) {
              return (
                <a
                  key={`${href}-${i}`}
                  href={href}
                  onClick={() => setMobileOpen(false)}
                  className="block min-h-12 border-b border-line py-3.5 text-[15px] text-ink last:border-0"
                >
                  {label}
                </a>
              );
            }
            return (
              <div key={`${href}-${i}`} className="border-b border-line py-1 last:border-0">
                <div className="flex items-center justify-between">
                  <a href={href} onClick={() => setMobileOpen(false)} className="min-h-12 flex items-center text-[15px] text-ink">
                    {label}
                  </a>
                  <button
                    type="button"
                    aria-label={mobileProductsOpen ? "Collapse products" : "Expand products"}
                    aria-expanded={mobileProductsOpen}
                    onClick={() => setMobileProductsOpen((v) => !v)}
                    className="inline-flex min-h-11 min-w-11 items-center justify-center"
                  >
                    <svg
                      width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true"
                      className={`transition-transform duration-200 ${mobileProductsOpen ? "rotate-180" : ""}`}
                    >
                      <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </button>
                </div>
                {mobileProductsOpen && (
                  <div className="mb-2 ml-3 border-l-2 border-line pl-3">
                    {productsMenu.map(([menuHref, name], j) => (
                      <a
                        key={`${menuHref}-${j}`}
                        href={menuHref}
                        onClick={() => setMobileOpen(false)}
                        className="block min-h-11 py-2.5 text-sm text-muted"
                      >
                        {name}
                      </a>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </nav>
  );
}
