<script setup lang="ts">
// Kopie aus lernapps/deutsch-medien-entdecken (main, 0c8b3b9), erweitert um Wortlisten (`woerter`), siehe Sortieren.ts.
// Karten in Fächer legen. Zuerst gebaut in lernapps/deutsch-schreiben-planen-beschreiben (E10, lernapps/apps#1485),
// Stand b8595fc; für E13 erweitert um Karten mit mehreren richtigen Fächern (`auch`). Je Karte eine Gruppe von Knöpfen, gleich viele bei jeder Karte; nichts ist vorgewählt.
// Nach einer richtigen Antwort stehen die Erklärungen zu den Grenzfällen darunter.
import { computed, ref, useId, watch } from "vue";
import { check, generate, rundeVon, zitat, type Answer } from "./Sortieren.ts";

const props = defineProps<{
  runden: {
    /** @verbatim */
    id: string;
    auftrag: string;
    faecher: {
      /** @verbatim */
      id: string;
      name: string;
    }[];
    karten: {
      /** @verbatim */
      id: string;
      text: string;
      /** @verbatim */
      fach: string;
      /** @verbatim */
      auch?: string;
      hinweis: string;
      grenzfall?: string;
      woerter?: {
        /** @verbatim */
        name: string;
        werte: string;
      }[];
    }[];
  }[];
  /** @verbatim */
  auswahl?: string;
  anzahl?: number;
  /** @verbatim */
  frei?: string;
  texte: { karte: string; falsch: string; unbeantwortet: string; grenzfall: string };
  seed: number;
  checked: boolean;
}>();
const emit = defineEmits<{ answer: [Answer | undefined] }>();

const name = useId();
const task = computed(() => generate(props.seed, props));
const runde = computed(() => rundeVon(props, task.value.runde));
const karte = (id: string) => runde.value?.karten.find((k) => k.id === id);
const gelegt = ref<Answer>({});

// Nur eine neue Aufgabennummer leert die Eingabe (sonst verschwindet sie beim „Prüfen“).
watch(
  () => props.seed,
  () => {
    gelegt.value = {};
    emit("answer", undefined);
  },
);

function waehle(id: string, fach: string): void {
  gelegt.value = { ...gelegt.value, [id]: fach };
  emit("answer", task.value.karten.every((k) => gelegt.value[k] !== undefined) ? { ...gelegt.value } : undefined);
}

const erklaerungen = computed(() =>
  props.checked && check(task.value, gelegt.value)
    ? task.value.karten.flatMap((id) => (karte(id)?.grenzfall === undefined ? [] : [karte(id)!]))
    : [],
);
</script>

<template>
  <div class="sortieren">
    <p class="so-auftrag">{{ runde?.auftrag }}</p>
    <p class="so-frage">{{ texte.karte }}</p>
    <fieldset v-for="id in task.karten" :key="id" class="so-karte">
      <legend>{{ task.texte[id] }}</legend>
      <div class="so-faecher">
        <label v-for="f in runde?.faecher" :key="f.id" class="so-fach" :class="{ 'so-gewaehlt': gelegt[id] === f.id }">
          <input type="radio" :name="`${name}-${id}`" :checked="gelegt[id] === f.id" @change="waehle(id, f.id)" />
          {{ f.name }}
        </label>
      </div>
    </fieldset>
    <div v-if="erklaerungen.length > 0" class="so-grenz">
      <p>
        <strong>{{ texte.grenzfall }}</strong>
      </p>
      <ul>
        <li v-for="k in erklaerungen" :key="k.id">„{{ zitat(task.texte[k.id] ?? k.text) }}“ {{ k.grenzfall }}</li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
.so-auftrag {
  font-weight: 700;
}
.so-karte {
  margin: 0.75rem 0;
  padding: 0.5rem 0.75rem;
  border: 0;
  border-left: 4px solid var(--page-border);
  min-width: 0;
}
.so-karte legend {
  padding: 0;
}
.so-faecher {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-top: 0.4rem;
}
.so-fach {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  min-height: 2.75rem;
  padding: 0 0.75rem;
  border: 2px solid var(--page-border);
  border-radius: 0.4rem;
  background: var(--page-surface);
  cursor: pointer;
}
.so-gewaehlt {
  border: 3px solid var(--page-accent);
  font-weight: 700;
}
.so-fach:focus-within {
  outline: 3px solid var(--page-text);
  outline-offset: 2px;
}
.so-grenz {
  border: 2px solid var(--page-border);
  border-radius: 0.5rem;
  padding: 0 0.75rem;
}
</style>
