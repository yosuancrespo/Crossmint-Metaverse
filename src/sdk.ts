import { HttpClient } from "./http.js";

export type Coordinate = { row: number; column: number };

export interface MapTile {
  type: number;
  color?: string;
  direction?: string;
}

export class PolyanetService {
  constructor(private readonly http: HttpClient) {}

  create(coord: Coordinate) {
    return this.http.post("/polyanets", coord);
  }

  delete(coord: Coordinate) {
    return this.http.delete("/polyanets", coord);
  }
}

export type SoloonColor = "blue" | "red" | "purple" | "white";

export class SoloonService {
  constructor(private readonly http: HttpClient) {}

  create(coord: Coordinate & { color: SoloonColor }) {
    return this.http.post("/soloons", coord);
  }

  delete(coord: Coordinate) {
    return this.http.delete("/soloons", coord);
  }
}

export type ComethDirection = "up" | "down" | "left" | "right";

export class ComethService {
  constructor(private readonly http: HttpClient) {}

  create(coord: Coordinate & { direction: ComethDirection }) {
    return this.http.post("/comeths", coord);
  }

  delete(coord: Coordinate) {
    return this.http.delete("/comeths", coord);
  }
}

export class MapService {
  constructor(
    private readonly http: HttpClient,
    private readonly candidateId: string
  ) {}

  fetchGoal() {
    return this.http.get<{ goal: string[][] }>(`/map/${this.candidateId}/goal`);
  }

  fetchCurrent() {
    return this.http.get<{ map: { content: (MapTile | null)[][] } }>(
      `/map/${this.candidateId}`
    );
  }
}
