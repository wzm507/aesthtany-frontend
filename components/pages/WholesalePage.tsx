import { StatementHero, SectionHead, CtaBand } from "@/components/PageParts";
import { fieldStr, fieldList, type WPPage } from "@/lib/wp";

export function WholesalePage({ page }: { page: WPPage }) {
  const a = page.acf;
  const steps = fieldList(a, "steps_items");
  const tiers = fieldList(a, "tiers_items");
  const perks = fieldList(a, "perks_items");

  return (
    <>
      {/* 深色重点 hero：批发商先看到"怎么写、多少量、多久到" */}
      <StatementHero
        eyebrow={fieldStr(a, "hero_eyebrow", "Wholesale program")}
        title={fieldStr(a, "hero_title", "A straightforward way to stock the range.")}
        desc={fieldStr(a, "hero_desc")}
        facts={[["200", "Pieces typical MOQ"], ["25", "Days lead time"], ["20+", "Markets supplied"], ["3", "Volume tiers"]]}
      >
        <div className="mt-7">
          <a href="/contact" className="btn !bg-rose !text-white hover:!bg-rose-deep">Apply for wholesale →</a>
        </div>
      </StatementHero>

      {/* 合作流程 */}
      <section className="bg-cream py-14">
        <div className="wrap">
          <SectionHead
            eyebrow={fieldStr(a, "steps_eyebrow", "How it works")}
            title={fieldStr(a, "steps_title", "Four steps to stocking us")}
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map(([n, title, desc], i) => (
              <div key={i} className="rounded-lg border border-line bg-white p-6">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-blush font-serif text-sm text-rose">{n}</span>
                <h3 className="mt-4 text-base font-medium">{title}</h3>
                <p className="mt-2 text-[13px] leading-relaxed text-muted">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 合作分档：突出中间档 */}
      <section className="bg-cream pb-14">
        <div className="wrap">
          <SectionHead
            eyebrow={fieldStr(a, "tiers_eyebrow", "Volume tiers")}
            title={fieldStr(a, "tiers_title", "Better margins as you move more")}
          />
          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {tiers.map(([name, threshold, third, fourth], i) => {
              const desc = fourth || third;
              return (
              <div
                key={i}
                className={`rounded-lg border p-6 ${i === 1 ? "border-rose bg-white shadow-[0_8px_26px_rgba(176,21,191,0.08)]" : "border-line bg-white"}`}
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-medium">{name}</h3>
                  {i === 1 && <span className="rounded-sm bg-rose px-2 py-0.5 text-[10px] text-white">POPULAR</span>}
                </div>
                <div className="mt-3 font-serif text-xl text-gold-deep">{threshold}</div>
                <p className="mt-3 border-t border-line pt-3 text-[13px] leading-relaxed text-muted">{desc}</p>
              </div>
            );})}
          </div>
          <p className="mt-6 text-center text-xs text-muted">
            Volume tiers are indicative. Full terms are confirmed in your written quotation.
          </p>
        </div>
      </section>

      {/* 合作权益 */}
      <section className="bg-cream pb-14">
        <div className="wrap">
          <div className="panel">
            <SectionHead
              eyebrow={fieldStr(a, "perks_eyebrow", "Partner support")}
              title={fieldStr(a, "perks_title", "What you get when you stock us")}
            />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {perks.map(([n, title, desc], i) => (
                <div key={i} className="rounded-lg border border-line bg-cream p-6">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-blush font-serif text-sm text-rose" aria-hidden="true">{n}</span>
                  <h3 className="mt-3 text-base font-medium">{title}</h3>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-muted">{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <CtaBand
        title={fieldStr(a, "cta_title", "Ready to partner with us?")}
        desc={fieldStr(a, "cta_desc")}
        btn={fieldStr(a, "cta_btn", "Apply for wholesale")}
        href="/contact"
      />
    </>
  );
}
