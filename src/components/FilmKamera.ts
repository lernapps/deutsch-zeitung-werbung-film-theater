// Die Logik von FilmKamera.vue (diese App, lernapps/apps#1500, nach dem Bedienmuster von K-08, neu gebaut): eine
// Einstellungsgröße oder Perspektive bestimmen (Bild zeigen, Name wählen) oder wählen (Name zeigen, Bild wählen).

import { mischen, zufall } from "./Zufall.ts";

export type Art = "groesse" | "perspektive";
export type Modus = "bestimmen" | "waehlen";

export interface Einstellung {
  /** @verbatim */
  id: string;
  /** @verbatim */
  art: Art;
  name: string;
  merkmal: string;
  wirkung: string;
}

export interface Meldung {
  /** @verbatim */
  id: string;
  text: string;
}

export interface KameraProps {
  modus: Modus;
  art: Art;
  einstellungen: Einstellung[];
  texte: Meldung[];
}

export interface Task {
  modus: Modus;
  art: Art;
  ziel: string;
  optionen: string[];
  /** Nur Einstellungsgrößen: welche Szene gezeichnet wird. */
  motiv: "weg" | "bahnsteig";
  /** Alle richtigen Antworten (zwei Größen, die ineinander übergehen, gelten beide). */
  erlaubt: string[];
}

export type Answer = string;

/** Diese Größen gehen ineinander über: Beide gelten, und sie stehen nie zusammen zur Wahl. */
const UEBERGANG: Readonly<Record<string, string>> = { amerikanisch: "halbnah", halbnah: "amerikanisch" };

export const einstellungVon = (props: Pick<KameraProps, "einstellungen">, id: string): Einstellung | undefined =>
  props.einstellungen.find((e) => e.id === id);

export function meldung(props: Pick<KameraProps, "texte">, id: string, werte: Record<string, string> = {}): string {
  const text = props.texte.find((m) => m.id === id)?.text ?? id;
  return text.replace(/\{(\w+)\}/g, (ganz, name: string) => werte[name] ?? ganz);
}

export function generate(seed: number, props: KameraProps): Task {
  const next = zufall(seed);
  const alle = props.einstellungen.filter((e) => e.art === props.art).map((e) => e.id);
  const ziel = alle[Math.floor(next() * alle.length)] as string;
  const i = alle.indexOf(ziel);
  // Die falschen Antworten sind die Nachbarn in der Reihe von weit bis Detail, so sind sie glaubwürdig.
  const andere = alle.filter((id) => id !== ziel && id !== UEBERGANG[ziel]);
  const nah = [...andere].sort((a, b) => Math.abs(alle.indexOf(a) - i) - Math.abs(alle.indexOf(b) - i));
  const wahl: string[] = [];
  for (const id of nah) {
    if (wahl.length === 3) break;
    if (!wahl.includes(UEBERGANG[id] ?? "")) wahl.push(id);
  }
  const optionen = mischen([ziel, ...wahl], next);
  const erlaubt = [ziel, ...(UEBERGANG[ziel] ? [UEBERGANG[ziel]] : [])];
  const motiv = next() < 0.5 ? "weg" : "bahnsteig";
  return { modus: props.modus, art: props.art, ziel, optionen, erlaubt, motiv };
}

export function check(task: Task, answer: Answer | undefined): boolean {
  return !!answer && task.erlaubt.includes(answer);
}

export function solution(task: Task): Answer {
  return task.ziel;
}

export function wrong(task: Task): Answer {
  return task.optionen.find((id) => !task.erlaubt.includes(id)) as string;
}

export function reason(task: Task, answer: Answer | undefined, props: KameraProps, _lang?: string): string | undefined {
  if (!answer || check(task, answer)) return undefined;
  const ziel = einstellungVon(props, task.ziel);
  const gewaehlt = einstellungVon(props, answer);
  return meldung(props, task.modus === "bestimmen" ? "falsch" : "falsch-bild", {
    merkmal: ziel?.merkmal ?? "",
    richtig: ziel?.name ?? "",
    gewaehlt: gewaehlt?.name ?? "",
    gmerkmal: gewaehlt?.merkmal ?? "",
  });
}

export function unanswered(props: KameraProps, _lang?: string): string {
  return meldung(props, "unbeantwortet");
}

export function frage(task: Task, props: KameraProps): string {
  if (task.modus === "waehlen")
    return meldung(props, "frage-wahl", { name: einstellungVon(props, task.ziel)?.name ?? "" });
  return meldung(props, task.art === "groesse" ? "frage-bild" : "frage-bild-perspektive");
}

export function describe(task: Task, props: KameraProps, _lang?: string): { task: string; solution: string } {
  const name = (id: string) => einstellungVon(props, id)?.name ?? id;
  const merkmal = (id: string) => einstellungVon(props, id)?.merkmal ?? id;
  const bild = task.modus === "bestimmen" ? `\n\nDas Bild zeigt ${merkmal(task.ziel)}.` : "";
  const liste = task.optionen
    .map((id, i) => `${i + 1}. ${task.modus === "bestimmen" ? name(id) : merkmal(id)}`)
    .join("\n");
  return { task: `${frage(task, props)}${bild}\n\n${liste}`, solution: task.erlaubt.map(name).join(" oder ") };
}

export const about = {
  task: "Eine Zeichnung zeigt eine Einstellungsgröße oder Perspektive im Film; das Kind nennt sie, oder es wählt zu einem Namen das passende Bild. Dann drückt es „Prüfen“.",
  answer: "Eine von vier Antworten.",
  correct:
    "Richtig ist die gezeigte Einstellung. Amerikanisch und Halbnah gehen ineinander über; dann gelten beide Namen.",
  mistakes: ["Groß, Nah und Detail verwechselt.", "Aufsicht und Untersicht verwechselt."],
};
