# Our Village website

Website for Our Village Community Center in Moab, Utah. Payload 3 (CMS and admin) on Next.js, with
Postgres. Page layouts come from [payload-page-layout](https://github.com/Griehle/payload-page-layout).

Terms used in the code and admin are defined in [CONTEXT.md](CONTEXT.md).

## Run it locally

Everything in Docker (site and database):

```bash
cp .env.example .env     # first time only; set PAYLOAD_SECRET to any long random string
docker compose up
```

Site: http://localhost:3100 · Admin: http://localhost:3100/admin (the first account you create becomes an Admin).

Or run just the database in Docker and the site on your machine:

```bash
docker compose up -d db
bun install
bun run dev
```

## Load the existing site's content

`scripts/port/run.ts` imports the content of the old Squarespace site (pages, programs, partners,
animals, photos, menu and contact details). It is safe to run more than once.

```bash
bunx payload run scripts/port/run.ts
```

What it could not capture is listed in [docs/missing-content.md](docs/missing-content.md).

## Notes

- **Roles:** Admins manage users, Site Settings and Redirects. Editors edit content, including the Menu.
- **Accessibility:** the site targets WCAG 2.1 AA. Run `bun run a11y` (with the site running) after visual changes;
  details, and guidance for staff, are in [docs/accessibility.md](docs/accessibility.md).
- **Theme:** colors and fonts are tokens at the top of `src/app/(frontend)/styles.css`.
- **Media:** stored on disk in `media/` locally. Set the `R2_*` variables to use Cloudflare R2 instead.
- **Production:** Vercel with a Neon Postgres database and Cloudflare R2 for photos. Ready to deploy;
  the steps are in [docs/deploy.md](docs/deploy.md). Not deployed yet.
- **Database changes:** after changing a collection or block, run `bunx payload migrate:create <name>` and commit the
  new file in `src/migrations/`. Production applies migrations on every deploy.
