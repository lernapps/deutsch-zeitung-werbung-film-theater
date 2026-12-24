// Kopie aus lernapps/deutsch-erzaehler-kurzgeschichte-ballade (work, 64f001a), unverändert.
// Kopie in lernapps/deutsch-erzaehler-kurzgeschichte-ballade aus deutsch-maerchen-fabeln-sagen (work, 1aa11b3), unverändert.
// Herkunft: lernapps/deutsch-maerchen-fabeln-sagen, src/components/Steckbrief.ts. Zuerst gebaut nach K-06
// Gattungs-Steckbrief (lernapps/app-templates, Branch konzepte/deutsch, docs/konzepte/K-06-steckbrief.md).
// Wer kopiert, nennt diese Herkunft, darf Gattungen, Merkmale und Karten (Daten) ergänzen, aber den Kern nicht umbauen.
//
// Die Logik von Steckbrief.vue: reine Funktionen, die der Build über feste Startwerte testet. Zwei Modi (Kern, E15):
// - stelle-merkmal: ein Steckbrief liegt offen; vier bis acht Textstellen aus dem Vorrat, gemischt. Antwort: je Karte
//   die id des Feldes (Merkmal). Richtig ist jedes Merkmal, das die Karte für diese Gattung zeigt.
// - merkmal-gattung: zwei Steckbriefe, dazwischen „beide“. Antwort: je Karte die id einer Gattung oder `beide`.
//   Passt die Karte zu beiden Gattungen, ist nur „beide“ richtig.
// Alle Texte für Kinder kommen über Props (Regeln des Epics #488, Nachtrag 3), auch die Rückmeldungen als Vorlagen
// mit Platzhaltern.

import { fuellen, mischen, zufall } from "./Zufall.ts";

/** Ein Merkmal einer Gattung: ein Feld des Steckbriefs. */
export interface Merkmal {
  /** Kennung, über Apps hinweg gleich (anfang-schluss, ort-zeit, figuren …). @verbatim */
  id: string;
  /** Die Frage des Feldes, z. B. „Wann und wo spielt es?“. */
  frage: string;
  /** Der kurze Merksatz; erst die Anzeige zeigt ihn. */
  merksatz: string;
}

/** Eine Gattung (oder ein anderer Steckbrief) mit Name, Zeichen und Merkmalen. */
export interface Gattung {
  /** @verbatim */
  id: string;
  name: string;
  /** Ein Zeichen, damit die Gattung nie nur an der Farbe zu erkennen ist (◆, ▲, ●, ■). */
  zeichen: string;
  merkmale: Merkmal[];
}

/** Was eine Karte zeigt: ein Merkmal einer Gattung, mit dem Satz für die Rückmeldung. */
export interface Zuordnung {
  /** @verbatim */
  gattung: string;
  /** @verbatim */
  merkmal: string;
  /** Warum die Karte dieses Merkmal zeigt, mit dem Wort, das es verrät. */
  grund: string;
}

/** Eine Karte des Vorrats: eine Textstelle oder ein Merkmal. */
export interface Karte {
  /** @verbatim */
  id: string;
  text: string;
  zeigt: Zuordnung[];
  /** Für merkmal-gattung: der Unterschied zur Nachbarin, ein Satz. Nur Karten mit diesem Satz kommen in den Vergleich. */
  unterschied?: string | undefined;
  /** stelle (Standard): eine Textstelle; merkmal: ein Merkmal oder eine Stelle nur für den Vergleich. @verbatim */
  art?: "stelle" | "merkmal" | undefined;
}

/** Die Texte der Komponente, alle mit Platzhaltern. */
export interface Texte {
  /** Die Aufgabe über den Karten, mit {gattung} oder {a} und {b}. */
  aufgabe: string;
  /** Name des Feldes „beide“. */
  beide: string;
  /** Leeres Feld: „hier ablegen“. */
  ablegen: string;
  /** Überschrift über den freien Karten. */
  vorrat: string;
  /** Name eines Feldes für Screenreader, mit {ziel} und {n}. */
  feld: string;
  /** Live-Meldung beim Ablegen, mit {karte} und {ziel}. */
  gelegt: string;
  /** Live-Meldung beim Zurücklegen, mit {karte}. */
  zurueck: string;
  /** Rückmeldung in stelle-merkmal, mit {karte}, {grund}, {frage}, {gattung}. */
  falschMerkmal: string;
  /** Rückmeldung in merkmal-gattung, mit {karte}, {unterschied}. */
  falschGattung: string;
  /** Meldung, solange eine Karte frei liegt. */
  unbeantwortet: string;
  /** Zusatz, wenn mehr als eine Karte falsch liegt, mit {n} (Zahl aller falschen Karten, mindestens 2). */
  weitere?: string | undefined;
}

