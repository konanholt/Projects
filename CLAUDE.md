# claude-work

Notes for Claude sessions. Keep secrets out of this file.

## Cloudflare D1

- Start sessions in the **"cloudflare"** environment (not Default or Auto). It has the
  `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` variables set.
- Never print or log the token. Use it only in the Authorization header.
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
