# 002: Login

Status: approved

## Goal

A person can create an account, sign in and sign out. `api/` knows who is calling
from a verified token, so later features can keep each user's data separate.

## In scope

- Sign up, sign in and sign out with email and password, through Supabase Auth
- The `users` table, as the first migration
- Token checks in `api/`, written once and reused by every later endpoint
- `GET /me`, which returns the signed-in user
- A signed-in page that shows the user's email

## Out of scope

Password reset, changing an email address, deleting an account, social login,
receipts, storage and deployment.

## Behaviour

### Pages

| Page | Signed out | Signed in |
|---|---|---|
| `/` | Same as now, plus links to sign up and sign in | Same as now, plus a link to `/account` |
| `/signup`, `/login` | Shows the form | Goes to `/account` |
| `/account` | Goes to `/login` | Shows the email from `GET /me` and a sign out button |

- Passwords need at least 8 characters. Supabase enforces this, not only the form.
- A failed sign in always says "Email or password is wrong". It does not say which.
- If `api/` or Supabase can't be reached, the page says so. It does not sign the
  user out.

### `GET /me`

| Request | Response |
|---|---|
| Valid token | `200` with `{"id": "...", "email": "..."}` |
| No token, or a token that fails any check | `401`, with the same message every time |
| Supabase's public keys can't be fetched | `503`, because the token may be fine |

## Design

### Where the session lives

Sign up, sign in and sign out run on the Next.js server. The session is kept in
cookies that page JavaScript can't read (`HttpOnly`). The Next.js server reads the
access token from the cookie and sends it to `api/` as a Bearer token.

The browser still never calls `api/` or Supabase directly, so no CORS setup is
needed yet.

### How `api/` checks a token

1. Read the token from the `Authorization: Bearer` header only.
2. Check the signature with Supabase's public keys. Accept only `ES256`, whatever the
   token's own header says.
3. Check the issuer (`<SUPABASE_URL>/auth/v1`), the audience (`authenticated`) and the
   expiry.
4. Use the `sub` claim as the user ID. It must be a UUID.

The public keys are fetched once and cached. `api/` never holds a key that can create
tokens.

**Limit:** a token stays valid until it expires, up to one hour, even after the user
signs out. Checking every request with Supabase would close that gap, but would make
each request slower and depend on Supabase Auth being up.

### `users` table

- `id`: UUID, primary key, references `auth.users(id)`, deleted with it
- `email`: text, not null
- Row level security is on, with no policies

A database trigger adds the row when Supabase creates the account. Every signed-in
user then has a row, and later tables can reference it.

### Database access

`api/` uses plain SQL with parameters, never SQL built from strings. It connects as
the `postgres` role, which bypasses row level security. The user filter in each query
and the wrong-user tests are therefore what keep users apart.

## Environment variables

| Name | Used by | Secret? |
|---|---|---|
| `SUPABASE_URL` | `web/` and `api/` | No |
| `SUPABASE_PUBLISHABLE_KEY` | `web/`, server side only | No, but kept on the server |
| `DATABASE_URL` | `api/` | **Yes** |

Local values come from `supabase status`. `.env.example` lists the names with blank
values.

## Dependencies

| Dependency | What it does | Without it |
|---|---|---|
| `@supabase/supabase-js` | Calls Supabase Auth from `web/` | We would write the HTTP calls by hand |
| `@supabase/ssr` | Keeps the session in cookies and refreshes it | We would write cookie and refresh code by hand, which is easy to get wrong |
| `PyJWT[crypto]` | Checks tokens in `api/` | We would write signature checks by hand, which is unsafe |
| `psycopg[binary,pool]` | Connects `api/` to Postgres and reuses connections | `api/` could not use the database |

An ORM such as SQLAlchemy is left out. The queries are few, and plain SQL is easier to
explain.

## Tests

**API, with keys made in the test (no Supabase needed).** Each of these returns `401`:

- No header, a header that isn't `Bearer`, or a token that isn't a JWT
- Signed with a different key
- `alg` set to `none` or `HS256`
- Wrong issuer, wrong audience, expired, or no expiry
- `sub` missing or not a UUID

Keys that can't be fetched return `503`.

**API, with a real local database:**

- Creating an account adds one `users` row
- **Wrong user:** with two users, each token returns only its own user, even when the
  request also sends the other user's ID
- The public `anon` and `authenticated` roles can't read `users`

**E2E, with Supabase running:** sign up, see the email, sign out, get sent to `/login`
from `/account`, fail with a wrong password, then sign in again.

**What this changes:** `make test-api` and `make test-e2e` will need Docker, and the
`api` and `e2e` CI jobs will start Supabase, so they will be slower.

## Build order

Each step is its own pull request.

1. The `users` migration, the database connection and the database tests
2. Token checks and `GET /me`
3. The pages, the session cookies and the E2E test

Each step also updates `docs/architecture.md`, `.env.example` and the Commands section
of `AGENTS.md` where they change.

## Done when

- [ ] A new user can sign up, sign out and sign in locally
- [ ] Every bad token in the list above returns `401`
- [ ] One user's token never returns another user's data
- [ ] `users` can't be read through Supabase's public API
- [ ] All tests and `make check` pass locally and in CI
- [ ] No secrets are in git

## Owner's answers

1. Users sign in with an email and password.
2. Users do not have to confirm their email for now. The known catch is that someone
   could sign up with an address that isn't theirs.
3. A database trigger creates the `users` row.
4. The four dependencies are approved.

To decide before the live URL, not now: can anyone sign up? Each receipt will cost
money to read, so open sign-up needs a limit or an invite list.
