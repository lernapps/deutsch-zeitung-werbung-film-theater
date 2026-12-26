---
name: app-content
description: Use for any content work in this app - researching, writing, extending, correcting or reviewing its competencies, chapters, pages, rounds, questions, exercises, figures, terms or sources. This app's own content decisions; they take precedence over the generic lernapps content skills. Load it before you change any content.
---

# Content guide of this app

Auftrag: lernapps/apps#1500 (Epic #488). Regeln des Epics und Konzepte K-01 bis K-17: Branch `konzepte/deutsch` von
lernapps/app-templates, Ordner `docs/konzepte/`.

## Curriculum

Deutsch als Muttersprache, Richtstufe 7-8 (nur intern; in Texten und Titeln **keine** Klassenstufe). Orientierung: die
Lernlandkarte Deutsch (Strang `deutsch/texte-medien`) und die KMK-Bildungsstandards (Fachbegriffe 4.4).

## Competencies

| Kapitel (Ordner) | Baustein | „Ich kann …“ | Seiten |
|---|---|---|---|
| nachricht | nachricht-und-kommentar | … Nachricht und Kommentar unterscheiden und erkennen, wo ein Text informiert und wo er wertet. | informieren-oder-werten, nachricht-und-kommentar |
| nachricht | reportage | … eine Reportage an ihren Merkmalen erkennen und von einer Nachricht unterscheiden. | reportage |
| zeitung | zeitung-aufbau | … den Aufbau einer gedruckten und einer Online-Zeitung beschreiben: Ressorts, Schlagzeile, Aufmachung. | titelseite, ressorts-und-online |
| werbung | werbung-untersuchen | … Werbeanzeigen und Werbespots auf ihre Mittel und ihre Wirkung untersuchen. | anzeige, wirkung-und-spot |
| kamera | einstellungsgroessen-und-perspektive | … Einstellungsgrößen und Kameraperspektiven bestimmen und ihre Wirkung beschreiben. | einstellungsgroessen, perspektive |
| schnitt | schnitt-montage-ton | … beschreiben, wie Schnitt, Montage, Musik und Geräusche in einem Film wirken. | schnitt-und-montage, ton |
| buchfilm | buch-und-film-vergleichen | … ein Buch mit seiner Verfilmung vergleichen und Unterschiede begründet bewerten. | zwei-treppen, aenderungen-bewerten |
| theater | drama-aufbau | … in einem Drama Akt, Szene, Dialog, Monolog und Regieanweisung unterscheiden. | dramentext, erzaehlung-zu-szene |

Wiederholungsseiten (`das-brauchst-du`): nachricht (textfunktionen), werbung (vergleich-und-metapher), schnitt
(hoerspiel), buchfilm (jugendbuch-lesen), theater (spielszene-untersuchen, epik-lyrik-dramatik).

## Content structure

Vorbild: Kapitel „Wandel“ in lernapps/deutsch-sprache-und-wirkung. Jede Inhaltsseite:

1. Erster Absatz ohne Überschrift: knüpft an die vorige Seite an und sagt an einer Lage aus dem Leben, wozu man das lernt
   (nie „Hier lernst du …“).
2. `einstieg`: ein Fund oder Rätsel, möglichst als Auswahlfrage oder Komponente, an dem das Kind selbst etwas bemerkt.
3. Eine Erklärung im Fließtext, die diesen Fund erklärt, höchstens ein „**Merke:** …“. Definitionskarten nur für neue
   Fachwörter; was eine Karte sagt, steht nicht noch einmal im Text oder in einer Tabelle. Keine Fehler- oder
   Beispielboxen, die dasselbe wiederholen. Karten und Übungen wechseln sich ab.
4. Üben heißt begründen und anwenden (Warum …? Was bewirkt …?). Kategorien, die zugeordnet werden, liegen auf einer
   Ebene; Überlappung (Thema gegen Ort bei Ressorts) ist selbst Thema der Aufgabe.
5. Offene Aufgabe: gedrucktes, ausgedachtes Material mit Adressat; verlangt mehr als die geschlossenen Aufgaben;
   2 bis 4 Kontrollpunkte nennen den Inhalt, der an diesem Material drinstehen muss; die Musterlösung erfüllt genau
   diese Punkte.

- Rückmeldungen der Komponenten (Vorlagen in den Seiten) stellen eine Probefrage; sie setzen nicht den `grund` aus den
  Daten ein, weil er die Lösung nennt.
