import { MapTile } from "./sdk.js";

export type TileExpectation = {
  type: number;
  color?: string;
  direction?: string;
};

export type TileDiff = {
  row: number;
  column: number;
  token: string;
  expected: TileExpectation | null;
  actual: TileExpectation | null;
};

const TOKEN_TO_EXPECTATION: Record<string, TileExpectation> = {
  POLYANET: { type: 0 },
  BLUE_SOLOON: { type: 1, color: "blue" },
  RED_SOLOON: { type: 1, color: "red" },
  PURPLE_SOLOON: { type: 1, color: "purple" },
  WHITE_SOLOON: { type: 1, color: "white" },
  UP_COMETH: { type: 2, direction: "up" },
  DOWN_COMETH: { type: 2, direction: "down" },
  LEFT_COMETH: { type: 2, direction: "left" },
  RIGHT_COMETH: { type: 2, direction: "right" },
};

export function expectationForToken(token: string): TileExpectation | null {
  if (token === "SPACE") return null;
  const expectation = TOKEN_TO_EXPECTATION[token];
  if (!expectation) {
    throw new Error(`Unknown token ${token}`);
  }
  return expectation;
}

export function normalizeTile(
  tile: MapTile | null | undefined
): TileExpectation | null {
  if (!tile) return null;
  const { type, color, direction } = tile;
  const normalized: TileExpectation = { type };
  if (color) normalized.color = String(color).toLowerCase();
  if (direction) normalized.direction = String(direction).toLowerCase();
  return normalized;
}

function match(
  expectation: TileExpectation | null,
  actual: TileExpectation | null
) {
  if (!expectation && !actual) return true;
  if (!expectation || !actual) return false;
  if (expectation.type !== actual.type) return false;
  if (expectation.color && expectation.color !== actual.color) return false;
  if (!expectation.color && actual.color) return false;
  if (expectation.direction && expectation.direction !== actual.direction)
    return false;
  if (!expectation.direction && actual.direction) return false;
  return true;
}

export function computeDiff(
  goal: string[][],
  current: (MapTile | null)[][]
): TileDiff[] {
  const diffs: TileDiff[] = [];

  for (let row = 0; row < goal.length; row += 1) {
    for (let column = 0; column < goal[row].length; column += 1) {
      const token = goal[row][column];
      const expected = expectationForToken(token);
      const actual = normalizeTile(current[row]?.[column]);
      if (!match(expected, actual)) {
        diffs.push({ row, column, token, expected, actual });
      }
    }
  }

  return diffs;
}
