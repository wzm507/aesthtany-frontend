import { ProductArt } from "@/components/ProductArt";
import { ProductGallery } from "@/components/ProductGallery";
import { ProductTabs } from "@/components/ProductTabs";
import type { Product } from "@/lib/products";

/** 参考站风格的详情页：白底、左图右信息、双询价入口、Description / Specifications 标签页。 */
export function ProductDetailPage({
  product,
  related,
  whatsappNumber = "",
  whatsappMessage = "",
}: {
  product: Product;
  related: Product[];
  whatsappNumber?: string;
  whatsappMessage?: string;
}) {
  const shortName = product.name.split(":")[0].trim();
  const intro =
    product.detailIntro?.trim() ||
    `${product.benefit ? product.benefit + ". " : ""}Formulated with ${product.keyIngredient || "carefully selected actives"}, this ${product.categoryLabel.toLowerCase()} is built for partners who need consistent quality and predictable supply.`.trim();

  const highlights = product.detailHighlights?.length
    ? product.detailHighlights
    : [
        product.benefit || "Targeted skincare benefit",
        `Key active: ${product.keyIngredient || "selected actives"}`,
        `Format: ${product.size || "retail-ready"}`,
        "Documented batches and stable re-orders",
      ];

  const specs: [string, string][] = [
    ["Category", product.categoryLabel || product.category],
    ["Key ingredient", product.keyIngredient || "—"],
    ["Benefit", product.benefit || "—"],
    ["Size / format", product.size || "—"],
    ["MOQ", `${product.moq} ${product.moqUnit}`],
    ["SKU", product.id],
  ];

  const catHref = `/products?cat=${encodeURIComponent(product.category)}`;
  const contactHref = `/contact?product=${encodeURIComponent(product.name)}`;
  const waDigits = whatsappNumber.replace(/[^0-9]/g, "");
  const waText = (whatsappMessage || "Hello, I would like a wholesale quote for {product}.")
    .replace(/\{product\}/g, product.name);
  const waHref = waDigits
    ? `https://wa.me/${waDigits}?text=${encodeURIComponent(waText)}`
    : contactHref;

  const detailUrl = (p: Product) => `/product/${p.slug || p.id}`;

  const description = (
    <div className="sado-prose">
      <h2 className="sado-h2">Product Overview</h2>
      <p>{intro}</p>

      <h2 className="sado-h2">Key Features &amp; Benefits</h2>
      <ul className="sado-bullets">
        {highlights.map((h, i) => {
          const colon = h.indexOf(":");
          const lead = colon > 0 ? h.slice(0, colon) : "";
          const rest = colon > 0 ? h.slice(colon + 1).trim() : h;
          return (
            <li key={i}>
              {lead && <strong>{lead}:</strong>} {rest}
            </li>
          );
        })}
      </ul>

      <h2 className="sado-h2">Built for Wholesale Partners</h2>
      <p>
        This SKU is supplied through our wholesale channel only. We support distributors,
        importers and retail partners with documented quality and dependable replenishment.
      </p>
      <ul className="sado-bullets">
        <li><strong>Volume terms:</strong> confirmed in writing once quantities and destination are clear.</li>
        <li><strong>Low trial MOQ:</strong> start small to validate your market, then scale with volume tiers.</li>
        <li><strong>Ready-to-list assets:</strong> product shots and English copy for your catalogue.</li>
      </ul>

      <h2 className="sado-h2">How to Order</h2>
      <ol className="sado-steps">
        <li>Send an enquiry with the SKU, target quantity and destination market.</li>
        <li>Receive a written quotation covering terms, MOQ and lead time.</li>
        <li>Confirm the order and arrange shipment with our team.</li>
      </ol>

      {(product.gallery?.length || 0) > 0 && (
        <img
          src={product.gallery![0]}
          alt={`${shortName} detail`}
          className="sado-detail-img"
          loading="lazy"
        />
      )}
    </div>
  );

  const specificationRows: [string, string, string, string][] = [];
  for (let i = 0; i < specs.length; i += 2) {
    const left = specs[i];
    const right = specs[i + 1] || ["", ""];
    specificationRows.push([left[0], left[1], right[0], right[1]]);
  }

  const specifications = (
    <div>
      <h2 className="sado-h2">Key attributes</h2>
      <table className="sado-table">
        <tbody>
          {specificationRows.map(([k1, v1, k2, v2], i) => (
            <tr key={i}>
              <th scope="row">{k1}</th>
              <td>{v1}</td>
              {k2 ? (
                <>
                  <th scope="row">{k2}</th>
                  <td>{v2}</td>
                </>
              ) : (
                <>
                  <th scope="row" aria-hidden="true" />
                  <td aria-hidden="true" />
                </>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  return (
    <div className="sado-page">
      <div className="sado-wrap">
        <nav aria-label="Breadcrumb" className="sado-crumb">
          <a href="/">Home</a>
          <span aria-hidden="true">/</span>
          <a href="/products">Products</a>
          <span aria-hidden="true">/</span>
          <a href={catHref}>{product.categoryLabel || product.category}</a>
          <span aria-hidden="true">/</span>
          <span className="sado-crumb-current">{shortName}</span>
        </nav>

        <section className="sado-hero">
          <div className="sado-gallery-col">
            <ProductGallery
              cover={product.imageFull || product.image}
              gallery={product.gallery}
              art={product.art}
              label={shortName.toUpperCase().slice(0, 18)}
              badge={product.badge}
              theme="sado"
            />
          </div>

          <div className="sado-info">
            <h1 className="sado-title">{product.name}</h1>
            <p className="sado-summary">{intro}</p>

            <div className="sado-ctas">
              <a href={waHref} className="sado-btn-wa" target={waDigits ? "_blank" : undefined} rel={waDigits ? "noreferrer" : undefined}>
                <ChatIcon />
                <span>Get Wholesale Quote on WhatsApp</span>
              </a>
              <a href={contactHref} className="sado-btn-quote">
                Get a Quote
              </a>
            </div>

            <ul className="sado-benefits">
              <li><ShieldIcon /> <span>Wholesale &amp; Bulk Supply</span></li>
              <li><ShieldIcon /> <span>Documented Quality</span></li>
              <li><ShieldIcon /> <span>Global Shipping</span></li>
            </ul>

            <div className="sado-meta">
              <div>
                <span>Category:</span>{" "}
                <a href={catHref}>{product.categoryLabel || product.category}</a>
              </div>
              <div>
                <span>Brand:</span> AESTHTANY
              </div>
            </div>
          </div>
        </section>

        <ProductTabs description={description} specifications={specifications} />

        {related.length > 0 && (
          <section className="sado-related">
            <div className="sado-related-head">
              <h2>Related Products</h2>
              <a href="/products">View all →</a>
            </div>
            <div className="sado-related-grid">
              {related.map((p) => (
                <a key={p.id} href={detailUrl(p)} className="sado-rel-card">
                  <div className="sado-rel-img">
                    <ProductArt
                      art={p.art}
                      label={p.name.split(":")[0].toUpperCase().slice(0, 18)}
                      badge={p.badge}
                      image={p.image}
                      className="!rounded-none"
                    />
                  </div>
                  <div className="sado-rel-body">
                    <h3>{p.name.split(":")[0].trim()}</h3>
                    <span className="sado-rel-link">View product →</span>
                  </div>
                </a>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

function ChatIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
      <path
        fill="currentColor"
        d="M20 2H4a2 2 0 0 0-2 2v18l4-4h14a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2ZM6 9h12v2H6V9Zm0 4h8v2H6v-2Z"
      />
    </svg>
  );
}

function ShieldIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false" className="shrink-0">
      <path
        fill="currentColor"
        d="M12 2 4 5v6c0 5 3.4 9.4 8 11 4.6-1.6 8-6 8-11V5l-8-3Zm-1 13-4-4 1.4-1.4L11 12.2l5.6-5.6L18 8l-7 7Z"
      />
    </svg>
  );
}
