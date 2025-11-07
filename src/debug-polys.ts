import "dotenv/config";
import { HttpClient } from "./http.js";
import { MapService } from "./sdk.js";

const candidateId =
  process.env.CANDIDATE_ID ?? "077ede8e-f818-46f7-a337-c20dd965ba60";
const service = new MapService(new HttpClient(candidateId), candidateId);

async function main() {
  const { map } = await service.fetchCurrent();
  const coords: Array<{ row: number; column: number }> = [];
  map.content.forEach((row, rowIdx) => {
    row.forEach((cell, colIdx) => {
      if (cell?.type === 0) {
        coords.push({ row: rowIdx, column: colIdx });
      }
    });
  });
  console.log(coords);
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
