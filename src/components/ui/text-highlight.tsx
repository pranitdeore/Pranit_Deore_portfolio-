"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";

interface TextHighlightProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  duration?: number;
  color?: string;
}

export function TextHighlight({
  children,
  className,
  delay = 0,
  duration = 1.5,
  color = "#fde047",
}: TextHighlightProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    let lastScrollY = window.scrollY;
    let wasHidden = el.offsetHeight === 0 && el.offsetWidth === 0;

    const isElementInView = () => {
      const rect = el.getBoundingClientRect();
      return (
        rect.height > 0 &&
        rect.bottom > 0 &&
        rect.top < window.innerHeight * 0.92
      );
    };

    // Reveal immediately if loaded mid-page with the word already in view
    if (window.scrollY > 0 && isElementInView()) {
      setVisible(true);
    }

    const onScroll = () => {
      const currentY = window.scrollY;
      const delta = currentY - lastScrollY;
      if (Math.abs(delta) < 0.5) return;

      if (delta > 0) {
        setVisible(isElementInView());
      } else {
        setVisible(false);
      }

      lastScrollY = currentY;
    };

    const ro = new ResizeObserver(() => {
      const isHidden = el.offsetHeight === 0 && el.offsetWidth === 0;
      if (wasHidden && !isHidden && isElementInView()) {
        setVisible(true);
      } else if (isHidden) {
        setVisible(false);
      }
      wasHidden = isHidden;
    });
    ro.observe(el);

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      ro.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <span ref={ref} className={cn("relative inline-block pb-1", className)}>
      {/* Scroll-triggered marker underline */}
      <motion.span
        className="absolute bottom-0 left-0 right-0 h-[8px] rounded-sm"
        initial={{ scaleX: 0 }}
        animate={{ scaleX: visible ? 1 : 0 }}
        transition={{
          duration,
          delay: visible ? delay : 0,
          ease: [0.22, 1, 0.36, 1],
        }}
        style={{
          backgroundColor: color,
          transformOrigin: "left",
        }}
        aria-hidden="true"
      />

      {/* Text */}
      <span className="relative">{children}</span>
    </span>
  );
}

export default TextHighlight;

