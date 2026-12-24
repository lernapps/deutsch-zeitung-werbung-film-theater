// Kopie aus lernapps/deutsch-sprache-in-gebrauch (main, Commit 8d83701).
// K-13 Regler zwischen zwei Polen, zuerst gebaut in lernapps/deutsch-woerter-und-sprachebenen (E07, lernapps/apps#1482).
// Beschreibung: docs/konzepte/K-13-regler.md (Branch konzepte/deutsch von lernapps/app-templates).
// Die Logik des Reglers: reine Funktionen nach dem Vertrag der Übungskomponenten.
//
// Daten: eine Zeile je Fassung einer Botschaft, mit ihrer Stufe und den Merkmalen, die sie zu einem Pol ziehen. Der
// Generator wählt und mischt nur, er erfindet keine Fassung.
//
// Modi: `einordnen` (mehrere Äußerungen auf Stufen), `fassung` (zu einer Stufe oder Situation die passende Fassung
// wählen), `reihe` (Fassungen einer Botschaft ordnen). Dazu optional `schalter`: eine zweite Größe mit zwei Werten.
//
// Erweiterungen dieser App gegenüber der Beschreibung:
// - `einordnen` zählt nur, wenn jede Stufe höchstens `TOLERANZ` danebenliegt **und** die Äußerungen untereinander in
//   der richtigen Reihenfolge stehen.
// - `zusammen` im Polpaar: Alle Äußerungen einer Aufgabe stammen aus derselben Gruppe (Wortfeld).
// - `situationen`: Im Modus `fassung` kann eine Situation die vorgegebene Stufe ersetzen.
// - Modus `situation` (diese App): Das Kind stellt zu einer Situation selbst die Stufe ein; `merkmale` der Situation
//   begründen die Meldung.

// - Bauplan (diese App, lernapps/apps#1500): Statt kuratierter Fassungen baut `generate` die Äußerungen aus einer
//   Sachaussage und null bis drei gewichteten Signalen. Stufe = 1 + Summe der Gewichte (höchstens 5). Modi, Toleranz
//   und `check` bleiben.

export type Modus = "einordnen" | "fassung" | "reihe" | "situation";

export interface Polpaar {
  id: string;
  links: string;
  rechts: string;
  linksSatz: string;
  rechtsSatz: string;
  /** "ja": alle Äußerungen einer Aufgabe kommen aus derselben Gruppe. */
  zusammen?: string;
  /** Erweiterung: ein Name für die mittlere Stufe, zum Beispiel „Standardsprache“. */
  mitte?: string;
}

export interface Fassung {
  /** Die Botschaft oder das Wortfeld, zu dem die Fassung gehört. */
  botschaft: string;
  stufe: number;
  text: string;
  /** Die Merkmale, die zum linken Pol ziehen, als ein Satzteil; "-" für keine. */
  zuLinks: string;
  /** Die Merkmale, die zum rechten Pol ziehen; "-" für keine. */
  zuRechts: string;
  /** Der Wert des Schalters, nur bei einem Polpaar mit Schalter. */
  schalter?: string;
}

export interface Situation {
  text: string;
  stufe: number;
  /** Die passenden Botschaften, durch Leerzeichen getrennt; ohne Angabe alle. */
  botschaften?: string;
  /** Modus `situation`: was an der Situation die Stufe bestimmt, als ein Satz. */
  merkmale?: string;
  /** Modus `situation`: weitere vertretbare Stufen, durch Leerzeichen getrennt. */
  auch?: string;
}

/** Ein Signal, das an einer Stelle des Satzes stehen kann. */
export interface Signal {
  /** Der Name der Stelle im Satz: `{stelle}`. @verbatim */
  stelle: string;
  /** Was ohne das Signal an der Stelle steht, zum Beispiel „einen“ oder nichts. */
  ohne?: string;
  /** Was mit dem Signal an der Stelle steht, zum Beispiel „einen klugen“. Ein Leerzeichen davor gehört dazu. */
  mit: string;
  /** Wie die Rückmeldung das Signal nennt, zum Beispiel „„klugen““. */
  name: string;
  /** Wie viele Stufen das Signal zieht, meist 1 oder 2; 0 für eine zusätzliche Tatsache ohne Meinung. */
  gewicht: number;
}

