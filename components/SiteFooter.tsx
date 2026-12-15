import type { HomeContent } from "@/lib/wp";

/** 全站页脚：内容全部来自后台「网站内容」，导航到这里的所有页面。 */
export function SiteFooter({ c }: { c: HomeContent }) {
  return (
    <footer className="bg-green py-12 text-white/75">
      <div className="wrap">
        <div className="flex flex-col gap-8 border-b border-white/15 pb-8 sm:flex-row sm:justify-between">
          <div>
            <div className="font-serif text-xl tracking-[0.2em] text-white" translate="no">{c.nav_brand}</div>
            <p className="mt-2 max-w-xs text-[13px]">{c.foot_tagline}</p>
          </div>
          <div className="grid grid-cols-2 gap-8 text-[13px] sm:grid-cols-3">
            <div>
              <h3 className="mb-3 text-sm font-medium text-white">{c.foot_explore_title}</h3>
              {c.foot_explore_links.map(([href, label], i) => (
                <a key={i} href={href} className="block py-1 transition-colors hover:text-white">{label}</a>
              ))}
            </div>
            <div>
              <h3 className="mb-3 text-sm font-medium text-white">{c.foot_partners_title}</h3>
              {c.foot_partners_links.map(([href, label], i) => (
                <a key={i} href={href} className="block py-1 transition-colors hover:text-white">{label}</a>
              ))}
            </div>
            <div>
              <h3 className="mb-3 text-sm font-medium text-white">{c.foot_contact_title}</h3>
              {c.foot_contact_links.map(([href, label], i) => (
                <a key={i} href={href} className="block py-1 transition-colors hover:text-white">{label}</a>
              ))}
            </div>
          </div>
        </div>
        <p className="pt-6 text-center text-[11px] text-white/50">{c.foot_copyright}</p>
      </div>
    </footer>
  );
}
