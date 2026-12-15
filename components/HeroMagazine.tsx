"use client";

import { useEffect, useState } from "react";

/**
 * 方案8 杂志封面首屏：主推品场景大图铺底，超大标题压在左侧留白，右上角编号角标。
 * 图片来自 WP「网站内容 → 首屏·主视觉大图」，可后台换图、多行做 5 秒轮播。
 */
export function HeroMagazine({
  images,
  titleLines,
  kicker,
  badge,
  desc,
  btn1,
  btn2,
  note,
  intervalMs = 5000,
}: {
  images: string[];
  titleLines: string[];
  kicker?: string;
  badge?: string;
  desc: string;
  btn1: string;
  btn2: string;
  note?: string;
  intervalMs?: number;
}) {
  const [index, setIndex] = useState(0);
  const [reduceMotion, setReduceMotion] = useState(false);
  const count = images.length;

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduceMotion(mq.matches);
    const onChange = () => setReduceMotion(mq.matches);
    mq.addEventListener?.("change", onChange);
    return () => mq.removeEventListener?.("change", onChange);
  }, []);

  useEffect(() => {
    if (reduceMotion || count <= 1) return;
    const id = window.setInterval(() => setIndex((i) => (i + 1) % count), intervalMs);
    return () => window.clearInterval(id);
  }, [reduceMotion, count, intervalMs, index]);

  const lines = titleLines.length ? titleLines : [desc];

  return (
    <section className="hero-mag" aria-label="Featured product">
      <div className="hero-mag-media">
        {images.map((src, i) => (
          <img
            key={src + i}
            src={src}
            alt={`AESTHTANY featured skincare ${i + 1}`}
            className={`hero-mag-img ${i === index ? "is-active" : ""}`}
            aria-hidden={i !== index}
          />
        ))}
        <div className="hero-mag-veil" />
      </div>

      {badge && <span className="hero-mag-badge" aria-hidden="true">{badge}</span>}

      <div className="hero-mag-inner">
        <div className="hero-mag-copy">
          {kicker && <span className="hero-mag-kicker">{kicker}</span>}
          <h1 className="hero-mag-title">
            {lines.map((line, i) => (
              <span key={i} className={i === lines.length - 1 && lines.length > 1 ? "accent" : ""}>
                {line}
              </span>
            ))}
          </h1>
          <p className="hero-mag-desc">{desc}</p>
          <div className="hero-mag-btns">
            <a href="/products" className="btn btn-primary">{btn1}</a>
            <a href="/wholesale" className="btn btn-ghost">{btn2}</a>
          </div>
          {note && <p className="hero-mag-note">{note}</p>}
        </div>
      </div>

      {count > 1 && (
        <div className="hero-mag-dots" role="group" aria-label="Featured product slides">
          {images.map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Show featured image ${i + 1} of ${count}`}
              aria-current={i === index ? "true" : undefined}
              className={`hero-mag-dot ${i === index ? "is-active" : ""}`}
            />
          ))}
        </div>
      )}
    </section>
  );
}
