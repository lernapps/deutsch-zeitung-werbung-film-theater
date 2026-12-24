// Kopie aus lernapps/deutsch-figuren-und-innere-welt (work, 59c4a19), unverändert.
// Herkunft: lernapps/deutsch-maerchen-fabeln-sagen (Branch work, Commit 1aa11b3), src/components/Figurenkarte.ts. Zuerst gebaut nach K-05
// Figurenkarte und Handlungstreppe (lernapps/app-templates, Branch konzepte/deutsch, docs/konzepte/K-05-figurenkarte.md).
// Wer kopiert, nennt diese Herkunft, darf Figuren (Daten) und Modi ergänzen, aber den Kern nicht umbauen. Der Modus
// urteil (Kern, E14, Stufe 3) wird hier in E14 (lernapps/apps#1489) zuerst gebaut.
//
// Kopiert aus lernapps/deutsch-geschichten-verstehen (Branch work, Commit c939533). Erweitert in E21
// (lernapps/apps#1496): Modus innen (Rückseite „innere Welt“: Gedanken, Gefühle, Ziele), sonst wie felder.
//
// Die Logik von Figurenkarte.vue: reine Funktionen, die der Build über feste Startwerte testet.
// - felder (Stufe 1): eine Figur mit Textstellen; je Textstelle das Feld Aussehen, Eigenschaften, Wünsche oder
//   Beziehungen. Antwort: je Stelle die id des Feldes.
// - eigenschaft (Stufe 2): eine Handlung der Figur und vier Eigenschaftswörter. Antwort: ein Wort; jedes Wort der
//   Liste `passend` gilt.
// - urteil (Stufe 3): Urteile über das Verhalten der Figur und Textstellen der Karte. Antwort: ein Urteil und die Stelle,
//   die es belegt. Geprüft wird nicht die Meinung, nur ob die Stelle das Urteil stützt.

import { fuellen, mischen, zufall } from "./Zufall.ts";

export const FELDER = ["aussehen", "eigenschaften", "wuensche", "beziehungen"] as const;
export const INNEN = ["gedanken", "gefuehle", "ziele"] as const;
export type FeldId = (typeof FELDER)[number] | (typeof INNEN)[number];

/** Eine Textstelle zur Figur, mit ihrem Feld und dem Satz für die Rückmeldung. */
export interface Stelle {
  /** @verbatim */
  id: string;
  text: string;
  feld: FeldId;
  /** Warum die Stelle in dieses Feld gehört, mit dem Wort, das es zeigt. */
  grund: string;
}

/** Eine Handlung, aus der man eine Eigenschaft erschließt. */
export interface Handlung {
  /** @verbatim */
  id: string;
  text: string;
  /** Eigenschaftswörter, die passen (Synonyme). */
  passend: string[];
  /** Eigenschaftswörter, die sicher nicht passen. */
  falsch: string[];
  /** Was die Handlung über die Figur sagt, für die Rückmeldung. */
  grund: string;
}

/** Ein Urteil über das Verhalten der Figur, mit den Stellen, die es belegen. */
export interface Urteil {
  /** @verbatim */
  id: string;
  text: string;
  /** Die ids der Stellen, die das Urteil stützen. @verbatim */
  belege: string[];
}

export interface Figur {
  /** @verbatim */
  id: string;
  name: string;
  rolle: "haupt" | "neben";
  stellen?: Stelle[] | undefined;
  handlungen?: Handlung[] | undefined;
  urteile?: Urteil[] | undefined;
}

export interface Texte {
  /** Die Aufgabe, mit {name}. */
  aufgabe: string;
  /** Die Schilder Haupt- und Nebenfigur. */
  haupt: string;
  neben: string;
  /** Je Feld Überschrift und Frage. */
  felder: { id: FeldId; name: string; frage: string; zeichen: string }[];
  ablegen: string;
  vorrat: string;
  /** Name eines Feldes für Screenreader, mit {feld} und {n}. */
  feld: string;
  gelegt: string;
  zurueck: string;
  /** Rückmeldung felder, mit {stelle}, {grund}. */
  falschFeld: string;
  /** Rückmeldung eigenschaft, mit {handlung}, {wort}, {grund}. */
  falschEigenschaft: string;
  /** Modus urteil: Überschriften und Rückmeldung mit {urteil}. */
  urteilFrage?: string | undefined;
  belegFrage?: string | undefined;
  falschBeleg?: string | undefined;
  unbeantwortet: string;
}

export type Modus = "felder" | "innen" | "eigenschaft" | "urteil";

export interface Props {
  modus: Modus;
  figuren: Figur[];
  /** Nur diese Figuren, durch Komma getrennt; leer: alle. @verbatim */
  auswahl?: string | undefined;
  /** felder: wie viele Stellen eine Aufgabe hat (3 bis 8). */
  anzahl?: number | undefined;
  texte: Texte;
}

