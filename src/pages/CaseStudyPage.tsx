import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  Layers,
  Moon,
  ShieldAlert,
  Smartphone,
  Sun,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { StatusChip } from '../components/StatusChip';

interface CaseStudyPageProps {
  isDark: boolean;
  onToggleTheme: () => void;
}

const BRAND_TOKENS = [
  { name: 'Primary Red', hex: '#FF0000', usage: 'Primary CTAs, selected calendar dates, active tab indicator' },
  { name: 'Red Tint (AA Text)', hex: '#C40000', usage: 'Small red text & at-risk labels on white/light surfaces' },
  { name: 'Royal Blue', hex: '#003399', usage: 'Headings, Software Eng subject, secondary brand accents' },
  { name: 'Blue', hex: '#0098FF', usage: 'DBMS subject icon, progress ring & calendar dots' },
  { name: 'Purple', hex: '#8A40FF', usage: 'Operating Systems subject icon, ring & dots' },
  { name: 'Orange', hex: '#FF5500', usage: 'Computer Networks subject icon, ring & dots' },
  { name: 'Pink', hex: '#FF0086', usage: 'Discrete Maths subject icon, ring & dots' },
  { name: 'Green', hex: '#00D647', usage: 'Communication subject & Safe (≥80%) status' },
  { name: 'Yellow', hex: '#FFBC00', usage: 'Watch (75–79%) status fill (paired with dark text)' },
];

const USER_FLOW_NODES = [
  { step: '01', title: 'Attendance Home', desc: 'Scan subject rings & 75% threshold bars' },
  { step: '02', title: 'Plan Leave', desc: 'Pick dates / range on timetable-aware calendar' },
  { step: '03', title: 'Impact Preview', desc: 'Compare Before → After & spot at-risk subjects' },
  { step: '04', title: 'Recovery Plan', desc: 'See streak needed or apply 1-tap safe alternative' },
  { step: '05', title: 'Leave Request', desc: 'Send reason & note to faculty mentor' },
  { step: '06', title: 'Status Tracker', desc: 'Track Sent → Reviewing → Decision & nudge' },
];

const WIREFRAME_SCREENS = [
  {
    name: '1. Attendance Home',
    blocks: ['Greeting + Overall Ring', 'Subject Card × 6 (Bar + 75% mark)', 'Sticky CTA: Plan a leave'],
  },
  {
    name: '2. Plan Leave',
    blocks: ['Month Grid (Locked holidays/exams)', 'Range Toggle', 'Grouped "Classes you’ll miss" + Sticky Bar'],
  },
  {
    name: '3. Impact Preview',
    blocks: ['Risk Summary Banner', 'Segmented Toggle: Subject / Day', 'Before → After Ring Cards (At-risk pinned)'],
  },
  {
    name: '4. Recovery Plan',
    blocks: ['Smart Alternative Card ("Use this plan")', 'Per-subject "Attend next N classes"', 'Projected Recovery Date Pills'],
  },
  {
    name: '5. Leave Request',
    blocks: ['Selected Dates + Mentor Card', 'Reason Grid (Medical/Family/OD/Personal)', 'Note + Attachment + Send CTA'],
  },
  {
    name: '6. Requests Tracker',
    blocks: ['Past & Active Request Cards', '3-Step Timeline (Sent → Reviewing → Final)', 'Rate-limited Nudge Mentor Button'],
  },
];

