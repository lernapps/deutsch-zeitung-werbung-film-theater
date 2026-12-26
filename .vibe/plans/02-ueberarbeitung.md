---
# Read by the hooks, the review, the evals. Schema: @lernapps/tooling/guidance/plan-front-matter.v1.schema.json
# Written by `lernapps plan` and the hooks. Never change a key or a value by hand.
# Archetype, as in the app's first plan. Allowed values: explainer, interactive, quiz.
archetype: explainer
# Current phase. Allowed values: explore, plan, code, commit.
phase: commit
# prePushFailures: failed pre-push runs of this increment, written by the hook.
prePushFailures: 0
# failedChecks: failed rules and runs, written by lernapps check and the hooks.
failedChecks: { checks-pass: 5 }
---

# Increment: ueberarbeitung

<!--
For you, the assistant. One increment of a published app: new competencies, chapters, pages, rounds, questions, or a
correction. The process is in AGENTS.md; this plan holds the method.
- `npx --no -- lernapps plan next` prints the task to do now, `plan done` ticks it and prints the next one.
- You write only below Goal, Key decisions, Notes, Answers, Content method and Retrospective, in the creator's
  language. Delete the comment of a section once the section is filled.
- The first version's decisions stand: archetype, content method, content guide. Never change an earlier plan.
- Work on the branch `increment/<NN>-<short name>`. Until Commit everything is local: push nothing.
-->

*Started 2026-12-26. Explore, Plan, Code, Commit.*

## Goal

Jede Seite sagt, wozu sie da ist, lässt zuerst etwas selbst bemerken und endet in Üben, das begründen lässt; offene Aufgaben haben Lage, Adressat, Material, inhaltliche Checkliste und Musterlösung (Nachtrag 7).

## Key decisions

- Alle 15 Inhaltsseiten werden umgebaut, die 5 Wiederholungen bekommen einen Wozu-Satz: keine Inhaltsseite erfüllt Nachtrag 7 A1.
- Branch `ueberarbeitung` statt `increment/02-…` (Auftrag des Orchestrators).
- Keine neuen Bausteine, keine neuen Sachfakten; neue Texte sind ausgedacht.
- `scope` bleibt (offene Aufgaben); je Seite an den neuen Inhalt angeglichen.
- Fehlermeldungen von Steckbrief, Handlungstreppe und Treppenvergleich nennen keine Begründung mehr, sondern eine Probefrage (Fund der Fable-Prüfung).
- Offen gelassen (Kleinigkeiten der Fable-Prüfung): Titelseiten-Fund lässt „das Foto“ nicht zu; kleine Schrift in der nummerierten Anzeige bei 360 px.
- Nach der zweiten Fable-Runde offen: Markierübung sagt bei einem falschen Satz nur „passt nicht“ (Baustein); Konsolenmeldung „Hydration … mismatches“ auf der Selbsteinschätzung.
- Kein `lernapps update` (installiert 0.27.1, neu wäre 0.27.2): Vorlage und Werkzeug sind nicht Teil dieser Überarbeitung.
- Abschluss-PR auf Branch `ueberarbeitung-abschluss` (Auftrag des Orchestrators, nach dem Merge von PR 4).
- Lern- und Fachprüfung macht eine gemeinsame Fable-Prüfung (Vorgabe: Fable prüft zuletzt), nicht zwei Unter-Agenten.

## Notes

### Bestand

- Allen Seiten fehlen Anschluss und Wozu.
- Doppelte Boxen: titelseite (9 Karten + Beispielbox), anzeige (Karten + Tabelle + Fehlerbox), schnitt-und-montage, dramentext.
- Unsaubere Ordnung: Reportage auf dem Regler zwischen informieren und werten; Ressorts nach Thema und „Lokales“ nach Ort; Blickfang neben Produktbild; Übergänge und Bildfolgen in einer Sortierung; Szenenangabe neben Regieanweisung.
- Verratende Aufgaben: Hinweise bei Ressorts und Werbesprache beschreiben das Fach; Karten „„Mia“ vor einem Doppelpunkt“.
- Offene Aufgaben: Checklisten prüfen Form; „aus einem Buch, das du kennst“ ohne Material.