export type Modus = "stelle-merkmal" | "merkmal-gattung";

/** Die Props, die die Logik braucht. */
export interface Props {
  modus: Modus;
  gattungen: Gattung[];
  karten: Karte[];
  /** stelle-merkmal: die offene Gattung. merkmal-gattung: die beiden Gattungen, durch Komma getrennt („maerchen,sage“). */
  gattung: string;
  /** Wie viele Karten eine Aufgabe hat, 4 bis 8. */
  anzahl?: number | undefined;
  texte: Texte;
}

/** Ein Feld, auf das eine Karte gelegt werden kann. */
export interface Feld {
  id: string;
  /** Was das Feld heißt: die Frage (stelle-merkmal) oder der Name der Gattung oder „beide“. */
  name: string;
  /** Die Gattung des Feldes, `beide` für das Feld dazwischen. */
  gattung: string;
}

/** Eine Aufgabe: die Karten in ihrer Reihenfolge und die Felder. */
export interface Task {
  modus: Modus;
  /** Die Gattungen, eine oder zwei. */
  gattungen: string[];
  karten: string[];
  felder: Feld[];
  /** Je Karte die richtigen Felder, damit check ohne Props prüfen kann. */
  richtig: Record<string, string[]>;
}

/** Je Karte die id ihres Feldes. */
export type Answer = Record<string, string>;

export const BEIDE = "beide";

const paar = (props: Props) =>
  props.gattung
    .split(",")
    .map((teil) => teil.trim())
    .filter((teil) => teil.length > 0);

export function gattungVon(props: Props, id: string): Gattung | undefined {
  return props.gattungen.find((g) => g.id === id);
}

export function karteVon(props: Props, id: string): Karte | undefined {
  return props.karten.find((k) => k.id === id);
}

/** Die richtigen Felder einer Karte in einer Aufgabe. */
export function richtigeFelder(task: Task, karte: Karte): string[] {
  if (task.modus === "stelle-merkmal") {
    const g = task.gattungen[0];
    return [...new Set(karte.zeigt.filter((z) => z.gattung === g).map((z) => z.merkmal))];
  }
  const [a, b] = task.gattungen;
  const passtA = karte.zeigt.some((z) => z.gattung === a);
  const passtB = karte.zeigt.some((z) => z.gattung === b);
  if (passtA && passtB) return [BEIDE];
  if (passtA && a !== undefined) return [a];
  if (passtB && b !== undefined) return [b];
  return [];
}

function anzahlVon(props: Props): number {
  return Math.min(8, Math.max(4, Math.round(props.anzahl ?? 5)));
}

