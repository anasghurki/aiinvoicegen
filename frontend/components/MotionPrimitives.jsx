"use client";

import React, { useEffect, useState } from "react";
import { motion, MotionConfig, useSpring } from "framer-motion";

export const EASE_PREMIUM = [0.22, 1, 0.36, 1];

export function MotionProvider({ children }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

export function PageTransition({ children, className = "" }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: EASE_PREMIUM }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function ScrollReveal({ children, delay = 0, y = 20, className = "" }) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.5, delay, ease: EASE_PREMIUM }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerContainer({ children, className = "", stagger = 0.06 }) {
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.1 }}
      variants={{
        hidden: {},
        visible: { transition: { staggerChildren: stagger } },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({ children, className = "" }) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 16 },
        visible: {
          opacity: 1,
          y: 0,
          transition: { duration: 0.42, ease: EASE_PREMIUM },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function HoverCard({ children, className = "" }) {
  return (
    <motion.div
      whileHover={{ y: -3, transition: { duration: 0.2, ease: "easeOut" } }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function AnimatedStat({ value = 0, formatter = (v) => String(Math.round(v)) }) {
  const spring = useSpring(0, { stiffness: 75, damping: 18, mass: 0.8 });
  const [display, setDisplay] = useState(formatter(0));

  useEffect(() => {
    spring.set(Number(value) || 0);
  }, [spring, value]);

  useEffect(() => {
    const unsub = spring.on("change", (latest) => {
      setDisplay(formatter(latest));
    });
    return () => unsub();
  }, [spring, formatter]);

  return <span>{display}</span>;
}

export function SkeletonCard({ className = "" }) {
  return (
    <div className={`pti-card animate-pulse p-5 ${className}`}>
      <div className="h-3 w-24 rounded bg-slate-200 dark:bg-slate-800" />
      <div className="mt-3 h-7 w-32 rounded bg-slate-200 dark:bg-slate-800" />
      <div className="mt-2 h-3 w-20 rounded bg-slate-100 dark:bg-slate-800/70" />
    </div>
  );
}

export function SkeletonRows({ rows = 4, cols = 6 }) {
  return (
    <>
      {Array.from({ length: rows }).map((_, r) => (
        <tr key={r} className="animate-pulse">
          {Array.from({ length: cols }).map((__, c) => (
            <td key={c} className="px-5 py-4">
              <div className="h-3.5 w-full max-w-[140px] rounded bg-slate-200/80 dark:bg-slate-800" />
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}
