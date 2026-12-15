import Link from "next/link";
import { CompactHero } from "@/components/PageParts";
import { ProductArt } from "@/components/ProductArt";
import { formatPostDate, type BlogPost } from "@/lib/wp";
import type { Product } from "@/lib/products";

export function BlogArticle({
  post,
  morePosts = [],
  featuredProducts = [],
}: {
  post: BlogPost;
  morePosts?: BlogPost[];
  featuredProducts?: Product[];
}) {
  const detailUrl = (p: Product) => `/product/${p.slug || p.id}`;

  return (
    <>
      <CompactHero
        eyebrow={`Journal · ${formatPostDate(post.date)}`}
        title={post.title}
        desc={post.excerpt}
        badge={`${post.readMin} min read`}
      />

      <article className="bg-cream pb-16">
        <div className="wrap">
          <div className="panel mx-auto max-w-3xl">
            <div
              className="prose-body"
              dangerouslySetInnerHTML={{ __html: post.content }}
            />
            {/* 正文内链：回到目录 + 批发申请 + 联系我们 */}
            <div className="mt-10 flex flex-wrap gap-x-6 gap-y-3 border-t border-line pt-6 text-sm font-medium">
              <Link href="/blog" className="link-arrow inline-flex items-center gap-2 text-rose">
                <span aria-hidden="true">←</span> All articles
              </Link>
              <Link href="/products" className="link-arrow inline-flex items-center gap-2 text-green">
                Explore the catalogue <span aria-hidden="true">→</span>
              </Link>
              <Link href="/wholesale" className="link-arrow inline-flex items-center gap-2 text-green">
                Wholesale program <span aria-hidden="true">→</span>
              </Link>
              <Link href="/contact" className="link-arrow inline-flex items-center gap-2 text-green">
                Request a quote <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
        </div>
      </article>

      {/* 内容型内链：相关文章（链接到其他文章页） */}
      {morePosts.length > 0 && (
        <section className="bg-white py-14">
          <div className="wrap">
            <h2 className="mb-6 text-2xl font-medium sm:text-3xl">More from the journal</h2>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
              {morePosts.map((m) => (
                <Link
                  key={m.id}
                  href={`/blog/${m.slug}`}
                  className="group flex flex-col rounded-lg border border-line bg-cream p-6 transition-[border-color,transform] duration-200 hover:-translate-y-0.5 hover:border-rose"
                >
                  <span className="text-[12px] uppercase tracking-wider text-gold-deep">
                    {formatPostDate(m.date)} · {m.readMin} min read
                  </span>
                  <h3 className="mt-3 text-base font-medium leading-snug text-green group-hover:text-rose">
                    {m.title}
                  </h3>
                  <p className="mt-2 line-clamp-2 flex-1 text-[13px] leading-relaxed text-muted">
                    {m.excerpt}
                  </p>
                  <span className="link-arrow mt-4 inline-flex items-center gap-1 text-xs font-medium text-rose">
                    Read article <span aria-hidden="true">→</span>
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 内容型内链：相关产品（链接到产品详情页） */}
      {featuredProducts.length > 0 && (
        <section className="bg-cream py-14">
          <div className="wrap">
            <div className="mb-6 flex items-end justify-between gap-4">
              <h2 className="text-2xl font-medium sm:text-3xl">Explore the range</h2>
              <Link href="/products" className="link-arrow inline-flex items-center gap-1 text-sm font-medium text-rose">
                View all products <span aria-hidden="true">→</span>
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-5 sm:grid-cols-4">
              {featuredProducts.map((p) => (
                <Link
                  key={p.id}
                  href={detailUrl(p)}
                  className="group overflow-hidden rounded-lg border border-line bg-white transition-[border-color,transform] duration-200 hover:-translate-y-0.5 hover:border-rose"
                >
                  <ProductArt
                    art={p.art}
                    label={p.name.split(":")[0].toUpperCase().replace(/\s+/g, " ").slice(0, 18)}
                    badge={p.badge}
                    image={p.image}
                    className="h-[150px] !rounded-none img-fade"
                  />
                  <div className="p-4">
                    <div className="text-[11px] uppercase tracking-wider text-muted">{p.categoryLabel}</div>
                    <h3 className="mt-1 line-clamp-2 text-[14px] font-medium leading-snug text-ink group-hover:text-green">
                      {p.name}
                    </h3>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
