// Kopie aus lernapps/deutsch-erzaehler-kurzgeschichte-ballade (work, 64f001a), unverändert.
// Kopie in lernapps/deutsch-erzaehler-kurzgeschichte-ballade aus deutsch-geschichten-verstehen (work, c939533), unverändert.
// Herkunft: lernapps/deutsch-maerchen-fabeln-sagen (Branch work, Commit 1aa11b3), src/components/Handlungstreppe.ts. Zuerst gebaut nach K-05
// Figurenkarte und Handlungstreppe (lernapps/app-templates, Branch konzepte/deutsch, docs/konzepte/K-05-figurenkarte.md).
// Wer kopiert, nennt diese Herkunft, darf Geschichten (Daten) und Modi ergänzen, aber den Kern nicht umbauen.
//
// Die Logik von Handlungstreppe.vue: reine Funktionen, die der Build über feste Startwerte testet.
// - ordnen (Kern, E14): die Schritte einer Geschichte, gemischt, auf Stufen legen; je nach Props dazu den Höhepunkt
//   markieren und im Fuß Ort, Zeit und Haupt- oder Nebenfigur wählen.
// - lehre (Erweiterung, E15): wie ordnen; neben der obersten Stufe die Stufe „Lehre“ mit drei Lehren zur Wahl. Die
//   Antwort bekommt das optionale Feld `lehre`.
// Erweiterung E14 (lernapps/apps#1489): optionale Datenquelle `themen`. Dann baut Geschichtenbaukasten.ts die Geschichte
// aus dem Startwert; der Kern (Aufgabe, Antwort, check) bleibt unverändert.
// Die Treppe zeigt die Ereignisse in der Reihenfolge, in der sie geschehen. Alle Texte kommen über Props.

import { anders, fuellen, mischen, zufall } from "./Zufall.ts";
import { baue, type Thema } from "./Geschichtenbaukasten.ts";

/** Ein Schritt der Handlung. */
export interface Schritt {
  /** @verbatim */
  id: string;
  text: string;
  /** Warum er an dieser Stelle steht: der Satz für die Rückmeldung. */
  grund: string;
}

/** Eine Wahl im Fuß: das Richtige und zwei bis drei falsche Angebote. */
export interface Wahl {
  richtig: string;
  falsch: string[];
}

/** Eine Figur im Fuß. */
export interface Figur {
  name: string;
  rolle: "haupt" | "neben";
}

/** Eine Lehre zur Wahl; die falschen nennen die Stelle, der sie widersprechen. */
export interface Lehre {
  /** @verbatim */
  id: string;
  text: string;
  richtig: boolean;
  /** Für eine falsche Lehre: die Stelle der Handlung, die ihr widerspricht. Für die richtige: warum sie folgt. */
  grund: string;
}

/** Der Bauplan einer Geschichte. */
export interface Geschichte {
  /** @verbatim */
  id: string;
  titel: string;
  /** Die Schritte in der Reihenfolge, in der sie geschehen. */
  schritte: Schritt[];
  /** Gruppen von Schritt-ids, die in beliebiger Reihenfolge geschehen dürfen (nebeneinander in `schritte`). */
  vertauschbar?: string[][] | undefined;
  /** Die id des Höhepunkts, wenn er markiert werden soll. @verbatim */
  hoehepunkt?: string | undefined;
  /** Erweiterung E14: die Rückmeldung zum Höhepunkt, die ihn nicht nennt; ohne sie der `grund` des Schritts. */
  hoehepunktFrage?: string | undefined;
  ort?: Wahl | undefined;
  zeit?: Wahl | undefined;
  figuren?: Figur[] | undefined;
  /** Für den Modus lehre: drei Lehren, genau eine richtig. */
  lehren?: Lehre[] | undefined;
  /** Woher die Geschichte stammt, eine Zeile. */
  quelle?: string | undefined;
}

/** Die Texte der Komponente. */
export interface Texte {
  /** Die Aufgabe, mit {titel}. */
  aufgabe: string;
  /** Name einer Stufe für Screenreader, mit {n}, {von} und {name}. */
  stufe: string;
  ablegen: string;
  vorrat: string;
  hoch: string;
  runter: string;
  hoehepunkt: string;
  fuss: string;
  ort: string;
  zeit: string;
  bitteWaehlen: string;
  haupt: string;
  neben: string;
  lehre: string;
  gelegt: string;
  zurueck: string;
  /** Rückmeldung zur Reihenfolge, mit {schritt}, {grund}. */
  falschFolge: string;
  /** Rückmeldung zum Höhepunkt, mit {schritt}, {grund}. */
  falschHoehepunkt: string;
  /** Rückmeldung zum Fuß, mit {was}. */
  falschFuss: string;
  /** Rückmeldung zur Lehre, mit {lehre}, {grund}. */
  falschLehre: string;
  unbeantwortet: string;
}

