<script setup lang="ts">
// Einstellungsgrößen und Perspektiven üben (diese App, lernapps/apps#1500). Nur die Eingabe: meldet die Antwort mit
// answer; „Prüfen“, Rückmeldung und „Lösung zeigen“ zeichnet der Explainer. Speichert nichts.
import { computed, ref, useId, watch } from "vue";
import { einstellungVon, frage, generate, meldung, type Answer } from "./FilmKamera.ts";
import KameraBild from "./KameraBild.vue";

const props = defineProps<{
  /** bestimmen: Bild zeigen, Namen wählen; waehlen: Namen zeigen, Bild wählen. */
  modus: "bestimmen" | "waehlen";
  art: "groesse" | "perspektive";
  einstellungen: {
    /** @verbatim */
    id: string;
    /** @verbatim */
    art: "groesse" | "perspektive";
    name: string;
    merkmal: string;
    wirkung: string;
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
const wahl = ref<string | undefined>(undefined);

watch(
  () => props.seed,
  () => {
    wahl.value = undefined;
    emit("answer", undefined);
  },
);

function waehle(id: string): void {
  wahl.value = id;
  emit("answer", id);
}

const titel = (id: string) => einstellungVon(props, id)?.name ?? id;
const merkmal = (id: string) => einstellungVon(props, id)?.merkmal ?? id;
</script>

<template>
  <fieldset class="kamera">
    <legend>{{ frage(task, props) }}</legend>
    <KameraBild
      v-if="task.modus === 'bestimmen'"
      :id="task.ziel"
      :motiv="task.motiv"
      :label="meldung(props, 'ausschnitt', { merkmal: merkmal(task.ziel) })"
    />
    <div class="kamera-wahl" :class="{ 'kamera-bilder': task.modus === 'waehlen' }">
      <label
        v-for="(id, i) in task.optionen"
        :key="id"
        class="kamera-option"
        :class="{ 'kamera-gewaehlt': wahl === id }"
      >
        <input type="radio" :name="name" :checked="wahl === id" @change="waehle(id)" />
        <span v-if="task.modus === 'bestimmen'">{{ titel(id) }}</span>
        <KameraBild
          v-else
          :id="id"
          :motiv="task.motiv"
          :label="meldung(props, 'bild', { nr: String(i + 1), merkmal: merkmal(id) })"
        />
      </label>
    </div>
  </fieldset>
</template>

<style scoped>
.kamera {
  border: 0;
  margin: 0;
  padding: 0;
}

.kamera legend {
  font-weight: 700;
  margin-bottom: 0.5rem;
}

.kamera-wahl {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-top: 0.75rem;
}

.kamera-bilder {
  display: grid;
  grid-template-columns: 1fr 1fr;
}

.kamera-option {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  min-height: 2.75rem;
  padding: 0.3rem 0.6rem;
  border: 1px solid var(--page-border);
  border-radius: 0.4rem;
  cursor: pointer;
}

.kamera-bilder .kamera-option {
  flex-direction: column;
  padding: 0.3rem;
}

.kamera-gewaehlt {
  outline: 3px solid var(--page-accent);
}
</style>
