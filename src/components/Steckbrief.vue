<script setup lang="ts">
// Kopie aus lernapps/deutsch-erzaehler-kurzgeschichte-ballade (work, 64f001a), unverändert.
// Kopie in lernapps/deutsch-erzaehler-kurzgeschichte-ballade aus deutsch-maerchen-fabeln-sagen (work, 1aa11b3), unverändert.
// Herkunft: lernapps/deutsch-maerchen-fabeln-sagen, src/components/Steckbrief.vue. Zuerst gebaut nach K-06
// Gattungs-Steckbrief (lernapps/app-templates, Branch konzepte/deutsch, docs/konzepte/K-06-steckbrief.md).
//
// Die Übung zum Steckbrief: Karten (Textstellen oder Merkmale) liegen oben, darunter ein Steckbrief mit seinen Feldern
// (stelle-merkmal) oder zwei Steckbriefe mit „beide“ dazwischen (merkmal-gattung). Das Kind tippt eine Karte an und
// dann ein Feld; eine gelegte Karte antippen legt sie zurück. Die Komponente ist nur die Eingabe: Sie meldet die
// Antwort mit answer, sobald jede Karte liegt; „Prüfen“, Rückmeldung und „Lösung zeigen“ zeichnet der Explainer.
// Die Anzeige ohne Übung ist die eigene Komponente SteckbriefAnzeige.vue, weil eine Komponente, die answer meldet,
// immer eine Übung ist.
import { computed, nextTick, ref, watch } from "vue";
import { BEIDE, generate, gattungVon, karteVon, type Answer } from "./Steckbrief.ts";
import { fuellen } from "./Zufall.ts";

const props = defineProps<{
  /** stelle-merkmal: Textstelle → Merkmal; merkmal-gattung: Merkmal → Gattung. */
  modus: "stelle-merkmal" | "merkmal-gattung";
  /** Die Gattungen mit ihren Merkmalen (Daten: steckbriefe). */
  gattungen: {
    /** @verbatim */
    id: string;
    name: string;
    zeichen: string;
    merkmale: {
      /** @verbatim */
      id: string;
      frage: string;
      merksatz: string;
    }[];
  }[];
  /** Der Vorrat der Karten (Daten: steckbrief-karten). */
  karten: {
    /** @verbatim */
    id: string;
    text: string;
    zeigt: {
      /** @verbatim */
      gattung: string;
      /** @verbatim */
      merkmal: string;
      grund: string;
    }[];
    unterschied?: string;
    /** @verbatim */
    art?: "stelle" | "merkmal";
  }[];
  /** Die offene Gattung, oder zwei durch Komma getrennt („maerchen,sage“). @verbatim */
  gattung: string;
  /** Wie viele Karten eine Aufgabe hat, 4 bis 8. */
  anzahl?: number;
  /** Alle Texte der Übung, mit Platzhaltern. */
  texte: {
    aufgabe: string;
    beide: string;
    ablegen: string;
    vorrat: string;
    feld: string;
    gelegt: string;
    zurueck: string;
    falschMerkmal: string;
    falschGattung: string;
    unbeantwortet: string;
    weitere?: string;
  };
  /** Die Aufgabennummer, die der Explainer gibt. */
  seed: number;
  /** Ob der Explainer die jetzige Antwort geprüft hat. */
  checked: boolean;
}>();
const emit = defineEmits<{ answer: [Answer | undefined] }>();

const task = computed(() => generate(props.seed, props));
const gelegt = ref<Record<string, string>>({});
const gewaehlt = ref<string | undefined>(undefined);
const meldung = ref("");
const wurzel = ref<HTMLElement | null>(null);

// nach dem Prüfen gilt die Rückmeldung des Explainers, nicht mehr die letzte Meldung des Legens
// Eine neue Aufgabe (anderer seed) beginnt leer. Die Eingabe hängt nur am seed, nie an einem neu berechneten task:
// So bleibt die Antwort nach „Prüfen“ stehen.
watch(
  () => props.seed,
  () => {
    gelegt.value = {};
    gewaehlt.value = undefined;
    meldung.value = "";
  },
);

