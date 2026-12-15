"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import type { HomeContent } from "@/lib/wp";

type Status = "idle" | "loading" | "success" | "error";

export function InquiryForm({ c }: { c: HomeContent }) {
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");
  const productsRef = useRef<HTMLInputElement | null>(null);
  // 产品详情页跳转过来时带 ?product=xxx，自动预填感兴趣产品（客户端读 URL，免 Suspense）
  useEffect(() => {
    const preset = new URLSearchParams(window.location.search).get("product");
    if (preset && productsRef.current) productsRef.current.value = preset;
  }, []);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    setStatus("loading");
    try {
      const res = await fetch("/api/inquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.error || "提交失败");
      setStatus("success");
      setMessage(c.form_success_msg || result.message || "Thanks — we'll be in touch within 2–3 working days.");
      form.reset();
    } catch (err) {
      setStatus("error");
      setMessage(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    }
  }

  if (status === "success") {
    return (
      <div className="rounded-xl border border-line bg-cream p-8" role="status" aria-live="polite">
        <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-green text-white" aria-hidden="true">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <path d="M5 12l5 5L20 7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <h3 className="text-xl font-medium text-green">{c.form_success_title}</h3>
        <p className="mt-2 text-sm text-muted">{message}</p>
        <button type="button" onClick={() => setStatus("idle")} className="mt-5 text-sm text-rose underline underline-offset-2">
          {c.form_success_again}
        </button>
      </div>
    );
  }

  const types = c.form_business_types?.length ? c.form_business_types : ["Distributor / importer"];

  return (
    <div className="rounded-xl border border-line bg-cream p-6 sm:p-8">
      <h3 className="text-xl font-medium text-green">{c.form_title}</h3>
      <p className="mt-1 text-xs text-muted">{c.form_desc}</p>

      <form onSubmit={onSubmit} className="mt-6">
        {/* 字段顺序：先易后难，敏感问题最后且选填 */}
        <div className="mb-3.5">
          <label htmlFor="name" className="mb-1.5 block text-xs font-medium text-ink">
            {c.form_name_label} <span className="text-rose">*</span>
          </label>
          <input id="name" name="name" required autoComplete="name" placeholder={c.form_name_ph}
            className="min-h-11 w-full rounded border border-line bg-white px-3 text-sm text-ink placeholder:text-muted/70" />
        </div>

        <div className="mb-3.5">
          <label htmlFor="company" className="mb-1.5 block text-xs font-medium text-ink">
            {c.form_company_label} <span className="text-rose">*</span>
          </label>
          <input id="company" name="company" required autoComplete="organization" placeholder={c.form_company_ph}
            className="min-h-11 w-full rounded border border-line bg-white px-3 text-sm text-ink placeholder:text-muted/70" />
        </div>

        <div className="mb-3.5">
          <label htmlFor="email" className="mb-1.5 block text-xs font-medium text-ink">
            {c.form_email_label} <span className="text-rose">*</span>
          </label>
          <input id="email" name="email" type="email" required autoComplete="email" spellCheck={false} placeholder={c.form_email_ph}
            className="min-h-11 w-full rounded border border-line bg-white px-3 text-sm text-ink placeholder:text-muted/70" />
        </div>

        <div className="mb-3.5">
          <label htmlFor="country" className="mb-1.5 block text-xs font-medium text-ink">
            {c.form_country_label} <span className="text-rose">*</span>
          </label>
          <input id="country" name="country" required autoComplete="country-name" placeholder={c.form_country_ph}
            className="min-h-11 w-full rounded border border-line bg-white px-3 text-sm text-ink placeholder:text-muted/70" />
        </div>

        <div className="mb-3.5">
          <label htmlFor="businessType" className="mb-1.5 block text-xs font-medium text-ink">
            {c.form_business_label}
          </label>
          <select id="businessType" name="businessType" defaultValue={types[0]}
            className="min-h-11 w-full rounded border border-line bg-white px-3 text-sm text-ink">
            {types.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>

        <div className="mb-3.5">
          <label htmlFor="products" className="mb-1.5 block text-xs font-medium text-ink">
            {c.form_products_label} <span className="font-normal text-muted">{c.form_optional}</span>
          </label>
          <input id="products" name="products" placeholder={c.form_products_ph}
            ref={productsRef}
            className="min-h-11 w-full rounded border border-line bg-white px-3 text-sm text-ink placeholder:text-muted/70" />
        </div>

        <div className="mb-4">
          <label htmlFor="notes" className="mb-1.5 block text-xs font-medium text-ink">
            {c.form_notes_label} <span className="font-normal text-muted">{c.form_optional}</span>
          </label>
          <textarea id="notes" name="notes" rows={2} placeholder={c.form_notes_ph}
            className="min-h-11 w-full rounded border border-line bg-white px-3 py-2 text-sm text-ink placeholder:text-muted/70" />
        </div>

        <button type="submit" disabled={status === "loading"} className="btn btn-primary w-full disabled:opacity-60">
          {status === "loading" ? c.form_sending : c.form_submit}
        </button>

        {status === "error" && (
          <p className="mt-3 text-xs text-rose" role="alert">{message}</p>
        )}

        <p className="mt-3 text-center text-[11px] text-muted">
          {c.form_footnote}
        </p>
      </form>
    </div>
  );
}
