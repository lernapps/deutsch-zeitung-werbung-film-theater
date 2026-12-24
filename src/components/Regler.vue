<!--
  Kopie aus lernapps/deutsch-woerter-und-sprachebenen (Branch work, Commit 9c01a9a).
  K-13 Regler zwischen zwei Polen, zuerst gebaut in lernapps/deutsch-woerter-und-sprachebenen (E07).
  Nur die Eingabe: „Prüfen“, Rückmeldung und „Lösung zeigen“ zeichnet die Runtime. Gewählt heißt Rahmen und „➜“.
-->
<script setup lang="ts">
import { computed, ref, useId, watch } from "vue";
import { frage, generate, meldung, stufenName, type Answer, type ReglerProps } from "./Regler.ts";

const props = defineProps<ReglerProps & { seed: number; checked?: boolean }>();
const emit = defineEmits<{ answer: [Answer | undefined] }>();
const id = useId();

// Die Runtime gibt fehlende optionale Props als undefined; für die Logik zählen sie als nicht da.
const daten = props as ReglerProps;
const task = computed(() => generate(props.seed, daten));
const stufen = ref<number[]>([]);
const folge = ref<number[]>([]);
const wahl = ref<number>();
const zweite = ref<string[]>([]);

const zurueck = () => {
  stufen.value = task.value.items.map(() => 0);
  folge.value = task.value.items.map((_, i) => i);
  wahl.value = undefined;
  zweite.value = task.value.items.map(() => "");
};
zurueck();
watch(() => props.seed, zurueck);

const melde = () => {
  const t = task.value;
  const schalter = t.schalter ? [...zweite.value] : undefined;
  let werte: number[] | undefined;
  if (t.modus === "situation") werte = wahl.value === undefined ? undefined : [wahl.value];
  else if (t.modus === "einordnen") werte = stufen.value.every((s) => s > 0) ? [...stufen.value] : undefined;
  else if (t.modus === "fassung") werte = wahl.value === undefined ? undefined : [wahl.value];
  else werte = [...folge.value];
  const offen = schalter && t.modus !== "fassung" && schalter.some((s) => !s);
  emit("answer", werte && !offen ? { werte, schalter } : undefined);
};

const schiebe = (k: number, richtung: number) => {
  const neu = [...folge.value];
  const ziel = k + richtung;
  if (ziel < 0 || ziel >= neu.length) return;
  [neu[k], neu[ziel]] = [neu[ziel] as number, neu[k] as number];
  folge.value = neu;
  melde();
};

const t = (schluessel: string, werte: Record<string, string | number> = {}) => meldung(daten, schluessel, werte);
const nummern = computed(() => Array.from({ length: task.value.stufen }, (_, i) => i + 1));
const text = (i: number) => task.value.items[i]?.text ?? "";
</script>

