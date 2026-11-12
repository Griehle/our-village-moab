# Deploying to Vercel

The code is ready. These are the one-time steps that need your accounts. Nothing here has been done yet.

Production uses three services: **Vercel** (the site), **Neon** (Postgres) and **Cloudflare R2** (photos).
Vercel's disk is read-only, which is why photos cannot live with the site.

## 1. Neon (database)

1. Create a project. Pick the region closest to where Vercel will run the site (Vercel's default is Washington, D.C.).
2. Copy the **pooled** connection string. Its host contains `-pooler`, and it ends with `?sslmode=require`.
   That is `DATABASE_URL`.
3. Preview deployments must not share the live database. In Neon, create a second **branch** (a copy)
   and keep its connection string for the Vercel "Preview" environment (step 4).

## 2. Cloudflare R2 (photos)

1. Create a bucket. Turn on its **public access** (an `r2.dev` address, or your own domain) and copy that address: `R2_PUBLIC_URL`.
2. Create an API token with **Object Read & Write** on that bucket. Note the access key and secret.
3. The endpoint is `https://<account id>.r2.cloudflarestorage.com`.
4. Browsers upload photos straight to R2, so add this **CORS policy** to the bucket
   (replace the origins with your real addresses):

```json
[
  {
    "AllowedOrigins": ["https://your-site.vercel.app", "https://www.ourvillagemoab.org"],
    "AllowedMethods": ["GET", "PUT", "HEAD"],
    "AllowedHeaders": ["*"],
    "ExposeHeaders": ["ETag"],
    "MaxAgeSeconds": 3600
  }
]
```

## 3. Vercel (the site)

1. **Add New → Project**, import `Griehle/our-village-moab`. Vercel needs access to that private repo.
   The framework (Next.js), install and build commands come from `vercel.json`. Leave them alone.
2. Set the production branch to `master`.
3. Add the environment variables below. `DATABASE_URL` and `PAYLOAD_SECRET` are needed for the first deploy to succeed.
   The four `R2_*` settings can wait: without them the site builds and runs, but photo uploads are turned off and the
   admin says so ("Photo storage is not set up yet"). Add them as soon as R2 exists, then redeploy.

## 4. Environment variables

> **Do not import `.env.example` into Vercel.** It holds local example values (a `localhost` database, a placeholder secret
> and a `localhost` site address). The build now stops with a plain message if it finds them.
> Type each value in from the table below instead.

| Name | Value |
| --- | --- |
| `DATABASE_URL` | Neon pooled connection string |
| `PAYLOAD_SECRET` | A long random string. Make a new one; do not reuse your local one. |
| `R2_BUCKET` | Bucket name |
| `R2_ENDPOINT` | `https://<account id>.r2.cloudflarestorage.com` |
| `R2_ACCESS_KEY_ID` | From the R2 API token |
| `R2_SECRET_ACCESS_KEY` | From the R2 API token |
| `R2_PUBLIC_URL` | The bucket's public address |
| `NEXT_PUBLIC_SERVER_URL` | The site's address, e.g. `https://www.ourvillagemoab.org` (used by live preview) |

Set them for **Production**. For **Preview**, use the Neon branch's `DATABASE_URL`, a different `PAYLOAD_SECRET`,
and either a second bucket or the same R2 settings.

## 5. What happens on each deploy

`vercel.json` runs `payload migrate` and then the build, so database changes in `src/migrations/` are applied automatically.
When you change a collection or block in code, run this locally and commit the new migration with it:

```bash
bunx payload migrate:create describe_the_change
```

Without a migration file, production does not get the new database columns.

## 6. First launch

1. **Create the first Admin straight away.** After the first deploy, open `/admin` on the new address.
   The first account created becomes the Admin, so do this before sharing the link.
2. **Load the content** from your own machine (this uploads the photos to R2 too):

```bash
DATABASE_URL='<neon connection string>' \
R2_BUCKET=... R2_ENDPOINT=... R2_ACCESS_KEY_ID=... R2_SECRET_ACCESS_KEY=... R2_PUBLIC_URL=... \
PORT_CONFIRM_REMOTE=yes bunx payload run scripts/port/run.ts
```

   Run it once. It replaces page content, so do not run it again after staff start editing.
3. Check every page, then replace the placeholder photo descriptions (see `docs/missing-content.md`).
4. Add staff accounts under Users (Admins only).

## 7. Moving the real address

Do this last, after staff sign off: add `www.ourvillagemoab.org` in Vercel → Domains and follow its DNS instructions.
The old pages keep their addresses, so nothing breaks. `/home` redirects to `/`.
Until then, search engines will see both the old and new site; Vercel's `.vercel.app` preview addresses are not indexed.

## Good to know

- **Vercel's free (Hobby) plan is for non-commercial use.** Check that a nonprofit site fits its terms, or ask Vercel about nonprofit pricing.
- **Photos are not in git.** They live in R2 once uploaded; back up the bucket if the photos matter.
- **Neon's free database sleeps when idle**, so the first visit after a quiet spell can take a second or two longer.
- **Rolling back a bad deploy** is one click in Vercel (Deployments → Promote a previous one). Database migrations are not undone by that.
