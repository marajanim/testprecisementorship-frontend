# Precise Mentorship: test website front end

The redesigned front end of https://test.precisementorship.com (Next.js 12, React 18).
Front end only: it uses the test server at `api-test.precisementorship.com`.

## Run it on your computer

**Windows, easiest:** double-click `start-local.bat`, then open http://localhost:3000.
The first start installs the packages.

**Or by hand** (Node 18 or newer):

```bash
npm install --legacy-peer-deps
cp .env.example .env.local
npm run dev
```

On Node 23 or newer, the site is run with Node 22 automatically (downloaded once).

## Settings (`.env.local`)

| Name | What |
|---|---|
| `NEXT_PUBLIC_API_URI` | Server the website talks to |
| `NEXT_PUBLIC_Frontend_URI` | This website's own address, used in share links |

## Notes

- Actions such as logging in, buying or admin edits are saved on the **test** server.
- Pushing here does not update test.precisementorship.com. That site deploys from its own repository.
