import { describe, expect, it } from "vitest";
import { positionReprise, type Reprise } from "./reprise";

const r: Reprise = { unite: "U07", seance: 1, code: "L5", bilan: { essais: 4, reussites: 3 }, jour: "2026-12-23" };
const codes = ["A2", "A3", "R1", "L4", "L5", "L6"];

describe("reprise d'une séance interrompue", () => {
  it("revient à l'activité en cours", () => {
    expect(positionReprise(r, "U07", 1, "2026-12-23", codes)).toBe(4);
  });
  it("suit l'activité si la révision du début n'est plus proposée", () => {
    expect(positionReprise(r, "U07", 1, "2026-12-23", ["REV", ...codes])).toBe(5);
  });
  it("repart du début pour une autre unité, une autre séance ou un autre jour", () => {
    expect(positionReprise(r, "U08", 1, "2026-12-23", codes)).toBe(0);
    expect(positionReprise(r, "U07", 0, "2026-12-23", codes)).toBe(0);
    expect(positionReprise(r, "U07", 1, "2026-12-24", codes)).toBe(0);
    expect(positionReprise(null, "U07", 1, "2026-12-23", codes)).toBe(0);
  });
  it("repart du début si l'activité n'est plus au programme (micro coupé)", () => {
    expect(positionReprise({ ...r, code: "R1" }, "U07", 1, "2026-12-23", ["A2", "L4"])).toBe(0);
  });
});
