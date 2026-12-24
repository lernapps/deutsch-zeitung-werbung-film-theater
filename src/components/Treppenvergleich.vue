<script setup lang="ts">
// Buch und Film im Vergleich (diese App, lernapps/apps#1500). Nur die Eingabe: meldet die Antwort mit answer; „Prüfen“,
// Rückmeldung und „Lösung zeigen“ zeichnet der Explainer. Speichert nichts.
import { computed, ref, useId, watch } from "vue";
import { generate, meldung, vergleichVon, WEG, type Answer } from "./Treppenvergleich.ts";

const props = defineProps<{
  vergleiche: {
    /** @verbatim */
    id: string;
    titel: string;
    buch: {
      /** @verbatim */
      id: string;
      text: string;
      /** @verbatim */
      film: string;
      /** @verbatim */
      art?: "gleich" | "veraendert";
      grund: string;
    }[];
    film: {
      /** @verbatim */
      id: string;
      text: string;
    }[];
  }[];
  texte: {
    /** @verbatim */
    id: string;
    text: string;
  }[];
  seed: number;
  checked: boolean;
}>();
const emit = defineEmits<{ answer: [Answer | undefined] }>();

const name = useId();
const task = computed(() => generate(props.seed, props));
const vergleich = computed(() => vergleichVon(props, task.value.vergleich));
const szene = ref<Record<string, string>>({});
const art = ref<Record<string, string>>({});

watch(
  () => props.seed,
  () => {
    szene.value = {};
    art.value = {};
    emit("answer", undefined);
  },
);

function melden(): void {
  const antwort: Answer = {};
  for (const b of vergleich.value?.buch ?? []) {
    const s = szene.value[b.id];
    if (s === WEG) antwort[b.id] = WEG;
    else if (s && art.value[b.id]) antwort[b.id] = `${s}:${art.value[b.id]}`;
    else return emit("answer", undefined);
  }
  emit("answer", antwort);
}

function waehleSzene(id: string, wert: string): void {
  szene.value = { ...szene.value, [id]: wert };
  melden();
}

function waehleArt(id: string, wert: string): void {
  art.value = { ...art.value, [id]: wert };
  melden();
}

const nummer = (id: string) => task.value.szenen.indexOf(id) + 1;
const text = (id: string) => vergleich.value?.film.find((s) => s.id === id)?.text ?? "";
const neu = computed(() => {
  // Erst wenn jeder Buchschritt eine Szene oder „fehlt“ hat, steht fest, was der Film hinzufügt.
  if (vergleich.value?.buch.some((b) => !szene.value[b.id])) return meldung(props, "offen");
  const frei = task.value.szenen.filter((id) => !Object.values(szene.value).includes(id));
  return frei.length
    ? frei.map((id) => meldung(props, "film", { nr: nummer(id) })).join(", ")
    : meldung(props, "keine");
});
</script>

<template>
  <div class="tv">
    <p class="tv-aufgabe">{{ meldung(props, "aufgabe", { titel: vergleich?.titel ?? "" }) }}</p>
    <p class="tv-titel">{{ meldung(props, "film-titel") }}</p>
    <ol class="tv-film">
      <li v-for="id in task.szenen" :key="id">{{ text(id) }}</li>
    </ol>
    <fieldset v-for="(b, i) in vergleich?.buch ?? []" :key="b.id" class="tv-schritt">
      <legend>{{ meldung(props, "buch", { nr: i + 1 }) }}: {{ b.text }}</legend>
      <label class="tv-wahl">
        {{ meldung(props, "wahl") }}
        <select :value="szene[b.id] ?? ''" @change="waehleSzene(b.id, ($event.target as HTMLSelectElement).value)">
          <option value="" disabled>{{ meldung(props, "bitte") }}</option>
          <option v-for="id in task.szenen" :key="id" :value="id">
            {{ meldung(props, "film", { nr: nummer(id) }) }}
          </option>
          <option :value="WEG">{{ meldung(props, "weg") }}</option>
        </select>
      </label>
      <div v-if="szene[b.id] && szene[b.id] !== WEG" class="tv-art">
        <label v-for="a in ['gleich', 'veraendert']" :key="a">
          <input type="radio" :name="`${name}-${b.id}`" :checked="art[b.id] === a" @change="waehleArt(b.id, a)" />
          {{ meldung(props, a) }}
        </label>
      </div>
    </fieldset>
    <p class="tv-neu" aria-live="polite">{{ meldung(props, "neu", { szenen: neu }) }}</p>
  </div>
</template>

<style scoped>
.tv-titel {
  font-weight: 700;
  margin-bottom: 0.25rem;
}

.tv-schritt {
  border: 1px solid var(--page-border);
  border-radius: 0.4rem;
  margin: 0 0 0.75rem;
  padding: 0.5rem 0.75rem;
  min-width: 0;
}

/* Die Überschrift steht im Rahmen statt auf ihm, damit lange Sätze umbrechen. */
.tv-schritt legend {
  float: left;
  width: 100%;
  margin-bottom: 0.4rem;
  font-weight: 700;
}

.tv-wahl {
  clear: both;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.4rem;
}

.tv-wahl select {
  min-height: 2.75rem;
  max-width: 100%;
  font: inherit;
}

.tv-art {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  margin-top: 0.4rem;
}

.tv-art label {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  min-height: 2.75rem;
}

.tv-neu {
  color: var(--page-muted);
}
</style>
