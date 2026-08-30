# Habit Tracker

Static, 12-language habit tracker served at `/habit-tracker/`.

## Product contract

- Habit names and completion records stay in browser `localStorage`.
- `?lang=<locale>` selects one of 12 locale bundles.
- `?quick=1&habit=water|reading|exercise&goal=1..30&surface=<id>` opens a prefilled form; it never saves or starts without confirmation.
- Analytics records private funnel stages only: view, quick-form view, creation, first completion, result view, share intent, and successful share.
- Advertising uses the single page-level Auto Ads loader. There are no manual units, fake ad gates, ratings, or AI analysis.

## Local check

```powershell
& 'C:\Program Files\Git\bin\bash.exe' ..\..\scripts\quality-gate.sh .
node ..\..\scripts\verify-zh-habit-tracker.js --mutations
```

The app is dependency-free. Serve the repository root over HTTP for service-worker and locale testing.