watch(
  () => props.checked,
  (geprueft) => {
    if (geprueft) meldung.value = "";
  },
);

/** Setzt den Fokus nach dem Legen auf die nächste freie Karte, sonst auf die Karte `id`. */
function fokus(id?: string): void {
  void nextTick(() => {
    const el = wurzel.value;
    if (el === null) return;
    const ziel =
      (id === undefined ? null : el.querySelector<HTMLElement>(`[data-karte="${CSS.escape(id)}"]`)) ??
      el.querySelector<HTMLElement>(".steckbrief-vorrat button") ??
      el.querySelector<HTMLElement>(".steckbrief-gelegt");
    ziel?.focus();
  });
}

const text = (id: string) => karteVon(props, id)?.text ?? id;
const frei = computed(() => task.value.karten.filter((id) => gelegt.value[id] === undefined));
const aufFeld = (feld: string) => task.value.karten.filter((id) => gelegt.value[id] === feld);

const gattungsNamen = computed(() => task.value.gattungen.map((id) => gattungVon(props, id)?.name ?? id));
const aufgabe = computed(() =>
  fuellen(props.texte.aufgabe, {
    gattung: gattungsNamen.value[0] ?? "",
    a: gattungsNamen.value[0] ?? "",
    b: gattungsNamen.value[1] ?? "",
  }),
);

// Die Steckbriefe, wie sie auf dem Bildschirm liegen: einer mit allen Feldern, oder drei Spalten A, beide, B.
const spalten = computed(() => {
  if (task.value.modus === "stelle-merkmal") {
    const g = gattungVon(props, task.value.gattungen[0] ?? "");
    return [{ id: g?.id ?? "", name: g?.name ?? "", zeichen: g?.zeichen ?? "", muster: 0, felder: task.value.felder }];
  }
  return task.value.felder.map((feld, index) => {
    const g = feld.gattung === BEIDE ? undefined : gattungVon(props, feld.gattung);
    return {
      id: feld.id,
      name: g?.name ?? props.texte.beide,
      zeichen: g?.zeichen ?? "",
      muster: feld.gattung === BEIDE ? 2 : index === 0 ? 0 : 1,
      felder: [feld],
    };
  });
});

function zielName(feldId: string): string {
  const feld = task.value.felder.find((f) => f.id === feldId);
  if (feld === undefined) return feldId;
  if (task.value.modus === "stelle-merkmal") return `${gattungsNamen.value[0] ?? ""}: ${feld.name}`;
  return feld.name;
}

function melden(): void {
  const alle = task.value.karten.every((id) => gelegt.value[id] !== undefined);
  emit("answer", alle ? { ...gelegt.value } : undefined);
}

function waehlen(id: string): void {
  gewaehlt.value = gewaehlt.value === id ? undefined : id;
}

function ablegen(feldId: string): void {
  const id = gewaehlt.value;
  if (id === undefined) return;
  gelegt.value = { ...gelegt.value, [id]: feldId };
  gewaehlt.value = undefined;
  meldung.value = fuellen(props.texte.gelegt, { karte: text(id), ziel: zielName(feldId) });
  melden();
  fokus();
}

function zuruecklegen(id: string): void {
  const rest = { ...gelegt.value };
  delete rest[id];
  gelegt.value = rest;
  meldung.value = fuellen(props.texte.zurueck, { karte: text(id) });
  melden();
  fokus(id);
}

function feldName(feldId: string): string {
  return fuellen(props.texte.feld, { ziel: zielName(feldId), n: aufFeld(feldId).length });
}
</script>

