// Prüft die Kopie mit den Daten dieser App.
/// <reference types="vite-plus/client" />
import { expect, it } from "vite-plus/test";
import { parse } from "yaml";
import datenRoh from "../data/figurenkarten-buchfilm.yaml?raw";
import { check, generate, solution, wrong, type Props } from "./Figurenkarte.ts";

it("Lösung gilt, falsche nicht", () => {
  for (const auswahl of ["jonna-buch", "jonna-film"]) {
    const props = { modus: "felder", figuren: parse(datenRoh), auswahl, anzahl: 4, texte: {} } as unknown as Props;
    for (let seed = 1; seed <= 50; seed++) {
      const task = generate(seed, props);
      expect(check(task, solution(task))).toBe(true);
      expect(check(task, wrong(task))).toBe(false);
    }
  }
});
