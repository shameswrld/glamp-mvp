import { describe, it, expect } from "vitest";

function overlaps(aFrom: string, aTo: string, bFrom: string, bTo: string): boolean {
  return aFrom < bTo && bFrom < aTo;
}

describe("overlap (daterange '[)')", () => {
  it("смежные брони не пересекаются", () => {
    expect(overlaps("2024-05-01", "2024-05-05", "2024-05-05", "2024-05-07")).toBe(false);
  });
  it("вложенный диапазон пересекается", () => {
    expect(overlaps("2024-05-01", "2024-05-10", "2024-05-03", "2024-05-05")).toBe(true);
  });
  it("совпадающие пересекаются", () => {
    expect(overlaps("2024-05-01", "2024-05-05", "2024-05-01", "2024-05-05")).toBe(true);
  });
  it("далёкие диапазоны не пересекаются", () => {
    expect(overlaps("2024-05-01", "2024-05-05", "2024-06-01", "2024-06-05")).toBe(false);
  });
});
