// Die Zeichnungen der FilmKamera (diese App, lernapps/apps#1500): eine Szene, aus der die Einstellungsgrößen als
// Ausschnitte (viewBox) geschnitten werden, und je Perspektive eine eigene Zeichnung. Alles selbst gezeichnet.

/** Die Ausschnitte als SVG-viewBox (Seitenverhältnis 4:3) in der großen Szene. */
export const AUSSCHNITTE: Readonly<Record<string, string>> = {
  weit: "-600 -530 2400 1800",
  totale: "100 140 1000 750",
  halbtotale: "340 362 520 390",
  amerikanisch: "424 372 353 265",
  halbnah: "466 376 267 200",
  nah: "516 380 168 126",
  gross: "552 386 96 72",
  detail: "580 408 40 30",
};
