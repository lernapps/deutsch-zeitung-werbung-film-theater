// Prüft die Kopie mit den Daten dieser App.
/// <reference types="vite-plus/client" />
import { expect, it } from "vite-plus/test";
import { parse } from "yaml";
import raw from "../data/sortieren.yaml?raw";
import { check, faecherVon, generate, reason, solution, wrong, type Props } from "./Sortieren.ts";

const props: Props = {
  runden: parse(raw),
  anzahl: 6,
  texte: { karte: "k", falsch: "{karte} {gewaehlt} {hinweis}", unbeantwortet: "u", grenzfall: "g" },
};

it("Daten: Fächer und Kennungen stimmen", () => {
  for (const r of props.runden) {
    const faecher = r.faecher.map((f) => f.id);
    expect(r.karten.every((k) => faecherVon(k).every((f) => faecher.includes(f)))).toBe(true);
    expect(new Set(r.karten.map((k) => k.id)).size).toBe(r.karten.length);
  }
});

it("Lösung gilt, falsche nicht, keine Platzhalter bleiben stehen", () => {
  for (let seed = 1; seed <= 300; seed++) {
    const task = generate(seed, props);
    const runde = props.runden.find((r) => r.id === task.runde)!;
    expect(task.karten).toHaveLength(Math.min(6, runde.karten.length));
    for (const id of task.karten) expect(task.texte[id]).not.toMatch(/[{}]/);
    expect(check(task, solution(task))).toBe(true);
    expect(check(task, wrong(task))).toBe(false);
    expect(reason(task, wrong(task), props)).toBeTruthy();
  }
});
