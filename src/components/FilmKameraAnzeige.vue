<script setup lang="ts">
// Kamera zum Ausprobieren (diese App): Größe oder Perspektive umschalten und sehen, was sich ändert. Keine Übung.
import { computed, ref } from "vue";
import { meldung } from "./FilmKamera.ts";
import KameraBild from "./KameraBild.vue";

const props = defineProps<{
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
}>();

const liste = computed(() => props.einstellungen.filter((e) => e.art === props.art));
const gewaehlt = ref(props.art === "groesse" ? "totale" : "normal");
const aktuell = computed(() => liste.value.find((e) => e.id === gewaehlt.value) ?? liste.value[0]!);
</script>

<template>
  <div class="kamera-anzeige">
    <div role="group" :aria-label="meldung(props, art === 'groesse' ? 'groesse-waehlen' : 'perspektive-waehlen')">
      <button
        v-for="e in liste"
        :key="e.id"
        type="button"
        class="kamera-knopf"
        :aria-pressed="gewaehlt === e.id"
        @click="gewaehlt = e.id"
      >
        {{ e.name }}
      </button>
    </div>
    <KameraBild :id="aktuell.id" :label="meldung(props, 'ausschnitt', { merkmal: aktuell.merkmal })" />
    <p aria-live="polite">
      <strong>{{ aktuell.name }}:</strong> {{ aktuell.merkmal }}. {{ aktuell.wirkung }}
    </p>
  </div>
</template>

<style scoped>
.kamera-anzeige [role="group"] {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
  margin-bottom: 0.5rem;
}

.kamera-knopf {
  min-height: 2.75rem;
  padding: 0.3rem 0.7rem;
  border: 1px solid var(--page-border);
  border-radius: 0.4rem;
  background: var(--page-surface);
  color: var(--page-text);
  font: inherit;
  cursor: pointer;
}

.kamera-knopf[aria-pressed="true"] {
  background: var(--page-accent);
  color: var(--page-on-accent);
}
</style>
