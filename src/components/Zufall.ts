// Kopie aus lernapps/deutsch-erzaehler-kurzgeschichte-ballade (work, 64f001a), unverändert.
// Kopie in lernapps/deutsch-erzaehler-kurzgeschichte-ballade aus deutsch-geschichten-verstehen (work, c939533), unverändert bis auf diese Zeile.
// Herkunft: lernapps/deutsch-maerchen-fabeln-sagen (Branch work, Commit 1aa11b3), src/components/Zufall.ts (zuerst gebaut für K-06, K-05, K-07, K-01).
// Gemeinsame Hilfen der Übungskomponenten: ein Zufallsgenerator mit Startwert, Mischen und Platzhalter füllen. Rein und
// deterministisch, damit generate(seed, props) für denselben Startwert dieselbe Aufgabe gibt.

/** Ein kleiner Zufallsgenerator mit Startwert (mulberry32): gibt Zahlen in [0, 1). */
export function zufall(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Eine gemischte Kopie von `liste` (Fisher-Yates) mit dem Generator `next`. */
export function mischen<T>(liste: readonly T[], next: () => number): T[] {
  const kopie = [...liste];
  for (let i = kopie.length - 1; i > 0; i--) {
    const j = Math.floor(next() * (i + 1));
    const a = kopie[i] as T;
    kopie[i] = kopie[j] as T;
    kopie[j] = a;
  }
  return kopie;
}

/** Mischt so, dass die Reihenfolge nicht die von `liste` ist (bei mindestens zwei verschiedenen Einträgen). */
export function anders<T>(liste: readonly T[], next: () => number): T[] {
  for (let versuch = 0; versuch < 20; versuch++) {
    const gemischt = mischen(liste, next);
    if (gemischt.some((eintrag, i) => eintrag !== liste[i])) return gemischt;
  }
  return [...liste.slice(1), ...liste.slice(0, 1)];
}

/** Ein Text mit Platzhaltern `{name}`, gefüllt aus `werte`. Unbekannte Platzhalter bleiben stehen. */
export function fuellen(text: string, werte: Record<string, string | number>): string {
  return text.replace(/\{([a-zA-Z]+)\}/g, (ganz, name: string) => (name in werte ? String(werte[name]) : ganz));
}
