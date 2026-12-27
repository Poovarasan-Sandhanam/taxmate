# TaxMate

Helps UK sole traders keep digital records for Making Tax Digital for Income Tax.
It prepares records for the user to check. It does not give tax advice and does not
replace an accountant.

This is a portfolio and learning project in early development. Use fake receipts
only.

## Run it locally

You need [uv](https://docs.astral.sh/uv/), Node.js 22 and `make`. uv installs the right Python
version if you don't have it.

```sh
make install   # install packages
make dev       # start the API on port 8000 and the site on http://localhost:3000
make test-api  # run the API tests
make test-web  # run the web tests
make check     # lint and check types
```

## Documentation

- [Architecture](docs/architecture.md)
- [Feature specs](docs/specs)
- [Rules for AI coding tools](AGENTS.md)
- [What blocks a merge](REVIEW.md)
