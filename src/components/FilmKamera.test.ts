// Prüft die FilmKamera mit den Daten dieser App.
/// <reference types="vite-plus/client" />
import { expect, it } from "vite-plus/test";
import { parse } from "yaml";
import kameraRoh from "../data/kamera.yaml?raw";
import texteRoh from "../data/meldungen-kamera.yaml?raw";
import { AUSSCHNITTE } from "./KameraBild.ts";
import { check, generate, reason, solution, wrong, type KameraProps } from "./FilmKamera.ts";

const einstellungen = parse(kameraRoh) as KameraProps["einstellungen"];
const basis = { einstellungen, texte: parse(texteRoh) };

it("jede Größe hat einen Ausschnitt, und von weit bis Detail wird er kleiner", () => {
  const breiten = einstellungen.filter((e) => e.art === "groesse").map((e) => Number(AUSSCHNITTE[e.id]?.split(" ")[2]));
  expect(breiten).toEqual([...breiten].sort((a, b) => b - a));
  expect(new Set(breiten).size).toBe(8);
});

it("Lösung gilt, falsche nicht, immer vier Antworten, Übergänge nie zusammen, richtige Stelle verteilt", () => {
  for (const art of ["groesse", "perspektive"] as const)
    for (const modus of ["bestimmen", "waehlen"] as const) {
      const props: KameraProps = { ...basis, art, modus };
      const stelle = [0, 0, 0, 0];
      for (let seed = 1; seed <= 400; seed++) {
        const task = generate(seed, props);
        expect(new Set(task.optionen).size).toBe(4);
        expect(task.optionen.includes("amerikanisch") && task.optionen.includes("halbnah")).toBe(false);
        expect(check(task, solution(task))).toBe(true);
        expect(check(task, wrong(task))).toBe(false);
        expect(reason(task, wrong(task), props)).toBeTruthy();
        stelle[task.optionen.indexOf(task.ziel)]!++;
      }
      for (const n of stelle) expect(n).toBeGreaterThan(60);
    }
});
