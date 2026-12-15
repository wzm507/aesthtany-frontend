import { CompactHero, SectionHead, CtaBand } from "@/components/PageParts";
import { ProductArt } from "@/components/ProductArt";
import { fieldStr, fieldList, type WPPage } from "@/lib/wp";

export function AboutPage({ page }: { page: WPPage }) {
  const a = page.acf;
  const paras = fieldList(a, "story_paras");
  const stats = fieldList(a, "stats_items");
  const values = fieldList(a, "values_items");
  const proof = fieldList(a, "proof_items");

  return (
    <>
      <CompactHero
        eyebrow={fieldStr(a, "hero_eyebrow", "Who we are")}
        title={fieldStr(a, "hero_title", "A small brand with a clear standard.")}
        desc={fieldStr(a, "hero_desc")}
        badge="Wholesale only · Worldwide"
      />

      {/* 品牌故事：容器包裹的文字 + 装饰产品图 */}
      <section className="bg-cream pb-4">
        <div className="wrap">
          <div className="panel">
            <div className="grid items-center gap-12 md:grid-cols-2">
              <div className="flex justify-center gap-4">
                <div className="w-[160px] rounded-xl bg-white p-4 shadow-[0_6px_24px_rgba(32,58,52,0.06)]">
                  <ProductArt art="blue" label="GHK-Cu|COPPER|SERUM" className="h-[200px]" badge="NEW" />
                </div>
                <div className="mt-8 w-[160px] rounded-xl bg-white p-4 shadow-[0_6px_24px_rgba(32,58,52,0.06)]">
                  <ProductArt art="pink" label="PDRN|SALMON|CREAM" className="h-[180px]" />
                </div>
              </div>
              <div>
                <span className="eyebrow">{fieldStr(a, "story_eyebrow", "Our story")}</span>
                <h2 className="mt-2 text-3xl font-medium sm:text-4xl">{fieldStr(a, "story_title", "Built for the shelf")}</h2>
                <div className="mt-5 space-y-4 text-[14px] leading-relaxed text-muted">
                  {paras.map((row, i) => <p key={i}>{row[0]}</p>)}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 数据带 —— 白卡容器，与全站统一背景 */}
      <section className="bg-cream py-8">
        <div className="wrap">
          <div className="panel !py-9">
            <div className="grid grid-cols-2 gap-8 text-center md:grid-cols-4">
              {stats.map(([num, label], i) => {
                const isLong = /[a-zA-Z]/.test(num) || num.length > 6;
                return (
                  <div key={i}>
                    <div className={`stat-num${isLong ? " stat-num-long" : ""}`}>{num}</div>
                    <div className="mt-2 text-xs text-muted">{label}</div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 品牌背书：来自品牌资料的四大实质卖点 —— 把"源头工厂/多国注册"从口号变成可读的证据 */}
      {proof.length > 0 && (
        <section id="credentials" className="bg-cream pb-14">
          <div className="wrap">
            <SectionHead
              eyebrow={fieldStr(a, "proof_eyebrow", "Why you can trust the brand")}
              title={fieldStr(a, "proof_title", "Built on substance, not promises")}
            />
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              {proof.map(([n, title, desc], i) => (
                <div key={i} className="rounded-lg border border-line bg-white p-7">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-blush font-serif text-base text-rose" aria-hidden="true">{n}</span>
                  <h3 className="mt-4 text-lg font-medium">{title}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-muted">{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 理念 */}
      <section className="bg-cream pb-14">
        <div className="wrap">
          <SectionHead
            eyebrow={fieldStr(a, "values_eyebrow", "What we hold to")}
            title={fieldStr(a, "values_title", "Four things we do not compromise on")}
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {values.map(([n, title, desc], i) => (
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

      <CtaBand
        title={fieldStr(a, "cta_title", "Want to see the range?")}
        desc={fieldStr(a, "cta_desc")}
        btn={fieldStr(a, "cta_btn", "View the catalogue")}
        href="/products"
      />
    </>
  );
}
