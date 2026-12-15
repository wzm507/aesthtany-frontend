// 内页通用区块：多种差异化 Hero + CTA 带 + 区块标题。
// 全部用用户配色，纯 Tailwind 手写，无外部依赖。
// 设计原则：分销商/批发商是扫读者 —— hero 里先给关键数字/事实，再给叙事。

import { ProductArt } from "@/components/ProductArt";
import { Reveal } from "@/components/Reveal";

/** 事实条：一行紧凑数字，让采购商 3 秒抓到 MOQ / 价格 / 交期 / 市场 */
export function FactStrip({ facts }: {
  facts: string[][];
}) {
  if (!facts.length) return null;
  return (
    <div className="mt-8 flex flex-wrap gap-y-4">
      {facts.map(([num, label], i) => (
        <div key={i} className="fact">
          <span className="fact-num">{num}</span>
          <span className="fact-label">{label}</span>
        </div>
      ))}
    </div>
  );
}

/**
 * 变体 A：左文右视觉（产品 / 成分页用）—— 右侧放产品瓶身或成分卡，重点抓眼球。
 */
export function SplitHero({
  eyebrow, title, desc, facts = [], chips = [], art = "blue", artLabel, badge, right,
  children,
}: {
  eyebrow: string; title: string; desc: string;
  facts?: string[][]; chips?: string[];
  art?: "blue" | "pink" | "cream" | "green";
  artLabel?: string; badge?: string;
  right?: React.ReactNode; children?: React.ReactNode;
}) {
  return (
    <header className="bg-cream">
      <div className="wrap py-14 md:py-20">
        <div className="grid items-center gap-12 md:grid-cols-2">
          <Reveal>
            <span className="eyebrow">{eyebrow}</span>
            <h1 className="mt-4 text-4xl font-medium leading-[1.1] sm:text-5xl">{title}</h1>
            <p className="mt-5 max-w-xl text-[15px] text-muted">{desc}</p>
            {chips.length > 0 && (
              <div className="mt-5 flex flex-wrap gap-2">
                {chips.map((chip, i) => <span key={i} className="hero-chip">{chip}</span>)}
              </div>
            )}
            {children}
            {facts.length > 0 && <FactStrip facts={facts} />}
          </Reveal>
          <Reveal delay={120}>
            {right ?? (
              <div className="flex justify-center gap-4">
                <div className="w-[190px] rounded-xl bg-white p-4 shadow-[0_10px_30px_rgba(32,58,52,0.08)]">
                  <ProductArt
                    art={art}
                    label={artLabel || "AESTHTANY|SKINCARE"}
                    badge={badge}
                    className="h-[220px]"
                  />
                </div>
              </div>
            )}
          </Reveal>
        </div>
      </div>
    </header>
  );
}

/**
 * 变体 B：强调式 hero（批发 / 品质页用）—— 统一浅底 + 超大标题 + 金色事实条，
 * 靠字号和留白制造焦点，而不是切换背景色。
 */
export function StatementHero({
  eyebrow, title, desc, facts = [], children,
}: {
  eyebrow: string; title: string; desc: string;
  facts?: string[][]; children?: React.ReactNode;
}) {
  return (
    <header className="bg-cream">
      <div className="wrap py-14 md:py-20">
        <Reveal>
          <span className="eyebrow">{eyebrow}</span>
          <h1 className="mt-4 max-w-4xl text-4xl font-medium leading-[1.08] text-green sm:text-[52px]">
            {title}
          </h1>
          <p className="mt-5 max-w-2xl text-[15px] leading-relaxed text-muted">{desc}</p>
          {children}
          {facts.length > 0 && (
            <div className="mt-9 border-t border-line pt-6">
              <FactStrip facts={facts} />
            </div>
          )}
        </Reveal>
      </div>
    </header>
  );
}

/**
 * 变体 C：紧凑横幅（关于 / 博客 / 联系 / 指南页用）—— 左对齐标题 + 右侧角标，轻量不占篇幅。
 */
export function CompactHero({
  eyebrow, title, desc, badge, facts = [], children,
}: {
  eyebrow: string; title: string; desc: string;
  badge?: string; facts?: string[][]; children?: React.ReactNode;
}) {
  return (
    <header className="bg-cream">
      <div className="wrap py-12 md:py-16">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <Reveal className="max-w-2xl">
            <span className="eyebrow">{eyebrow}</span>
            <h1 className="mt-3 text-4xl font-medium leading-[1.12] sm:text-[44px]">{title}</h1>
            <p className="mt-4 text-[15px] text-muted">{desc}</p>
            {children}
            {facts.length > 0 && <FactStrip facts={facts} />}
          </Reveal>
          {badge && (
            <Reveal delay={100} className="shrink-0 self-start md:self-end">
              <span className="hero-chip">{badge}</span>
            </Reveal>
          )}
        </div>
      </div>
    </header>
  );
}

export function SectionHead({
  eyebrow, title, desc, center = true,
}: {
  eyebrow: string;
  title: string;
  desc?: string;
  center?: boolean;
}) {
  return (
    <Reveal className={`mb-9 ${center ? "mx-auto max-w-2xl text-center" : ""}`}>
      <span className="eyebrow">{eyebrow}</span>
      <h2 className="mt-2 text-3xl font-medium sm:text-4xl">{title}</h2>
      {desc && <p className="mt-3 text-sm leading-relaxed text-muted">{desc}</p>}
    </Reveal>
  );
}

/** 底部 CTA：白色细边框容器，统一浅底上靠标题层级吸眼 */
export function CtaBand({
  title, desc, btn, href = "/contact",
}: {
  title: string;
  desc: string;
  btn: string;
  href?: string;
}) {
  return (
    <section className="bg-cream pb-16">
      <div className="wrap">
        <Reveal className="panel flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div>
            <h2 className="text-2xl font-medium text-green sm:text-3xl">{title}</h2>
            <p className="mt-2 max-w-xl text-sm text-muted">{desc}</p>
          </div>
          <a href={href} className="btn btn-primary shrink-0">
            {btn} →
          </a>
        </Reveal>
      </div>
    </section>
  );
}
