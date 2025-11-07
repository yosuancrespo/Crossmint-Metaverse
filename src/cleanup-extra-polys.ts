import "dotenv/config";
import { HttpClient } from "./http.js";
import { MapService, PolyanetService } from "./sdk.js";

const candidateId =
  process.env.CANDIDATE_ID ?? "077ede8e-f818-46f7-a337-c20dd965ba60";
const http = new HttpClient(candidateId);
const map = new MapService(http, candidateId);
const polyanets = new PolyanetService(http);

const topLeft = { row: 2, column: 2 } as const;
const bottomRight = { row: 8, column: 8 } as const;

function isWithinBoundingBox(row: number, column: number) {
  return (
    row >= topLeft.row &&
    row <= bottomRight.row &&
    column >= topLeft.column &&
    column <= bottomRight.column
  );
}

function isWithinX(row: number, column: number) {
  if (!isWithinBoundingBox(row, column)) {
    return false;
  }
  const offset = row - topLeft.row;
  const main = topLeft.column + offset;
  const anti = bottomRight.column - offset;
  return column === main || column === anti;
}

async function main() {
  const { map: current } = await map.fetchCurrent();
  for (let row = 0; row < current.content.length; row += 1) {
    const line = current.content[row];
    for (let column = 0; column < line.length; column += 1) {
      const cell = line[column];
      if (cell?.type === 0 && !isWithinX(row, column)) {
        await polyanets.delete({ row, column });
        console.log(`Deleted stray polyanet at (${row}, ${column})`);
      }
    }
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
