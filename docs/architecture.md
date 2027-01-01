# Architecture

How TaxMate fits together. The rules for changing it are in [AGENTS.md](../AGENTS.md).

This describes the Stage 1 design. So far only `GET /health` and a page that shows
the API status are built, plus the `users` table. The rest is agreed but not built yet.

## How the parts connect

```text
Browser ──> web/ (Next.js on Vercel) ──> api/ (FastAPI on Railway) ──> Supabase
                                                                       Postgres, Auth, Storage
```

- The home page checks `GET /health` from the Next.js server, so the browser does not
  call `api/` and no CORS setup is needed yet.
- Uploading a receipt creates a `receipts` row. Extraction saves what the AI read as
  an `extractions` row. The user corrects it, and confirming creates one `expenses`
  row.

## Data model

- `users`: id (the Supabase user ID), email
- `receipts`: id, user_id, storage_key, status, created_at
- `extractions`: id, receipt_id, raw_json, model, prompt_version, cost, latency_ms,
  created_at
- `expenses`: id, receipt_id (unique), extraction_id (nullable), user_id, supplier,
  date, amount_pence, category

`expenses.extraction_id` is the extraction the user was looking at when they
confirmed. The client sends it. It must belong to the same receipt. It is null when
the user typed the receipt in by hand after extraction failed.

A database trigger adds the `users` row when Supabase Auth creates an account, and
deleting the account deletes the row.

The database enforces "same receipt" with a composite foreign key from `expenses`
(receipt_id, extraction_id) to `extractions` (receipt_id, id). `extractions` needs a
unique constraint on (receipt_id, id) for this to reference.

Migrations are plain SQL files run by the Supabase CLI. Never edit a migration after
it has been merged. Add a new one.

Receipt status is one of: `uploaded`, `extracted`, `confirmed`, `failed`.

## API

- `POST /receipts`
- `POST /receipts/{id}/extract`
- `GET /receipts/{id}`
- `POST /receipts/{id}/confirm`

Confirm requires supplier, date and amount_pence. The amount must be above zero and
the date can't be in the future. "Today" means the current date in `Europe/London`.
Category defaults to `uncategorised`.

How `extract` handles a slow or failed AI call is still undecided. See
[AGENTS.md](../AGENTS.md).

## Login and access

- Login is Supabase Auth. `web/` sends the access token to `api/` as a Bearer token.
- `api/` verifies the token's signature, issuer, audience and expiry. It takes the
  user ID only from the verified token, never from the request body, query or path.
- Row level security is enabled on every table with no public policies, so data is
  only reachable through `api/`. This does not catch a missing user filter inside
  `api/`, so the wrong-user tests must.
- Each migration that adds a table also removes the rights that Supabase gives the
  public `anon` and `authenticated` roles by default. A test checks that every table has
  row level security and no policies.
- `api/` connects to Postgres as the `postgres` role, which bypasses row level security.
- Receipt files live in a private Supabase bucket. `api/` checks ownership, then
  returns a signed URL that expires in 60 seconds.