export type Task =
  | { modus: "felder"; figur: string; felder: FeldId[]; stellen: string[]; richtig: Record<string, FeldId> }
  | { modus: "eigenschaft"; figur: string; handlung: string; angebote: string[]; passend: string[] }
  | { modus: "urteil"; figur: string; urteile: string[]; stellen: string[]; belege: Record<string, string[]> };

export type Answer = Record<string, string> | string;

const liste = (text: string | undefined) =>
  (text ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter((s) => s.length > 0);

function auswahl(props: Props): Figur[] {
  const nur = liste(props.auswahl);
  const alle = nur.length === 0 ? props.figuren : props.figuren.filter((f) => nur.includes(f.id));
  return alle.filter((f) =>
    props.modus === "felder" || props.modus === "innen"
      ? (f.stellen ?? []).some((s) => felderVon(props.modus).includes(s.feld))
      : props.modus === "urteil"
        ? (f.urteile?.length ?? 0) > 0
        : (f.handlungen?.length ?? 0) > 0,
  );
}

/** Die Felder der Seite der Karte: außen (felder) oder die Rückseite (innen). */
export function felderVon(modus: Modus): readonly FeldId[] {
  return modus === "innen" ? INNEN : FELDER;
}

export function figurVon(props: Props, id: string): Figur | undefined {
  return props.figuren.find((f) => f.id === id);
}

export function generate(seed: number, props: Props): Task {
  const next = zufall(seed);
  const figuren = auswahl(props);
  const figur = figuren[Math.floor(next() * figuren.length)] ?? figuren[0];
  if (props.modus === "felder" || props.modus === "innen") {
    const felder = felderVon(props.modus);
    const n = Math.min(8, Math.max(3, Math.round(props.anzahl ?? 5)));
    const alle = mischen(
      (figur?.stellen ?? []).filter((s) => felder.includes(s.feld)),
      next,
    );
    // je Feld eine Stelle zuerst, dann der Rest
    const gewaehlt: Stelle[] = [];
    for (const feld of felder) {
      const s = alle.find((x) => x.feld === feld && !gewaehlt.includes(x));
      if (s !== undefined && gewaehlt.length < n) gewaehlt.push(s);
    }
    for (const s of alle) if (gewaehlt.length < n && !gewaehlt.includes(s)) gewaehlt.push(s);
    const stellen = mischen(gewaehlt, next);
    return {
      modus: "felder",
      figur: figur?.id ?? "",
      felder: [...felder],
      stellen: stellen.map((s) => s.id),
      richtig: Object.fromEntries(stellen.map((s) => [s.id, s.feld])),
    };
  }
  if (props.modus === "urteil") {
    const urteile = figur?.urteile ?? [];
    return {
      modus: "urteil",
      figur: figur?.id ?? "",
      urteile: mischen(urteile, next).map((u) => u.id),
      stellen: mischen(figur?.stellen ?? [], next).map((s) => s.id),
      belege: Object.fromEntries(urteile.map((u) => [u.id, u.belege])),
    };
  }
  const handlungen = figur?.handlungen ?? [];
  const h = handlungen[Math.floor(next() * handlungen.length)] ?? handlungen[0];
  const passend = h?.passend ?? [];
  // ein oder zwei passende Wörter, der Rest falsche, zusammen vier
  // das erste passende Wort ist das, das die Seite lehrt: Es ist immer dabei, dazu manchmal ein Synonym
  const erstes = passend.slice(0, 1);
  const weitere = next() < 0.5 ? mischen(passend.slice(1), next).slice(0, 1) : [];
  const richtige = [...erstes, ...weitere];
  const falsche = mischen(h?.falsch ?? [], next).slice(0, 4 - richtige.length);
  return {
    modus: "eigenschaft",
    figur: figur?.id ?? "",
    handlung: h?.id ?? "",
    angebote: mischen([...richtige, ...falsche], next),
    passend: richtige,
  };
}

export function check(task: Task, answer: Answer | undefined): boolean {
  if (answer === undefined || answer === null) return false;
  if (task.modus === "felder") {
    if (typeof answer !== "object") return false;
    return task.stellen.every((id) => answer[id] === task.richtig[id]);
  }
  if (task.modus === "urteil") {
    if (typeof answer !== "object") return false;
    return task.belege[answer["urteil"] ?? ""]?.includes(answer["beleg"] ?? "") ?? false;
  }
  return typeof answer === "string" && task.passend.includes(answer);
}

export function solution(task: Task): Answer {
  if (task.modus === "felder") return { ...task.richtig };
  if (task.modus === "urteil") {
    const urteil = task.urteile[0] ?? "";
    return { urteil, beleg: task.belege[urteil]?.[0] ?? "" };
  }
  return task.passend[0] ?? "";
}

export function wrong(task: Task): Answer {
  if (task.modus === "felder") {
    const antwort: Record<string, string> = { ...task.richtig };
    const erste = task.stellen[0];
    if (erste !== undefined) antwort[erste] = task.felder.find((f) => f !== task.richtig[erste]) ?? "";
    return antwort;
  }
  if (task.modus === "urteil") {
    const urteil = task.urteile[0] ?? "";
    return { urteil, beleg: task.stellen.find((x) => !task.belege[urteil]?.includes(x)) ?? "" };
  }
  return task.angebote.find((w) => !task.passend.includes(w)) ?? "";
}

export function reason(task: Task, answer: Answer | undefined, props: Props, _lang?: string): string | undefined {
  if (answer === undefined || answer === null) return undefined;
  const figur = figurVon(props, task.figur);
  if (task.modus === "felder") {
    if (typeof answer !== "object") return undefined;
    const id = task.stellen.find((s) => answer[s] !== task.richtig[s]);
    const stelle = figur?.stellen?.find((s) => s.id === id);
    if (stelle === undefined) return undefined;
    const gewaehlt = props.texte.felder.find((f) => f.id === answer[stelle.id])?.name ?? "";
    return fuellen(props.texte.falschFeld, { stelle: stelle.text, grund: stelle.grund, gewaehlt });
  }
  if (task.modus === "urteil") {
    if (typeof answer !== "object" || check(task, answer)) return undefined;
    const urteil = figur?.urteile?.find((u) => u.id === answer["urteil"])?.text ?? "";
    return fuellen(props.texte.falschBeleg ?? "", { urteil });
  }
  if (typeof answer !== "string" || task.passend.includes(answer)) return undefined;
  const h = figur?.handlungen?.find((x) => x.id === task.handlung);
  return fuellen(props.texte.falschEigenschaft, { handlung: h?.text ?? "", wort: answer, grund: h?.grund ?? "" });
}

export function unanswered(props: Props, _lang?: string): string {
  return props.texte.unbeantwortet;
}

export function describe(task: Task, props: Props, _lang?: string): { task: string; solution: string } {
  const figur = figurVon(props, task.figur);
  const name = figur?.name ?? "";
  const aufgabe = fuellen(props.texte.aufgabe, { name });
  const feldName = (id: string) => props.texte.felder.find((f) => f.id === id)?.name ?? id;
  if (task.modus === "felder") {
    const text = (id: string) => figur?.stellen?.find((s) => s.id === id)?.text ?? id;
    return {
      task: [aufgabe, "", ...task.stellen.map((id) => `- „${text(id)}“`)].join("\n"),
      solution: task.stellen.map((id) => `- „${text(id)}“ → ${feldName(task.richtig[id] ?? "")}`).join("\n"),
    };
  }
  if (task.modus === "urteil") {
    const stelle = (id: string) => figur?.stellen?.find((s) => s.id === id)?.text ?? id;
    const urteil = (id: string) => figur?.urteile?.find((u) => u.id === id)?.text ?? id;
    return {
      task: [
        aufgabe,
        "",
        ...task.urteile.map((id) => `- ${urteil(id)}`),
        "",
        ...task.stellen.map((id) => `- „${stelle(id)}“`),
      ].join("\n"),
      solution: task.urteile
        .map((id) => `- ${urteil(id)} → ${(task.belege[id] ?? []).map((b) => `„${stelle(b)}“`).join(" oder ")}`)
        .join("\n"),
    };
  }
  const h = figur?.handlungen?.find((x) => x.id === task.handlung);
  return {
    task: [aufgabe, "", h?.text ?? "", "", ...task.angebote.map((w) => `- ${w}`)].join("\n"),
    solution: task.passend.join(" oder "),
  };
}

export const about = {
  task: "Figurenkarte: Im Modus „Felder“ legt das Kind Textstellen über eine Figur in die Felder Aussehen, Eigenschaften, Wünsche und Beziehungen (Kärtchen antippen, dann Feld). Im Modus „Eigenschaft“ liest es eine Handlung der Figur und wählt das Eigenschaftswort, das sie zeigt. Im Modus „Urteil“ wählt es ein Urteil über das Verhalten der Figur und die Textstelle, die es belegt. Dann drückt es „Prüfen“.",
  answer: "Felder: je Textstelle das Feld. Eigenschaft: ein Eigenschaftswort. Urteil: ein Urteil und eine Textstelle.",
  correct:
    "Felder: jede Stelle im Feld des Bauplans. Eigenschaft: jedes Wort, das zur Handlung passt. Urteil: jede Meinung zählt, die gewählte Stelle muss das Urteil stützen.",
  mistakes: [
    "Aussehen und Eigenschaft verwechselt: Was man sehen kann, als Eigenschaft gelegt.",
    "Ein Eigenschaftswort gewählt, das zur Lage passt, aber nicht zur Figur, etwa „hungrig“ statt „listig“.",
  ],
};
