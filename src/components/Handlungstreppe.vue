<script setup lang="ts">
// Kopie aus lernapps/deutsch-erzaehler-kurzgeschichte-ballade (work, 64f001a), unverändert.
// Kopie in lernapps/deutsch-erzaehler-kurzgeschichte-ballade aus deutsch-geschichten-verstehen (work, c939533), unverändert.
// Herkunft: lernapps/deutsch-maerchen-fabeln-sagen (Branch work, Commit 1aa11b3), src/components/Handlungstreppe.vue. Zuerst gebaut nach K-05
// Figurenkarte und Handlungstreppe (lernapps/app-templates, Branch konzepte/deutsch, docs/konzepte/K-05-figurenkarte.md).
//
// Die Übung zur Handlungstreppe: Die Schritte einer Geschichte liegen gemischt als Kärtchen da. Das Kind tippt ein
// Kärtchen an und dann eine Stufe; die Stufen gehen von unten nach oben. Auf einer Stufe schieben „hoch“ und „runter“
// das Kärtchen um eine Stufe. Je nach Props markiert das Kind den Höhepunkt, füllt den Fuß (Ort, Zeit, Haupt- oder
// Nebenfigur) oder wählt neben der obersten Stufe die Lehre (Modus lehre). Die Komponente ist nur die Eingabe; die
// Anzeige ohne Übung ist HandlungstreppeAnzeige.vue.
import { computed, nextTick, ref, watch } from "vue";
import { generate, geschichteVon, type Answer } from "./Handlungstreppe.ts";
import { fuellen } from "./Zufall.ts";

const props = defineProps<{
  /** ordnen (Kern) oder lehre (Erweiterung E15). */
  modus: "ordnen" | "lehre";
  /** Die Geschichten als Bauplan (Daten). */
  geschichten: {
    /** @verbatim */
    id: string;
    titel: string;
    schritte: {
      /** @verbatim */
      id: string;
      text: string;
      grund: string;
    }[];
    /** @verbatim */
    vertauschbar?: string[][];
    /** @verbatim */
    hoehepunkt?: string;
    hoehepunktFrage?: string;
    ort?: { richtig: string; falsch: string[] };
    zeit?: { richtig: string; falsch: string[] };
    figuren?: { name: string; rolle: "haupt" | "neben" }[];
    lehren?: {
      /** @verbatim */
      id: string;
      text: string;
      richtig: boolean;
      grund: string;
    }[];
    quelle?: string;
  }[];
  /** Erweiterung E14: Themen für den Geschichtenbaukasten (ersetzt geschichten). */
  themen?: {
    /** @verbatim */
    id: string;
    titel: string;
    namen: string[];
    helfer: string[];
    zeiten: string[];
    ort: { richtig: string; falsch: string[] };
    zeitFalsch: string[];
    hauptfigur: string;
    nebenfigur: string;
    schritte: {
      /** @verbatim */
      id: string;
      ab: number;
      text: string;
      grund: string;
    }[];
    /** @verbatim */
    hoehepunkt: string;
    hoehepunktFrage: string;
  }[];
  /** Zahl der Stufen einer gebauten Geschichte. */
  groesse?: number;
  /** Nur diese Geschichten, durch Komma getrennt; leer: alle. @verbatim */
  auswahl?: string;
  /** Namen der Stufen von unten nach oben. */
  stufenNamen?: string[];
  fussZeigen?: boolean;
  hoehepunktMarkieren?: boolean;
  texte: {
    aufgabe: string;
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
    falschFolge: string;
    falschHoehepunkt: string;
    falschFuss: string;
    falschLehre: string;
    unbeantwortet: string;
  };
  seed: number;
  checked: boolean;
}>();
const emit = defineEmits<{ answer: [Answer | undefined] }>();

const task = computed(() => generate(props.seed, props));
const geschichte = computed(() => geschichteVon(props, task.value.geschichte));
const text = (id: string) => geschichte.value?.schritte.find((s) => s.id === id)?.text ?? id;
const lehreText = (id: string) => geschichte.value?.lehren?.find((l) => l.id === id)?.text ?? id;

