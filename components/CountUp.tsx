"use client";

import { useEffect, useRef, useState } from "react";

/** 从字符串里拆出数字部分：如 "30+" → 前缀 ""、目标 30、后缀 "+" */
function parseValue(raw: string) {
  const match = raw.match(/^([^\d-]*)(-?[\d,]+(?:\.\d+)?)(.*)$/);
  if (!match) return { prefix: "", target: NaN, suffix: raw, decimals: 0 };
  const [, prefix, num, suffix] = match;
  const decimals = num.includes(".") ? num.split(".")[1].length : 0;
  const target = Number(num.replace(/,/g, ""));
  return { prefix, target, suffix, decimals };
}

/**
 * 数字滚动：元素滚入视口时从 0 递增到目标值。
 * 保留前后缀（30+ / 200 / 25），使用 easeOutCubic 缓动；
 * 尊重 prefers-reduced-motion，直接显示最终值。
 */
export function CountUp({
  value,
  duration = 1600,
  delay = 0,
  className = "",
}: {
  value: string;
  duration?: number;
  delay?: number;
  className?: string;
}) {
  const { prefix, target, suffix, decimals } = parseValue(value);
  const ref = useRef<HTMLSpanElement>(null);
  const started = useRef(false);
  // 默认渲染最终值：无 JS 时访客也能看到正确数字；有 JS 时滚入视口再从 0 开始滚动
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    if (!Number.isFinite(target)) {
      setDisplay(value);
      return;
    }
    const el = ref.current;
    if (!el) return;
    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !("IntersectionObserver" in window)
    ) {
      setDisplay(value);
      return;
    }

    let raf = 0;
    let timer = 0;
    const run = () => {
      const start = performance.now();
      const tick = (now: number) => {
        const p = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - p, 3); // easeOutCubic
        setDisplay(`${prefix}${(target * eased).toFixed(decimals)}${suffix}`);
        if (p < 1) raf = requestAnimationFrame(tick);
        else setDisplay(value); // 结束时用原始字符串，保证与后台配置完全一致
      };
      raf = requestAnimationFrame(tick);
    };

    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !started.current) {
          started.current = true;
          io.disconnect();
          setDisplay(`${prefix}0${suffix}`); // 归零后再开始滚动
          timer = window.setTimeout(run, delay);
        }
      },
      { threshold: 0.35 }
    );
    io.observe(el);

    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      window.clearTimeout(timer);
    };
  }, [value, target, prefix, suffix, decimals, duration, delay]);

  return (
    <span ref={ref} className={`tabular ${className}`} aria-label={value}>
      {display}
    </span>
  );
}
