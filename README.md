# Five-Day Work Plan

A single-page app for planning a week of work: paste a task list from Excel, spread it across Monday–Friday, assign people, and copy a short daily message for each person.

- `index.html` is the whole app; there is no build step.
- Code lives here on GitHub; Netlify publishes `main` automatically.
- **Online saving:** `netlify/functions/plan.mjs` stores the plan in Netlify Blobs at `/api/plan`. Anyone with the link can see the plan. Saving changes needs the passcode set in Netlify as the environment variable `PLAN_PASSCODE` (never commit it); the app asks for it once per device and remembers it.
- Without the passcode the plan is view only: changes stay in that browser until it reloads. Offline, the app keeps working and syncs when it can.
- **Import / settings → Copy backup / Restore** moves a plan between copies of the app.