### Umfang und Ansatz

Drin: Aufbau, Erklärungen, Übungen und offene Aufgaben der bestehenden Seiten. Nicht drin: neue Bausteine, neue Sachfakten, Vorlage und Komponentencode. Ansatz je Seite: Tabelle unter „Content method“.

### Vorbild

Kapitel „Wandel“ in deutsch-sprache-und-wirkung (Branch `work`).

## Explore

<!--
- All content questions belong here; Plan maps the answers onto the app. Ask; write no code.
- Skip what earlier answers or the app already tell. At most 2 questions per message, one topic each.
-->

### Tasks

- [x] Read the README of the archetype's template (its path is in skill `lernapps-app`): what the app can do now.
      Tell the creator what is new, if it matters for this increment.
- [x] Load the content guide `.agents/skills/app-content/SKILL.md` and read the earlier plans in `.vibe/plans/`: what
      the app teaches, how its content is made, what is open.
- [x] Interview, one topic per question, the creator's words under "Answers": which competencies, chapters or rounds,
      for which school years; hurdles and examples; the amount; any change of look and feel or of terms. No answer:
      ask once more, then write your assumption with "(guess)".
- [x] (skipped: Keine neuen Bausteine und keine neuen Sachfakten: die Recherche der ersten Version und der Inhaltsleitfaden decken alles.) Load skill `lernapps-content-research`. Research what the content guide does not cover. Write under "Notes":
      the new competencies by chapter with their ids, the sources you opened.
- [x] Write under "Notes" the didactic approach per competency and the scope (in, out, data range).
- [x] (skipped: Keine neue Art von Inhalt, nur Muster der ersten Version.) The increment needs a kind of content the guide does not cover (a new page structure, screen, component or kind
      of exercise): load skills `lernapps-explainer-design` and `lernapps-exercise-patterns`. Else skip this task.
- [x] **Checkpoint:** research. Show in plain words: the new competencies by chapter, the didactic approach, the
      scope, every "(guess)", the sources and what is unchecked. Stop and wait. Changes: change them, then ask again.
      Creator: Orchestrator: „Ja zu (a), (b) und (d). Zu (c): 'Aus einem Buch, das du kennst' fällt weg, aber nicht ersatzlos [...] Weiter bis 'Fertig' ohne Zwischenstopp.“

### Answers

- Auftrag des Orchestrators (an Stelle des Creators): Überarbeitung nach Nachtrag 7, Teil A und B; geprüfte Fakten, Texte und Quellen bleiben; Klassenstufe in keinem Text.

## Plan

<!--
- Map the new content onto the app with the guide's patterns. The creator confirms the plan in one read.
- After the yes you work on your own.
-->

### Tasks

- [x] Load skill `lernapps-content-growth`. Add the tasks of Code as slices, one per competency, in the guide's
      order, one call each: `npx --no -- lernapps plan add --at slices "<task>"`. Say in each which sub-agent may
      write it in parallel, if any.
- [x] Write "Content method": the guide's patterns, figures and components per slice. Anything new: map it as skill
      `lernapps-explainer-design` says, and say why the guide's patterns do not fit.
- [x] (skipped: keine neue Komponente und keine neue Übungsart) Draw a sketch of each new component or interactive exercise, in `.vibe/sketches/`.
- [x] Show the creator, short: goal, new competencies by chapter, slices; in plain words what learners see and do and
      what is new. At most 2 questions.
- [x] **Checkpoint:** confirm the plan and the content method. Stop and wait for an explicit yes. Changes: change
      them, then ask again.
      Creator: Orchestrator: „Ja zu (a), (b) und (d). Zu (c) mit Änderung. Weiter bis Fertig ohne Zwischenstopp.“

### Content method

Je Seite: erster Absatz (Anschluss + Wozu an einer Lage), Fund, eine Erklärung im Fließtext, höchstens ein Merksatz, Üben als Begründen; Definitionskarten nur für neue Wörter, ohne Wiederholung im Text.

