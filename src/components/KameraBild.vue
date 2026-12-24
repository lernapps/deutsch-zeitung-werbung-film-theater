<script setup lang="ts">
// Zeichnung für die FilmKamera (diese App, lernapps/apps#1500): entweder ein Ausschnitt der Szene oder eine Perspektive.
import { computed } from "vue";
import { AUSSCHNITTE } from "./KameraBild.ts";

const props = defineProps<{
  /** Die id einer Einstellungsgröße oder Perspektive. @verbatim */
  id: string;
  /** Beschreibung für Screenreader. */
  label: string;
  /** Nur Einstellungsgrößen: eine zweite Szene (Bahnsteig, gelbe Jacke). Gleiche Figurmaße, gleiche Ausschnitte. @verbatim */
  motiv?: string;
}>();

const ausschnitt = computed(() => AUSSCHNITTE[props.id]);
const jacke = computed(() => (props.motiv === "bahnsteig" ? "#d9a520" : "#b0413e"));
const viewBox = computed(() => ausschnitt.value ?? "0 0 400 300");
</script>

<template>
  <svg class="kamera-bild" :viewBox="viewBox" role="img" :aria-label="label" preserveAspectRatio="xMidYMid slice">
    <g v-if="ausschnitt">
      <template v-if="motiv !== 'bahnsteig'">
        <rect x="-700" y="-700" width="2600" height="1300" fill="#bfe0f5" />
        <path d="M-700 520L-200 160L250 520L700 220L1150 520L1600 200L1900 520Z" fill="#8fa9b8" />
        <rect x="-700" y="520" width="2600" height="900" fill="#9cc37a" />
        <path d="M40 900L540 520H660L1100 900Z" fill="#cbb89a" />
        <rect x="140" y="420" width="170" height="120" fill="#e6c48f" />
        <path d="M120 425L225 340L330 425Z" fill="#a8483b" />
        <rect x="900" y="470" width="22" height="80" fill="#7a5a43" />
        <circle cx="911" cy="440" r="60" fill="#4f8a3f" />
      </template>
      <template v-else>
        <rect x="-700" y="-700" width="2600" height="1300" fill="#e3e7ea" />
        <path d="M-700 120H1900V170H-700Z" fill="#6b7580" />
        <path d="M-200 170h30v350h-30zM320 170h30v350h-30zM840 170h30v350h-30zM1360 170h30v350h-30z" fill="#6b7580" />
        <rect x="-700" y="420" width="1150" height="110" rx="24" fill="#3f6e9a" />
        <path
          d="M-600 440h120v45h-120zM-440 440h120v45h-120zM-280 440h120v45h-120zM-120 440h120v45h-120zM40 440h120v45H40zM200 440h120v45H200z"
          fill="#cfe4f3"
        />
        <rect x="-700" y="520" width="2600" height="900" fill="#b9b4ac" />
        <path d="M-700 545H1900V560H-700Z" fill="#f2d14b" />
        <rect x="820" y="390" width="140" height="52" fill="#20466b" />
        <path d="M884 442h12v110h-12z" fill="#5a626a" />
        <path d="M250 640h150v14H250zM265 654h10v40h-10zM375 654h10v40h-10z" fill="#7a5a43" />
      </template>
      <!-- Figur: Kopf um (600, 420), Füße bei 720 -->
      <path d="M582 560L570 720H592L600 610L608 720H630L618 560Z" fill="#32465e" />
      <path d="M568 458Q600 440 632 458L622 566H578Z" :fill="jacke" />
      <path d="M570 462L542 545M630 462L658 545" :stroke="jacke" stroke-width="14" fill="none" stroke-linecap="round" />
      <circle cx="542" cy="552" r="9" fill="#d9a57b" />
      <circle cx="658" cy="552" r="9" fill="#d9a57b" />
      <rect x="592" y="442" width="16" height="16" fill="#d9a57b" />
      <circle cx="600" cy="420" r="30" fill="#d9a57b" />
      <path d="M570 420q0-34 30-34t30 34q-12-18-30-16t-30 16z" fill="#4a2f1f" />
      <g fill="#fff">
        <ellipse cx="590" cy="420" rx="6" ry="3.6" />
        <ellipse cx="610" cy="420" rx="6" ry="3.6" />
      </g>
      <g fill="#2a4d2e">
        <circle cx="590" cy="420" r="2.6" />
        <circle cx="610" cy="420" r="2.6" />
      </g>
      <g fill="#111">
        <circle cx="590" cy="420" r="1.2" />
        <circle cx="610" cy="420" r="1.2" />
      </g>
      <path d="M583 414q7-4 14 0M603 414q7-4 14 0" stroke="#4a2f1f" stroke-width="1.8" fill="none" />
      <path d="M600 424l-2 8h4" stroke="#a7744f" stroke-width="1" fill="none" />
      <path d="M590 440q10 6 20 0" stroke="#7d2f2a" stroke-width="2" fill="none" />
    </g>
    <g v-else-if="id === 'vogel'">
      <rect width="400" height="300" fill="#9cc37a" />
      <path d="M0 110H400V190H0Z" fill="#cbb89a" />
      <ellipse cx="200" cy="150" rx="70" ry="34" fill="#b0413e" />
      <circle cx="132" cy="162" r="11" fill="#d9a57b" />
      <circle cx="268" cy="162" r="11" fill="#d9a57b" />
      <circle cx="200" cy="150" r="34" fill="#4a2f1f" />
      <ellipse cx="185" cy="196" rx="11" ry="16" fill="#222" />
      <ellipse cx="215" cy="196" rx="11" ry="16" fill="#222" />
    </g>
    <g v-else-if="id === 'aufsicht'">
      <rect width="400" height="300" fill="#9cc37a" />
      <rect width="400" height="35" fill="#bfe0f5" />
      <path d="M175 270h18l5-60h4l5 60h18l-8-90h-34z" fill="#32465e" />
      <path d="M140 130Q200 95 260 130L228 195H172Z" fill="#b0413e" />
      <path d="M142 134L118 190M258 134L282 190" stroke="#b0413e" stroke-width="18" stroke-linecap="round" />
      <circle cx="200" cy="100" r="50" fill="#d9a57b" />
      <path d="M150 100q0-52 50-52t50 52q-22-26-50-22t-50 22z" fill="#4a2f1f" />
      <circle cx="184" cy="106" r="5" />
      <circle cx="216" cy="106" r="5" />
      <path d="M184 128q16 10 32 0" stroke="#7d2f2a" stroke-width="3" fill="none" />
    </g>
    <g v-else-if="id === 'normal'">
      <rect width="400" height="300" fill="#bfe0f5" />
      <rect y="82" width="400" height="218" fill="#9cc37a" />
      <path d="M180 270l5-90h30l5 90h-16l-4-60-4 60z" fill="#32465e" />
      <path d="M165 115Q200 100 235 115L224 188H176Z" fill="#b0413e" />
      <path d="M168 118L150 180M232 118L250 180" stroke="#b0413e" stroke-width="14" stroke-linecap="round" />
      <circle cx="200" cy="80" r="30" fill="#d9a57b" />
      <path d="M170 80q0-33 30-33t30 33q-12-18-30-15t-30 15z" fill="#4a2f1f" />
      <circle cx="190" cy="82" r="3.5" />
      <circle cx="210" cy="82" r="3.5" />
      <path d="M190 96q10 6 20 0" stroke="#7d2f2a" stroke-width="2" fill="none" />
    </g>
    <g v-else-if="id === 'unter'">
      <rect width="400" height="300" fill="#bfe0f5" />
      <rect y="255" width="400" height="45" fill="#9cc37a" />
      <path d="M145 298L175 150H225L255 298H222L200 200L178 298Z" fill="#32465e" />
      <path d="M168 90Q200 82 232 90L225 160H175Z" fill="#b0413e" />
      <path d="M170 94L142 150M230 94L258 150" stroke="#b0413e" stroke-width="13" stroke-linecap="round" />
      <circle cx="200" cy="62" r="22" fill="#d9a57b" />
      <path d="M178 62q0-24 22-24t22 24q-9-13-22-11t-22 11z" fill="#4a2f1f" />
      <circle cx="193" cy="66" r="2.6" />
      <circle cx="207" cy="66" r="2.6" />
      <path d="M192 74q8 5 16 0" stroke="#7d2f2a" stroke-width="1.8" fill="none" />
    </g>
    <g v-else>
      <rect width="400" height="300" fill="#bfe0f5" />
      <path d="M0 290H400V300H0Z" fill="#9cc37a" />
      <ellipse cx="120" cy="270" rx="78" ry="30" fill="#222" />
      <ellipse cx="280" cy="270" rx="78" ry="30" fill="#222" />
      <path d="M90 260L160 120H185L185 265ZM310 260L240 120H215L215 265Z" fill="#32465e" />
      <path d="M170 70Q200 62 230 70L222 130H178Z" fill="#b0413e" />
      <path d="M172 74L150 118M228 74L250 118" stroke="#b0413e" stroke-width="9" stroke-linecap="round" />
      <circle cx="200" cy="50" r="14" fill="#d9a57b" />
      <path d="M186 50q0-16 14-16t14 16q-6-8-14-7t-14 7z" fill="#4a2f1f" />
      <circle cx="195" cy="53" r="1.8" />
      <circle cx="205" cy="53" r="1.8" />
    </g>
  </svg>
</template>

<style scoped>
.kamera-bild {
  display: block;
  width: 100%;
  height: auto;
  aspect-ratio: 4 / 3;
  border: 2px solid var(--page-border);
  border-radius: 0.4rem;
}
</style>
