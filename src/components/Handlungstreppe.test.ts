// Prüft die Kopie mit den Daten dieser App.
/// <reference types="vite-plus/client" />
import { expect, it } from "vite-plus/test";
import { parse } from "yaml";
import datenRoh from "../data/buchfilm-handlungen.yaml?raw";
import { check, generate, solution, wrong, type Props } from "./Handlungstreppe.ts";

const props = {
  modus: "ordnen",
  geschichten: parse(datenRoh),
  hoehepunktMarkieren: true,
  texte: {},
} as unknown as Props;

it("Lösung gilt, falsche nicht", () => {
  for (let seed = 1; seed <= 100; seed++) {
    const task = generate(seed, props);
    expect(check(task, solution(task))).toBe(true);
    expect(check(task, wrong(task))).toBe(false);
  }
});
