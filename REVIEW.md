# Review checklist

What blocks a merge. The full rules are in [AGENTS.md](AGENTS.md).

Report only real problems, with the file, the line and what goes wrong. Leave
formatting and lint to CI.

## Blocks a merge

**Money and records**
- Money stored or calculated as a float instead of integer pence
- An extraction that is overwritten, or an expense created before the user confirms
- A missing or unreadable value that is guessed instead of left null
- Confirming twice can create two expenses, or only the code prevents it and not the
  database

**Access**
- A query for user data that does not filter by the logged-in user
- A user ID taken from anywhere except the verified token
- Another user's receipt returns anything other than 404
- A new table without row level security, or with a public policy
- A receipt file that can be opened without an ownership check

**Untrusted input**
- AI output used before it is validated against a schema
- Text from a receipt treated as instructions
- An upload whose type or size is not checked on the server by file content

**Secrets and personal data**
- A secret, a real receipt or real personal data in the repository
- Receipt contents, tokens or personal data in logs
- A call to a production HMRC endpoint

**Tests and process**
- An endpoint that touches user data without a wrong-user test
- A bug fix without a test that failed before the fix
- A test that was weakened, skipped or deleted to make CI pass
- A merged migration that was edited
- A new dependency the owner has not approved
- AI-written code in an owner-written area without "override: write it"
- Something from a later stage

## Worth a comment, but does not block

- More than about 300 changed lines, not counting generated files
- `docs/architecture.md`, `.env.example` or the Commands section is out of date
- Code the owner would struggle to explain in an interview
