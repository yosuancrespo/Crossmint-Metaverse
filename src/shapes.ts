import pLimit from "p-limit";
import {
  ComethDirection,
  ComethService,
  Coordinate,
  MapService,
  PolyanetService,
  SoloonColor,
  SoloonService,
} from "./sdk.js";
import { computeDiff, expectationForToken } from "./diff.js";

const limit = pLimit(2);
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function drawPolyanetX(
  polyanets: PolyanetService,
  topLeft: Coordinate,
  bottomRight: Coordinate
) {
  const width = bottomRight.column - topLeft.column + 1;
  const height = bottomRight.row - topLeft.row + 1;
  if (width !== height) {
    throw new Error("X shape requires a square area");
  }

  const tasks: Array<Promise<unknown>> = [];

  for (let offset = 0; offset < width; offset += 1) {
    const row = topLeft.row + offset;
    const mainDiagonal = topLeft.column + offset;
    const antiDiagonal = topLeft.column + (width - 1 - offset);

    tasks.push(limit(() => polyanets.create({ row, column: mainDiagonal })));
    if (mainDiagonal !== antiDiagonal) {
      tasks.push(limit(() => polyanets.create({ row, column: antiDiagonal })));
    }
  }

  await Promise.all(tasks);
}

export async function deletePolyanetX(
  polyanets: PolyanetService,
  topLeft: Coordinate,
  bottomRight: Coordinate
) {
  const width = bottomRight.column - topLeft.column + 1;
  for (let offset = 0; offset < width; offset += 1) {
    const row = topLeft.row + offset;
    const mainDiagonal = topLeft.column + offset;
    const antiDiagonal = topLeft.column + (width - 1 - offset);
    await polyanets.delete({ row, column: mainDiagonal });
    if (mainDiagonal !== antiDiagonal) {
      await polyanets.delete({ row, column: antiDiagonal });
    }
  }
}

export async function buildFromGoal(
  map: MapService,
  polyanets: PolyanetService,
  soloons: SoloonService,
  comeths: ComethService
) {
  const { goal } = await map.fetchGoal();

  for (let row = 0; row < goal.length; row += 1) {
    for (let column = 0; column < goal[row].length; column += 1) {
      const token = goal[row][column];
      if (!token || token === "SPACE") {
        continue;
      }

      const expectation = expectationForToken(token);
      if (!expectation) {
        continue;
      }

      const position = { row, column } satisfies Coordinate;
      await createTile(expectation, position, polyanets, soloons, comeths);
      await sleep(120);
    }
  }

  await reconcileGoal(map, goal, polyanets, soloons, comeths);
}

export async function deleteFromGoal(
  map: MapService,
  polyanets: PolyanetService,
  soloons: SoloonService,
  comeths: ComethService
) {
  const { map: current } = await map.fetchCurrent();

  for (let row = 0; row < current.content.length; row += 1) {
    const line = current.content[row];
    for (let column = 0; column < line.length; column += 1) {
      const cell = line[column];
      if (!cell) {
        continue;
      }

      const coord = { row, column } satisfies Coordinate;
      await deleteTile(cell.type, coord, polyanets, soloons, comeths);
      await sleep(100);
    }
  }
}

async function reconcileGoal(
  map: MapService,
  goal: string[][],
  polyanets: PolyanetService,
  soloons: SoloonService,
  comeths: ComethService
) {
  const MAX_PASSES = 4;

  for (let pass = 1; pass <= MAX_PASSES; pass += 1) {
    const { map: current } = await map.fetchCurrent();
    const diffs = computeDiff(goal, current.content);

    if (!diffs.length) {
      return;
    }

    for (const diff of diffs) {
      const position = {
        row: diff.row,
        column: diff.column,
      } satisfies Coordinate;

      if (!diff.expected && diff.actual) {
        await deleteTile(
          diff.actual.type,
          position,
          polyanets,
          soloons,
          comeths
        );
        await sleep(120);
        continue;
      }

      if (diff.expected && diff.actual) {
        await deleteTile(
          diff.actual.type,
          position,
          polyanets,
          soloons,
          comeths
        );
        await sleep(120);
      }

      if (diff.expected) {
        await createTile(diff.expected, position, polyanets, soloons, comeths);
        await sleep(120);
      }
    }
  }

  throw new Error("Unable to reconcile goal map after multiple passes");
}

async function deleteTile(
  type: number,
  coord: Coordinate,
  polyanets: PolyanetService,
  soloons: SoloonService,
  comeths: ComethService
) {
  if (type === 0) {
    await polyanets.delete(coord);
    return;
  }
  if (type === 1) {
    await soloons.delete(coord);
    return;
  }
  if (type === 2) {
    await comeths.delete(coord);
    return;
  }
  throw new Error(`Cannot delete tile of unknown type ${type}`);
}

async function createTile(
  expectation: { type: number; color?: string; direction?: string },
  coord: Coordinate,
  polyanets: PolyanetService,
  soloons: SoloonService,
  comeths: ComethService
) {
  if (expectation.type === 0) {
    await polyanets.create(coord);
    return;
  }
  if (expectation.type === 1) {
    const color = expectation.color;
    if (!color) {
      throw new Error(
        `Soloon expectation missing color at (${coord.row}, ${coord.column})`
      );
    }
    await soloons.create({ ...coord, color: color as SoloonColor });
    return;
  }
  if (expectation.type === 2) {
    const direction = expectation.direction;
    if (!direction) {
      throw new Error(
        `Cometh expectation missing direction at (${coord.row}, ${coord.column})`
      );
    }
    await comeths.create({ ...coord, direction: direction as ComethDirection });
    return;
  }
  throw new Error(`Cannot create tile of unknown type ${expectation.type}`);
}