const stufen = ref<(string | undefined)[]>(task.value.folge.map(() => undefined));
const gewaehlt = ref<string | undefined>(undefined);
const hoehepunkt = ref<string | undefined>(undefined);
const ort = ref("");
const zeit = ref("");
const rollen = ref<Record<string, "haupt" | "neben">>({});
const lehre = ref<string | undefined>(undefined);
const meldung = ref("");
const wurzel = ref<HTMLElement | null>(null);

const frei = computed(() => task.value.karten.filter((id) => !stufen.value.includes(id)));
const zahl = computed(() => task.value.folge.length);
// von oben nach unten gezeichnet, damit die oberste Stufe oben steht; die Nummern zählen von unten
const vonOben = computed(() => stufen.value.map((id, i) => ({ id, i })).reverse());

function stufenName(i: number): string {
  return fuellen(props.texte.stufe, { n: i + 1, von: zahl.value, name: props.stufenNamen?.[i] ?? "" }).trim();
}

// Eine neue Aufgabe (anderer seed) beginnt leer. Die Eingabe hängt nur am seed, nie an einem neu berechneten task:
// So bleibt die Antwort nach „Prüfen“ stehen.
watch(
  () => props.seed,
  () => {
    stufen.value = task.value.folge.map(() => undefined);
    gewaehlt.value = undefined;
    hoehepunkt.value = undefined;
    ort.value = "";
    zeit.value = "";
    rollen.value = {};
    lehre.value = undefined;
    meldung.value = "";
  },
);

watch(
  () => props.checked,
  (geprueft) => {
    if (geprueft) meldung.value = "";
  },
);

function melden(): void {
  const t = task.value;
  const fertig =
    stufen.value.every((id) => id !== undefined) &&
    (t.hoehepunkt === undefined || hoehepunkt.value !== undefined) &&
    (t.ort === undefined || ort.value !== "") &&
    (t.zeit === undefined || zeit.value !== "") &&
    (t.rollen === undefined || Object.keys(t.rollen).every((n) => rollen.value[n] !== undefined)) &&
    (t.lehren === undefined || lehre.value !== undefined);
  if (!fertig) {
    emit("answer", undefined);
    return;
  }
  const antwort: Answer = { folge: stufen.value.map((id) => id ?? "") };
  if (t.hoehepunkt !== undefined && hoehepunkt.value !== undefined) antwort.hoehepunkt = hoehepunkt.value;
  if (t.ort !== undefined) antwort.ort = ort.value;
  if (t.zeit !== undefined) antwort.zeit = zeit.value;
  if (t.rollen !== undefined) antwort.rollen = { ...rollen.value };
  if (t.lehren !== undefined && lehre.value !== undefined) antwort.lehre = lehre.value;
  emit("answer", antwort);
}

function fokus(selektor: string): void {
  void nextTick(() => wurzel.value?.querySelector<HTMLElement>(selektor)?.focus());
}

function waehlen(id: string): void {
  gewaehlt.value = gewaehlt.value === id ? undefined : id;
}

function ablegen(i: number): void {
  const id = gewaehlt.value;
  if (id === undefined) return;
  const neu = [...stufen.value];
  neu[i] = id; // ein Kärtchen, das dort lag, geht zurück in den Vorrat
  stufen.value = neu;
  gewaehlt.value = undefined;
  meldung.value = fuellen(props.texte.gelegt, { karte: text(id), ziel: stufenName(i) });
  melden();
  fokus(".treppe-vorrat button, .treppe-karte");
}

function zuruecklegen(i: number): void {
  const id = stufen.value[i];
  if (id === undefined) return;
  const neu = [...stufen.value];
  neu[i] = undefined;
  stufen.value = neu;
  if (hoehepunkt.value === id) hoehepunkt.value = undefined;
  meldung.value = fuellen(props.texte.zurueck, { karte: text(id) });
  melden();
  fokus(`[data-karte="${CSS.escape(id)}"]`);
}