/**
 * Eine Sachaussage und ihre Signale. Format für Daten (auch für andere Polpaare):
 * `satz` enthält je Signal eine Stelle `{stelle}`; alle 2^n Kombinationen ergeben die Äußerungen.
 * Stufe = 1 + Summe der Gewichte der eingesetzten Signale, höchstens 5.
 */
export interface Bauplan {
  /** @verbatim */
  botschaft: string;
  satz: string;
  signale: Signal[];
  /** Was auch mit Signalen an Tatsachen im Satz steht, als Frage. */
  fakt: string;
}

export interface Meldung {
  id: string;
  text: string;
}

export interface ReglerProps {
  modus: Modus;
  /** @verbatim */
  polpaar: string;
  polpaare: Polpaar[];
  fassungen: Fassung[];
  texte: Meldung[];
  /** Erweiterung: Äußerungen aus Bauplänen; dann bleibt `fassungen` leer. */
  bauplaene?: Bauplan[];
  /** Zahl der Äußerungen in `einordnen` und `reihe`. */
  anzahl?: number;
  /** Die Stufen, die `fassung` vorgibt; ohne Angabe 1, 3 und 5. */
  ziele?: number[];
  situationen?: Situation[];
  /** Mit Schalter: die beiden Werte, zum Beispiel "Laut" und "Schrift". */
  schalter?: string[];
  /**
   * Erweiterung, nur `fassung`: Die gesuchte Fassung und eine falsche liegen nebeneinander (2 und 3 oder 4 und 5),
   * und nur die gesuchte Stufe zählt.
   */
  nah?: boolean;
}

export interface Task {
  modus: Modus;
  paar: Polpaar;
  stufen: number;
  items: Fassung[];
  /** Nur `fassung`: die vorgegebene Stufe. */
  ziel?: number | undefined;
  /** Nur `fassung` mit Situationen. */
  situation?: string | undefined;
  /** Nur `situation`. */
  merkmale?: string | undefined;
  /** Nur `situation`: alle Stufen, die zählen. */
  erlaubt?: number[] | undefined;
  schalter?: string[] | undefined;
  /** Wie weit die Stufe danebenliegen darf. */
  toleranz: number;
}

/**
 * `einordnen`: je Äußerung die Stufe. `fassung`: `[Index der Fassung]`. `reihe`: die Indizes in der gewählten Folge,
 * vom linken zum rechten Pol.
 */
export interface Answer {
  werte: number[];
  schalter?: string[] | undefined;
}

export const STUFEN = 5;
export const TOLERANZ = 1;

