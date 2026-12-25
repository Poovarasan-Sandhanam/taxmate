.PHONY: install dev test-api check

install:
	cd api && uv sync --locked

dev:
	cd api && uv run --locked uvicorn app.main:app --reload --port 8000

test-api:
	cd api && uv run --locked pytest

check:
	cd api && uv run --locked ruff check .
	cd api && uv run --locked ruff format --check .
	cd api && uv run --locked mypy