/** Die Aufgabe zum Startwert `seed`. */
export function generate(seed: number, props: Props): Task {
  const next = zufall(seed);
  const n = anzahlVon(props);
  if (props.modus === "stelle-merkmal") {
    const id = paar(props)[0] ?? "";
    const g = gattungVon(props, id);
    const felder: Feld[] = (g?.merkmale ?? []).map((m) => ({ id: m.id, name: m.frage, gattung: id }));
    const zahl = (k: Karte) => new Set(k.zeigt.filter((z) => z.gattung === id).map((z) => z.merkmal)).size;
    const passend = mischen(
      props.karten.filter((k) => k.art !== "merkmal" && k.zeigt.some((z) => z.gattung === id)),
      next,
    );
    // eindeutige Karten zuerst: So deckt die Aufgabe die Felder ab, ohne dass eine Karte überall passt
    const eindeutigZuerst = [...passend.filter((k) => zahl(k) === 1), ...passend.filter((k) => zahl(k) > 1)];
    // erst je Merkmal eine Karte, damit möglichst viele Felder vorkommen, dann der Rest
    const gewaehlt: Karte[] = [];
    for (const feld of mischen(felder, next)) {
      const karte = eindeutigZuerst.find(
        (k) => !gewaehlt.includes(k) && k.zeigt.some((z) => z.gattung === id && z.merkmal === feld.id),
      );
      if (karte !== undefined && gewaehlt.length < n) gewaehlt.push(karte);
    }
    for (const karte of passend) if (gewaehlt.length < n && !gewaehlt.includes(karte)) gewaehlt.push(karte);
    const task: Task = {
      modus: "stelle-merkmal",
      gattungen: [id],
      karten: mischen(gewaehlt, next).map((k) => k.id),
      felder,
      richtig: {},
    };
    return mitLoesungen(task, props);
  }
  const [a = "", b = ""] = paar(props);
  const felder: Feld[] = [
    { id: a, name: gattungVon(props, a)?.name ?? a, gattung: a },
    { id: BEIDE, name: props.texte.beide, gattung: BEIDE },
    { id: b, name: gattungVon(props, b)?.name ?? b, gattung: b },
  ];
  const probe: Task = { modus: "merkmal-gattung", gattungen: [a, b], karten: [], felder, richtig: {} };
  const passend = mischen(
    props.karten.filter((k) => k.unterschied !== undefined && richtigeFelder(probe, k).length > 0),
    next,
  );
  // je Aufgabe mindestens eine Karte für jede Gattung und für „beide“, wo der Vorrat sie hat
  const gewaehlt: Karte[] = [];
  for (const ziel of [a, BEIDE, b]) {
    const karte = passend.find((k) => !gewaehlt.includes(k) && richtigeFelder(probe, k)[0] === ziel);
    if (karte !== undefined) gewaehlt.push(karte);
  }
  for (const karte of passend) if (gewaehlt.length < n && !gewaehlt.includes(karte)) gewaehlt.push(karte);
  return mitLoesungen({ ...probe, karten: mischen(gewaehlt, next).map((k) => k.id) }, props);
}

/** Ob jede Karte auf einem ihrer richtigen Felder liegt. */
export function check(task: Task, answer: Answer | undefined): boolean {
  if (answer === undefined || answer === null) return false;
  return task.karten.every((id) => {
    const gelegt = answer[id];
    return gelegt !== undefined && (task.richtig[id] ?? []).includes(gelegt);
  });
}

/** Die Aufgabe mit den richtigen Feldern je Karte. */
function mitLoesungen(task: Task, props: Props): Task {
  const richtig: Record<string, string[]> = {};
  for (const id of task.karten) {
    const karte = karteVon(props, id);
    richtig[id] = karte === undefined ? [] : richtigeFelder(task, karte);
  }
  return { ...task, richtig };
}

/** Die richtige Antwort: jede Karte auf ihrem ersten richtigen Feld. */
export function solution(task: Task): Answer {
  const antwort: Answer = {};
  for (const id of task.karten) antwort[id] = task.richtig[id]?.[0] ?? "";
  return antwort;
}

/** Eine falsche Antwort: die erste Karte auf ein Feld, das nicht zu ihr gehört. */
export function wrong(task: Task): Answer {
  const antwort = solution(task);
  const erste = task.karten[0];
  if (erste === undefined) return antwort;
  const falsch = task.felder.find((f) => !(task.richtig[erste] ?? []).includes(f.id));
  antwort[erste] = falsch?.id ?? "";
  return antwort;
}

/** Die erste falsch gelegte Karte, oder keine. */
export function ersteFalsche(task: Task, answer: Answer): string | undefined {
  return task.karten.find((id) => {
    const gelegt = answer[id];
    return gelegt === undefined || !(task.richtig[id] ?? []).includes(gelegt);
  });
}

/**
 * Das Signal einer Karte für die Rückmeldung: das erste Zitat „…“ im Grund, sonst die ganze Karte. So nennt die
 * Rückmeldung das verräterische Wort, ohne das richtige Feld zu verraten.
 */
export function signalVon(grund: string, text: string): string {
  const treffer = /„([^“]+)“/.exec(grund);
  return `„${treffer?.[1] ?? text}“`;
}