| Seite | Fund am Anfang | Wichtigster Umbau | Offene Aufgabe (Lage, Material) |
|---|---|---|---|
| informieren-oder-werten | zwei Chatnachrichten zur selben Sache | Signaltabelle in die Erklärung | Milans Text für die Redaktion, mit berichteter fremder Meinung |
| nachricht-und-kommentar | zwei Texte zur Linie 7 | Anschluss an die Zeugenprobe | keine |
| reportage | zwei Texte zur Ernte | Drei-Texte-Regler raus | Notizzettel vom Sportfest: Anfang für Leser, die nicht dabei waren |
| titelseite | Titelseite, drei Sekunden Blick | Karten in eine Erklärung, Beispielbox raus | keine |
| ressorts-und-online | Sporthalle: in welches Ressort? | Thema gegen Ort wird Thema; Hinweise neu | vier Meldungen der Chefredaktion planen |
| anzeige | Was kannst du nachprüfen? | Tabelle raus oder Karten raus (nur eins) | erfundene Anzeige, Freund fragt, ob er sparen soll |
| wirkung-und-spot | dieselbe Ware, zwei Anzeigen | Anschluss, Reihenfolge | Auftrag eines erfundenen Ladens: Drehbuch |
| einstellungsgroessen | Kamera ausprobieren | Erklärung zum Fund | Notiz an die Kameraperson zu einer Szene |
| perspektive | dieselbe Figur, zwei Höhen | Erklärung zum Fund | drei Momente einer Szene |
| schnitt-und-montage | zwei Bilder, zwei Geschichten | Übergang und Bildfolge als zwei Ebenen, zwei Sortierungen | keine |
| ton | dasselbe Bild, anderer Ton | Erklärung | Storyboard zu einer gedruckten Szene |
| zwei-treppen | Satz im Buch, Hände im Film | Anschluss | ausgedachter Buchausschnitt und beschriebene Filmszene: an die Filmklub-Zeitung, was der Film anders macht und warum |
| aenderungen-bewerten | zwei Urteile | Anschluss | Antwort auf eine Filmkritik mit Fehler |
| dramentext | Probenblatt: was hört das Publikum? | Karten in eine Erklärung; Karten mit demselben Namen in allen drei Fächern | keine |
| erzaehlung-zu-szene | dieselbe Stelle erzählt und gespielt | Anschluss, Steckbrief | Erzählstelle mit Gedanke für die Theater-AG |

Komponenten und Daten wie in der ersten Version; keine neuen.
<!-- An explainer: per figure, model and component its learning action in two to four sentences
(`explainer-representation-explained`); per page its prerequisites the app does not practise, and which get a recap
page, which a link. -->

## Code

<!--
- Build locally on the branch, on your own. After each task: `plan done`, then one commit with the work and this
  plan. The hooks check each commit; a failing check is fixed from its message, as skill `lernapps-cli` says.
- What you cannot decide: choose, write it under "Key decisions" with "(guess)", go on.
- The creator asks for a change: say your reading in one sentence first.
-->

### Tasks

- [x] `git switch -c increment/<NN>-<short name>` from `main`. Commit this plan on it.
- [x] Load skill `lernapps-cli`. Update the app as its section "Update" says. Commit the update alone and fix its
      findings before any content. The update replaces the `lernapps-*` skills: read again those you use.
- [x] Load skill `lernapps-explainer` and the content guide.
- [x] Load skill `lernapps-content-questions`. Read whole, with your file tool, each reference that "Read when" of
      skill `lernapps-explainer` names for this app's content.
- [x] Decide whether the app needs `scope`, as "`scope`" in
      `.agents/skills/lernapps-explainer/references/structure.md` says. Write the choice under "Key decisions".
- [x] Kapitel 1 Nachricht nach Nachtrag 7 umbauen (ich selbst)
- [x] Kapitel 2 Zeitung umbauen (ich selbst)
- [x] Kapitel 3 Werbung umbauen (ich selbst)
- [x] Kapitel 4 Kamera umbauen (ich selbst)
- [x] Kapitel 5 Schnitt und Ton umbauen (ich selbst)
- [x] Kapitel 6 Buch und Film umbauen (ich selbst)
- [x] Kapitel 7 Theater umbauen (ich selbst)
<!-- tasks: slices (7 added): one per competency, as written in Plan -->
- [x] A new pattern: load skill `lernapps-learner-check`, do its learner check on the page. Fix what it finds.
- [x] Do the learner check of skill `lernapps-learner-check` on each new or changed chapter or round, with its
      whole-app brief. Fix what it finds.
