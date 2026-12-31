.PHONY: install dev dev-api dev-web stop test-api test-web test-e2e check check-api \
	check-web check-e2e

API_URL ?= http://localhost:8000
export API_URL

install:
	cd api && uv sync --locked
	cd web && npm ci
	cd e2e && npm ci
	cd e2e && npx playwright install --only-shell chromium

# Needs Docker. -j2 runs both servers at once. Ctrl-C stops both, but Supabase keeps
# running in Docker until `make stop`.
dev:
	supabase start
	$(MAKE) -j2 dev-api dev-web

dev-api:
	cd api && uv run --locked uvicorn app.main:app --reload --port 8000

dev-web:
	cd web && npm run dev -- --port 3000

stop:
	supabase stop

test-api:
	cd api && uv run --locked pytest

test-web:
	cd web && npm test

# Starts its own copies of api/ and web/ on ports 8100 and 3100. Needs no Docker.
test-e2e:
	cd e2e && npm test

check: check-api check-web check-e2e

check-api:
	cd api && uv run --locked ruff check .
	cd api && uv run --locked ruff format --check .
	cd api && uv run --locked mypy

check-web:
	cd web && npm run lint
	cd web && npm run typecheck

check-e2e:
	cd e2e && npm run typecheck
