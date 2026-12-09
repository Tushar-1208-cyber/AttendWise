# AttendWise

An unofficial, mobile-first student attendance-planning UI/UX concept prototype for **Digiicampus** (Digii, Bengaluru higher-ed SaaS).

> **Disclaimer:** Unofficial student concept for Digiicampus, not affiliated with Digii.

## Product Idea

Digiicampus tracks attendance, timetables, leave, and mentor-mentee workflows. **AttendWise** bridges the decision gap between seeing a percentage and knowing whether skipping a class is safe:
1. **Attendance Home** — Subject-wise progress bars with a 75% threshold marker, status chips, and date-wise history sheets.
2. **Plan Leave** — Timetable-aware calendar (weekends, holidays, and exam days locked) with multi-select and range selection.
3. **Impact Preview** — Before/After rings, percentage deltas, at-risk pinning, and a By-subject / Day-by-day toggle.
4. **Recovery Plan** — Exact consecutive classes needed to recover to 75%, projected recovery dates, and a 1-tap smart alternative leave plan.
5. **Leave Request & Tracker** — Reason picker, optional note/attachment, mentor routing (`Dr. Meera Iyer`), status timeline, and rate-limited mentor nudge.
6. **UX Case Study (`/case-study`)** — Desktop-friendly case study covering problem, flow, IA, wireframes, and Digii-aligned design tokens.

## Run Locally

```bash
npm install
npm run dev
```

## Run Unit Tests & Build

```bash
npm test
npm run build
```
