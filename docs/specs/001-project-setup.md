# 001: Project setup

Status: approved

## Goal

A fresh clone can be started, tested and checked with the commands in `CLAUDE.md`,
and CI runs the same checks on every pull request.

## In scope

- Git repository, `.gitignore`, `.env.example` and a short `README.md`
- `api/`: a FastAPI app with one endpoint, `GET /health`
- `web/`: a Next.js app with one page that shows whether the API is reachable
- `supabase/`: the config file that the Supabase CLI generates, with no migrations
- One Playwright test that covers `web/` and `api/` together
- A GitHub Actions workflow
- The Commands section of `CLAUDE.md`, filled in with commands that have been run

## Out of scope

Login, tables, row level security, storage buckets, uploads, AI calls and
deployment. Each comes in a later spec.

## Behaviour

**`GET /health`** returns `200` and `{"status": "ok"}`. It only says that the API
process is running. It does not check the database, because nothing uses the
database yet.

**Home page** calls `/health` from the Next.js server, not the browser, so no CORS
setup is needed yet. The request has a 2 second timeout and is not cached.

| API result | Page shows |
|---|---|
| `200` with `{"status": "ok"}` | "API: ok" |
| Any other response, a timeout or no connection | "API: unavailable" |

The page itself still loads when the API is down.

## Layout

```text
api/        app/main.py, tests/test_health.py, pyproject.toml, uv.lock
web/        app/page.tsx, unit tests, package.json, package-lock.json
e2e/        the Playwright test, config and its own package.json
supabase/   config.toml
docs/       specs/, decisions/
.github/    workflows/ci.yml
Makefile    one target per command
```

## Commands

| Purpose | Command | What it does |
|---|---|---|
| Install | `make install` | Installs packages for `api/`, `web/` and `e2e/`, and the Playwright browser |
| Start everything | `make dev` | Starts Supabase, then `api/` on port 8000 and `web/` on port 3000 |
| API tests | `make test-api` | pytest |
| Web tests | `make test-web` | Vitest |
| E2E tests | `make test-e2e` | Starts `api/` and `web/`, then runs Playwright |
| Lint and type check | `make check` | Ruff, mypy, ESLint and `tsc` |
| Run migrations | `supabase migration up` | Listed now, first used when tables are added |

`make dev` needs Docker running. The tests in this spec do not.

## Environment variables

| Name | Used by | Local value |
|---|---|---|
| `API_URL` | `web/`, server side only | `http://localhost:8000` |

`.env.example` lists the name with a blank value. Supabase keys are added in the
login spec, when something first uses them.

## Dependencies to approve

| Dependency | What it does | Without it |
|---|---|---|
| FastAPI, Pydantic | API framework and validation (already in the stack) | n/a |
| Uvicorn | Runs the FastAPI app | FastAPI cannot serve requests without an ASGI server |
| uv | Installs Python packages and locks versions | pip and venv, with locking done by hand |
| pytest | API tests (already in the stack) | n/a |
| HTTPX2 | Needed by FastAPI's test client | Tests would have to start a real server |
| Ruff | Python linting and formatting | Two or more separate tools, or none |
| mypy | Python type checking | Type hints would never be checked |
| Next.js, React, TypeScript, Tailwind CSS | Web app (already in the stack) | n/a |
| ESLint with the Next.js config | Web linting | Only type errors would be caught |
| Vitest | Web unit tests | No web tests below E2E level |
| Playwright | E2E tests (already in the stack) | n/a |

Versions: Python 3.14, Node 22 and npm. All are pinned in the repository, and CI
uses the same ones.

## CI

The workflow runs on pull requests and on pushes to `main`. It has three jobs that
run in parallel:

- `api`: Ruff, mypy, pytest
- `web`: ESLint, `tsc`, Vitest, production build
- `e2e`: Playwright

It needs no secrets. The workflow alone does not block a merge. The owner must also
make the three jobs required checks on `main` in GitHub.

## Build order

Each step is its own branch and pull request.

1. Repository files, `api/`, and the `api` CI job
2. `web/` and the `web` CI job
3. Supabase config, `make dev`, the E2E test and the `e2e` CI job

The Next.js generator and lock files will push some steps over 300 changed lines.
The pull request will say which files are generated.

## Done when

- [ ] From a fresh clone, `make install` then `make dev` starts everything
- [ ] The home page shows "API: ok", and "API: unavailable" after the API is stopped
- [ ] The API, web and E2E tests and `make check` pass locally and in CI
- [ ] A pull request with a deliberately failing test cannot be merged
- [ ] No secrets are in git
- [ ] Every command in `CLAUDE.md` has been run and works, except migrations, which
      have nothing to run yet

## Owner's answers

1. All the dependencies above are approved. Lock files are committed.
2. The GitHub repository is public.
3. Migrations are plain SQL files run by the Supabase CLI. A merged migration is
   never edited.
