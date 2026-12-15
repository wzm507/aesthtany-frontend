import Link from "next/link";
import { CompactHero, CtaBand } from "@/components/PageParts";
import { formatPostDate, fieldStr, type WPPage, type BlogPost } from "@/lib/wp";

export function BlogPage({ page, posts }: { page: WPPage; posts: BlogPost[] }) {
  const a = page.acf;
  const [featured, ...rest] = posts;
  const readMore = fieldStr(a, "read_more", "Read article →");

  return (
    <>
      <CompactHero
        eyebrow={fieldStr(a, "hero_eyebrow", "Field notes")}
        title={fieldStr(a, "hero_title", "Notes from the wholesale side of skincare.")}
        desc={fieldStr(a, "hero_desc")}
        badge={`${posts.length} articles`}
      />

      <section className="bg-cream pb-16">
        <div className="wrap">
          {posts.length === 0 ? (
            <div className="panel text-center text-sm text-muted">
              {fieldStr(a, "empty", "No articles published yet — check back soon.")}
            </div>
          ) : (
            <>
              {/* 置顶最新文章：大卡片，抓眼球 */}
              {featured && (
                <article className="panel mb-6 !p-0 overflow-hidden">
                  <Link href={`/blog/${featured.slug}`} className="group grid md:grid-cols-[1.4fr_1fr]">
                    <div className="flex flex-col justify-center p-8 sm:p-10">
                      <span className="eyebrow">Latest · {formatPostDate(featured.date)}</span>
                      <h2 className="mt-3 text-2xl font-medium leading-snug text-green sm:text-3xl group-hover:text-rose">
                        {featured.title}
                      </h2>
                      <p className="mt-4 text-[14px] leading-relaxed text-muted">{featured.excerpt}</p>
                      <span className="link-arrow mt-6 inline-flex items-center gap-1 text-sm font-medium text-rose">
                        {readMore} <span aria-hidden="true">→</span>
                      </span>
                    </div>
                    <div
                      className="flex min-h-[200px] items-center justify-center md:min-h-full"
                      style={{ background: "var(--blush)" }}
                      aria-hidden="true"
                    >
                      <div className="font-serif text-5xl tracking-[0.2em] text-rose/30" translate="no">A</div>
                    </div>
                  </Link>
                </article>
              )}

              {/* 其余文章：容器内的卡片网格 */}
              {rest.length > 0 && (
                <div className="panel">
                  <h2 className="sr-only">{fieldStr(a, "list_title", "From the journal")}</h2>
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {rest.map((post) => (
                      <article key={post.id} className="flex flex-col rounded-lg border border-line bg-cream p-6 transition-[border-color,transform] duration-200 hover:-translate-y-0.5 hover:border-rose">
                        <span className="text-[12px] uppercase tracking-wider text-gold-deep">{formatPostDate(post.date)} · {post.readMin} min read</span>
                        <h3 className="mt-3 text-base font-medium leading-snug text-green">{post.title}</h3>
                        <p className="mt-2 flex-1 text-[13px] leading-relaxed text-muted">{post.excerpt}</p>
                        <Link href={`/blog/${post.slug}`} className="link-arrow mt-4 inline-flex items-center gap-1 text-xs font-medium text-rose">
                          {readMore} <span aria-hidden="true">→</span>
                        </Link>
                      </article>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      <CtaBand
        title={fieldStr(a, "cta_title", "Have a question we should write about?")}
        desc={fieldStr(a, "cta_desc")}
        btn={fieldStr(a, "cta_btn", "Contact us")}
        href="/contact"
      />
    </>
  );
}
