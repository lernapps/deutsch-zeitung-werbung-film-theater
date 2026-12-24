/// <reference types="vite-plus/client" />
// Nachtrag 5: Die richtige Antwort einer Auswahlfrage steht nicht immer an derselben Stelle.
import { expect, it } from "vite-plus/test";
import { parse } from "yaml";

const seiten = import.meta.glob("../*/*.yaml", { query: "?raw", import: "default", eager: true });

function fragen(knoten: unknown): { options: { correct: boolean; text: string }[] }[] {
  if (!knoten || typeof knoten !== "object") return [];
  const block = knoten as { type?: string };
  if (block.type === "single-choice") return [block as never];
  return Object.values(knoten).flatMap(fragen);
}

it("verteilt die richtige Antwort über alle Stellen", () => {
  const alle = Object.entries(seiten)
    .filter(([pfad]) => !pfad.startsWith("../data/"))
    .flatMap(([, text]) => fragen(parse(text as string)));
  const zahl = [0, 0, 0];
  let laengste = 0;
  for (const frage of alle) {
    expect(frage.options).toHaveLength(3);
    const stelle = frage.options.findIndex((o) => o.correct);
    zahl[stelle]! += 1;
    const laengen = frage.options.map((o) => o.text.length);
    if (laengen.every((l, i) => i === stelle || l < laengen[stelle]!)) laengste += 1;
  }
  expect(alle.length).toBeGreaterThan(20);
  // Die richtige Antwort verrät sich auch nicht durch ihre Länge.
  expect(laengste / alle.length).toBeLessThan(0.45);
  for (const n of zahl) expect(n / alle.length).toBeLessThan(0.45);
});

it("verrät die richtige Antwort nicht durch Wörter wie „immer“ oder „nie“ in den falschen", () => {
  const absolut = /\b(immer|nie|niemals|sicher|alle[ns]?|jede[rsn]?|gar|genau gleich)\b/i;
  const verraeter = Object.entries(seiten)
    .filter(([pfad]) => !pfad.startsWith("../data/"))
    .flatMap(([, text]) => fragen(parse(text as string)))
    .flatMap((f) => f.options.filter((o) => !o.correct && absolut.test(o.text)).map((o) => o.text));
  expect(verraeter).toEqual([]);
});
