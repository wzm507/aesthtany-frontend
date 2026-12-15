import { CompactHero, CtaBand, SectionHead } from "@/components/PageParts";
import { InquiryForm } from "@/components/InquiryForm";
import { fieldStr, fieldList, type WPPage, type HomeContent } from "@/lib/wp";

export function ContactPage({ page, c }: { page: WPPage; c: HomeContent }) {
  const a = page.acf;
  const channels = fieldList(a, "channels");

  return (
    <>
      <CompactHero
        eyebrow={fieldStr(a, "hero_eyebrow", "Get in touch")}
        title={fieldStr(a, "hero_title", "Let’s talk about your market.")}
        desc={fieldStr(a, "hero_desc")}
        badge="Reply within 2–3 working days"
      />

      <section className="bg-cream pb-14">
        <div className="wrap grid gap-6 md:grid-cols-2">
          <div className="panel">
            <SectionHead
              eyebrow={fieldStr(a, "channels_eyebrow", "Other ways to reach us")}
              title={fieldStr(a, "channels_title", "Prefer a direct line?")}
              center={false}
            />
            <div className="space-y-3">
              {channels.map(([name, value, href], i) => (
                <div key={i} className="rounded-lg border border-line bg-cream p-5">
                  <div className="text-[11px] uppercase tracking-wider text-muted">{name}</div>
                  {href && href !== "#" ? (
                    <a href={href} className="mt-1 block text-[15px] font-medium text-green transition-colors hover:text-rose">{value}</a>
                  ) : (
                    <div className="mt-1 text-[15px] font-medium text-green">{value}</div>
                  )}
                </div>
              ))}
            </div>
            {fieldStr(a, "faq_note") && (
              <p className="mt-6 rounded-lg bg-blush p-5 text-[13px] leading-relaxed text-muted">
                {fieldStr(a, "faq_note")}
              </p>
            )}
          </div>
          <div className="panel">
            <InquiryForm c={c} />
          </div>
        </div>
      </section>

      <CtaBand
        title={fieldStr(a, "cta_title", "Just want to browse first?")}
        desc={fieldStr(a, "cta_desc")}
        btn={fieldStr(a, "cta_btn", "View the catalogue")}
        href="/products"
      />
    </>
  );
}
