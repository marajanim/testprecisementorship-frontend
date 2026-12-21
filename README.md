# Precise Mentorship: website front end (demo data)

The redesigned website front end (Next.js 12, React 18).
**Front end only.** There is no backend, no database and no `.env` file: every page uses the sample data in [`demo/`](demo), so it runs on any computer.

## Run it

**Windows:** double-click `start-local.bat`, then open http://localhost:3000. The first start installs the packages.

**Or by hand** (Node 18 or newer):

```bash
npm install --legacy-peer-deps
npm run dev
```

On Node 23 or newer, the site is run with Node 22 automatically (downloaded once).

## Log in

| Where | How |
|---|---|
| Student: `/login` | Any email and any password |
| Admin: `/admin` | Any email and any password |

Things to try: the exam link `/exam/DEMO01`, and the promo code `DEMO10` at checkout.

## Sample data

- Courses are sample copies of the public course pages. Students, orders, exams, earnings and quotes are made up.
- Buying, exams and admin edits work, but are only kept in your own browser. No payment is made.
- To start again with the original data, run `localStorage.removeItem('pm-demo-data')` in the browser console and reload.
- How it works: [`demo/README.md`](demo/README.md)