export type Modus = "ordnen" | "lehre";

export interface Props {
  modus: Modus;
  geschichten: Geschichte[];
  /** Erweiterung E14: Themen, aus denen der Geschichtenbaukasten Geschichten baut; ersetzt `geschichten`. */
  themen?: Thema[] | undefined;
  /** Zahl der Stufen (3 bis 8) einer gebauten Geschichte. */
  groesse?: number | undefined;
  /** Nur diese Geschichten, durch Komma getrennt; leer: alle. @verbatim */
  auswahl?: string | undefined;
  /** Namen der Stufen von unten nach oben (z. B. Ausgangslage, Aktion, Reaktion, Ergebnis); leer: nur Nummern. */
  stufenNamen?: string[] | undefined;
  /** Fuß zeigen: Ort, Zeit, Figuren. */
  fussZeigen?: boolean | undefined;
  /** Höhepunkt markieren lassen. */
  hoehepunktMarkieren?: boolean | undefined;
  texte: Texte;
}

export interface Task {
  modus: Modus;
  geschichte: string;
  /** Die Schritte gemischt, wie sie im Vorrat liegen. */
  karten: string[];
  /** Die richtige Reihenfolge. */
  folge: string[];
  /** Je Schritt die Gruppe, in der er vertauschbar ist (Index in `folge`), sonst nichts. */
  gruppen: string[][];
  hoehepunkt?: string;
  ort?: { angebote: string[]; richtig: string };
  zeit?: { angebote: string[]; richtig: string };
  rollen?: Record<string, "haupt" | "neben">;
  lehren?: { angebote: string[]; richtig: string };
}

export interface Answer {
  folge: string[];
  hoehepunkt?: string;
  ort?: string;
  zeit?: string;
  rollen?: Record<string, "haupt" | "neben">;
  lehre?: string;
}