- Steckbrief-Karten mit Textstellen stammen je Gattung aus einem Text; die Aufgabe nennt ihn.
- Film: „Zeitraffung“ ist das Erzählmittel (wenige Bilder), „Zeitraffer“ die beschleunigte Darstellung (DWDS,
  https://www.dwds.de/wb/Zeitraffer, gelesen 2026-12-26).
- Keine Klassen wie „8b“ in Texten: AG, Team oder Schülerin statt Klassenbezeichnung.
- Wiederholungen (`das-brauchst-du`) beginnen mit einem Satz zum Wozu.
- Geschichte: Die Klasse macht eine Medienwoche. Alle Orte, Personen, Zeitungen, Marken, Produkte und Filme sind
  erfunden.
- Jede Seite hat eine feste Auswahlfrage oder `generated` als Pflichtübung; eine Komponente zählt nicht.
- Absurde Sätze nur in generierten Übungen (etwa einer von sieben), nie in Erklärungen.
- Jede Seite hat `scope`; `src/app.yaml` hat `scope` mit `out`.

## Built per chapter

| Ordner | Werkzeug und Daten |
|---|---|
| nachricht | `Regler` (Bauplan `regler-bauplaene-zeitung`), `MarkingExercise`, `Steckbrief` (`steckbriefe`, `steckbrief-karten`) |
| zeitung | gezeichnete Titelseite `images/titelseite.svg` (`labelled-figure`), `Sortieren` Runde `ressorts` (6 Ressorts; Thema gegen Ort im Text erklärt) |
| werbung | Anzeige `images/anzeige-limo.svg`, `Sortieren` Runde `werbesprache`, `Regler` „informieren – beeinflussen“ (`regler-bauplaene-werbung`, `meldungen-werbung`), Drehbuch-Tabelle (Werbefigur ist ein Teil, Blickfang eine Aufgabe) |
| kamera | `FilmKamera`, `FilmKameraAnzeige`, `KameraBild` (`kamera`, `meldungen-kamera`) |
| schnitt | `Sortieren` Runden `uebergang` (Schnitt, Überblendung), `folge` (Parallelmontage, Zeitraffung, Schuss und Gegenschuss) und `ton`, `images/storyboard.svg` |
| buchfilm | `Handlungstreppe` (`buchfilm-handlungen`), `Treppenvergleich` (`buchfilm-vergleich`), `Figurenkarte` (`figurenkarten-buchfilm`), `Sortieren` Runde `figurvergleich` |
| theater | `Sortieren` Runden `drama` und `umschreiben`, Auszug „Wilhelm Tell“ 4,3 (`quote`), `Steckbrief` Drama/Erzählung |

Herkunft der Kopien steht im Kopf jeder Datei. Neu in dieser App: `FilmKamera`, `KameraBild`, `FilmKameraAnzeige`,
`Treppenvergleich`; erweitert: `Regler` (Bauplan), `Sortieren` (`woerter`, `frei`), `KameraBild` hat zwei Motive (`weg`, `bahnsteig`). Alle Komponenten speichern nichts.

## Terminology

- Anrede: „du“. Einfache Sprache, Fachwörter beim ersten Auftreten erklären und als `definition` ins Glossar.
- Begriffe wie in den Quellen unten; Kinderwörter gleich lassen: Regler, Steckbrief, Kamera, Handlungstreppe,
  Figurenkarte, Zuordnen.
- Zitat- und Satzzeichen nach dem Amtlichen Regelwerk (deutsche Anführungszeichen „…“).
- Zwei Regler: „informieren – werten“ (Zeitung) und „informieren – beeinflussen“ (Werbung). Die Reportage ist keine Stufe
  dazwischen; sie hat eine andere Aufgabe (miterleben).

## Exercise patterns

- **Einschätzen:** `vue-component` `Regler` (Daten `src/data/regler-*.yaml`; Bauplan: Sachaussage + Signale mit Gewicht, Stufe = 1 + Summe). Prüft Stufe ±1 und Reihenfolge. In `reihe` darf Ordnen nach der Länge nicht zum Ziel führen (Test).
- **Zuordnen:** `Steckbrief` (Merkmale, Textstellen) und `Sortieren` (Karten in Fächer).
- **Markieren:** `MarkingExercise` (K-16 der Plattform).
- **Ablesen:** `FilmKamera` (Einstellungsgröße, Perspektive).
- **Ordnen/Vergleichen:** `Handlungstreppe`, `Treppenvergleich`, `Figurenkarte`.
- **Pflichtfrage:** `single-choice` mit drei Optionen, richtige Position wechselt, Ablenker aus demselben Text.
- **Nicht zu leicht:** Keine falsche Antwort mit „immer“, „nie“, „sicher“, „alle“, „gar“ (Test). Karten wiederholen
  weder Wörter der Erklärung noch den Namen des Fachs. Wo ein Fach je Karte den Rest verraten würde: `frei: ja`.
  Zuordnungen verlangen eine Anwendung, nicht die Zeile der Tabelle.
- **Offen:** siehe „Content structure“, Punkt 5.
- **Sortier-Hinweise:** eine Probefrage je Runde, nie die Frage, die nur zu einem Fach passt.
- `reason`-Vorlagen mit Platzhaltern in `src/data/`, sie nennen Signal oder Probe, nie die Lösung.

## Figures

Selbst gezeichnete SVG in `src/images/` (Titelseite, Anzeige, Storyboard) und in `KameraBild.vue` (Kameraszenen),
Lizenz CC-BY-4.0, Quelle „eigene Zeichnung“. In Zuordnungsübungen `legend: false`; der Alt-Text nennt, was zu sehen ist
(auch wenn das hilft, sonst wäre die Zeichnung nicht zugänglich). Keine fremden Logos oder Fotos.

## Sources

Je Begriff an diesen Seiten geprüft (gelesen 2026-12-24 von einem Rechercheagenten):

- Film: kinofenster-Glossar (bpb/Vision Kino, https://www.kinofenster.de/lehrmaterial/glossar); LMZ Baden-Württemberg,
  Reader Filmanalyse (https://www.lmz-bw.de/fileadmin/user_upload/Downloads/Handouts/reader-filmanalyse.pdf); GMK,
  Einstellungsgrößen
  (https://medien-und-vielfalt.gmk-net.de/wp-content/uploads/2019/05/MdV_2-2_Theorie-Einstellungsgr%C3%B6%C3%9Fen.pdf);
  bpb, Kamera und Licht (https://www.bpb.de/lernen/filmbildung/56054/kamera-licht-das-objektive-auge/); bpb, Schnitt
  und Montage (https://www.bpb.de/lernen/filmbildung/56103/schnitt-schneiden-und-montieren/).
- Zeitung: journalistikon.de (Nachricht, Reportage, Aufmacher, Lead, Bildunterschrift, Ressort, Teaser, Zeitungskopf,
  Überschrift); bpb, Artikel für die Schülerzeitung schreiben (Kommentar, Reportage). Dachzeile und Unterzeile: nur
  Wikipedia (Notnagel).
- Werbung: Glossar Werbung, Realschule Bayern (AIDA, Slogan, Zielgruppe; nennt AIDA „veraltet“); Medienkompetenz
  Hessen, Werbeanzeige analysieren (AIDA). „Fließtext“ ist nur schwach belegt.
- Drama: Klett-Arbeitsblatt S. 220 (Akt, Szene, Dialog, Monolog, Regieanweisung); planet-schule, literarische
  Gattungen. Haupttext/Nebentext: Wikipedia und ein Verlagsblatt (schwach). Regieanweisung ist nur ein Teil des
  Nebentexts.

Entscheidungen aus den Abweichungen: Einstellungsgrößen „Amerikanisch“ ab etwa Hüfte/Oberschenkel; Halbnah und
Amerikanisch nicht als trennscharfe Frage gegeneinander. „Spitzmarke“ kommt nicht vor. Wirkung immer als „kann wirken“.
Zitiert werden nur gemeinfreie Theatertexte: Schiller, „Wilhelm Tell“, 4. Aufzug, 3. Szene, Wortlaut nach
https://projekt-gutenberg.org/authors/friedrich-schiller/books/friedrich-schiller-wilhelm-tell/chapter/15 (gelesen
2026-12-24).

## Adding a chapter or round

1. Baustein in der Karte wählen. 2. Ordner `src/<kapitel>/` mit `chapter.yaml` und Seiten, in `app.yaml` eintragen.
3. Daten in `src/data/`, `scope` je Seite, `open-task` am Ende. 4. `npx vp build`, `npx --no -- lernapps check`. 5. 1 bis 3 ihrer Übungen in `selfAssessment` der `chapter.yaml` aufnehmen, wie Skill
`lernapps-explainer-self-assessment` sagt (ganze App rund 20).

## Rules learned from mistakes

- Ordnen darf nicht allein nach der Länge gehen: `Regler.test.ts` misst den Anteil (< 15 %).
- Die richtige Antwort steht nicht immer an derselben Stelle; Optionen je Frage gleich viele.
- Datendateien müssen Listen sein; Texte für Komponenten, die ein Objekt erwarten (`Steckbrief`), stehen in der Seite.
- Neue Karten oder Signale verschieben die Beispielantworten (`examples`, Seed 1): neu berechnen.
- Ein Reim im Beispiel muss sich wirklich reimen; laut sprechen.
- YAML in Flussschreibweise: Werte mit Komma in Anführungszeichen setzen.
