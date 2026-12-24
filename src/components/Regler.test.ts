// Tests des Reglers mit Bauplan (diese App); Grundverhalten wie in der Vorlage.
/// <reference types="vite-plus/client" />
import { describe, expect, it } from "vite-plus/test";
import { parse } from "yaml";
import bauRoh from "../data/regler-bauplaene-zeitung.yaml?raw";
import paareRoh from "../data/regler-polpaare.yaml?raw";
import texteRoh from "../data/meldungen.yaml?raw";
import werbungRoh from "../data/regler-bauplaene-werbung.yaml?raw";
import { baue, check, generate, reason, solution, wrong, type Bauplan, type ReglerProps } from "./Regler.ts";

const bauplaene = parse(bauRoh) as Bauplan[];
const props: ReglerProps = {
  modus: "einordnen",
  polpaar: "informieren-werten",
  polpaare: parse(paareRoh),
  fassungen: [],
  texte: parse(texteRoh),
  bauplaene,
  anzahl: 4,
};
const seeds = Array.from({ length: 500 }, (_, i) => i + 1);

describe("Regler mit Bauplan", () => {
  it("baut je Aussage alle Stufen von 1 bis 5 und keine Platzhalter bleiben stehen", () => {
    for (const plan of bauplaene) {
      const f = baue(props, plan);
      expect(new Set(f.map((x) => x.stufe))).toEqual(new Set([1, 2, 3, 4, 5]));
      for (const x of f) expect(x.text).not.toMatch(/[{}]/);
    }
  });

  it("jede Runde hat eine Äußerung von Stufe 1 und 5 aus verschiedenen Botschaften", () => {
    for (const seed of seeds) {
      const task = generate(seed, props);
      expect(task.items.map((f) => f.stufe)).toContain(1);
      expect(task.items.map((f) => f.stufe)).toContain(5);
      expect(new Set(task.items.map((f) => f.botschaft)).size).toBe(task.items.length);
    }
  });

  it("Lösung gilt, Gegenteil nicht, ±1 nur bei richtiger Reihenfolge", () => {
    for (const seed of seeds) {
      const task = generate(seed, props);
      const richtig = solution(task);
      expect(check(task, richtig)).toBe(true);
      expect(check(task, wrong(task))).toBe(false);
      expect(reason(task, wrong(task), props)).toBeTruthy();
      expect(check(task, { werte: task.items.map(() => 3) })).toBe(false);
    }
  });

  it("die Rückmeldung nennt das Signal, nicht die Stufe", () => {
    const task = generate(1, props);
    const i = task.items.findIndex((f) => f.stufe === 1);
    const werte = solution(task).werte.map((w, k) => (k === i ? 4 : w));
    const meldung = reason(task, { werte }, props) ?? "";
    expect(meldung).toContain("keine Meinung");
    expect(meldung).not.toMatch(/Stufe \d/);
  });

  it("Ordnen nach der Länge löst die Reihe in weniger als 15 % der Aufgaben", () => {
    for (const [plaene, polpaar] of [
      [bauplaene, "informieren-werten"],
      [parse(werbungRoh) as Bauplan[], "informieren-beeinflussen"],
    ] as const)
      for (const richtung of [1, -1]) {
        const reihe: ReglerProps = { ...props, modus: "reihe", polpaar, bauplaene: plaene };
        let treffer = 0;
        for (let seed = 1; seed <= 2000; seed++) {
          const task = generate(seed, reihe);
          const folge = task.items
            .map((_, i) => i)
            .sort((a, b) => richtung * ((task.items[a]?.text.length ?? 0) - (task.items[b]?.text.length ?? 0)));
          if (check(task, { werte: folge })) treffer++;
        }
        expect(treffer / 2000).toBeLessThan(0.15);
      }
  });
});
