import "dotenv/config";
import { HttpClient } from "./http.js";
import { MapService } from "./sdk.js";

const candidateId =
  process.env.CANDIDATE_ID ?? "077ede8e-f818-46f7-a337-c20dd965ba60";
const map = new MapService(new HttpClient(candidateId), candidateId);

const symbols: Record<string, string> = {
  SPACE: " ",
  POLYANET: "P",
  BLUE_SOLOON: "B",
  RED_SOLOON: "R",
  PURPLE_SOLOON: "U",
  WHITE_SOLOON: "W",
  UP_COMETH: "^",
  DOWN_COMETH: "v",
  LEFT_COMETH: "<",
  RIGHT_COMETH: ">",
};

function tokenToSymbol(token: string) {
  return symbols[token] ?? "?";
}

async function main() {
  const payload = await map.fetchCurrent();
  const rows = payload.map.content;

  const display = rows
    .map((row, rowIdx) =>
      row
        .map((cell, colIdx) => {
          if (!cell) {
            return " . ";
          }
          switch (cell.type) {
            case 0:
              return " P ";
            case 1:
              if (cell.color) {
                return ` ${cell.color.charAt(0).toUpperCase()} `;
              }
              return " S ";
            case 2:
              if (cell.direction) {
                const dir = cell.direction.toLowerCase();
                if (dir === "up") return " ^ ";
                if (dir === "down") return " v ";
                if (dir === "left") return " < ";
                if (dir === "right") return " > ";
              }
              return " C ";
            default:
              return `?${rowIdx}:${colIdx}`;
          }
        })
        .join("")
    )
    .join("\n");
  console.log(display);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
