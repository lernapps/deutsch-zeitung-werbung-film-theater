// Die Anzeige braucht zu jeder Größe und Perspektive Daten und eine Zeichnung.
/// <reference types="vite-plus/client" />
import { expect, it } from "vite-plus/test";
import { parse } from "yaml";
import kameraRoh from "../data/kamera.yaml?raw";
import zeichnung from "./KameraBild.vue?raw";
import { AUSSCHNITTE } from "./KameraBild.ts";

it("jede Einstellung hat eine Zeichnung und eine Wirkung als Möglichkeit", () => {
  for (const e of parse(kameraRoh) as { id: string; art: string; wirkung: string }[]) {
    expect(e.wirkung).toContain("kann");
    if (e.art === "groesse") expect(AUSSCHNITTE[e.id]).toBeTruthy();
    else expect(e.id === "frosch" || zeichnung.includes(`id === '${e.id}'`)).toBe(true);
  }
});
