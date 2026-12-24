import { expect, it } from "vite-plus/test";
import { AUSSCHNITTE } from "./KameraBild.ts";

it("alle Ausschnitte sind 4:3 und enthalten den Kopf der Figur (600, 420)", () => {
  for (const v of Object.values(AUSSCHNITTE)) {
    const [x, y, w, h] = v.split(" ").map(Number) as [number, number, number, number];
    expect(w / h).toBeCloseTo(4 / 3, 1);
    expect(x < 600 && x + w > 600 && y < 420 && y + h > 420).toBe(true);
  }
});
