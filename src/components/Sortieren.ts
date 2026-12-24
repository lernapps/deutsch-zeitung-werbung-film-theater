// Kopie aus lernapps/deutsch-medien-entdecken (main, 0c8b3b9). Erweitert für lernapps/apps#1500: Kartentexte als Vorlagen
// mit `{platzhaltern}` und Wortlisten (`woerter`); `generate` setzt Wörter ein und speichert die Texte in der Aufgabe.
// Die Logik von Sortieren.vue: Karten in Fächer legen. Zuerst gebaut in lernapps/deutsch-schreiben-planen-beschreiben
// (E10, lernapps/apps#1485). Wer kopiert, nennt diese Herkunft; Runden, Karten und Texte sind Daten.
// Kopie aus dem Stand b8595fc. Erweitert für E13 (lernapps/apps#1488): Eine Karte kann mit `auch` weitere richtige Fächer
// nennen; die Prüfung lässt jedes davon gelten, die Lösung nennt alle, die Erklärung (`grenzfall`) den Grund.
//
// Eine Runde hat Fächer (mit Leitfrage) und einen Vorrat an Karten. Eine Aufgabe zieht daraus `anzahl` Karten: aus
// jedem Fach mindestens eine (wenn die Zahl reicht) und mindestens einen Grenzfall, eine Karte, die leicht ins falsche
// Fach rutscht. Antwort: je Karte die Kennung eines Fachs.

import { fuellen, mischen, zufall } from "./Zufall.ts";

export interface Fach {
  /** @verbatim */
  id: string;
  name: string;
}

export interface Karte {
  /** @verbatim */
  id: string;
  text: string;
  /** Die Kennung des richtigen Fachs. @verbatim */
  fach: string;
  /** Weitere richtige Fächer, durch Komma getrennt. @verbatim */
  auch?: string | undefined;
  /** Die Frage, die bei falschem Fach hilft, ohne die Lösung zu nennen. */
  hinweis: string;
  /** Nur bei Grenzfällen: die Erklärung, die nach einer richtigen Antwort erscheint. */
  grenzfall?: string | undefined;
  /** Wortlisten für `{platzhalter}` im Text: je Name die Wörter, durch „|“ getrennt. */
  woerter?: { /** @verbatim */ name: string; werte: string }[] | undefined;
}

export interface Runde {
  /** @verbatim */
  id: string;
  /** Der Auftrag der Runde, mit dem Anlass. */
  auftrag: string;
  faecher: Fach[];
  karten: Karte[];
}

export interface Texte {
  /** Vor der ersten Karte, z. B. „Wohin gehört jede Karte?“ */
  karte: string;
  /** Rückmeldung mit {karte}, {gewaehlt}, {hinweis}, {n} (Zahl der falschen Karten). */
  falsch: string;
  unbeantwortet: string;
  /** Überschrift der Erklärungen zu den Grenzfällen. */
  grenzfall: string;
}

export interface Props {
  runden: Runde[];
  /** Die Runden dieser Übung, durch Komma getrennt; leer: alle. @verbatim */
  auswahl?: string | undefined;
  /** Zahl der Karten je Aufgabe. */
  anzahl?: number | undefined;
  /**
   * Erweiterung (lernapps/apps#1500): „ja“ zieht die Karten frei, ohne je Fach eine. So lässt sich die letzte Karte nicht
   * durch Ausschluss lösen. @verbatim
   */
  frei?: string | undefined;
  texte: Texte;
}

export interface Task {
  runde: string;
  karten: string[];
  richtig: Record<string, string>;
  /** Je Karte alle richtigen Fächer. */
  erlaubt: Record<string, string[]>;
  /** Je Karte der Text mit eingesetzten Wörtern. */
  texte: Record<string, string>;
}

export type Answer = Record<string, string>;

/** Der Kartentext als Zitat im Satz: ohne Schlusspunkt (Amtliches Regelwerk: Der Punkt fällt, wenn der Satz weitergeht). */
export const zitat = (text: string) => text.replace(/\.$/, "").replaceAll("„", "‚").replaceAll("“", "‘");

export function rundeVon(props: Props, id: string): Runde | undefined {
  return props.runden.find((r) => r.id === id);
}

/** Alle richtigen Fächer einer Karte. */
export const faecherVon = (k: Karte): string[] => [
  k.fach,
  ...(k.auch ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean),
];