export function CaseStudyPage({ isDark, onToggleTheme }: CaseStudyPageProps) {
  return (
    <div className="min-h-screen bg-[var(--surface-secondary)] text-[var(--text-primary)]">
      {/* Sticky Top Nav */}
      <header className="sticky top-0 z-30 border-b border-[var(--border-subtle)] bg-[var(--surface-primary)]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-3.5">
          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-secondary)] px-3 py-1.5 text-xs font-bold text-[var(--text-primary)] hover:bg-gray-200/60 dark:hover:bg-slate-800"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Back to Prototype</span>
            </Link>
            <span className="hidden sm:inline text-sm font-extrabold text-[var(--heading-brand)]">
              AttendWise UX Case Study
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-secondary)] text-[var(--text-primary)]"
            >
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <Link
              to="/"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[var(--color-digii-red)] px-4 py-2 text-xs font-bold text-white shadow-sm hover:brightness-95"
            >
              <Smartphone className="h-4 w-4" aria-hidden="true" />
              <span>Open Prototype</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-6 py-10 space-y-14">
        {/* Hero */}
        <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--surface-primary)] p-8 md:p-10 shadow-sm">
          <div className="inline-flex items-center gap-2 rounded-full bg-[var(--color-digii-royal)]/10 px-3 py-1 text-xs font-bold text-[var(--color-digii-royal)] dark:text-[#7AA6FF]">
            <span>Product Design Case Study • Unofficial Concept for Digiicampus</span>
          </div>
          <h1 className="mt-4 text-3xl md:text-4xl font-extrabold tracking-tight text-[var(--heading-brand)]">
            AttendWise: Helping students simulate planned leave before their attendance drops below 75%
          </h1>
          <p className="mt-3 max-w-3xl text-base leading-relaxed text-[var(--text-secondary)]">
            Digiicampus already tracks attendance, timetables, leave, and mentor-mentee approvals.
            AttendWise bridges the decision gap between seeing a percentage and knowing whether
            skipping tomorrow’s classes is actually safe.
          </p>
          <div className="mt-6 flex flex-wrap gap-3 text-xs font-semibold text-[var(--text-muted)]">
            <span className="rounded-lg bg-[var(--surface-secondary)] px-3 py-1.5">
              Role: Product & UI/UX Designer + Prototyper
            </span>
            <span className="rounded-lg bg-[var(--surface-secondary)] px-3 py-1.5">
              Platform: Mobile-first (390×844)
            </span>
            <span className="rounded-lg bg-[var(--surface-secondary)] px-3 py-1.5">
              Stack: React, TypeScript, Tailwind, Framer Motion
            </span>
          </div>
        </section>

        {/* 1. Problem & 2. Users */}
        <section className="grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-primary)] p-6">
            <h2 className="text-lg font-extrabold text-[var(--heading-brand)]">1. Problem</h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
              Students see their current attendance percentage per subject, but when they need a
              day or two off, they have to manually cross-check the weekly timetable, count how many
              classes each subject has on those dates, and calculate whether any subject will fall
              below the mandatory 75% threshold.
            </p>
            <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
              When they miscalculate, they only discover the shortfall after the leave is taken—or
              their leave request is rejected by their faculty mentor.
            </p>
          </div>

          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-primary)] p-6">
            <h2 className="text-lg font-extrabold text-[var(--heading-brand)]">2. Target Users</h2>
            <ul className="mt-2 space-y-2.5 text-sm text-[var(--text-secondary)]">
              <li>
                <strong className="text-[var(--text-primary)]">Undergraduate students:</strong>{' '}
                Juggling 5–6 subjects with different weekly frequencies and strict 75% eligibility
                rules for internal exams.
              </li>
              <li>
                <strong className="text-[var(--text-primary)]">Faculty mentors:</strong>{' '}
                Reviewing leave requests who want students to be aware of attendance risk before
                submitting.
              </li>
            </ul>
          </div>
        </section>

        {/* 3. Research Insights (Explicit Placeholder) */}
        <section className="rounded-2xl border-2 border-dashed border-[var(--color-digii-orange)]/60 bg-[var(--surface-primary)] p-6">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#B83D00] dark:text-[#FF945E]">
            <ShieldAlert className="h-4 w-4" aria-hidden="true" />
            <span>3. Research Insights — Placeholder</span>
          </div>
          <h2 className="mt-1 text-lg font-extrabold text-[var(--text-primary)]">
            [ADD MY REAL INTERVIEW FINDINGS]
          </h2>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">
            Replace this block with notes from your actual student and faculty mentor interviews
            (pain points around checking attendance, how students currently estimate safe bunks,
            and what mentors look for when approving leave). No synthetic statistics or quotes are
            included here.
          </p>
        </section>

        {/* 4. User Flow Diagram */}
        <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-primary)] p-6">
          <h2 className="text-lg font-extrabold text-[var(--heading-brand)]">4. User Flow</h2>
          <p className="mt-1 mb-5 text-sm text-[var(--text-secondary)]">
            End-to-end simulation-to-approval flow connected to the student’s real timetable.
          </p>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {USER_FLOW_NODES.map((node, i) => (
              <div
                key={node.step}
                className="relative flex flex-col justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-secondary)] p-4"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-[var(--color-digii-red-tint)] dark:text-[#FF8585] tabular-nums">
                    STEP {node.step}
                  </span>
                  {i < USER_FLOW_NODES.length - 1 && (
                    <ArrowRight className="h-4 w-4 text-[var(--text-muted)]" aria-hidden="true" />
                  )}
                </div>
                <h3 className="mt-2 text-sm font-bold text-[var(--text-primary)]">{node.title}</h3>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">{node.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 5. Information Architecture */}
        <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-primary)] p-6">
          <div className="flex items-center gap-2">
            <Layers className="h-5 w-5 text-[var(--heading-brand)]" aria-hidden="true" />
            <h2 className="text-lg font-extrabold text-[var(--heading-brand)]">
              5. Information Architecture
            </h2>
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 md:grid-cols-4">
            {[
              {
                tab: 'Home',
                items: ['Overall Ring', 'Subject Cards + 75% Bar', 'Date-wise History Sheet', 'Sticky "Plan a leave" CTA'],
              },
              {
                tab: 'Plan',
                items: ['Month Calendar', 'Range Toggle', 'Grouped Missed Classes', 'Impact Preview → Recovery → Request'],
              },
              {
                tab: 'Requests',
                items: ['Active & Past Requests', '3-Stage Status Tracker', 'Rate-Limited Nudge Mentor', 'Rejection Notes'],
              },
              {
                tab: 'Profile',
                items: ['Student & Mentor Info', 'Light / Dark Theme', 'Prototype State Controls', 'Case Study Link'],
              },
            ].map((col) => (
              <div
                key={col.tab}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-secondary)] p-4"
              >
                <h3 className="text-sm font-extrabold text-[var(--text-primary)]">{col.tab}</h3>
                <ul className="mt-2 space-y-1.5 text-xs text-[var(--text-secondary)]">
                  {col.items.map((item) => (
                    <li key={item}>• {item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* 6. Low-Fi Wireframes */}
        <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-primary)] p-6">
          <h2 className="text-lg font-extrabold text-[var(--heading-brand)]">
            6. Low-Fi Wireframes
          </h2>
          <p className="mt-1 mb-4 text-sm text-[var(--text-secondary)]">
            Structural layout explorations prior to applying Digii’s visual language.
          </p>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {WIREFRAME_SCREENS.map((wf) => (
              <div
                key={wf.name}
                className="rounded-xl border border-dashed border-gray-400 dark:border-slate-600 bg-[var(--surface-secondary)] p-4"
              >
                <h3 className="text-xs font-extrabold uppercase tracking-wide text-[var(--text-primary)]">
                  {wf.name}
                </h3>
                <div className="mt-3 space-y-2">
                  {wf.blocks.map((b) => (
                    <div
                      key={b}
                      className="rounded-lg border border-gray-300 dark:border-slate-700 bg-[var(--surface-primary)] px-3 py-2 text-[11px] font-medium text-[var(--text-secondary)]"
                    >
                      {b}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 7. Design System */}
        <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-primary)] p-6 space-y-6">
          <div>
            <h2 className="text-lg font-extrabold text-[var(--heading-brand)]">
              7. Design System (Aligned to Digii Media Kit)
            </h2>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Geometric typography (‘Mark Pro’ / Figtree, tabular numerals), white & light grey
              surfaces, single primary red action colour, and categorical subject colours.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {BRAND_TOKENS.map((t) => (
              <div
                key={t.name}
                className="flex items-start gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-secondary)] p-3"
              >
                <span
                  className="mt-0.5 h-8 w-8 shrink-0 rounded-lg border border-black/10"
                  style={{ backgroundColor: t.hex }}
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-[var(--text-primary)]">{t.name}</span>
                    <code className="text-[11px] text-[var(--text-muted)]">{t.hex}</code>
                  </div>
                  <p className="mt-0.5 text-[11px] text-[var(--text-secondary)]">{t.usage}</p>
                </div>
              </div>
            ))}
          </div>

          <div>
            <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
              Accessible Status Patterns (Colour + Icon + Label)
            </h3>
            <div className="flex flex-wrap items-center gap-3">
              <StatusChip status="safe" label="Safe (≥80%)" size="md" />
              <StatusChip status="watch" label="Watch (75–79%)" size="md" />
              <StatusChip status="risk" label="At risk (<75%)" size="md" />
            </div>
          </div>
        </section>

        {/* 8. Final Screens & 9. Prototype Link */}
        <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-primary)] p-6">
          <h2 className="text-lg font-extrabold text-[var(--heading-brand)]">
            8 & 9. Final Screens & Interactive Prototype
          </h2>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">
            The interactive prototype runs live in a 390×844 mobile device frame with real
            attendance math, timetable-aware calendar selection, recovery streak projections, and
            smart alternative leave suggestions.
          </p>
          <div className="mt-4">
            <Link
              to="/"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[var(--color-digii-red)] px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-red-500/20 hover:brightness-95"
            >
              <span>Launch Interactive Prototype</span>
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </section>

        {/* 10. Learnings & 11. Next Steps */}
        <section className="grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border-2 border-dashed border-[var(--color-digii-orange)]/60 bg-[var(--surface-primary)] p-6">
            <h2 className="text-lg font-extrabold text-[var(--text-primary)]">
              10. Learnings — [ADD MY REAL INTERVIEW FINDINGS]
            </h2>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">
              Document what you observed during usability testing with students—which labels,
              before/after rings, or recovery timelines were clearest, and what confused users.
            </p>
          </div>

          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-primary)] p-6">
            <h2 className="text-lg font-extrabold text-[var(--heading-brand)]">11. Next Steps</h2>
            <ul className="mt-2 space-y-2 text-sm text-[var(--text-secondary)]">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#00D647]" aria-hidden="true" />
                <span>Validate smart-alternative suggestions with 5–8 students in usability tests.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#00D647]" aria-hidden="true" />
                <span>Explore Medical/OD exemption rules (where approved OD counts toward attended).</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#00D647]" aria-hidden="true" />
                <span>Add faculty-side preview showing projected student attendance on approval cards.</span>
              </li>
            </ul>
          </div>
        </section>

        <footer className="pb-8 text-center text-xs text-[var(--text-muted)]">
          Unofficial student concept for Digiicampus, not affiliated with Digii.
        </footer>
      </main>
    </div>
  );
}
