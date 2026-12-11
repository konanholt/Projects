# claude-work

Notes for Claude sessions. Keep secrets out of this file.

## Start here (read first)

- Sessions must run in the **"cloudflare"** environment, not Default or Auto. Only that
  environment has `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`. If they are not set,
  say the session is in the wrong environment; do not claim Cloudflare is unavailable.
- When creating a session with `create_session`, pass `environment_id`
  `env_011TiciZfUgC6SxisHorunf3` (the "cloudflare" environment).
- Environment variable changes only apply to sessions started after the change.
- Never print the token. Use it only in the Authorization header.
- Reads are fine. Ask before any write, deploy, delete or DNS change.

## Session memory (read at start, write at end)

- Past sessions are logged in the private repo `konanholt/claude-work`, folder `sessions/`
  (index: `sessions/INDEX.md`). Attach that repo at the start of a session and read the index and
  the most recent entry before starting work.
- At the end of a session (or after any big milestone), add a file `sessions/YYYY-MM-DD-topic.md`
  and a row in `INDEX.md`, then push it on a branch and open a draft PR. Merge only when the user asks.
- Each entry: goal, what was done, decisions and preferences, lessons (what went wrong),
  open items. Keep it short. Never put tokens, passwords or personal details in it.

## How to reply

- After a task, give 1-2 bullets on how it went. Tables and charts are welcome; keep text short.
- Always end with the single next step you would take toward the user's goal.
- The user's goal: Claude can reliably read, write and manage GitHub and Cloudflare (D1, KV, Workers, DNS, Pages) from any session without re-explaining the setup.

## Cloudflare access (verified 2026-12-11)

Token `claude-cloudflare-full` (expires 2027-03-12), account-wide. Read tests passed:

| Service | Status |
|---|---|
| D1 | OK (5 databases) |
| Workers | OK (2 scripts) |
| KV | OK (3 namespaces) |
| Pages | OK (0 projects) |
| Zones / DNS | OK (1 zone, 6 DNS records) |
| R2 | Enabled 2026-12-11 (0 buckets). Bucket create/delete verified. Free tier: 10 GB, 1M Class A, 10M Class B ops/month |

- Permissions granted: Account Settings (read); Workers, Workers Scripts, Workers KV,
  Workers R2, D1 and Pages (edit); Zone (read), DNS (edit), Workers Routes (edit).
- Write operations verified 2026-12-11 on KV, D1, Workers, DNS and R2 (temporary resources created and
  deleted). Pages is untested. Still tell the user before changing anything real.
- To rotate the token: Cloudflare dashboard, My Profile, API Tokens, Roll. Then paste the new
  value into the "cloudflare" environment's `CLOUDFLARE_API_TOKEN` variable (not Network secrets).

## GitHub

- Reachable repos: `konanholt/projects`, `konanholt/palmjam-party` and `konanholt/claude-work`
  (private scratch repo for Claude notes).
- Use `gh api` (REST) for reads, PRs and repo creation; use `git push` for file changes (the proxy
  blocks file writes through the API).
- Creating repositories works (`gh api user/repos -f name=NAME -F private=true -F auto_init=true`),
  then attach with `add_repo` and clone. Verified 2026-12-11.

## Cloudflare D1

- Default to read-only (SELECT). Ask before any write, migration or delete.
- Region: Western North America. Jurisdiction: none.

### Databases

| Name | UUID | Notes |
|---|---|---|
| chore-chart | a7e0404d-dc4a-4487-b1e9-0a92422f00c9 | Production. Has ledger_* and extra health_* tables. |
| chore-chart-dev | 27992342-fab1-4d78-97c2-efa7ced46506 | Dev copy. Missing the ledger_* tables and health_bp/sleep/waist. |
| recipes | c7de44ca-4704-44c3-a9d2-5d94eb413d0f | Scraped recipes (about 1,645). |
| meals | d845685a-619f-4157-9533-02b63139382d | 4 tables. Schema not reviewed. |
| meals-dev | a3d99806-25a8-4019-915f-8674588e70eb | 4 tables. Schema not reviewed. |

### Query pattern

```bash
curl -s -X POST \
  -H "Authorization: Bearer $CLOUDFLARE_API_TOKEN" \
  -H "Content-Type: application/json" \
  "https://api.cloudflare.com/client/v4/accounts/$CLOUDFLARE_ACCOUNT_ID/d1/database/<UUID>/query" \
  -d '{"sql":"SELECT ..."}'
```

## Today's school day (A or B)

- Table: `school_days` in `chore-chart` (columns: day, kind A/B/none, note, inferred 0/1).
- `inferred = 1` means the app guessed the letter; say so when answering.
- Query example: `SELECT day, kind, inferred FROM school_days WHERE day = date('now')`
  (the family time zone is Mountain, so use the local date).

## Known issues

- `health_withings` stores access and refresh tokens as plain text (prod and dev).
- chore-chart-dev receives queries against a `bracket_games` table that does not exist.