/** Setzt in die Platzhalter der Karte je ein Wort aus ihrer Liste ein. */
function einsetzen(karte: Karte, next: () => number): string {
  return (karte.woerter ?? []).reduce((text, liste) => {
    const werte = liste.werte.split("|");
    return text.replaceAll(`{${liste.name}}`, werte[Math.floor(next() * werte.length)]?.trim() ?? "");
  }, karte.text);
}

export function generate(seed: number, props: Props): Task {
  const next = zufall(seed);
  const nur = (props.auswahl ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const runden = nur.length === 0 ? props.runden : props.runden.filter((r) => nur.includes(r.id));
  const runde = runden[Math.floor(next() * runden.length)] as Runde;
  const n = Math.min(runde.karten.length, props.anzahl ?? 6);
  const vorrat = mischen(runde.karten, next);
  const wahl: Karte[] = [];
  const nimm = (k: Karte | undefined) => {
    if (k !== undefined && wahl.length < n && !wahl.includes(k)) wahl.push(k);
  };
  nimm(vorrat.find((k) => k.grenzfall !== undefined));
  for (const f of props.frei === "ja" ? [] : mischen(runde.faecher, next)) {
    if (!wahl.some((k) => k.fach === f.id)) nimm(vorrat.find((k) => k.fach === f.id && !wahl.includes(k)));
  }
  for (const k of vorrat) nimm(k);
  const karten = mischen(wahl, next);
  return {
    runde: runde.id,
    karten: karten.map((k) => k.id),
    richtig: Object.fromEntries(karten.map((k) => [k.id, k.fach])),
    erlaubt: Object.fromEntries(karten.map((k) => [k.id, faecherVon(k)])),
    texte: Object.fromEntries(karten.map((k) => [k.id, einsetzen(k, next)])),
  };
}

export function check(task: Task, answer: Answer | undefined): boolean {
  if (answer === undefined || answer === null) return false;
  return task.karten.every((id) => task.erlaubt[id]!.includes(answer[id] as string));
}

export function solution(task: Task): Answer {
  return { ...task.richtig };
}

export function wrong(task: Task): Answer {
  const antwort = solution(task);
  const erste = task.karten[0] as string;
  antwort[erste] = Object.values(task.richtig).find((f) => !task.erlaubt[erste]!.includes(f)) ?? "";
  return antwort;
}

export function reason(task: Task, answer: Answer | undefined, props: Props, _lang?: string): string | undefined {
  if (answer === undefined || answer === null) return undefined;
  const falsche = task.karten.filter((k) => !task.erlaubt[k]!.includes(answer[k] as string));
  const id = falsche[0];
  if (id === undefined) return undefined;
  const runde = rundeVon(props, task.runde);
  const karte = runde?.karten.find((k) => k.id === id);
  return fuellen(props.texte.falsch, {
    karte: zitat(task.texte[id] ?? karte?.text ?? id),
    gewaehlt: runde?.faecher.find((f) => f.id === answer[id])?.name ?? "",
    hinweis: karte?.hinweis ?? "",
    n: falsche.length,
  });
}

export function unanswered(props: Props, _lang?: string): string {
  return props.texte.unbeantwortet;
}

export function describe(task: Task, props: Props, _lang?: string): { task: string; solution: string } {
  const runde = rundeVon(props, task.runde);
  const karte = (id: string) => task.texte[id] ?? id;
  const fach = (id: string | undefined) => runde?.faecher.find((f) => f.id === id)?.name ?? "";
  return {
    task: [
      runde?.auftrag ?? "",
      "",
      `${runde?.faecher.map((f) => f.name).join(" · ") ?? ""}`,
      "",
      ...task.karten.map((id) => `- ${karte(id)}`),
    ].join("\n"),
    solution: task.karten.map((id) => `- ${karte(id)} → ${task.erlaubt[id]!.map(fach).join(" / ")}`).join("\n"),
  };
}

export const about = {
  task: "Unter einem Auftrag stehen Karten. Zu jeder Karte wählt das Kind ein Fach (zum Beispiel das Ziel eines Satzes). Dann drückt es „Prüfen“.",
  answer: "Je Karte ein Fach.",
  correct: "Richtig, wenn jede Karte in ihrem Fach liegt.",
  mistakes: ["Eine Karte in das Fach gelegt, das nur äußerlich passt (Grenzfall)."],
};
