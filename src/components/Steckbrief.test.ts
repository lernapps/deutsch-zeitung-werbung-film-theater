// Prüft die Kopie mit den Daten dieser App.
/// <reference types="vite-plus/client" />
import { expect, it } from "vite-plus/test";
import { parse } from "yaml";
import kartenRoh from "../data/steckbrief-karten.yaml?raw";
import briefeRoh from "../data/steckbriefe.yaml?raw";
import { check, generate, reason, solution, wrong, type Props } from "./Steckbrief.ts";

const basis = {
  gattungen: parse(briefeRoh),
  karten: parse(kartenRoh),
  texte: {
    aufgabe: "a",
    beide: "b",
    ablegen: "a",
    vorrat: "v",
    feld: "f",
    gelegt: "g",
    zurueck: "z",
    falschMerkmal: "{karte} {grund}",
    falschGattung: "{unterschied}",
    unbeantwortet: "u",
  },
  anzahl: 6,
};

it("Lösung gilt, falsche Antwort nicht, und jede Aufgabe hat genug Karten", () => {
  const faelle: Props[] = [
    { ...basis, modus: "merkmal-gattung", gattung: "nachricht,kommentar" },
    { ...basis, modus: "merkmal-gattung", gattung: "nachricht,reportage" },
    { ...basis, modus: "stelle-merkmal", gattung: "kommentar", anzahl: 4 },
    { ...basis, modus: "stelle-merkmal", gattung: "reportage", anzahl: 5 },
  ];
  for (const props of faelle)
    for (let seed = 1; seed <= 300; seed++) {
      const task = generate(seed, props);
      expect(task.karten.length).toBe(props.anzahl);
      expect(task.karten.every((id) => (task.richtig[id] ?? []).length)).toBe(true);
      expect(check(task, solution(task))).toBe(true);
      expect(check(task, wrong(task))).toBe(false);
      expect(reason(task, wrong(task), props)).toBeTruthy();
    }
});
