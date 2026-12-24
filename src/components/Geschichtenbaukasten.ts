// Kopie aus lernapps/deutsch-erzaehler-kurzgeschichte-ballade (work, 64f001a), unverändert.
// Kopie in lernapps/deutsch-erzaehler-kurzgeschichte-ballade aus deutsch-geschichten-verstehen (work, c939533), unverändert.
// Der Geschichtenbaukasten (lernapps/apps#1489, eigenes Modul, kein gemeinsames Konzept): baut kurze Geschichten aus
// Themen mit festen Sätzen und wechselnden Namen, Helfern und Zeiten. So kennt er die Lösung, bevor er mischt.
//
// Nicht auf Erzaehlbaukasten.ts (E11) aufgesetzt: der liefert Abschnitte für die Erzählkurve (Zonen und Ränge, feste
// drei Steigerungen), keine Stufen mit Abhängigkeit, keinen Fuß (Ort, Zeit, Figuren) und keine Größe von 3 bis 8.
//
// Jeder Schritt trägt `ab`: die kleinste Stufenzahl, bei der er vorkommt. Die Schritte einer Größe stehen in der
// Reihenfolge der Daten. Geprüft sind die Größen 3, 5 und 8: Jede Folge stimmt für sich gelesen.

import type { Geschichte } from "./Handlungstreppe.ts";
import { fuellen, zufall } from "./Zufall.ts";

export interface Thema {
  /** @verbatim */
  id: string;
  titel: string;
  /** Namen der Hauptfigur, alle mit demselben grammatischen Geschlecht. */
  namen: string[];
  /** Namen der Nebenfigur, alle mit demselben grammatischen Geschlecht. */
  helfer: string[];
  zeiten: string[];
  ort: { richtig: string; falsch: string[] };
  zeitFalsch: string[];
  /** Die Haupt- und die Nebenfigur im Fuß, mit {name} und {helfer}. */
  hauptfigur: string;
  nebenfigur: string;
  schritte: {
    /** @verbatim */
    id: string;
    ab: number;
    text: string;
    grund: string;
  }[];
  /** Die id des Höhepunkts. @verbatim */
  hoehepunkt: string;
  /** Rückmeldung zum Höhepunkt: eine Frage, die ihn nicht nennt. */
  hoehepunktFrage: string;
}

const gross = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Die Geschichte eines Themas mit `groesse` Stufen zum Startwert; ihre Kennung ist `thema#startwert`. */
export function baue(thema: Thema, groesse: number, seed: number): Geschichte {
  const next = zufall(seed);
  const waehle = (l: readonly string[]) => l[Math.floor(next() * l.length)] ?? "";
  const werte = { name: waehle(thema.namen), helfer: waehle(thema.helfer), zeit: waehle(thema.zeiten) };
  const satz = (s: string) => gross(fuellen(s, werte));
  const n = Math.min(8, Math.max(3, Math.round(groesse)));
  const schritte = thema.schritte.filter((s) => s.ab <= n);
  const figuren: NonNullable<Geschichte["figuren"]> = [{ name: satz(thema.hauptfigur), rolle: "haupt" }];
  // die Nebenfigur nur, wenn sie in dieser Größe auch vorkommt
  if (schritte.some((x) => x.text.includes("{helfer}"))) figuren.push({ name: satz(thema.nebenfigur), rolle: "neben" });
  return {
    id: `${thema.id}#${seed}`,
    titel: satz(thema.titel),
    schritte: schritte.map((s) => ({ id: s.id, text: satz(s.text), grund: satz(s.grund) })),
    hoehepunkt: thema.hoehepunkt,
    hoehepunktFrage: satz(thema.hoehepunktFrage),
    ort: { richtig: thema.ort.richtig, falsch: thema.ort.falsch },
    zeit: { richtig: werte.zeit, falsch: thema.zeitFalsch },
    figuren,
  };
}