/** Die Rückmeldung zu einer falschen Antwort: die erste falsch gelegte Karte und was sie zeigt. */
export function reason(task: Task, answer: Answer, props: Props, _lang?: string): string | undefined {
  if (answer === undefined || answer === null) return undefined;
  const id = ersteFalsche(task, answer);
  if (id === undefined) return undefined;
  const rest = task.karten.filter((k) => !(task.richtig[k] ?? []).includes(answer[k] ?? "")).length - 1;
  const zusatz =
    rest > 0 && props.texte.weitere !== undefined ? ` ${fuellen(props.texte.weitere, { n: rest + 1 })}` : "";
  const karte = karteVon(props, id);
  if (karte === undefined) return undefined;
  if (task.modus === "stelle-merkmal") {
    const g = task.gattungen[0];
    const zuordnung = karte.zeigt.find((z) => z.gattung === g);
    const gattung = gattungVon(props, g ?? "");
    const merkmal = gattung?.merkmale.find((m) => m.id === zuordnung?.merkmal);
    const gewaehlt = gattung?.merkmale.find((m) => m.id === answer[id])?.frage ?? "";
    return (
      fuellen(props.texte.falschMerkmal, {
        karte: karte.text,
        grund: zuordnung?.grund ?? "",
        frage: merkmal?.frage ?? "",
        gattung: gattung?.name ?? "",
        gewaehlt,
        signal: signalVon(zuordnung?.grund ?? "", karte.text),
      }) + zusatz
    );
  }
  const gewaehlt = task.felder.find((f) => f.id === answer[id])?.name ?? "";
  return (
    fuellen(props.texte.falschGattung, { karte: karte.text, unterschied: karte.unterschied ?? "", gewaehlt }) + zusatz
  );
}

/** Die Blätter der Anzeige: die genannten Gattungen (durch Komma getrennt), auf Wunsch nur mit einigen Merkmalen. */
export function blaetter(
  gattungen: readonly Gattung[],
  gattung: string,
  merkmale?: string,
): (Gattung & { muster: number })[] {
  const liste = (text: string) =>
    text
      .split(",")
      .map((s) => s.trim())
      .filter((s) => s.length > 0);
  const nur = liste(merkmale ?? "");
  return liste(gattung)
    .map((id) => gattungen.find((g) => g.id === id))
    .filter((g): g is Gattung => g !== undefined)
    .map((g, index) => ({
      ...g,
      muster: index,
      merkmale: nur.length === 0 ? g.merkmale : g.merkmale.filter((m) => nur.includes(m.id)),
    }));
}

/** Die Meldung, wenn das Kind prüft, solange eine Karte frei liegt. */
export function unanswered(props: Props, _lang?: string): string {
  return props.texte.unbeantwortet;
}

/** Die Aufgabe als Text und ihre Lösung (eingeschränktes Markdown). */
export function describe(task: Task, props: Props, _lang?: string): { task: string; solution: string } {
  const gattungen = task.gattungen.map((id) => gattungVon(props, id)?.name ?? id);
  const aufgabe = fuellen(props.texte.aufgabe, {
    gattung: gattungen[0] ?? "",
    a: gattungen[0] ?? "",
    b: gattungen[1] ?? "",
  });
  const karten = task.karten.map((id) => `- „${karteVon(props, id)?.text ?? id}“`).join("\n");
  const felder = task.felder.map((f) => `- ${f.name}`).join("\n");
  const loesung = task.karten
    .map((id) => {
      const felderDerKarte = (task.richtig[id] ?? []).map((f) => task.felder.find((x) => x.id === f)?.name ?? f);
      return `- „${karteVon(props, id)?.text ?? id}“ → ${felderDerKarte.join(" oder ")}`;
    })
    .join("\n");
  return { task: `${aufgabe}\n\nKarten:\n\n${karten}\n\nFelder:\n\n${felder}`, solution: loesung };
}

/** Was die Übung ist, für einen Tutor. */
export const about = {
  task: "Gattungs-Steckbrief: Das Kind tippt eine Karte (Textstelle oder Merkmal) an und dann ein Feld. Im Modus „Textstelle → Merkmal“ sind die Felder die Fragen des Steckbriefs einer Gattung, im Modus „Merkmal → Gattung“ zwei Gattungen und dazwischen „beide“. Dann drückt es „Prüfen“.",
  answer: "Je Karte das Feld, auf dem sie liegt.",
  correct:
    "Richtig, wenn jede Karte auf einem Feld liegt, dessen Merkmal sie zeigt. Passt eine Karte zu beiden Gattungen, ist nur „beide“ richtig.",
  mistakes: [
    "Eine Karte auf ein Merkmal gelegt, das sie nicht zeigt, etwa die Anfangsformel „Es war einmal“ auf „Was ist wunderbar?“.",
    "Eine Karte, die zu beiden Gattungen passt, nur auf eine gelegt, etwa das Übernatürliche nur auf das Märchen.",
  ],
};
