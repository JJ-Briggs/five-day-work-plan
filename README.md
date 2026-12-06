# Five-Day Work Plan

A single-page app for planning a week of work: paste a task list from Excel, spread it across Monday–Friday, assign people, and copy a short daily message for each person.

- `index.html` is the whole app; there is no build step.
- Code lives here on GitHub; Netlify publishes `main` automatically.
- **Online saving:** `netlify/functions/plan.mjs` stores the plan in Netlify Blobs at `/api/plan`. Every request needs the passcode set in Netlify as the environment variable `PLAN_PASSCODE` (never commit it). The app asks for the passcode once per device and remembers it.
- Without the passcode, or offline, the app keeps working and saves in the browser; it syncs when it can.
- **Import / settings → Copy backup / Restore** moves a plan between copies of the app.
