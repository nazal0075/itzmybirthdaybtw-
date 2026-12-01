⚡ bday-quiz — MY BIRTHDAY IS LOADING

An interactive quiz site that roasts ur friends before they get the birthday info.
dec 23 — bring gifts 🎁

## what it does

- asks who u are → catches fakes with a run-away button
- wallahi swear (no jk allowed 💀)
- date check: december 23 (or admit u don't know → sad tear-rain page)
- gift question → real friend vs fake friend endings with memes
- everyone gets the live countdown to the big day
- every visitor is registered in the backend + saved to a file
- /admin boss dashboard (passcode protected) shows everyone + how they did

## run it locally

needs: node 20+ (or bun) installed

```bash
npm install
cp .env.example .env     # then set ur own ADMIN_PASSCODE
npx prisma db push       # creates the sqlite database + tables
npm run dev
```

open http://localhost:3000 — quiz at / and boss dashboard at /admin

## put it on github

1. create a new repo on github.com (keep it private if u want — public is fine too, no secrets are inside)
2. then:

```bash
git init
git add .
git commit -m "bday quiz 🎂"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/bday-quiz.git
git push -u origin main
```

(never commit .env or the /db folder — .gitignore already blocks them)

## launch the real site (important 👇)

github pages is STATIC ONLY — it can show the quiz look but the backend
(api routes, sqlite, registrations file, /admin) will NOT work there.

to launch the full site with the backend:

1. push the repo to github (steps above)
2. go to vercel.com (free) → sign in with github → "add new project" → import ur repo
3. before deploying, add environment variables:
   - DATABASE_URL = file:./db/custom.db
   - ADMIN_PASSCODE = ur-secret
4. deploy → u get a link like bday-quiz.vercel.app → THAT link goes in the DMs

⚠️ vercel note: the free tier resets the sqlite file on redeploy, so saved
registrations disappear. fine for a birthday prank week. want it permanent?
migrate the database to a free cloud db (neon.tech / turso) — same prisma code,
just change the datasource provider and DATABASE_URL.

## files

- src/app/page.tsx — the whole quiz flow
- src/app/admin/page.tsx — boss mode dashboard
- src/app/api/register/route.ts — POST register / PATCH results / GET list
- src/lib/registrations.ts — db → db/registrations.json file sync
- prisma/schema.prisma — Registration model
- db/registrations.json — every visitor, auto-written (gitignored)
