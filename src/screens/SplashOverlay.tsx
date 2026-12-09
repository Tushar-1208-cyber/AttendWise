import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { CalendarCheck2, Sparkles, X } from 'lucide-react';

interface SplashOverlayProps {
  showSplash: boolean;
  onFinishSplash: () => void;
}

export function SplashOverlay({ showSplash, onFinishSplash }: SplashOverlayProps) {
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    if (!showSplash) return;
    const timer = setTimeout(onFinishSplash, shouldReduceMotion ? 300 : 1150);
    return () => clearTimeout(timer);
  }, [showSplash, onFinishSplash, shouldReduceMotion]);

  return (
    <AnimatePresence>
      {showSplash && (
        <motion.div
          key="splash"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: shouldReduceMotion ? 0.1 : 0.35 }}
          className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-[var(--surface-primary)] px-6 text-center"
        >
          <motion.div
            initial={shouldReduceMotion ? {} : { scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.35 }}
            className="flex flex-col items-center"
          >
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-[var(--color-digii-red)] text-white shadow-lg shadow-red-500/25">
              <CalendarCheck2 className="h-8 w-8" strokeWidth={2.2} aria-hidden="true" />
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight text-[var(--heading-brand)]">
              AttendWise
            </h1>
            <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
              Simulate leave before you take it
            </p>
          </motion.div>
          <p className="absolute bottom-8 px-6 text-[11px] text-[var(--text-muted)]">
            Unofficial student concept for Digiicampus, not affiliated with Digii.
          </p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

interface OnboardingTooltipProps {
  visible: boolean;
  onDismiss: () => void;
}

export function OnboardingTooltip({ visible, onDismiss }: OnboardingTooltipProps) {
  const shouldReduceMotion = useReducedMotion();
  const [mounted, setMounted] = useState(visible);

  useEffect(() => {
    setMounted(visible);
  }, [visible]);

  return (
    <AnimatePresence>
      {mounted && (
        <motion.div
          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 6 }}
          className="mb-3 flex items-center justify-between gap-2 rounded-2xl border border-[var(--color-digii-royal)]/20 bg-[var(--color-digii-royal)] px-3.5 py-2.5 text-white shadow-md"
          role="status"
        >
          <div className="flex items-center gap-2 text-xs font-medium">
            <Sparkles className="h-4 w-4 shrink-0 text-[#FFBC00]" aria-hidden="true" />
            <span>Plan leave before you take it — tap “Plan a leave” below.</span>
          </div>
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Dismiss tip"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/15 hover:bg-white/25 transition-colors"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