/** Ein kleiner Zufallsgenerator mit Startwert (mulberry32). */
function random(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function mischen<T>(liste: readonly T[], next: () => number): T[] {
  const kopie = [...liste];
  for (let i = kopie.length - 1; i > 0; i--) {
    const j = Math.floor(next() * (i + 1));
    [kopie[i], kopie[j]] = [kopie[j] as T, kopie[i] as T];
  }
  return kopie;
}

const eines = <T>(liste: readonly T[], next: () => number): T => liste[Math.floor(next() * liste.length)] as T;

const botschaften = (fassungen: readonly Fassung[]) => [...new Set(fassungen.map((f) => f.botschaft))];

const paarVon = (props: ReglerProps): Polpaar => {
  const paar = props.polpaare.find((p) => p.id === props.polpaar);
  if (!paar) throw new Error(`Polpaar unbekannt: ${props.polpaar}`);
  return paar;
};

/**
 * `einordnen`: je eine Äußerung von beiden Enden, der Rest dazwischen, möglichst auf verschiedenen Stufen und aus
 * verschiedenen Botschaften. So besteht „alles in die Mitte“ nicht.
 */
function einordnen(props: ReglerProps, paar: Polpaar, next: () => number): Fassung[] {
  const anzahl = props.anzahl ?? 4;
  const gruppe = paar.zusammen === "ja" ? eines(botschaften(props.fassungen), next) : undefined;
  const vorrat = gruppe ? props.fassungen.filter((f) => f.botschaft === gruppe) : props.fassungen;
  const gewaehlt: Fassung[] = [];
  const belegt = new Set<string>();
  const nimm = (kandidaten: readonly Fassung[]) => {
    const frei = kandidaten.filter((f) => !gewaehlt.includes(f));
    const neu = paar.zusammen === "ja" ? frei : frei.filter((f) => !belegt.has(f.botschaft));
    const f = eines(neu.length ? neu : frei, next);
    if (!f) return;
    gewaehlt.push(f);
    belegt.add(f.botschaft);
  };
  nimm(vorrat.filter((f) => f.stufe === 1));
  nimm(vorrat.filter((f) => f.stufe === STUFEN));
  const mitte = mischen(
    Array.from({ length: STUFEN - 2 }, (_, i) => i + 2),
    next,
  );
  for (let i = 0; gewaehlt.length < anzahl && i < anzahl * 3; i++)
    nimm(vorrat.filter((f) => f.stufe === mitte[i % mitte.length]));
  return mischen(gewaehlt, next);
}

/** `fassung`: eine Fassung auf der gesuchten Stufe und zwei, die mehr als die Toleranz davon entfernt sind. */
function fassung(props: ReglerProps, next: () => number): Pick<Task, "items" | "ziel" | "situation"> {
  const task = props.nah ? fassungNah(props, next) : fassungWeit(props, next);
  // Ohne Schalter fällt die Ortsangabe vor dem Doppelpunkt weg, sie würde die Lösung verraten.
  if (props.schalter) return task;
  return { ...task, items: task.items.map((f) => ({ ...f, text: f.text.replace(/^[^:„]+: /, "") })) };
}

function fassungWeit(props: ReglerProps, next: () => number): Pick<Task, "items" | "ziel" | "situation"> {
  const situation = props.situationen?.length ? eines(props.situationen, next) : undefined;
  const ziel = situation?.stufe ?? eines(props.ziele ?? [1, 3, STUFEN], next);
  const passend = botschaften(props.fassungen).filter((b) => {
    if (situation?.botschaften && !situation.botschaften.split(" ").includes(b)) return false;
    const gruppe = props.fassungen.filter((f) => f.botschaft === b);
    return (
      gruppe.some((f) => f.stufe === ziel) && gruppe.filter((f) => Math.abs(f.stufe - ziel) > TOLERANZ).length >= 2
    );
  });
  if (!passend.length) throw new Error(`Keine Botschaft mit Fassungen für Stufe ${ziel}`);
  const b = eines(passend, next);
  const gruppe = props.fassungen.filter((f) => f.botschaft === b);
  const richtig = eines(
    gruppe.filter((f) => f.stufe === ziel),
    next,
  );
  const falsch = mischen(
    gruppe.filter((f) => Math.abs(f.stufe - ziel) > TOLERANZ),
    next,
  ).slice(0, 2);
  return { items: mischen([richtig, ...falsch], next), ziel, situation: situation?.text };
}

/** Die Stufe, die neben `stufe` liegt und mit ihr verglichen wird. */
const NACHBARN: Readonly<Record<number, number>> = { 2: 3, 3: 2, 4: 5, 5: 4 };

/** `fassung` mit `nah`: die gesuchte Fassung, ihre Nachbarstufe und eine weit entfernte. */
function fassungNah(props: ReglerProps, next: () => number): Pick<Task, "items" | "ziel" | "situation"> {
  const situation = props.situationen?.length ? eines(props.situationen, next) : undefined;
  const ziel = situation?.stufe ?? eines(props.ziele ?? [2, 3, 4, 5], next);
  const nachbar = NACHBARN[ziel] ?? 1;
  const passend = botschaften(props.fassungen).filter(
    (b) =>
      (!situation?.botschaften || situation.botschaften.split(" ").includes(b)) &&
      [ziel, nachbar].every((s) => props.fassungen.some((f) => f.botschaft === b && f.stufe === s)),
  );
  const b = eines(passend, next);
  const gruppe = props.fassungen.filter((f) => f.botschaft === b);
  const weit = gruppe.filter((f) => Math.abs(f.stufe - ziel) > TOLERANZ && f.stufe !== nachbar);
  const items = [ziel, nachbar].map((s) =>
    eines(
      gruppe.filter((f) => f.stufe === s),
      next,
    ),
  );
  return { items: mischen([...items, eines(weit, next)], next), ziel, situation: situation?.text };
}

/** Ob die Stufen der Folge nie kleiner werden. */
const geordnet = (items: readonly Fassung[], folge: readonly number[]) =>
  folge.every((i, k) => k === 0 || (items[folge[k - 1] ?? 0]?.stufe ?? 0) <= (items[i]?.stufe ?? 0));

/** Ob schon das Ordnen nach der Länge (kurz nach lang oder umgekehrt) die Lösung trifft. */
function nachLaenge(items: readonly Fassung[]): boolean {
  const lang = [...items].sort((a, b) => a.text.length - b.text.length || a.stufe - b.stufe);
  const folge = lang.map((_, i) => i);
  return geordnet(lang, folge) || geordnet([...lang].reverse(), folge);
}

/**
 * `reihe`: Fassungen einer Botschaft auf verschiedenen Stufen, am Anfang nie schon richtig geordnet und möglichst
 * nicht allein nach der Länge zu ordnen.
 */
function reihe(props: ReglerProps, next: () => number): Fassung[] {
  const anzahl = props.anzahl ?? 4;
  let items: Fassung[] = [];
  for (let versuch = 0; versuch < 50 && (!versuch || nachLaenge(items)); versuch++) {
    const b = eines(botschaften(props.fassungen), next);
    const jeStufe = new Map<number, Fassung>();
    for (const f of mischen(
      props.fassungen.filter((x) => x.botschaft === b),
      next,
    ))
      jeStufe.set(f.stufe, f);
    items = mischen([...jeStufe.values()], next).slice(0, anzahl);
  }
  const start = items.map((_, i) => i);
  if (geordnet(items, start)) items.reverse();
  return items;
}

/** `situation`: eine Situation, deren Stufe das Kind selbst einstellt. */
function situation(
  props: ReglerProps,
  next: () => number,
): Pick<Task, "items" | "ziel" | "situation" | "merkmale" | "erlaubt"> {
  const s = eines(props.situationen ?? [], next);
  if (!s) throw new Error("Modus situation braucht situationen");
  const erlaubt = [s.stufe, ...(s.auch ? s.auch.split(" ").map(Number) : [])];
  return { items: [], ziel: s.stufe, situation: s.text, merkmale: s.merkmale, erlaubt };
}

const gross = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

const aufzaehlung = (namen: readonly string[]) =>
  namen.length < 2 ? namen.join("") : `${namen.slice(0, -1).join(", ")} und ${namen.at(-1)}`;

/** Alle Äußerungen eines Bauplans (jede Kombination der Signale), mit Stufe und Merkmalen. */
export function baue(props: Pick<ReglerProps, "texte">, plan: Bauplan): Fassung[] {
  return Array.from({ length: 2 ** plan.signale.length }, (_, bits) => {
    const an = plan.signale.map((_, i) => (bits & (1 << i)) > 0);
    // Signale mit Gewicht 0 sind nur zusätzliche Tatsachen: Sie verlängern den Satz und werten nicht.
    const namen = plan.signale.filter((s, i) => an[i] && s.gewicht > 0).map((s) => s.name);
    const stufe = Math.min(
      STUFEN,
      plan.signale.reduce((summe, s, i) => summe + (an[i] ? s.gewicht : 0), 1),
    );
    const text = plan.signale.reduce(
      (satz, s, i) => satz.replace(`{${s.stelle}}`, (an[i] ? s.mit : s.ohne) ?? ""),
      plan.satz,
    );
    const zuRechts = namen.length
      ? meldung(props, namen.length > 1 ? "signale-mehrere" : "signale-eins", { signale: aufzaehlung(namen) })
      : "-";
    const zuLinks = meldung(props, namen.length ? "fakt" : "nur-fakt", { fakt: plan.fakt });
    return { botschaft: plan.botschaft, stufe, text: text.trim(), zuLinks, zuRechts: gross(zuRechts) };
  });
}

export function generate(seed: number, vorgabe: ReglerProps): Task {
  const props = vorgabe.bauplaene?.length
    ? { ...vorgabe, fassungen: vorgabe.bauplaene.flatMap((p) => baue(vorgabe, p)) }
    : vorgabe;
  const next = random(seed);
  const paar = paarVon(props);
  const toleranz = (props.modus === "fassung" && props.nah) || props.modus === "situation" ? 0 : TOLERANZ;
  const grund = { modus: props.modus, paar, stufen: STUFEN, schalter: props.schalter, toleranz };
  if (props.modus === "fassung") return { ...grund, ...fassung(props, next) };
  if (props.modus === "reihe") return { ...grund, items: reihe(props, next) };
  if (props.modus === "situation") return { ...grund, ...situation(props, next) };
  return { ...grund, items: einordnen(props, paar, next) };
}

/** Die Äußerungen, deren Schalter verlangt ist. */
const gefragt = (task: Task): Fassung[] => (task.schalter ? task.items : []);

const schalterFalsch = (task: Task, answer: Answer): number =>
  gefragt(task).findIndex((f, i) => answer.schalter?.[i] !== f.schalter);

/** Die erste Äußerung, die außerhalb der Toleranz liegt, oder -1. */
const daneben = (task: Task, werte: readonly number[]) =>
  task.items.findIndex((f, i) => !(Math.abs((werte[i] ?? 0) - f.stufe) <= TOLERANZ));

/**
 * Das erste Paar in falscher Reihenfolge: `[näher am linken Pol, näher am rechten Pol]`. Liegen zwei Stufen mindestens
 * zwei auseinander, müssen auch die Antworten verschieden sein.
 */
function verdreht(task: Task, werte: readonly number[]): [number, number] | undefined {
  for (const [i, a] of task.items.entries())
    for (const [j, b] of task.items.entries()) {
      const [x, y] = [werte[i] ?? 0, werte[j] ?? 0];
      if (a.stufe < b.stufe && (x > y || (x === y && b.stufe - a.stufe > 1))) return [i, j];
    }
  return undefined;
}

export function check(task: Task, answer: Answer): boolean {
  if (schalterFalsch(task, answer) >= 0) return false;
  const { werte } = answer;
  if (task.modus === "situation") return werte.length === 1 && !!task.erlaubt?.includes(werte[0] ?? 0);
  if (task.modus === "fassung") {
    const gewaehlt = task.items[werte[0] ?? -1];
    return !!gewaehlt && Math.abs(gewaehlt.stufe - (task.ziel ?? 0)) <= task.toleranz;
  }
  if (werte.length !== task.items.length) return false;
  if (task.modus === "reihe") return new Set(werte).size === werte.length && geordnet(task.items, werte);
  return daneben(task, werte) < 0 && !verdreht(task, werte);
}

export function solution(task: Task): Answer {
  const schalter = task.schalter ? gefragt(task).map((f) => f.schalter ?? "") : undefined;
  if (task.modus === "situation") return { werte: [task.ziel ?? 0] };
  if (task.modus === "fassung") return { werte: [task.items.findIndex((f) => f.stufe === task.ziel)], schalter };
  if (task.modus === "reihe") {
    const folge = task.items.map((_, i) => i);
    folge.sort((a, b) => (task.items[a]?.stufe ?? 0) - (task.items[b]?.stufe ?? 0));
    return { werte: folge, schalter };
  }
  return { werte: task.items.map((f) => f.stufe), schalter };
}

export function wrong(task: Task): Answer {
  const richtig = solution(task);
  if (task.modus === "situation") return { werte: [(task.ziel ?? 0) <= (STUFEN + 1) / 2 ? STUFEN : 1] };
  if (task.modus === "fassung")
    return { ...richtig, werte: [task.items.findIndex((f) => Math.abs(f.stufe - (task.ziel ?? 0)) > task.toleranz)] };
  if (task.modus === "reihe") return { ...richtig, werte: [...richtig.werte].reverse() };
  return { ...richtig, werte: richtig.werte.map((s) => STUFEN + 1 - s) };
}

/** Der Text eines Schlüssels aus den Daten, mit {name} ersetzt. */
export function meldung(props: Pick<ReglerProps, "texte">, id: string, werte: Record<string, string | number> = {}) {
  const text = props.texte.find((m) => m.id === id)?.text ?? id;
  // Steht der Platzhalter in „…“, werden Anführungszeichen im eingesetzten Text zu ‚…‘.
  return text.replace(/(„?)\{(\w+)\}/g, (ganz, auf: string, name: string) => {
    if (werte[name] === undefined) return ganz;
    const wert = String(werte[name]);
    return auf ? auf + wert.replaceAll("„", "‚").replaceAll("“", "‘") : wert;
  });
}

/** Der Name einer Stufe, zum Beispiel für Screenreader. */
export function stufenName(props: Pick<ReglerProps, "texte">, paar: Polpaar, stufe: number): string {
  const mitte = (STUFEN + 1) / 2;
  if (stufe === mitte && paar.mitte)
    return meldung(props, "stufe-benannt", { nr: stufe, von: STUFEN, mitte: paar.mitte });
  const id = stufe === 1 || stufe === STUFEN ? "stufe-ganz" : stufe === mitte ? "stufe-mitte" : "stufe-eher";
  return meldung(props, id, { nr: stufe, von: STUFEN, pol: stufe < mitte ? paar.links : paar.rechts });
}

/** Die Merkmale, die eine Fassung zum Pol einer Seite ziehen, sonst der Hinweis ohne Merkmal. */
function zug(props: ReglerProps, paar: Polpaar, f: Fassung, nachLinks: boolean): string {
  const merkmale = nachLinks ? f.zuLinks : f.zuRechts;
  const pol = nachLinks ? paar.links : paar.rechts;
  if (merkmale === "-")
    return meldung(props, "ohne-merkmal", { text: f.text, pol, gegenpol: nachLinks ? paar.rechts : paar.links });
  return meldung(props, "zieht", { text: f.text, pol, merkmale });
}

export function reason(task: Task, answer: Answer, props: ReglerProps, _lang?: string): string | undefined {
  const falsch = schalterFalsch(task, answer);
  if (falsch >= 0) return meldung(props, "schalter", { text: task.items[falsch]?.text ?? "" });
  const { werte } = answer;
  if (task.modus === "situation") {
    const w = werte[0] ?? 0;
    if (!w) return meldung(props, "stufe-fehlt");
    if (check(task, answer)) return undefined;
    const pol = w > (task.ziel ?? 0) ? task.paar.links : task.paar.rechts;
    return meldung(props, "stufe-daneben", {
      stufe: stufenName(props, task.paar, w),
      pol,
      merkmale: task.merkmale ?? "",
    });
  }
  if (task.modus === "fassung") {
    const gewaehlt = task.items[werte[0] ?? -1];
    if (!gewaehlt || check(task, answer)) return undefined;
    const zuWeitLinks = gewaehlt.stufe < (task.ziel ?? 0);
    // Nachbarstufen: die Meldung nennt, woran man die beiden unterscheidet.
    if (props.nah && Math.abs(gewaehlt.stufe - (task.ziel ?? 0)) === 1)
      return meldung(props, `nah-${Math.min(gewaehlt.stufe, task.ziel ?? 0)}`);
    const wer = task.situation ? `${meldung(props, "wer", { situation: task.situation })} ` : "";
    if (task.paar.mitte && gewaehlt.stufe === (STUFEN + 1) / 2) {
      const pol = zuWeitLinks ? task.paar.rechts : task.paar.links;
      return `${wer}${meldung(props, "mitte-daneben", { text: gewaehlt.text, mitte: task.paar.mitte, pol })}`;
    }
    return `${wer}${zug(props, task.paar, gewaehlt, zuWeitLinks)} ${meldung(props, "gesucht-anders")}`;
  }
  if (werte.length !== task.items.length) return meldung(props, "unvollstaendig");
  if (task.modus === "reihe") {
    for (let k = 1; k < werte.length; k++) {
      const [davor, danach] = [task.items[werte[k - 1] ?? 0], task.items[werte[k] ?? 0]];
      if (davor && danach && davor.stufe > danach.stufe) {
        const satz = meldung(props, "reihe", { davor: davor.text, danach: danach.text, links: task.paar.links });
        // Beim Bauplan sagt die Meldung selbst, worauf man achtet.
        return props.bauplaene?.length ? satz : `${satz} ${zug(props, task.paar, danach, true)}`;
      }
    }
    return undefined;
  }
  const i = daneben(task, werte);
  const f = task.items[i];
  if (f) {
    const hinweis = zug(props, task.paar, f, (werte[i] ?? 0) > f.stufe);
    const anzahl = task.items.filter((x, k) => !(Math.abs((werte[k] ?? 0) - x.stufe) <= TOLERANZ)).length;
    return anzahl > 1 ? `${meldung(props, "mehrere", { anzahl })} ${hinweis}` : hinweis;
  }
  const paarweise = verdreht(task, werte);
  if (!paarweise) return undefined;
  const [a, b] = [task.items[paarweise[0]], task.items[paarweise[1]]];
  if (!a || !b) return undefined;
  return meldung(props, "vergleich", { a: a.text, b: b.text, links: task.paar.links, rechts: task.paar.rechts });
}

export function unanswered(props: ReglerProps, _lang?: string): string {
  if (props.modus === "situation") return meldung(props, "stufe-fehlt");
  const id = props.modus === "fassung" ? "waehle" : props.modus === "reihe" ? "unbewegt" : "unvollstaendig";
  return meldung(props, id);
}

/** Die Frage über der Übung. */
export function frage(task: Task, props: ReglerProps): string {
  const werte = { links: task.paar.links, rechts: task.paar.rechts, feld: task.items[0]?.botschaft ?? "" };
  if (task.modus === "reihe") return meldung(props, "frage-reihe", werte);
  if (task.modus === "einordnen") return meldung(props, "frage-einordnen", werte);
  if (task.modus === "situation") return meldung(props, "frage-stufe", { ...werte, situation: task.situation ?? "" });
  if (task.situation) return meldung(props, "frage-situation", { situation: task.situation });
  return meldung(props, "frage-fassung", { stufe: stufenName(props, task.paar, task.ziel ?? 0) });
}

export function describe(task: Task, props: ReglerProps, _lang: string): { task: string; solution: string } {
  const liste = task.items.map((f, i) => `${i + 1}. „${f.text}“`).join("\n");
  const richtig = solution(task);
  const zeile = (f: Fassung) =>
    `„${f.text}“: ${stufenName(props, task.paar, f.stufe)}${task.schalter ? `, ${f.schalter}` : ""}`;
  let loesung: string;
  if (task.modus === "situation") loesung = `${stufenName(props, task.paar, task.ziel ?? 0)}. ${task.merkmale ?? ""}`;
  else if (task.modus === "fassung") loesung = zeile(task.items[richtig.werte[0] ?? 0] as Fassung);
  else {
    const folge = task.modus === "reihe" ? richtig.werte : task.items.map((_, i) => i);
    loesung = folge.map((i, k) => `${k + 1}. ${zeile(task.items[i] as Fassung)}`).join("\n");
  }
  return { task: `${frage(task, props)}\n\n${liste}`, solution: loesung };
}

export const about = {
  task: "Ein Regler zwischen zwei Polen mit fünf Stufen (1 ist der linke Pol, 5 der rechte). Je nach Aufgabe schiebt das Kind Äußerungen auf Stufen, wählt zu einer Stufe oder Situation die passende Fassung oder ordnet Fassungen von Pol zu Pol, dann drückt es „Prüfen“.",
  answer: "Je Äußerung eine Stufe, eine gewählte Fassung oder eine Reihenfolge.",
  correct:
    "Beim Einordnen darf jede Stufe eine danebenliegen, die Reihenfolge der Äußerungen untereinander muss stimmen. Den Platz begründen Merkmale, die man an der Äußerung zeigen kann.",
  mistakes: [
    "Eine Äußerung an den falschen Pol gelegt, weil ein Merkmal übersehen wurde.",
    "Nach dem Inhalt oder der Länge geordnet statt nach den Merkmalen.",
  ],
};
