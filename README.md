# TaxMate

Helps UK sole traders keep digital records for Making Tax Digital for Income Tax.
It prepares records for the user to check. It does not give tax advice and does not
replace an accountant.

This is a portfolio and learning project in early development. Use fake receipts
only.

## Run it locally

You need [uv](https://docs.astral.sh/uv/), Node.js 22, `make`, Docker and the
[Supabase CLI](https://supabase.com/docs/guides/local-development). uv installs the right Python
version if you don't have it.

```sh
make install   # install packages
make dev       # start Supabase, the API on port 8000 and the site on http://localhost:3000
make stop      # stop Supabase, which Ctrl-C leaves running
make test-api  # run the API tests (needs Docker)
make test-web  # run the web tests
make test-e2e  # run the browser test against the API and the site
make check     # lint and check types
```

## Documentation

- [Architecture](docs/architecture.md)
- [Feature specs](docs/specs)
- [Rules for AI coding tools](AGENTS.md)
- [What blocks a merge](REVIEW.md)
