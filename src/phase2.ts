import "dotenv/config";
import { HttpClient } from "./http.js";
import {
  ComethService,
  MapService,
  PolyanetService,
  SoloonService,
} from "./sdk.js";
import { buildFromGoal, deleteFromGoal } from "./shapes.js";

const candidateId =
  process.env.CANDIDATE_ID ?? "077ede8e-f818-46f7-a337-c20dd965ba60";

const http = new HttpClient(candidateId);
const polyanets = new PolyanetService(http);
const soloons = new SoloonService(http);
const comeths = new ComethService(http);
const map = new MapService(http, candidateId);

const deleteMode = process.argv.includes("--delete");

async function main() {
  try {
    if (deleteMode) {
      console.log("Deleting Phase 2 tiles...");
      await deleteFromGoal(map, polyanets, soloons, comeths);
      console.log("Cleanup finished.");
      return;
    }

    console.log("Preparing area (idempotent cleanup)...");
    await deleteFromGoal(map, polyanets, soloons, comeths);
    console.log("Building Phase 2 goal map...");
    await buildFromGoal(map, polyanets, soloons, comeths);
    console.log("Phase 2 ready. Validate on the website.");
  } catch (error: any) {
    console.error("Phase 2 error:", error?.message ?? error);
    process.exitCode = 1;
  }
}

main();
