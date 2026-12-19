# Product Overview — Dayflow

## Purpose
Dayflow is a calm, personal life dashboard that helps a user plan the day, protect focused work time, and reach frequently used websites from one page.

## Target user
A student or individual who wants a simple daily organizer without creating an account or relying on a backend service.

## Core experience
- The landing page immediately shows a time-aware greeting, current local time, and date.
- The user can create, edit, complete, and delete tasks.
- Tasks and quick links persist in the current browser using Local Storage.
- A 25-minute Pomodoro timer provides Start, Stop, and Reset controls.
- Quick links open in a new tab.

## Required challenges implemented
1. Light / Dark mode, with the selected theme persisted locally.
2. Custom name in greeting, with the name persisted locally.
3. Prevent duplicate tasks, using a case-insensitive comparison after trimming whitespace.

## Design direction
A refined, friendly productivity workspace: soft lavender and blue accents, rounded cards, subtle ambient gradients, readable typography, clear spacing, and responsive layouts for desktop, tablet, and mobile.

## Out of scope
No user accounts, backend, cloud sync, framework, external database, or analytics.