<template>
  <div
    ref="wurzel"
    class="steckbrief"
    :class="{ 'steckbrief-geprueft': checked }"
    @keydown.escape="gewaehlt = undefined"
  >
    <p>{{ aufgabe }}</p>
    <div class="steckbrief-tisch" :class="`steckbrief-${task.modus}`">
      <div
        v-for="spalte in spalten"
        :key="spalte.id"
        class="steckbrief-blatt"
        :class="`steckbrief-muster-${spalte.muster}`"
      >
        <p class="steckbrief-name">
          <span v-if="spalte.zeichen" aria-hidden="true">{{ spalte.zeichen }}</span> {{ spalte.name }}
        </p>
        <div
          v-for="feld in spalte.felder"
          :key="feld.id"
          class="steckbrief-feld"
          role="group"
          :aria-label="feldName(feld.id)"
        >
          <button type="button" class="steckbrief-ziel" :disabled="gewaehlt === undefined" @click="ablegen(feld.id)">
            <span v-if="task.modus === 'stelle-merkmal'" class="steckbrief-frage">{{ feld.name }}</span>
            <span v-if="aufFeld(feld.id).length === 0" class="steckbrief-leer">{{ texte.ablegen }}</span>
          </button>
          <ul v-if="aufFeld(feld.id).length > 0">
            <li v-for="id in aufFeld(feld.id)" :key="id">
              <button type="button" class="steckbrief-karte steckbrief-gelegt" @click="zuruecklegen(id)">
                „{{ text(id) }}“
              </button>
            </li>
          </ul>
        </div>
      </div>
    </div>
    <div class="steckbrief-vorrat" role="group" :aria-label="texte.vorrat">
      <p class="steckbrief-label">{{ texte.vorrat }}</p>
      <ul>
        <li v-for="id in frei" :key="id">
          <button
            type="button"
            class="steckbrief-karte"
            :data-karte="id"
            :aria-pressed="gewaehlt === id"
            @click="waehlen(id)"
          >
            „{{ text(id) }}“
          </button>
        </li>
      </ul>
    </div>
    <p class="steckbrief-meldung" aria-live="polite">{{ meldung }}</p>
  </div>
</template>

<style scoped>
.steckbrief ul {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.steckbrief-label,
.steckbrief-name {
  font-weight: 700;
  margin: 0 0 0.5rem;
}

.steckbrief-vorrat {
  margin: 1rem 0;
  min-height: 2.75rem;
}

.steckbrief-karte {
  min-height: 2.75rem;
  padding: 0.4rem 0.75rem;
  border: 1px solid var(--page-border);
  border-radius: 0.4rem;
  background: var(--page-surface);
  color: var(--page-text);
  text-align: left;
  font: inherit;
  cursor: pointer;
}

.steckbrief-karte[aria-pressed="true"] {
  background: var(--page-accent);
  color: var(--page-on-accent);
  border-color: var(--page-accent);
  outline: 3px solid var(--page-accent);
  outline-offset: 2px;
}

.steckbrief-tisch {
  display: grid;
  gap: 0.75rem;
}

@media (min-width: 40rem) {
  .steckbrief-merkmal-gattung {
    grid-template-columns: 1fr 1fr 1fr;
  }
}

.steckbrief-blatt {
  padding: 0.75rem;
  border: 3px solid var(--page-border);
  border-radius: 0.5rem;
  background: var(--page-background);
}

/* jede Gattung hat Zeichen und Rahmenmuster, nie nur Farbe */
.steckbrief-muster-0 {
  border-style: solid;
}

.steckbrief-muster-1 {
  border-style: double;
  border-width: 5px;
}

.steckbrief-muster-2 {
  border-style: dashed;
}

.steckbrief-feld {
  margin-top: 0.5rem;
  display: grid;
  gap: 0.4rem;
}

.steckbrief-ziel {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.2rem;
  width: 100%;
  min-height: 2.75rem;
  padding: 0.5rem 0.75rem;
  border: 1px dashed var(--page-border);
  border-radius: 0.4rem;
  background: var(--page-surface);
  color: var(--page-text);
  font: inherit;
  text-align: left;
  cursor: pointer;
}

.steckbrief-ziel:disabled {
  cursor: default;
  color: var(--page-text);
}

.steckbrief-frage {
  font-weight: 700;
}

.steckbrief-leer {
  color: var(--page-muted);
}

.steckbrief-meldung {
  min-height: 1.5rem;
  color: var(--page-muted);
}
</style>