<template>
  <div class="regler">
    <p class="regler-frage">{{ frage(task, daten) }}</p>
    <dl class="pole">
      <div>
        <dt>{{ task.paar.links }}</dt>
        <dd>{{ task.paar.linksSatz }}</dd>
      </div>
      <div class="rechts">
        <dt>{{ task.paar.rechts }}</dt>
        <dd>{{ task.paar.rechtsSatz }}</dd>
      </div>
    </dl>
    <p v-if="task.paar.mitte" class="mitte">{{ t("mitte", { mitte: task.paar.mitte }) }}</p>

    <fieldset v-if="task.modus === 'situation'" class="karte">
      <legend class="nur-vorlesen">{{ frage(task, daten) }}</legend>
      <div class="leiste">
        <label v-for="s in nummern" :key="s" :class="{ gewaehlt: wahl === s }">
          <input v-model="wahl" type="radio" :name="`${id}-${seed}`" :value="s" @change="melde" />
          <span aria-hidden="true">{{ wahl === s ? "➜" : "" }}{{ s }}</span>
          <span class="nur-vorlesen">{{ stufenName(daten, task.paar, s) }}</span>
        </label>
      </div>
    </fieldset>

    <template v-else-if="task.modus === 'einordnen'">
      <fieldset v-for="(item, i) in task.items" :key="`${seed}-${i}`" class="karte">
        <legend class="nur-vorlesen">{{ t("legende", { text: item.text }) }}</legend>
        <p class="satz" aria-hidden="true">„{{ item.text }}“</p>
        <div class="leiste">
          <label v-for="s in nummern" :key="s" :class="{ gewaehlt: stufen[i] === s }">
            <input v-model="stufen[i]" type="radio" :name="`${id}-${seed}-${i}`" :value="s" @change="melde" />
            <span aria-hidden="true">{{ stufen[i] === s ? "➜" : "" }}{{ s }}</span>
            <span class="nur-vorlesen">{{ stufenName(daten, task.paar, s) }}</span>
          </label>
        </div>
        <div v-if="task.schalter" class="schalter">
          <button
            v-for="w in task.schalter"
            :key="w"
            type="button"
            :aria-pressed="zweite[i] === w"
            @click="
              zweite[i] = w;
              melde();
            "
          >
            {{ zweite[i] === w ? "➜ " : "" }}{{ w }}
          </button>
        </div>
      </fieldset>
    </template>

    <fieldset v-else-if="task.modus === 'fassung'" class="fassungen">
      <legend class="nur-vorlesen">{{ frage(task, daten) }}</legend>
      <label v-for="(item, i) in task.items" :key="`${seed}-${i}`" :class="{ gewaehlt: wahl === i }">
        <input v-model="wahl" type="radio" :name="`${id}-${seed}`" :value="i" @change="melde" />
        <span v-if="wahl === i" class="pfeil" aria-hidden="true">➜</span>
        <span>„{{ item.text }}“</span>
      </label>
    </fieldset>

    <ol v-else class="reihe">
      <li v-for="(i, k) in folge" :key="`${seed}-${i}`">
        <span class="satz">„{{ text(i) }}“</span>
        <span class="knoepfe">
          <button type="button" :disabled="k === 0" :aria-label="t('hoch', { text: text(i) })" @click="schiebe(k, -1)">
            ↑
          </button>
          <button
            type="button"
            :disabled="k === folge.length - 1"
            :aria-label="t('runter', { text: text(i) })"
            @click="schiebe(k, 1)"
          >
            ↓
          </button>
        </span>
      </li>
    </ol>
  </div>
</template>

<style scoped>
.regler-frage {
  font-weight: 700;
}
.pole {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  margin: 0 0 0.75rem;
}
.pole dt {
  font-weight: 700;
}
.pole dd {
  margin: 0;
  font-size: 0.85rem;
  color: var(--page-muted);
}
.pole .rechts {
  text-align: right;
}
.karte,
.fassungen {
  border: 2px solid var(--page-border);
  border-radius: 0.4rem;
  background: var(--page-background);
  margin: 0 0 0.75rem;
  padding: 0.5rem 0.6rem;
  min-width: 0;
}
.mitte {
  text-align: center;
  font-size: 0.85rem;
  color: var(--page-muted);
}
.satz {
  margin: 0 0 0.5rem;
}
.leiste {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 0.25rem;
}
label {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 2.75rem;
  border: 2px solid var(--page-border);
  border-radius: 0.3rem;
  font-weight: 700;
  cursor: pointer;
}
label.gewaehlt {
  border: 4px solid var(--page-accent);
}
label:focus-within {
  outline: 3px solid var(--page-accent);
  outline-offset: 2px;
}
input {
  position: absolute;
  opacity: 0;
  width: 1px;
  height: 1px;
}
.fassungen {
  display: grid;
  gap: 0.5rem;
}
.fassungen label {
  justify-content: flex-start;
  padding: 0.35rem 0.6rem;
  font-weight: 400;
}
.pfeil {
  margin-right: 0.4rem;
}
.reihe {
  list-style: decimal;
  padding-left: 1.5rem;
}
.reihe li {
  margin: 0 0 0.5rem;
}
.knoepfe,
.schalter {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-top: 0.35rem;
}
button {
  min-width: 2.75rem;
  min-height: 2.75rem;
}
.nur-vorlesen {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}
</style>
