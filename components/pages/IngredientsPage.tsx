import { SplitHero, SectionHead, CtaBand } from "@/components/PageParts";
import { fieldStr, fieldList, type WPPage } from "@/lib/wp";

export function IngredientsPage({ page }: { page: WPPage }) {
  const a = page.acf;
  const items = fieldList(a, "items");

  return (
    <>
      {/* 左文右成分卡：成分页用粉色视觉 + 成分 chip */}
      <SplitHero
        eyebrow={fieldStr(a, "hero_eyebrow", "Ingredient index")}
        title={fieldStr(a, "hero_title", "Actives your buyers already ask for.")}
        desc={fieldStr(a, "hero_desc")}
        art="pink"
        artLabel="GHK-Cu|PDRN|VIT C"
        badge={fieldStr(a, "hero_badge", "5 actives in focus")}
        chips={["GHK-Cu", "PDRN", "Vitamin C", "Niacinamide", "Hyaluronic acid"]}
        right={
          <div className="grid grid-cols-2 gap-3">
            {["GHK-Cu", "PDRN", "VIT C", "NIACIN"].map((tag, i) => (
              <div key={i} className="rounded-xl border border-line bg-white p-4 text-center shadow-[0_6px_20px_rgba(32,58,52,0.05)]">
                <div className={`mx-auto mb-2 h-10 w-10 rounded-full ${i % 2 ? "bg-blush" : "bg-green/5"}`} style={{ background: i % 2 ? "var(--blush)" : "#EAF0F5" }} aria-hidden="true" />
                <span className="font-serif text-xs tracking-wide text-green">{tag}</span>
              </div>
            ))}
          </div>
        }
      />

      {/* 成分列表 */}
      <section className="bg-cream pb-14">
        <div className="wrap">
          <div className="panel">
            <SectionHead
              eyebrow={fieldStr(a, "items_eyebrow", "The short version")}
              title={fieldStr(a, "items_title", "What each active actually does")}
            />
            <div className="divide-y divide-line">
              {items.map(([name, benefit, desc], i) => (
                <div key={i} className="grid gap-4 py-6 first:pt-0 last:pb-0 md:grid-cols-[220px_1fr]">
                  <div>
                    <h3 className="text-lg font-medium text-green">{name}</h3>
                    {benefit && <span className="mt-1 inline-block rounded-full bg-blush px-2.5 py-0.5 text-[10px] uppercase tracking-wide text-rose">{benefit}</span>}
                  </div>
                  <p className="text-[14px] leading-relaxed text-muted">{desc}</p>
                </div>
              ))}
            </div>
          </div>
          {fieldStr(a, "note") && (
            <p className="mt-5 rounded-lg border border-line bg-white p-5 text-[13px] leading-relaxed text-muted">
              {fieldStr(a, "note")}
            </p>
          )}
        </div>
      </section>

      <CtaBand
        title={fieldStr(a, "cta_title", "Want the full INCI list?")}
        desc={fieldStr(a, "cta_desc")}
        btn={fieldStr(a, "cta_btn", "Request the spec sheet")}
        href="/contact"
      />
    </>
  );
}
