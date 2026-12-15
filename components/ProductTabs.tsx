"use client";

import { useState, type ReactNode } from "react";

/** 产品详情页标签页：Description / Specifications，样式对齐参考站。 */
export function ProductTabs({
  description,
  specifications,
}: {
  description: ReactNode;
  specifications: ReactNode;
}) {
  const [tab, setTab] = useState<"description" | "specifications">("description");

  return (
    <div className="sado-tabs">
      <div className="sado-tablist" role="tablist" aria-label="Product information">
        <button
          type="button"
          role="tab"
          id="tab-description"
          aria-controls="panel-description"
          aria-selected={tab === "description"}
          onClick={() => setTab("description")}
          className="sado-tab"
        >
          Description
        </button>
        <button
          type="button"
          role="tab"
          id="tab-specifications"
          aria-controls="panel-specifications"
          aria-selected={tab === "specifications"}
          onClick={() => setTab("specifications")}
          className="sado-tab"
        >
          Specifications
        </button>
      </div>
      <div
        role="tabpanel"
        id={tab === "description" ? "panel-description" : "panel-specifications"}
        aria-labelledby={tab === "description" ? "tab-description" : "tab-specifications"}
        className="sado-tabpanel"
      >
        {tab === "description" ? description : specifications}
      </div>
    </div>
  );
}
