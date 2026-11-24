import { describe, it, expect } from "vitest";
import { makeMuggu, loopToPath } from "./muggu";

describe("makeMuggu", () => {
  it("draws a coprime grid as one unbroken line", () => {
    const m = makeMuggu(4, 5);
    expect(m.dots).toHaveLength(20);
    expect(m.loops).toHaveLength(1);
  });

  it("the single line visits every between-dot crossing twice (it is a sikku)", () => {
    const m = makeMuggu(4, 5);
    const counts = new Map<string, number>();
    for (const p of m.loops[0]) counts.set(`${p.x},${p.y}`, (counts.get(`${p.x},${p.y}`) ?? 0) + 1);
    // interior crossing points are passed twice, edge bounce points once
    const interior = [...counts].filter(([k]) => {
      const [x, y] = k.split(",").map(Number);
      return x > 0 && x < 8 && y > 0 && y < 10;
    });
    expect(interior.every(([, c]) => c === 2)).toBe(true);
  });

  it("a square grid gives one loop per side length", () => {
    expect(makeMuggu(3, 3).loops).toHaveLength(3);
  });

  it("every step is a diagonal move of one unit", () => {
    const [loop] = makeMuggu(2, 3).loops;
    loop.forEach((p, i) => {
      const q = loop[(i + 1) % loop.length];
      expect(Math.abs(q.x - p.x)).toBe(1);
      expect(Math.abs(q.y - p.y)).toBe(1);
    });
  });
});

describe("loopToPath", () => {
  it("returns a closed SVG path", () => {
    const d = loopToPath(makeMuggu(2, 3).loops[0], 10, 5);
    expect(d.startsWith("M ")).toBe(true);
    expect(d.endsWith(" Z")).toBe(true);
  });
});
