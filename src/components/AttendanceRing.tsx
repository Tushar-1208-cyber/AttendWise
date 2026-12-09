import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

interface CountUpNumberProps {
  value: number;
  decimals?: number;
  suffix?: string;
  className?: string;
}

export function CountUpNumber({
  value,
  decimals = 1,
  suffix = '%',
  className = '',
}: CountUpNumberProps) {
  const shouldReduceMotion = useReducedMotion();
  const [displayValue, setDisplayValue] = useState(shouldReduceMotion ? value : 0);

  useEffect(() => {
    if (shouldReduceMotion) {
      setDisplayValue(value);
      return;
    }
    const startVal = displayValue;
    const diff = value - startVal;
    const duration = 550;
    const startTime = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      // easeOutCubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayValue(startVal + diff * eased);
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, shouldReduceMotion]);

  return (
    <span className={`tabular-nums ${className}`}>
      {displayValue.toFixed(decimals)}
      {suffix}
    </span>
  );
}

interface AttendanceRingProps {
  percentage: number;
  color: string;
  size?: number;
  strokeWidth?: number;
  srLabel: string;
  showText?: boolean;
  textClassName?: string;
  decimals?: number;
  animateCount?: boolean;
}

export function AttendanceRing({
  percentage,
  color,
  size = 64,
  strokeWidth = 6,
  srLabel,
  showText = true,
  textClassName = 'text-sm font-bold',
  decimals = 0,
  animateCount = false,
}: AttendanceRingProps) {
  const shouldReduceMotion = useReducedMotion();
  const clamped = Math.max(0, Math.min(100, percentage));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div
      className="relative inline-flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
      role="img"
      aria-label={srLabel}
    >
      <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          className="text-gray-200 dark:text-slate-700/70"
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={shouldReduceMotion ? { strokeDashoffset: offset } : { strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={
            shouldReduceMotion
              ? { duration: 0 }
              : { duration: 0.7, ease: [0.22, 1, 0.36, 1] }
          }
        />
      </svg>
      {showText && (
        <span className={`absolute inset-0 flex items-center justify-center tabular-nums ${textClassName}`}>
          {animateCount ? (
            <CountUpNumber value={clamped} decimals={decimals} suffix="%" />
          ) : (
            `${clamped.toFixed(decimals)}%`
          )}
        </span>
      )}
    </div>
  );
}
