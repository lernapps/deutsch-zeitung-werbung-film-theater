/// <reference types="vite-plus/client" />
// Nachtrag 5: Die richtige Antwort einer Auswahlfrage steht nicht immer an derselben Stelle.
import { expect, it } from "vite-plus/test";
import { parse } from "yaml";

const seiten = import.meta.glob("../*/*.yaml", { query: "?raw", import: "default", eager: true });

function fragen(knoten: unknown): { options: { correct: boolean }[] }[] {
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
  for (const frage of alle) {
    expect(frage.options).toHaveLength(3);
    zahl[frage.options.findIndex((o) => o.correct)]! += 1;
  }
  expect(alle.length).toBeGreaterThan(20);
  for (const n of zahl) expect(n / alle.length).toBeLessThan(0.45);
});
