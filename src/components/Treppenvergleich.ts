// Die Logik von Treppenvergleich.vue (diese App, lernapps/apps#1500, Vergleichsmodus zu K-05, neu gebaut): Buchschritte
// und Filmszenen vergleichen. Je Buchschritt: die passende Szene (oder „fehlt“) und ob sie gleich oder verändert ist.
// Was im Film ohne Partner bleibt, ist hinzugefügt.

import { mischen, zufall } from "./Zufall.ts";

export interface BuchSchritt {
  /** @verbatim */
  id: string;
  text: string;
  /** Die id der Filmszene oder `weg`. @verbatim */
  film: string;
  /** @verbatim */
  art?: "gleich" | "veraendert" | undefined;
  grund: string;
}

export interface Vergleich {
  /** @verbatim */
  id: string;
  titel: string;
  buch: BuchSchritt[];
  film: { /** @verbatim */ id: string; text: string }[];
}

export interface Meldung {
  /** @verbatim */
  id: string;
  text: string;
}

export interface VergleichProps {
  vergleiche: Vergleich[];
  texte: Meldung[];
}

export interface Task {
  vergleich: string;
  /** Die Filmszenen in gemischter Reihenfolge. */
  szenen: string[];
  /** Je Buchschritt die richtige Antwort: `weg` oder `<szene>:<art>`. */
  richtig: Record<string, string>;
}

/** Je Buchschritt `weg`, `<szene>:gleich` oder `<szene>:veraendert`. */
export type Answer = Record<string, string>;

export const WEG = "weg";

export function meldung(
  props: Pick<VergleichProps, "texte">,
  id: string,
  werte: Record<string, string | number> = {},
): string {
  const text = props.texte.find((m) => m.id === id)?.text ?? id;
  return text.replace(/\{(\w+)\}/g, (ganz, name: string) => String(werte[name] ?? ganz));
}

export const vergleichVon = (props: Pick<VergleichProps, "vergleiche">, id: string): Vergleich | undefined =>
  props.vergleiche.find((v) => v.id === id);

export function generate(seed: number, props: VergleichProps): Task {
  const next = zufall(seed);
  const v = props.vergleiche[Math.floor(next() * props.vergleiche.length)] as Vergleich;
  return {
    vergleich: v.id,
    szenen: mischen(
      v.film.map((s) => s.id),
      next,
    ),
    richtig: Object.fromEntries(v.buch.map((b) => [b.id, b.film === WEG ? WEG : `${b.film}:${b.art}`])),
  };
}

export function check(task: Task, answer: Answer | undefined): boolean {
  if (!answer) return false;
  return Object.entries(task.richtig).every(([id, r]) => answer[id] === r);
}

export function solution(task: Task): Answer {
  return { ...task.richtig };
}

export function wrong(task: Task): Answer {
  const antwort = solution(task);
  const erste = Object.keys(antwort)[0] as string;
  antwort[erste] = WEG;
  return antwort;
}

export function reason(
  task: Task,
  answer: Answer | undefined,
  props: VergleichProps,
  _lang?: string,
): string | undefined {
  if (!answer) return undefined;
  const v = vergleichVon(props, task.vergleich);
  const falsch = v?.buch.find((b) => answer[b.id] !== task.richtig[b.id]);
  if (!falsch) return undefined;
  const szene = (answer[falsch.id] ?? "").split(":")[0];
  const id = szene === falsch.film && falsch.film !== WEG ? "falsch-art" : "falsch-szene";
  return meldung(props, id, { schritt: falsch.text, grund: falsch.grund });
}

export function unanswered(props: VergleichProps, _lang?: string): string {
  return meldung(props, "unbeantwortet");
}

export function describe(task: Task, props: VergleichProps, _lang?: string): { task: string; solution: string } {
  const v = vergleichVon(props, task.vergleich);
  const szene = (id: string) => v?.film.find((s) => s.id === id)?.text ?? id;
  const buch = (v?.buch ?? []).map((b, i) => `${i + 1}. ${b.text}`).join("\n");
  const film = task.szenen.map((id) => `- ${szene(id)}`).join("\n");
  const loesung = (v?.buch ?? [])
    .map(
      (b) =>
        `- ${b.text} → ${b.film === WEG ? meldung(props, "weg") : `${szene(b.film)} (${meldung(props, b.art ?? "gleich")})`}`,
    )
    .join("\n");
  const neu = (v?.film ?? []).filter((s) => !v?.buch.some((b) => b.film === s.id)).map((s) => s.text);
  return {
    task: `${meldung(props, "aufgabe", { titel: v?.titel ?? "" })}\n\n${buch}\n\n${film}`,
    solution: `${loesung}\n\n${meldung(props, "neu", { szenen: neu.join("; ") })}`,
  };
}

export const about = {
  task: "Buch und Film Schritt für Schritt: Zu jedem Buchschritt wählt das Kind die passende Filmszene oder „fehlt“ und „gleich“ oder „verändert“. Übrige Szenen sind hinzugefügt. Dann drückt es „Prüfen“.",
  answer: "Je Buchschritt die Szene und ob sie gleich oder verändert ist, oder „fehlt im Film“.",
  correct: "Richtig, wenn jeder Buchschritt seine Szene mit der richtigen Art hat.",
  mistakes: ["Gezeigt statt erzählt gilt fälschlich als neues oder verändertes Ereignis."],
};
