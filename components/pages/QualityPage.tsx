import { StatementHero, SectionHead, CtaBand } from "@/components/PageParts";
import { fieldStr, fieldList, type WPPage } from "@/lib/wp";

export function QualityPage({ page }: { page: WPPage }) {
  const a = page.acf;
  const checks = fieldList(a, "checks");
  const docs = fieldList(a, "docs");

  return (
    <>
      {/* 深色 hero：品质合规是采购决策的硬指标，用强对比 */}
      <StatementHero
        eyebrow={fieldStr(a, "hero_eyebrow", "Quality & compliance")}
        title={fieldStr(a, "hero_title", "Documentation you can hand to your customs broker.")}
        desc={fieldStr(a, "hero_desc")}
        facts={[["COA", "Per batch"], ["SDS", "Available"], ["INCI", "Full list"], ["25", "Days lead time"]]}
      />

      {/* 质检项 */}
      <section className="bg-cream py-14">
        <div className="wrap">
          <SectionHead
            eyebrow={fieldStr(a, "checks_eyebrow", "Batch control")}
            title={fieldStr(a, "checks_title", "Checked before it leaves")}
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {checks.map(([n, title, desc], i) => (
              <div key={i} className="flex gap-4 rounded-lg border border-line bg-white p-6">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blush font-serif text-sm text-rose">{n}</span>
                <div>
                  <h3 className="text-base font-medium">{title}</h3>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-muted">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 可提供文件 */}
      <section className="bg-cream pb-14">
        <div className="wrap">
          <div className="panel">
            <SectionHead
              eyebrow={fieldStr(a, "docs_eyebrow", "Paperwork")}
              title={fieldStr(a, "docs_title", "Available on request")}
            />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {docs.map(([name, desc], i) => (
                <div key={i} className="rounded-lg border border-line bg-cream p-5">
                  <h3 className="text-[15px] font-medium text-green">{name}</h3>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-muted">{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <CtaBand
        title={fieldStr(a, "cta_title", "Need a document sample?")}
        desc={fieldStr(a, "cta_desc")}
        btn={fieldStr(a, "cta_btn", "Request documents")}
        href="/contact"
      />
    </>
  );
}