function schieben(i: number, um: number): void {
  const j = i + um;
  if (j < 0 || j >= stufen.value.length) return;
  const neu = [...stufen.value];
  const a = neu[i];
  neu[i] = neu[j];
  neu[j] = a;
  stufen.value = neu;
  if (a !== undefined) meldung.value = fuellen(props.texte.gelegt, { karte: text(a), ziel: stufenName(j) });
  melden();
  fokus(`[data-stufe="${j}"] .treppe-karte`);
}

function markieren(id: string | undefined): void {
  if (id === undefined) return;
  hoehepunkt.value = hoehepunkt.value === id ? undefined : id;
  melden();
}

function rolleSetzen(name: string, rolle: "haupt" | "neben"): void {
  rollen.value = { ...rollen.value, [name]: rolle };
  melden();
}
</script>

<template>
  <div ref="wurzel" class="treppe" @keydown.escape="gewaehlt = undefined">
    <p>{{ fuellen(texte.aufgabe, { titel: geschichte?.titel ?? "" }) }}</p>
    <div class="treppe-bau">
      <ol class="treppe-stufen" reversed>
        <li
          v-for="s in vonOben"
          :key="s.i"
          class="treppe-stufe"
          :data-stufe="s.i"
          :style="{ '--versatz': s.i }"
          :aria-label="stufenName(s.i)"
        >
          <p class="treppe-stufenname">{{ stufenName(s.i) }}</p>
          <button
            v-if="s.id === undefined"
            type="button"
            class="treppe-ziel"
            :disabled="gewaehlt === undefined"
            @click="ablegen(s.i)"
          >
            {{ texte.ablegen }}
          </button>
          <template v-else>
            <button
              type="button"
              class="treppe-karte treppe-gelegt"
              :class="{ 'treppe-hoehepunkt': hoehepunkt === s.id }"
              @click="gewaehlt === undefined ? zuruecklegen(s.i) : ablegen(s.i)"
              @keydown.up.prevent="schieben(s.i, 1)"
              @keydown.down.prevent="schieben(s.i, -1)"
            >
              {{ text(s.id) }}
            </button>
            <span class="treppe-knoepfe">
              <button type="button" :disabled="s.i === zahl - 1" @click="schieben(s.i, 1)">{{ texte.hoch }}</button>
              <button type="button" :disabled="s.i === 0" @click="schieben(s.i, -1)">{{ texte.runter }}</button>
              <button
                v-if="task.hoehepunkt !== undefined"
                type="button"
                :aria-pressed="hoehepunkt === s.id"
                @click="markieren(s.id)"
              >
                {{ texte.hoehepunkt }}
              </button>
            </span>
          </template>
        </li>
      </ol>
      <div class="treppe-vorrat" role="group" :aria-label="texte.vorrat">
        <p class="treppe-label">{{ texte.vorrat }}</p>
        <ul>
          <li v-for="id in frei" :key="id">
            <button
              type="button"
              class="treppe-karte"
              :data-karte="id"
              :aria-pressed="gewaehlt === id"
              @click="waehlen(id)"
            >
              {{ text(id) }}
            </button>
          </li>
        </ul>
      </div>
      <div v-if="task.lehren" class="treppe-lehre" role="radiogroup" :aria-label="texte.lehre">
        <p class="treppe-label">{{ texte.lehre }}</p>
        <label v-for="l in task.lehren.angebote" :key="l" class="treppe-wahl">
          <input
            type="radio"
            :name="`lehre-${seed}`"
            :value="l"
            :checked="lehre === l"
            @change="
              lehre = l;
              melden();
            "
          />
          {{ lehreText(l) }}
        </label>
      </div>
      <div v-if="task.ort || task.zeit || task.rollen" class="treppe-fuss" role="group" :aria-label="texte.fuss">
        <p class="treppe-label">{{ texte.fuss }}</p>
        <label v-if="task.ort" class="treppe-feld">
          {{ texte.ort }}
          <select v-model="ort" @change="melden()">
            <option value="">{{ texte.bitteWaehlen }}</option>
            <option v-for="o in task.ort.angebote" :key="o" :value="o">{{ o }}</option>
          </select>
        </label>
        <label v-if="task.zeit" class="treppe-feld">
          {{ texte.zeit }}
          <select v-model="zeit" @change="melden()">
            <option value="">{{ texte.bitteWaehlen }}</option>
            <option v-for="z in task.zeit.angebote" :key="z" :value="z">{{ z }}</option>
          </select>
        </label>
        <div
          v-for="name in Object.keys(task.rollen ?? {})"
          :key="name"
          class="treppe-figur"
          role="radiogroup"
          :aria-label="name"
        >
          <span>{{ name }}</span>
          <label
            ><input
              type="radio"
              :name="`rolle-${seed}-${name}`"
              :checked="rollen[name] === 'haupt'"
              @change="rolleSetzen(name, 'haupt')"
            />
            {{ texte.haupt }}</label
          >
          <label
            ><input
              type="radio"
              :name="`rolle-${seed}-${name}`"
              :checked="rollen[name] === 'neben'"
              @change="rolleSetzen(name, 'neben')"
            />
            {{ texte.neben }}</label
          >
        </div>
      </div>
    </div>
    <p class="treppe-meldung" aria-live="polite">{{ meldung }}</p>
  </div>