const liste = (text: string | undefined) =>
  (text ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter((s) => s.length > 0);

export function geschichtenVon(props: Props): Geschichte[] {
  const nur = liste(props.auswahl);
  return nur.length === 0 ? props.geschichten : props.geschichten.filter((g) => nur.includes(g.id));
}

/** Die Geschichte zur Kennung; eine gebaute Geschichte (`thema#startwert`) wird genauso noch einmal gebaut. */
export function geschichteVon(props: Props, id: string): Geschichte | undefined {
  const [themaId, start] = id.split("#");
  if (start === undefined) return props.geschichten.find((g) => g.id === id);
  const thema = props.themen?.find((t) => t.id === themaId);
  return thema === undefined ? undefined : baue(thema, props.groesse ?? 5, Number(start));
}

/** Die Geschichte einer Aufgabe: aus den Themen gebaut oder aus der festen Liste gezogen. */
function ziehen(seed: number, props: Props, next: () => number): Geschichte | undefined {
  if (props.themen !== undefined && props.themen.length > 0) {
    const nur = liste(props.auswahl);
    const themen = nur.length === 0 ? props.themen : props.themen.filter((t) => nur.includes(t.id));
    const thema = themen[Math.floor(next() * themen.length)];
    return thema === undefined ? undefined : baue(thema, props.groesse ?? 5, seed);
  }
  const auswahl = geschichtenVon(props);
  return auswahl[Math.floor(next() * auswahl.length)] ?? auswahl[0];
}

/** Die Aufgabe zum Startwert: eine Geschichte, ihre Schritte gemischt, Fuß und Lehren in gemischter Reihenfolge. */
export function generate(seed: number, props: Props): Task {
  const next = zufall(seed);
  const g = ziehen(seed, props, next);
  if (g === undefined) return { modus: props.modus, geschichte: "", karten: [], folge: [], gruppen: [] };
  const folge = g.schritte.map((s) => s.id);
  const task: Task = {
    modus: props.modus,
    geschichte: g.id,
    karten: anders(folge, next),
    folge,
    gruppen: g.vertauschbar ?? [],
  };
  if (props.hoehepunktMarkieren === true && g.hoehepunkt !== undefined) task.hoehepunkt = g.hoehepunkt;
  if (props.fussZeigen === true) {
    if (g.ort !== undefined)
      task.ort = { angebote: mischen([g.ort.richtig, ...g.ort.falsch], next), richtig: g.ort.richtig };
    if (g.zeit !== undefined)
      task.zeit = { angebote: mischen([g.zeit.richtig, ...g.zeit.falsch], next), richtig: g.zeit.richtig };
    if (g.figuren !== undefined) task.rollen = Object.fromEntries(g.figuren.map((f) => [f.name, f.rolle]));
  }
  if (props.modus === "lehre" && g.lehren !== undefined) {
    const richtig = g.lehren.find((l) => l.richtig)?.id ?? "";
    task.lehren = {
      angebote: mischen(
        g.lehren.map((l) => l.id),
        next,
      ),
      richtig,
    };
  }
  return task;
}

/** Ob der Schritt `id` auf Platz `i` liegen darf: sein eigener Platz, oder ein Platz seiner vertauschbaren Gruppe. */
export function platzStimmt(task: Task, i: number, id: string | undefined): boolean {
  if (id === undefined) return false;
  if (task.folge[i] === id) return true;
  const gruppe = task.gruppen.find((gr) => gr.includes(id));
  return gruppe !== undefined && gruppe.map((x) => task.folge.indexOf(x)).includes(i);
}

/** Ob die Reihenfolge stimmt; Schritte einer vertauschbaren Gruppe dürfen die Plätze tauschen. */
export function folgeStimmt(task: Task, folge: readonly string[]): boolean {
  return (
    folge.length === task.folge.length &&
    new Set(folge).size === folge.length &&
    folge.every((id, i) => platzStimmt(task, i, id))
  );
}

/** Ob die ganze Antwort stimmt. */
export function check(task: Task, answer: Answer | undefined): boolean {
  if (answer === undefined || answer === null) return false;
  if (!folgeStimmt(task, answer.folge)) return false;
  if (task.hoehepunkt !== undefined && answer.hoehepunkt !== task.hoehepunkt) return false;
  if (task.ort !== undefined && answer.ort !== task.ort.richtig) return false;
  if (task.zeit !== undefined && answer.zeit !== task.zeit.richtig) return false;
  if (task.rollen !== undefined)
    for (const [name, rolle] of Object.entries(task.rollen)) if (answer.rollen?.[name] !== rolle) return false;
  if (task.lehren !== undefined && answer.lehre !== task.lehren.richtig) return false;
  return true;
}

export function solution(task: Task): Answer {
  const antwort: Answer = { folge: [...task.folge] };
  if (task.hoehepunkt !== undefined) antwort.hoehepunkt = task.hoehepunkt;
  if (task.ort !== undefined) antwort.ort = task.ort.richtig;
  if (task.zeit !== undefined) antwort.zeit = task.zeit.richtig;
  if (task.rollen !== undefined) antwort.rollen = { ...task.rollen };
  if (task.lehren !== undefined) antwort.lehre = task.lehren.richtig;
  return antwort;
}

/** Eine falsche Antwort: die ersten beiden Schritte vertauscht (aus verschiedenen Gruppen), oder eine falsche Lehre. */
export function wrong(task: Task): Answer {
  const antwort = solution(task);
  const f = [...task.folge];
  for (let i = 0; i + 1 < f.length; i++) {
    const tausch = [...f];
    const a = tausch[i] as string;
    tausch[i] = tausch[i + 1] as string;
    tausch[i + 1] = a;
    if (!folgeStimmt(task, tausch)) return { ...antwort, folge: tausch };
  }
  if (task.lehren !== undefined) {
    const falsch = task.lehren.angebote.find((l) => l !== task.lehren?.richtig);
    if (falsch !== undefined) return { ...antwort, lehre: falsch };
  }
  return { ...antwort, folge: [] };
}

/** Die Rückmeldung: zuerst die Reihenfolge, dann der Höhepunkt, der Fuß, die Lehre. */
export function reason(task: Task, answer: Answer | undefined, props: Props, _lang?: string): string | undefined {
  if (answer === undefined || answer === null) return undefined;
  const g = geschichteVon(props, task.geschichte);
  if (g === undefined) return undefined;
  const schritt = (id: string) => g.schritte.find((s) => s.id === id);
  if (!folgeStimmt(task, answer.folge)) {
    // der erste Platz, an dem ein falscher Schritt liegt: Warum gehört dieser Schritt woandershin?
    const i = answer.folge.findIndex((id, index) => !platzStimmt(task, index, id));
    const s = schritt(answer.folge[i < 0 ? 0 : i] ?? "");
    if (s === undefined) return undefined;
    return fuellen(props.texte.falschFolge, { schritt: s.text, grund: s.grund });
  }
  if (task.hoehepunkt !== undefined && answer.hoehepunkt !== task.hoehepunkt) {
    const s = schritt(answer.hoehepunkt ?? "");
    const richtig = schritt(task.hoehepunkt);
    return fuellen(props.texte.falschHoehepunkt, {
      schritt: s?.text ?? "",
      grund: g.hoehepunktFrage ?? richtig?.grund ?? "",
    });
  }
  if (task.ort !== undefined && answer.ort !== task.ort.richtig)
    return fuellen(props.texte.falschFuss, { was: props.texte.ort });
  if (task.zeit !== undefined && answer.zeit !== task.zeit.richtig)
    return fuellen(props.texte.falschFuss, { was: props.texte.zeit });
  if (task.rollen !== undefined)
    for (const [name, rolle] of Object.entries(task.rollen))
      if (answer.rollen?.[name] !== rolle) return fuellen(props.texte.falschFuss, { was: name });
  if (task.lehren !== undefined && answer.lehre !== task.lehren.richtig) {
    const l = g.lehren?.find((x) => x.id === answer.lehre);
    return fuellen(props.texte.falschLehre, { lehre: l?.text ?? "", grund: l?.grund ?? "" });
  }
  return undefined;
}

export function unanswered(props: Props, _lang?: string): string {
  return props.texte.unbeantwortet;
}

export function describe(task: Task, props: Props, _lang?: string): { task: string; solution: string } {
  const g = geschichteVon(props, task.geschichte);
  const text = (id: string) => g?.schritte.find((s) => s.id === id)?.text ?? id;
  const lehreText = (id: string) => g?.lehren?.find((l) => l.id === id)?.text ?? id;
  const namen = props.stufenNamen ?? [];
  const teile = [
    fuellen(props.texte.aufgabe, { titel: g?.titel ?? "" }),
    "",
    ...task.karten.map((id) => `- ${text(id)}`),
  ];
  if (task.lehren !== undefined)
    teile.push("", `${props.texte.lehre}:`, "", ...task.lehren.angebote.map((id) => `- ${lehreText(id)}`));
  const loesung = task.folge.map((id, i) => `${i + 1}. ${namen[i] !== undefined ? `${namen[i]}: ` : ""}${text(id)}`);
  if (task.hoehepunkt !== undefined) loesung.push("", `${props.texte.hoehepunkt}: ${text(task.hoehepunkt)}`);
  if (task.ort !== undefined) loesung.push("", `${props.texte.ort}: ${task.ort.richtig}`);
  if (task.zeit !== undefined) loesung.push("", `${props.texte.zeit}: ${task.zeit.richtig}`);
  if (task.rollen !== undefined)
    loesung.push(
      "",
      ...Object.entries(task.rollen).map(([n, r]) => `${n}: ${r === "haupt" ? props.texte.haupt : props.texte.neben}`),
    );
  if (task.lehren !== undefined) loesung.push("", `${props.texte.lehre}: ${lehreText(task.lehren.richtig)}`);
  return { task: teile.join("\n"), solution: loesung.join("\n") };
}

export const about = {
  task: "Handlungstreppe: Die Schritte einer kurzen Geschichte liegen gemischt als Kärtchen da. Das Kind legt sie auf die Stufen der Treppe, von unten nach oben, in der Reihenfolge, in der sie geschehen. Je nach Aufgabe markiert es den Höhepunkt, füllt den Fuß (Ort, Zeit, Haupt- oder Nebenfigur) oder wählt neben der obersten Stufe die Lehre einer Fabel. Dann drückt es „Prüfen“.",
  answer: "Die Reihenfolge der Schritte auf den Stufen, dazu je nach Aufgabe Höhepunkt, Ort, Zeit, Rollen und Lehre.",
  correct:
    "Richtig, wenn jeder Schritt auf seiner Stufe liegt (vertauschbare Schritte in jeder Reihenfolge) und Höhepunkt, Fuß und Lehre stimmen.",
  mistakes: [
    "Zwei Schritte vertauscht: Die Reaktion steht vor der Aktion, auf die sie antwortet.",
    "Eine Lehre gewählt, die nur zu einer Einzelheit passt, nicht zur ganzen Handlung.",
  ],
};

/** Die Stufen der Anzeige von oben nach unten: Nummer (von unten), Name und Text. */
export function anzeigeStufen(
  schritte: readonly { text: string }[],
  namen?: readonly string[],
): { nummer: number; name: string; text: string }[] {
  return schritte.map((s, i) => ({ nummer: i + 1, name: namen?.[i] ?? "", text: s.text })).reverse();
}
