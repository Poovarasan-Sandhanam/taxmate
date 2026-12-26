.PHONY: install dev dev-api dev-web test-api test-web check check-api check-web

API_URL ?= http://localhost:8000
export API_URL

install:
	cd api && uv sync --locked
	cd web && npm ci

# -j2 runs both servers at once. Ctrl-C stops both.
dev:
	$(MAKE) -j2 dev-api dev-web

dev-api:
	cd api && uv run --locked uvicorn app.main:app --reload --port 8000

dev-web:
	cd web && npm run dev -- --port 3000

test-api:
	cd api && uv run --locked pytest

test-web:
	cd web && npm test

check: check-api check-web

check-api:
	cd api && uv run --locked ruff check .
	cd api && uv run --locked ruff format --check .
	cd api && uv run --locked mypy

check-web:
	cd web && npm run lint
	cd web && npm run typecheck
