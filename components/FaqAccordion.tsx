"use client";

import { useId, useState } from "react";

/**
 * 首页 FAQ 手风琴：默认全部收起，点击问题展开答案，同一时间只展开一项。
 * 答案文本始终保留在 DOM 中（配合页面的 FAQPage JSON-LD），搜索引擎仍可抓取。
 */
export function FaqAccordion({ items }: { items: string[][] }) {
  const [open, setOpen] = useState(-1);
  const uid = useId().replace(/:/g, "");

  return (
    <div className="faq-list">
      {items.map(([q, a], i) => {
        const isOpen = open === i;
        const panelId = `faq-panel-${uid}-${i}`;
        return (
          <div key={i} className="faq-item" data-open={isOpen ? "true" : "false"}>
            <button
              type="button"
              className="faq-trigger"
              aria-expanded={isOpen}
              aria-controls={panelId}
              onClick={() => setOpen(isOpen ? -1 : i)}
            >
              <span className="faq-q">{q}</span>
              <span className="faq-sign" aria-hidden="true">
                <svg className="faq-chevron" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path
                    d="M3.5 6.25 8 10.75l4.5-4.5"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
            </button>
            <div
              id={panelId}
              className="faq-panel"
              role="region"
              aria-label={q}
              aria-hidden={!isOpen}
            >
              <div className="faq-panel-inner">
                <p className="faq-a">{a}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
