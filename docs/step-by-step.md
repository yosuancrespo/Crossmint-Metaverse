# Step-by-step walkthrough

This is the exact outline I followed when building the automation. Feel free to reuse it verbatim in your submission email.

1. **Read the docs carefully** – capture the base URL, required payloads for each astral object, and note the `goal` endpoint available in Phase 2.
2. **Sketch the architecture** – decide on a layered approach: HTTP client → tiny SDK → shape builders → phase scripts. This gives clean seams for testing and future tweaks.
3. **Bootstrap the project** – initialise a TypeScript repo (`package.json`, `tsconfig.json`) with `axios`, `p-limit`, `dotenv`, `tsx`, and Node typings.
4. **Implement the HTTP client (`src/http.ts`)** – centralise retries, timeouts, candidate id injection, and base URL configuration.
5. **Create the SDK classes (`src/sdk.ts`)** – one class per object type plus the map accessor. Keep methods small and descriptive.
6. **Write the shape builders (`src/shapes.ts`)** – start with the Phase 1 X helper, then generalise to the Phase 2 goal-map builder and deleter. Apply a concurrency cap and fail loudly on unknown tokens.
7. **Add the phase scripts (`src/phase1.ts`, `src/phase2.ts`)** – wire everything together, support a `--delete` mode, and wrap calls in friendly logging with error handling.
8. **Document everything (`README.md`)** – detail setup, commands, and design decisions so reviewers can validate quickly.
9. **Manual test** – run `npm run phase1`, verify the 7×7 X on the website, then `npm run reset:phase1`. Repeat for Phase 2. Adjust logging as needed.
10. **Polish** – add an `index.ts` with quick command references and jot down future improvements for the README.
