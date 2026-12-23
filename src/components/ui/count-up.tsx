"use client";

import { useEffect, useRef } from "react";
import {
  animate,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "framer-motion";
import { spring } from "@/lib/motion";
import { splitStat } from "@/lib/utils";

/** Slow and settling: the figure races through the low numbers and eases onto the real one. */
const COUNT_SPRING = spring({ damping: 1, response: 1 });

interface CountUpProps {
  /** The raw figure; it is shown the way formatNumber prints it, e.g. 46000 as 46K+. */
  readonly value: number;
  /** Replaces the K+ formatting: an exact count passes "" and is shown as is. */
  readonly suffix?: string;
}

/** Only figures below the first viewport count up. Visible SSR values stay put. */
export function CountUp({ value, suffix: exactSuffix }: CountUpProps) {
  const { value: target, suffix } =
    exactSuffix === undefined ? splitStat(value) : { value, suffix: exactSuffix };
  const prefersReducedMotion = useReducedMotion();
  const ref = useRef<HTMLSpanElement>(null);
  const startsBelowFold = useRef(false);
  const isInView = useInView(ref, { once: true });
  // Starts at the target, so crawlers and the first paint see the real figure.
  const count = useMotionValue(target);
  const text = useTransform(count, (current) => `${Math.round(current)}${suffix}`);

  useEffect(() => {
    const element = ref.current;
    startsBelowFold.current =
      !!element && element.getBoundingClientRect().top >= window.innerHeight;
  }, []);

  useEffect(() => {
    if (prefersReducedMotion || !startsBelowFold.current) {
      count.jump(target);
      return;
    }
    if (!isInView) return;
    count.jump(0);
    const controls = animate(count, target, COUNT_SPRING);
    return () => controls.stop();
  }, [count, isInView, prefersReducedMotion, target]);

  return <motion.span ref={ref}>{text}</motion.span>;
}