</template>

<style scoped>
.treppe ul {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.treppe-label,
.treppe-stufenname {
  font-weight: 700;
  margin: 0 0 0.4rem;
}

.treppe-vorrat {
  margin: 1rem 0;
  min-height: 2.75rem;
}

.treppe-karte,
.treppe-ziel,
.treppe-knoepfe button {
  min-height: 2.75rem;
  padding: 0.4rem 0.75rem;
  border: 1px solid var(--page-border);
  border-radius: 0.4rem;
  background: var(--page-surface);
  color: var(--page-text);
  font: inherit;
  text-align: left;
  cursor: pointer;
}

.treppe-karte[aria-pressed="true"],
.treppe-knoepfe button[aria-pressed="true"] {
  background: var(--page-accent);
  color: var(--page-on-accent);
  border-color: var(--page-accent);
}

.treppe-ziel {
  width: 100%;
  border-style: dashed;
  color: var(--page-muted);
}

.treppe-stufen {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 0.5rem;
}

/* die Treppe: jede höhere Stufe rückt nach rechts, bei 360 px nur wenig */
.treppe-stufe {
  margin-left: calc(var(--versatz) * 0.6rem);
  padding: 0.5rem;
  border-left: 4px solid var(--page-border);
  border-bottom: 4px solid var(--page-border);
  background: var(--page-background);
}

@media (min-width: 40rem) {
  .treppe-stufe {
    margin-left: calc(var(--versatz) * 2rem);
  }
}

.treppe-gelegt {
  width: 100%;
}

/* der Höhepunkt trägt Wort (Knopf gedrückt) und Rahmen, nicht nur Farbe */
.treppe-hoehepunkt {
  border-width: 3px;
  border-style: double;
}

.treppe-knoepfe {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
  margin-top: 0.4rem;
}

.treppe-lehre,
.treppe-fuss {
  margin: 0.75rem 0;
  padding: 0.75rem;
  border: 2px solid var(--page-border);
  border-radius: 0.5rem;
  display: grid;
  gap: 0.5rem;
}

.treppe-wahl {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 0.5rem;
  align-items: center;
  min-height: 2.75rem;
}

.treppe-feld,
.treppe-figur {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  align-items: center;
  min-height: 2.75rem;
}

.treppe-meldung {
  min-height: 1.5rem;
  color: var(--page-muted);
}
</style>
