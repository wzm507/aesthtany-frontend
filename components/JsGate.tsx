"use client";

import { useEffect, useLayoutEffect } from "react";

/**
 * 客户端挂载时给 <html> 加 .js 类。
 * 滚动动效的 CSS 用它判断「有 JS 才隐藏元素并淡入」，无 JS 时内容默认可见。
 * 用 effect 而非 script 标签，避免 Next 15 + Turbopack 开发模式下
 * “Encountered a script tag while rendering a React component” 报错。
 * 服务端用 useEffect 避免 useLayoutEffect 的 SSR 警告；客户端用 useLayoutEffect
 * 在绘制前加类，防止内容先显示再隐藏的闪烁。
 */
const useIsoLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

export function JsGate() {
  useIsoLayoutEffect(() => {
    document.documentElement.classList.add("js");
  }, []);
  return null;
}
