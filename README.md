# Crossmint Megaverse Challenge

Automated solution for candidate ID `077ede8e-f818-46f7-a337-c20dd965ba60`. Everything runs through simple scripts so both phases can be replayed quickly.

## How to reproduce

1. Clone the repository and install dependencies.
   ```bash
   git clone <repo-url>
   cd crossmint-megaverse
   npm install
   ```
2. Create a `.env` file with your candidate id (defaults to mine).
   ```bash
   echo CANDIDATE_ID=077ede8e-f818-46f7-a337-c20dd965ba60 > .env
   ```
3. Run the automation.
   ```bash
   npm run phase1        # draws the X for Phase 1 (includes a safety cleanup)
   npm run phase2        # builds the goal map for Phase 2
   ```
4. Need to reset a phase? Use the `--delete` versions.
   ```bash
   npm run reset:phase1
   npm run reset:phase2
   ```

## Design notes

- A small HTTP client injects the candidate id, retries `429/5xx` with exponential backoff, and keeps the API base URL in one place.
- SDK classes (`PolyanetService`, `SoloonService`, `ComethService`, `MapService`) encapsulate payload shape and make future extensions straightforward.
- Shape helpers translate high-level goals into concurrent API calls while respecting a concurrency cap.
- Phase scripts are intentionally tiny; they orchestrate the helpers and provide friendly logging.
- Everything is idempotent: Phase 1 pre-cleans the 7×7 box so the X always has seven dots per diagonal, and the delete scripts bring either phase back to a blank slate.

## Handy utilities

- `npx tsx src/inspect.ts` prints the current megaverse with ASCII symbols (nice for quick checks).
- `npx tsx src/debug-polys.ts` logs the coordinates of every polyanet.
- `npx tsx src/cleanup-extra-polys.ts` removes any leftover polyanets outside the Phase 1 bounding box (rarely needed after the automated cleanup, but useful during debugging).
- `npx tsx src/compare.ts` diffs the live map against the goal map and reports any mismatches.

## Next improvements (if this were a longer project)

- Add integration tests that mock the API and assert request payloads.
- Persist audit logs for each run (useful when handing work off to reviewers).
- Extend the builder to support custom patterns beyond the provided goal map.