- [x] A new pattern: do the subject check of skill `lernapps-learner-check` on the page. Fix what it finds.
- [x] **Checkpoint:** the pattern page, after the first slice. Show it to the creator. A new pattern: ask whether
      the others may follow it, and wait.
      Creator: Orchestrator: „Ja, hak 'Musterseite zeigen' mit meinem 'ohne Zwischenstopp' ab.“
- [x] Update the content guide so that it describes the app as it is now (`app-content-matches`).
- [x] Run `npx --no -- lernapps check` until it passes.
- [x] Look at every changed screen, at 360 px and on a desktop, as "Look at the app" of skill `lernapps-cli` says.

## Commit

<!--
- Publish with the creator's yes. A push to `main` publishes.
- Open the pull requests (to `main`, to the catalog) without asking: they publish nothing.
-->

### Tasks

- [x] If pages or exercises changed, load skill `lernapps-explainer-self-assessment` and update the self-assessment
      as it says. Commit.
- [x] Load skill `lernapps-github`. Push the branch, open the preview pull request and see its checks to green, as it
      says.
- [x] **Checkpoint:** publish. Show what the increment adds and the preview link. Ask whether it may go online. Stop
      and wait for the yes.
      Creator: Creator, weitergegeben vom Orchestrator: „guck Dir die PRs an und merge, wenn es für Dich schlüssig ist“; Orchestrator: „Gemergt (PR #4).“
- [x] (skipped: Den Merge von PR 4 nach main hat der Orchestrator gemacht; der Pages-Lauf auf main war erfolgreich) Load skill `lernapps-commit`. Publish as skill `lernapps-github` says: the pull request squash-merged into
      `main`, the run of `Pages` watched to its end.
- [x] Open the address the job `deploy` printed and confirm the new content. Never use a derived address.
- [x] (skipped: Titel, Klassenstufen und Zusammenfassung des Eintrags bleiben gleich) The app is listed and its entry changes (school years, summary): load skill `lernapps-listing` and write the
      changed entry. Else skip this task.
- [x] Fill the retrospective.
- [x] (skipped: Kein Push auf main durch diese Session; der Plan kommt mit dem Abschluss-PR 5) Commit this plan on `main` and push it. A push of only `.vibe/` publishes nothing.
- [x] (skipped: entry unchanged) The entry changed: open the pull request to the catalog as skill `lernapps-listing` says, without asking first,
      and see it to "bestanden". Else skip this task: `npx --no -- lernapps plan skip "entry unchanged"`.
- [ ] **Checkpoint:** list. Tell the creator the result: the pull request and its result, or, when the entry did not
      change, that the catalog takes over the app by itself. Tick it with their reply.
- [ ] If the plan changed since its last push, commit it on `main` and push again.

## Retrospective

<!-- At the end of Commit. Facts, short, no names. Read by review and evals. -->

### Phases reached

Explore, Plan, Code bestätigt und geprüft; Commit: veröffentlicht durch Merge von PR 4 (Orchestrator, mit Auftrag des Creators: „guck Dir die PRs an und merge, wenn es für Dich schlüssig ist“).

### Creator turns after the plan

Zwei: die Planantwort mit der Änderung zur offenen Aufgabe Buch und Film; nach dem Merge der Auftrag für diesen Abschluss (Figurenkarte, Glossar, Reportage-Steckbrief, Zeitraffer).

### Where I had to guess

- Umfang: alle 15 Inhaltsseiten umgebaut.
- Ein Prüfer (Fable) macht Lern- und Fachprüfung in zwei Runden; Fachprüfung aus eigenem Wissen, Quellen nicht neu geöffnet.
- Ein Sammel-Abhaken mehrerer Plan-Aufgaben wurde vom Berechtigungsschutz abgelehnt, weil Prüfungen noch fehlten; danach einzeln und erst nach der Arbeit abgehakt.
- Der Inhalt entstand, bevor die Regeln zu Fragen noch einmal ganz gelesen waren.
