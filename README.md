# Five-Day Work Plan

A single-page app for planning a week of work: paste a task list from Excel, spread it across Monday–Friday, assign people, and copy a short daily message for each person.

- Everything is in `index.html`; there is no build step.
- On the Netlify site the plan is saved online by the function `netlify/functions/plan.mjs` (`GET`/`PUT /api/plan`, stored in Netlify Blobs), so it follows you across browsers and devices. Every request needs the passcode set in the Netlify environment variable `PLAN_PASSCODE` (never commit it); the page asks for it once per browser. A copy is also kept in the browser (localStorage) as a fallback.
- When the page runs as a Claude artifact it keeps using the artifact's own storage.
- Use **Import / settings → Copy backup / Restore** to move a plan between copies of the app.
- Deployed on Netlify from the `main` branch (see `netlify.toml`).
