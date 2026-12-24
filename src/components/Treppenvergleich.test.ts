// Prüft den Vergleich mit den Daten dieser App.
/// <reference types="vite-plus/client" />
import { expect, it } from "vite-plus/test";
import { parse } from "yaml";
import datenRoh from "../data/buchfilm-vergleich.yaml?raw";
import texteRoh from "../data/meldungen-vergleich.yaml?raw";
import { check, generate, reason, solution, WEG, wrong, type VergleichProps } from "./Treppenvergleich.ts";

const props: VergleichProps = { vergleiche: parse(datenRoh), texte: parse(texteRoh) };

it("Daten: jede Szene höchstens einmal, je Vergleich gleich, verändert, weggelassen und hinzugefügt", () => {
  for (const v of props.vergleiche) {
    const zu = v.buch.filter((b) => b.film !== WEG).map((b) => b.film);
    expect(new Set(zu).size).toBe(zu.length);
    expect(zu.every((id) => v.film.some((s) => s.id === id))).toBe(true);
    expect(v.buch.some((b) => b.art === "gleich")).toBe(true);
    expect(v.buch.some((b) => b.art === "veraendert")).toBe(true);
    expect(v.buch.some((b) => b.film === WEG)).toBe(true);
    expect(v.film.some((s) => !zu.includes(s.id))).toBe(true);
  }
});

it("Lösung gilt, falsche nicht", () => {
  for (let seed = 1; seed <= 100; seed++) {
    const task = generate(seed, props);
    expect(check(task, solution(task))).toBe(true);
    expect(check(task, wrong(task))).toBe(false);
    expect(reason(task, wrong(task), props)).toBeTruthy();
  }
});
