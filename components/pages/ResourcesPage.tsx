import { CompactHero, SectionHead, CtaBand } from "@/components/PageParts";
import { fieldStr, fieldList, type WPPage } from "@/lib/wp";

export function ResourcesPage({ page }: { page: WPPage }) {
  const a = page.acf;
  const items = fieldList(a, "items");

  return (
    <>
      <CompactHero
        eyebrow={fieldStr(a, "hero_eyebrow", "Resources")}
        title={fieldStr(a, "hero_title", "The details that build confidence.")}
        desc={fieldStr(a, "hero_desc")}
        badge="Field notes for buyers"
      />

      <section className="bg-cream pb-14">
        <div className="wrap">
          <div className="panel">
            <SectionHead
              eyebrow={fieldStr(a, "items_eyebrow", "Field notes")}
              title={fieldStr(a, "items_title", "Read before you list")}
            />
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {items.map(([n, cat, title, desc], i) => (
                <article key={i} className="flex flex-col rounded-lg border border-line bg-cream p-6">
                  <div className="flex items-center justify-between">
                    <span className="font-serif text-sm text-gold-deep">{n}</span>
                    <span className="rounded-full bg-blush px-2.5 py-0.5 text-[10px] uppercase tracking-wide text-rose">{cat}</span>
                  </div>
                  <h3 className="mt-4 text-base font-medium leading-snug">{title}</h3>
                  <p className="mt-2 flex-1 text-[13px] leading-relaxed text-muted">{desc}</p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      <CtaBand
        title={fieldStr(a, "cta_title", "Questions about a formula?")}
        desc={fieldStr(a, "cta_desc")}
        btn={fieldStr(a, "cta_btn", "Contact us")}
        href="/contact"
      />
    </>
  );
}
