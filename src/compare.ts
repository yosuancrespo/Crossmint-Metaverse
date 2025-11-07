import "dotenv/config";
import { HttpClient } from "./http.js";
import { computeDiff } from "./diff.js";
import { MapService } from "./sdk.js";

const candidateId =
  process.env.CANDIDATE_ID ?? "077ede8e-f818-46f7-a337-c20dd965ba60";

const map = new MapService(new HttpClient(candidateId), candidateId);

async function main() {
  const [{ goal }, { map: current }] = await Promise.all([
    map.fetchGoal(),
    map.fetchCurrent(),
  ]);

  const diffs = computeDiff(goal, current.content);

  if (!diffs.length) {
    console.log("No differences found.");
    return;
  }

  diffs.forEach((diff) => {
    console.log(
      `Row ${diff.row}, Col ${diff.column} -> token ${
        diff.token
      }, expected ${JSON.stringify(diff.expected)}, actual ${JSON.stringify(
        diff.actual
      )}`
    );
  });
  console.log(`Total mismatches: ${diffs.length}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
