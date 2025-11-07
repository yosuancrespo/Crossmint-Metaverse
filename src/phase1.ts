import "dotenv/config";
import { HttpClient } from "./http.js";
import { PolyanetService } from "./sdk.js";
import { deletePolyanetX, drawPolyanetX } from "./shapes.js";

const candidateId =
  process.env.CANDIDATE_ID ?? "077ede8e-f818-46f7-a337-c20dd965ba60";

const http = new HttpClient(candidateId);
const polyanets = new PolyanetService(http);

const deleteMode = process.argv.includes("--delete");
// 7x7 window matches the challenge screenshot (seven dots per diagonal).
const topLeft = { row: 2, column: 2 };
const bottomRight = { row: 8, column: 8 };

async function main() {
  try {
    if (deleteMode) {
      console.log("Removing Phase 1 X...");
      await deletePolyanetX(polyanets, topLeft, bottomRight);
      console.log("Cleanup finished.");
      return;
    }

    console.log("Preparing area (idempotent cleanup)...");
    await deletePolyanetX(polyanets, topLeft, bottomRight);
    console.log("Drawing Phase 1 X...");
    await drawPolyanetX(polyanets, topLeft, bottomRight);
    console.log("Phase 1 ready. Validate on the website.");
  } catch (error: any) {
    console.error("Phase 1 error:", error?.message ?? error);
    process.exitCode = 1;
  }
}

main();
