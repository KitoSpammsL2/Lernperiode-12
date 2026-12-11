# Lernperiode-12

## GLITCH - Escape the Simulation

In der Lernperiode 12 entwickeln wir als dreiköpfiges Team ein eigenes Browser-Game namens **GLITCH – Escape the Simulation**.

Bei unserem Spiel befindet sich der Spieler in einer kaputten digitalen Simulation, aus der er entkommen muss. Um den Ausgang zu erreichen, muss er verschiedene Rätsel lösen, versteckte Hinweise finden und mit unterschiedlichen Objekten interagieren.

Das Besondere an unserem Spiel ist der **Glitch-Modus**. Durch das Aktivieren dieses Modus verändert sich die Spielumgebung und Hinweise werden sichtbar, die normalerweise versteckt sind. Diese Hinweise helfen dem Spieler dabei, die Rätsel zu lösen und neue Bereiche freizuschalten.

### Unser Ziel

Innerhalb der ersten vier Wochen möchten wir ein funktionierendes MVP entwickeln. Dieses soll einen spielbaren Raum mit drei Rätseln, einem Countdown-Timer und dem Glitch-Modus enthalten.

Bis zum Ende der Lernperiode möchten wir das Spiel auf insgesamt fünf Levels erweitern. Zusätzlich planen wir ein Inventarsystem, eine Speicherfunktion und eine Anzeige der persönlichen Bestzeiten.

### Technische Umsetzung

Wir entwickeln das Spiel mit **HTML, CSS und JavaScript**. HTML verwenden wir für die Struktur, CSS für das Design und die Animationen und JavaScript für die Spiellogik und die interaktiven Funktionen.

Für die gemeinsame Entwicklung verwenden wir **GitHub**. Jedes Teammitglied übernimmt eigene Arbeitspakete und arbeitet an unterschiedlichen Bereichen des Spiels.

### Teammitglieder

- **Faruk (CEO):** Projektkoordination und Frontend
- **Kaito (CTO):** Technische Umsetzung, GitHub und Spiellogik
- **Laurentiu (COO):** Zeitplanung, Rätselentwicklung und Testing

Unser Ziel ist es, am Ende der Lernperiode ein vollständig spielbares und unterhaltsames Browser-Game präsentieren zu können.

## Spiel starten

Voraussetzung: [Node.js](https://nodejs.org) ab Version 18. Im Projektordner:

```
npm start
```

Beim ersten Start werden die Pakete für den Server automatisch installiert
(dafür braucht es Internet). Danach das Spiel unter **http://localhost:3000**
öffnen. Beenden mit `Ctrl+C`.

Ist Port 3000 schon besetzt, einen anderen wählen (PowerShell):
`$env:PORT=3001; npm start`

Ohne Server lässt sich `index.html` auch direkt im Browser öffnen. Das Spiel
funktioniert dann ebenfalls, nur Rangliste und Spielername fehlen.

### Ablauf bei der Vorführung

1. Server mit `npm start` starten und http://localhost:3000 öffnen.
2. Vor jeder neuen Person im Hauptmenü zweimal auf **NEUER SPIELER** klicken
   und den Namen eingeben.
3. Mit **SPIEL STARTEN** beginnen. Nur ein ganzer Durchgang ab Level 1 kommt
   in die Rangliste.
4. Die Bestzeiten stehen in `backend/data/speicher.json`. Für eine leere
   Rangliste den Server beenden und diese Datei löschen.

### Tests

`npm test` führt alle vier Browser-Tests aus (Google Chrome muss installiert
sein). Der Gesamttest spielt alle fünf Levels mit dem echten Server durch und
verändert die gespeicherten Bestzeiten nicht.


## Faruk – CEO & Frontend
- [x] HTML-, CSS- und JavaScript-Grundstruktur erstellen. (index.html, style.css und script.js erstellen)
- [x] Ersten Spielraum entwickeln. (Raum mit HTML/CSS gestalten, Objekte platzieren und anklickbar machen)
- [x] Timer und Benutzeroberfläche programmieren. (Countdown mit JavaScript umsetzen, verbleibende Zeit und gelöste Rätsel anzeigen)
- [ ] Glitch-Modus visuell umsetzen. (Glitch-Button einbauen, visuelle Effekte erstellen, versteckte Hinweise ein- und ausblenden)

## Kaito – CTO & Spiellogik
- [x] GitHub-Repository und Projektstruktur einrichten. (Branches erstellen, Teammitglieder hinzufügen, Ordnerstruktur vorbereiten)
- [x] Spielzustände und Levelsteuerung programmieren. (Start-, Spiel-, Gewinn- und Verlustzustände definieren, Wechsel zwischen Zuständen ermöglichen)
- [x] Rätselsystem mit JavaScript entwickeln. (Rätselstatus verwalten, Lösungen überprüfen, gelöste Rätsel speichern)
- [x] Türmechanik und Gewinnbedingung programmieren. (Prüfen, ob alle drei Rätsel gelöst sind, Ausgang freischalten, Gewinnbildschirm anzeigen)

## Laurentiu – COO & Rätselentwicklung
- [x] Drei Rätsel für das erste Level planen. (Rätselideen sammeln, Hinweise und Lösungen definieren, Ablauf dokumentieren)
- [x] Erstes Rätsel als interaktives Zahlenschloss programmieren. (Code-Eingabe erstellen, eingegebenen Code überprüfen, Erfolgsmeldung anzeigen)
- [x] Zweites und drittes Rätsel programmieren. (Interaktive Rätsel umsetzen, Hinweise integrieren, richtige und falsche Lösungen behandeln)
- [ ] Erstes Level testen und Fehler beheben. (Alle Rätsel durchspielen, Glitch-Modus und Timer überprüfen, gefundene Fehler korrigieren)



## 30.10
### Faruk – CEO & Frontend
- [x] Glitch-Modus visuell umsetzen und erweitern. (Glitch-Effekte verbessern, versteckte Hinweise beim Aktivieren sichtbar machen)
- [x] Rätsel in den Spielraum integrieren. (Interaktive Objekte mit Laurentius Rätseln verbinden, Eingabefenster für Rätsel einbauen)
- [ ] Benutzeroberfläche für Gewinn und Niederlage gestalten. (Gewinn- und Verlustbildschirm designen, Neustart-Button einbauen)

### Kaito – CTO & Spiellogik
- [x] Spielzustände mit dem Spielraum verbinden. (Start-, Spiel-, Gewinn- und Verlustzustände korrekt verwalten)
- [x] Rätselsystem und Türmechanik integrieren. (Gelöste Rätsel zählen, Ausgang nach drei richtigen Lösungen freischalten)
- [x] Levelsteuerung und Speichersystem erweitern. (Fortschritt pro Level speichern, Rätsel beim Neustart zurücksetzen)

### Laurentiu – COO & Rätselentwicklung
- [x] Erstes Level testen und Fehler beheben. (Alle Rätsel durchspielen, Glitch-Modus und Timer überprüfen, Fehler dokumentieren und korrigieren)
- [x] Rätsel mit dem Glitch-Modus verbinden. (Versteckte Hinweise erstellen und nur bei aktiviertem Glitch-Modus anzeigen)
- [x] Schwierigkeitsgrad der Rätsel verbessern. (Rätsel abwechslungsreicher gestalten, Hinweise und Lösungen überarbeiten)



## 06.11
### Faruk – CEO & Frontend
- [x] Rätselfenster und Endbildschirme gestalten. (Eigenes Design auf das Rätselfenster sowie den Gewinn- und Verlustbildschirm im gemeinsamen Spiel übertragen)
- [x] Zweiten Spielraum entwickeln. (Level 2 mit HTML/CSS gestalten, neue Objekte platzieren und anklickbar machen)
- [x] Hauptmenü mit Spielanleitung erweitern. (Kurze Anleitung zu Rätseln, Timer und Glitch-Modus im Hauptmenü anzeigen)

### Kaito – CTO & Spiellogik
- [x] Zweites Level in die Levelsteuerung einbauen. (Level 2 in die Levelliste und das Rätselsystem eintragen, Wechsel nach dem Ausgang von Level 1 ermöglichen)
- [x] Timer mit dem Spielstand verbinden. (Restzeit speichern, damit der Timer beim Neuladen nicht neu startet, Timer pro Level zurücksetzen)
- [x] Bestzeit speichern und anzeigen. (Benötigte Zeit beim Gewinnen messen, persönliche Bestzeit speichern und auf dem Gewinnbildschirm anzeigen)

### Laurentiu – COO & Rätselentwicklung
- [x] Zeitplan für die weiteren Levels erstellen. (Festlegen, bis wann Level 2 bis 5 fertig sein sollen, Meilensteine im README festhalten)
- [x] Drei Rätsel für das zweite Level planen. (Rätselideen sammeln, Hinweise und Lösungen definieren, Ablauf dokumentieren)
- [x] Rätsel für das zweite Level programmieren. (Rätsel interaktiv umsetzen, Glitch-Hinweise einbauen, richtige und falsche Lösungen behandeln)

Umsetzung und Lösungen: [Rätselplanung Level 2](laurentiu/level2-raetsel.md).
Die neuen Rätsel sind in der bestehenden Objektgruppe spielbar. Seit Faruks AP1
vom 13.11 verwendet Level 2 ausschliesslich diesen Hauptspielraum; die zusätzliche
Objektgruppe wurde entfernt.


## Zeitplan bis 11.12.2026

Planung von Laurentiu vom 06.11.2026. Wir arbeiten jeden Freitag. Die folgenden
Meilensteine sind der Zeitplan für die weitere Entwicklung; spätere Aufgaben
werden im Team verteilt. Die bestehenden persönlichen Arbeitspakete bleiben bestehen.

| Freitag | Meilenstein | Woran wir die Fertigstellung erkennen |
|---|---|---|
| 06.11.2026 | Drei Rätsel für Level 2 planen und in der bestehenden Objektgruppe programmieren | Eigene Lösungen, interaktive Eingaben und Glitch-Hinweise sind vorhanden. |
| 13.11.2026 | Level 2 gemeinsam fertigstellen; Level 3 planen | Endgültige Oberfläche, Rätsel, Timer und Levelwechsel sind zusammen getestet; drei Rätselideen für Level 3 sind dokumentiert. |
| 20.11.2026 | Level 3 fertigstellen; Level 4 planen | Raum und drei Rätsel sind spielbar und getestet; der Übergang von Level 2 funktioniert. |
| 27.11.2026 | Level 4 fertigstellen; Level 5 planen | Drei weitere Rätsel, Glitch-Hinweise und Levelwechsel funktionieren; Konzept für das letzte Level steht. |
| 04.12.2026 | Level 5 fertigstellen, Gesamttest und Fehlerbehebung (dezentral) | Alle fünf Levels sind vom Hauptmenü bis zum letzten Ausgang durchspielbar; Speicherstand, Bestzeit, Neustart, Timer, Inventar und Rangliste sind geprüft. |
| 11.12.2026 | Abschluss: Product Launch an der BBB | Kritische Fehler behoben, README aktuell, Präsentation und lauffähige Endversion bereit. |

Am 27.11 angepasst: Laut Herrn Colic ist der 04.12 dezentral und am 11.12 der
Abschluss („Product Launch“) an der BBB. Der 18.12 entfällt. Nach dem 04.12
beginnen wir keine neuen Funktionen mehr. Falls ein Level länger braucht, hat
das durchspielbare Spiel Vorrang vor zusätzlichen Funktionen.

## 13.11

### Faruk – CEO & Frontend
- [x] Benutzeroberfläche von Level 2 verbessern. (Bestehenden Spielraum überarbeiten, doppelte Elemente entfernen, Design und Anordnung der Objekte optimieren)
- [x] Glitch-Modus für Level 2 erweitern. (Visuelle Effekte integrieren, versteckte Hinweise anzeigen, Glitch-Modus mit den neuen Rätseln abstimmen)
- [x] Übergänge zwischen den Levels gestalten. (Animation beim Levelabschluss erstellen, Ladebildschirm für das nächste Level einbauen, einheitliches Design sicherstellen)

### Kaito – CTO & Spiellogik
- [x] Spiellogik von Level 1 und 2 vollständig testen. (Levelwechsel, Timer, Rätselstatus und Speicherfunktion überprüfen, Fehler beheben)
- [x] Levelauswahl und Neustartfunktion entwickeln. (Abgeschlossene Levels freischalten, Neustart eines Levels ermöglichen, Spielstand korrekt zurücksetzen)
- [x] Grundlage für ein Backend vorbereiten. (Node.js und Express einrichten, erste API-Route erstellen, Verbindung zum Frontend testen)

### Laurentiu – COO & Rätselentwicklung
- [x] Drei Rätsel von Level 2 fertigstellen und integrieren. (Platzhalter durch eigene Rätsel ersetzen, Lösungen überprüfen, Rätsel mit der vorhandenen Spiellogik verbinden)
- [x] Rätsel und Hinweise von Level 2 testen. (Alle Rätsel durchspielen, Glitch-Hinweise überprüfen, Fehler und unklare Lösungen korrigieren)
- [ ] Rätselkonzept für Level 3 entwickeln. (Drei neue Rätsel planen, Lösungen und Hinweise definieren, Schwierigkeitsgrad gegenüber Level 2 erhöhen)


## 20.11

### Faruk – CEO & Frontend
- [x] Feedback vom Marketplace im Frontend umsetzen. (Rückmeldungen der Tester auswerten, unübersichtliche Elemente verbessern, Bedienung des Spielraums vereinfachen)
- [x] Visuelles Feedback für gelöste Rätsel einbauen. (Erfolgreich gelöste Rätsel farblich markieren, Fortschrittsanzeige verbessern, verständliche Erfolgs- und Fehlermeldungen gestalten)
- [x] Grunddesign für Level 3 entwickeln. (Neuen Spielraum mit HTML/CSS gestalten, passende Objekte platzieren, einheitliches Design der bisherigen Levels übernehmen)

Das Marketplace-Feedback war insgesamt positiv; konkrete Kritikpunkte wurden
nicht genannt. Das bestehende Design bleibt erhalten. Die Bedienung wurde durch
einen Hinweis-Button direkt im Rätsel, einen Rückweg zu den Objekten und eine
einheitliche Tastaturbedienung vereinfacht. Level 1 ist auf kleinen Bildschirmen
übersichtlicher angeordnet.

Gelöste Objekte werden in allen drei Levels grün und mit „Gelöst ✓“ markiert.
Ein Fortschrittsbalken ergänzt den Rätselzähler; Erfolgs- und Fehlermeldungen
sind mit Symbol, Text und Rahmen erkennbar. Gespeicherte Erfolge werden beim
Neuladen wieder angezeigt.

Level 3 hat ein eigenes Quarantäne-Grunddesign mit Zugriffsterminal, Datenpuffer,
Routenpult und einem separaten Ausgang. Die Anordnung passt sich an kleine
Bildschirme an. Die drei Quarantäne-Rätsel sind mit dieser Oberfläche verbunden.

### Kaito – CTO & Spiellogik
- [x] Level 3 in die bestehende Levelsteuerung integrieren. (Levelwechsel von Level 2 zu Level 3 ermöglichen, Rätselstatus für das neue Level vorbereiten, Timer korrekt zurücksetzen)
- [x] Backend um eine Speicherfunktion erweitern. (Express-API für Bestzeiten und Spielstände vorbereiten, Daten vom Frontend an den Server senden, Speicherung testen)
- [x] Spielfortschritt und Levelwechsel auf Fehler überprüfen. (Speicherfunktion, Neustart und Freischaltung der Levels testen, gefundene Fehler beheben)

### Laurentiu – COO & Rätselentwicklung
- [x] Rätsel von Level 2 anhand des Feedbacks verbessern. (Schwierigkeit überprüfen, unklare Hinweise überarbeiten, falsche und richtige Eingaben testen)
- [x] Drei unterschiedliche Rätsel für Level 3 entwickeln. (Neue Rätselideen umsetzen, passende Codes und Lösungen definieren, versteckte Glitch-Hinweise integrieren)
- [x] Rätsel von Level 3 mit der Spiellogik verbinden. (Neue Rätsel im bestehenden System registrieren, Lösungen überprüfen, Fortschritt speichern und Rätsel testen)

Für Level 2 lagen keine konkreten Kritikpunkte vor. Bei der eigenen Prüfung
wurden leere Befehle und eine falsche Anzahl aktivierter Servermodule mit
gezielten Eingabemeldungen ergänzt. Richtige und falsche Antworten sind getestet.
Level 3 verwendet die gemeinsame Lösungsprüfung, Fortschrittsanzeige,
Speicherung und Türfreigabe. Neuladen und Level-Neustart sind geprüft.


## 27.11

### Faruk – CEO & Frontend
- [x] Design von Level 3 fertigstellen. (Spielraum an Laurentius Rätsel anpassen, Glitch-Effekte und Hinweise abstimmen, Darstellung auf dem Handy prüfen)
- [x] Grunddesign für Level 4 entwickeln. (Neuen Spielraum mit HTML/CSS gestalten, passende Objekte platzieren, einheitliches Design übernehmen)
- [x] Rangliste und Inventar gestalten. (Rangliste im Hauptmenü und Inventaranzeige im Spielraum entwerfen, mit der Spiellogik abstimmen)

Level 3 ist an Laurentius Chipreihenfolge, Bitreparatur und Routenplanung
angepasst. Die Stationen beschreiben ihre Aufgaben; Auswahlfelder, Vorschauen
und die Verbindungsübersicht haben ein einheitliches Design. Chipregeln,
Prüfgruppen und Leitungsstatus erscheinen nur im Hinweisscan. Die bestehende
Rätselsteuerung und die Lösungen bleiben unverändert.

Die Handyansicht wurde im Browser bei 320 und 390 Pixeln Breite sowie mit
simulierter Touch-Eingabe geprüft; zusätzlich bei 768 und 1440 Pixeln.
Beide vorhandenen Browser-Tests (`tests/level2-ui.cjs` und
`tests/spielfortschritt.cjs`) bestehen inklusive Levelwechsel, Timer,
Speicherung, Neustart und Inventar.

Der Systemkern in Level 4 hat ein eigenes responsives Wartungsdesign mit
passenden Symbolen für Wartungsschacht, Signalverstärker, Kontrollraum und
Ausgang. Die vorhandenen Rätsel und die Zugangskarten-Bedingung bleiben erhalten.

Die Rangliste zeigt Spielerprofil, Platzierungen und formatierte Bestzeiten
in einer eigenen Karte. Lade-, Leer- und Fehlerzustand sind erkennbar; die Liste
lässt sich erneut laden. Das Inventar zeigt die Anzahl und verfügbare Gegenstände.
Der Kontrollraum kennzeichnet eine noch fehlende Zugangskarte.

Die Ansichten sind bei 320, 390, 768 und 1440 Pixeln geprüft. Die Browser-Tests
`tests/level2-ui.cjs`, `tests/spielfortschritt.cjs` und
`tests/frontend-panels.cjs` bestehen. Ranglisten-Ladezustände werden mit isolierten
API-Testdaten geprüft; echte Bestzeiten werden dabei nicht verändert.

### Kaito – CTO & Spiellogik
- [x] Level 4 in die Levelsteuerung integrieren. (Levelwechsel von Level 3 zu Level 4 ermöglichen, Rätselstatus vorbereiten, Freischaltung und Timer prüfen)
- [x] Rangliste mit Bestzeiten einbauen. (Bestzeiten über die Express-API laden und speichern, Spielernamen abfragen, Rangliste im Hauptmenü anzeigen)
- [x] Inventarsystem vorbereiten. (Gefundene Gegenstände speichern, Inventar im Spielraum anzeigen, Gegenstände in Rätseln verwenden)

Level 4 ist als viertes Level in der Levelsteuerung eingetragen. Freischaltung,
Timer und der Wechsel von Level 3 zu Level 4 funktionieren. Die Rangliste lädt
die zehn besten Zeiten über `/api/bestzeiten` und erscheint nur, wenn das Spiel
über den Express-Server läuft. Eingetragen wird nur ein ganzer Durchgang ab
Level 1. Das Inventar speichert Gegenstände im Browser; Rätsel können einen
Gegenstand vergeben oder voraussetzen. Beim Neustart eines Levels verschwinden
die Gegenstände dieses Levels.

### Laurentiu – COO & Rätselentwicklung
- [x] Level 3 testen und verbessern. (Alle drei Rätsel durchspielen, Hinweise und Schwierigkeit anpassen, Fehler mit dem Team beheben)
- [x] Drei Rätsel für Level 4 entwickeln und integrieren. (Rätsel planen und programmieren, Glitch-Hinweise einbauen, mit der Spiellogik verbinden)
- [x] Rätselkonzept für Level 5 entwickeln. (Drei abschliessende Rätsel planen, Lösungen und Hinweise definieren, Schwierigkeit weiter steigern)

### Level 4 – Rätsel im Systemkern

Der Wartungsschacht enthält vier Zehnerräder. Die Anfangswerte A=7, B=2,
C=9 und D=4 sind sichtbar. Der Glitch-Hinweis nennt die Drehungen +5, −7,
+8 und −6 sowie die Lesereihenfolge C, A, D, B. Nach dem Umlauf auf den
Ziffern 0 bis 9 stehen die Räder auf A=2, B=5, C=7 und D=8.
Der Code **7285** öffnet den Schacht und gibt die Zugangskarte ins Inventar.

Beim Signalverstärker werden Signal 110010 und Maske 101101 angezeigt.
Der Glitch-Hinweis erklärt die zyklische Linksverschiebung der Maske um zwei
Stellen sowie XOR. Aus der Maske wird 110110. Unterschiedliche Bits ergeben
1, gleiche Bits 0. Die richtige Ausgabe ist **000100**. Die sechs Bits lassen
sich einzeln umschalten und zurücksetzen.

Der Kontrollraum benötigt die Zugangskarte. Fünf Prozesse A bis E dauern
3, 5, 4, 7 und 2 Recheneinheiten. Im Glitch-Modus sind ihre Abhängigkeiten
sichtbar. A und B starten bei 0, C wartet auf A und B, D auf A und E auf C
und D. Prozesse laufen parallel. C startet bei **5**, D endet bei **10**,
E startet bei **10** und endet bei **12**. Einzutragen sind somit **5, 10, 12**.
Die Recheneinheiten sind unabhängig vom Spieltimer.

Die Rätsel verwenden den vorhandenen Fortschritt, Glitch-Modus und Ausgang.
Alte Erfolge und Gegenstände der Level-4-Platzhalter werden beim ersten Laden
der neuen Rätsel zurückgesetzt. Andere Levels behalten ihren Fortschritt.

### Level 5 – Konzept für den letzten Sektor

Der letzte Raum heisst „Der Ausstieg“. Drei Aufgaben verbinden
Logik, Ressourcenplanung und Programmablauf. Die ersten beiden liefern die
Gegenstände für das Abschlussrätsel. Die Hinweise erklären die Regeln und lassen sich jederzeit
über den Glitch-Modus wieder lesen. Fehlversuche bleiben korrigierbar.
Der Timer und das Inventar werden aus der vorhandenen Spiellogik übernommen.

**1. Schlüsselkern – Vier unbekannte Ziffern**

Der Spieler belegt vier Felder A, B, C und D mit unterschiedlichen Ziffern
zwischen 1 und 6. Nur der Glitch-Modus zeigt alle Bedingungen:
A+B=7, C+D=7, A×C=12, B>D und A<C. Die einzige Lösung ist **2561**.
Das geprüfte Ergebnis liefert einen Schlüssel mit Startwert **25** ins Inventar.
Die Oberfläche soll doppelte oder unvollständige Belegungen erklären und bei
falscher Lösung auf die verletzten Bedingungen verweisen.

**2. Notversorgung – Drei Module optimal kombinieren**

Der Spieler wählt genau drei Module. Leistungen und Wärme sind sichtbar,
die Glitch-Ansicht ergänzt Signalstärken und Grenzen. Insgesamt sind höchstens
10 Leistungseinheiten und 8 Wärmeeinheiten erlaubt. Mindestens eines der
Gateway-Module B oder E muss gewählt werden. Gesucht ist die Kombination
mit der höchsten Signalstärke.

| Modul | Leistung | Wärme | Signal |
|---|---:|---:|---:|
| A | 4 | 3 | 7 |
| B | 3 | 2 | 6 |
| C | 5 | 5 | 10 |
| D | 2 | 1 | 3 |
| E | 4 | 4 | 8 |
| F | 1 | 3 | 2 |

Die eindeutige optimale Auswahl ist **B+C+D**, mit Leistung **10**, Wärme **8**
und Signal **19**. A+D+E ist zulässig, erreicht aber nur Signal 18.
Das Ergebnis liefert ein Signalmodul mit Wert **19** ins Inventar. Die
Rückmeldung soll zwischen falscher Anzahl, fehlendem Gateway, überschrittenen
Grenzen und einer zulässigen, aber schwächeren Kombination unterscheiden.

**3. Ausstiegsprogramm – Fehlerhafte Anweisung reparieren**

Schlüssel und Signalmodul werden benötigt. Aus ihren Werten 25 und 19 entsteht
der Startwert x=44. Der Bildschirm zeigt ein Programm mit genau sechs
Durchläufen. Bei geradem x wird x halbiert, bei ungeradem x wird x durch
3×x−1 ersetzt. Die Glitch-Diagnose sagt, dass nur die Konstante in der
ungeraden Anweisung beschädigt ist. Erlaubte Reparaturen sind −3, −1, +1 oder
+3. Das Programm muss nach sechs Durchläufen den Zielwert 26 erreichen.

Der Spieler wählt die Reparatur und trägt den Registerwert nach dem dritten
Durchlauf ein. Die Lösung ist **3×x+1** und Zwischenwert **34**.
Die korrekte Spur lautet **44 → 22 → 11 → 34 → 17 → 52 → 26**.
Die anderen Konstanten führen nach sechs Durchläufen zu 21, 4 oder 30.
Nach erfolgreicher Prüfung öffnet sich der endgültige Ausgang.

Level 5 ist mit diesen drei Rätseln spielbar. Über die aufklappbaren
Denkanstösse können Spieler zusätzliche Hilfe abrufen. Der Ausgang öffnet
sich erst nach drei gelösten Rätseln.


## 04.12 



### Faruk – CEO & Frontend
- [x] Startbildschirm und Spielanleitung gestalten. (Kurze Einleitung zur Geschichte und Bedienungshinweise im Hauptmenü, einheitliches Design, Darstellung auf dem Handy prüfen)
- [x] Grunddesign für Level 5 entwickeln. (Letzten Raum „Der Ausstieg“ mit HTML/CSS gestalten, passende Objekte platzieren, einheitliches Design übernehmen)
- [x] Design von Level 5 fertigstellen. (Spielraum an Laurentius Rätsel anpassen, Glitch-Effekte und Hinweise abstimmen, Darstellung auf dem Handy prüfen)
- [x] Gewinn- und Abschlussbildschirm gestalten. (Ende der Geschichte zeigen, Zeit und Ranglistenplatz darstellen, Übergang nach dem letzten Ausgang)


### Kaito – CTO & Spiellogik
- [x] Level 5 in die Levelsteuerung integrieren. (Levelwechsel von Level 4 zu Level 5 ermöglichen, Level 5 als letztes Level festlegen, Grundgerüst für Faruk und Laurentiu bereitstellen)
- [x] Eigenen Platz in der Rangliste anzeigen. (Platz nach einem ganzen Durchgang vom Server zurückgeben, im Gewinnbildschirm anzeigen, Rangliste im Menü aktualisieren)
- [x] Spielstand für neue Spieler zurücksetzen. (Knopf im Hauptmenü, Fortschritt, Inventar und Freischaltung löschen, Bestzeiten auf dem Server behalten)
- [x] Alle fünf Levels gesamthaft testen. (Browser-Tests auf Level 5 erweitern, Durchgang von Level 1 bis 5 prüfen, gefundene Fehler beheben)

### Laurentiu – COO & Rätselentwicklung
- [x] Level 4 testen und verbessern. (Alle drei Rätsel durchspielen, Hinweise und Schwierigkeit anpassen, Ablauf mit der Zugangskarte prüfen)
- [x] Erste zwei Rätsel von Level 5 entwickeln. (Schlüsselkern und Notversorgung programmieren, Glitch-Hinweise einbauen, Gegenstände ins Inventar legen)
- [x] Drittes Rätsel von Level 5 entwickeln und integrieren. (Ausstiegsprogramm programmieren, Schlüssel und Signalmodul voraussetzen, letzten Ausgang freigeben)
- [x] Schwierigkeit und Spielzeit abstimmen. (Alle fünf Levels durchspielen, Zeitlimit und Hinweise anpassen, zu schwere Stellen entschärfen)

Level 4 bietet zusätzliche Denkanstösse zum Überlauf der Zehnerräder, zur
spaltenweisen XOR-Berechnung und zu parallelen Prozessen. Der Weg über die
Zugangskarte ist mit richtigen, falschen und ungültigen Eingaben getestet.

Level 5 enthält Schlüsselkern, Notversorgung und Ausstiegsprogramm. Die Werte
25 und 19 bleiben mit den beiden Gegenständen im Inventar gespeichert. Das
Programm benötigt beide Gegenstände und überprüft Reparatur und Zwischenwert.
Für den spielbaren Abschluss sind Raumgrundgerüst und Levelwechsel ergänzt.

Die vorläufige Zeitabstimmung berücksichtigt den zusätzlichen Lese- und
Rechenaufwand: Level 1 bis 3 haben je fünf Minuten, Level 4 sieben Minuten,
Level 5 zehn Minuten. Diese Werte sind eine Einschätzung anhand der Aufgaben;
Spielzeiten unabhängiger Testpersonen wurden noch nicht erhoben. Die Hinweise
sind optional, die mathematischen Bedingungen der Rätsel bleiben bestehen.

Die automatisierten Browser-Prüfungen durchlaufen alle fünf Levels und prüfen
zusätzlich alle 20 Dreierkombinationen der Notversorgung, Inventar nach Neuladen,
Level-Neustart, den endgültigen Ausgang und Layouts bis 320 Pixel Breite.
Antworten und Türöffnung nach Ablauf der Zeit werden sofort abgelehnt.

## 11.12


### Faruk – CEO & Frontend
- [ ] Product Launch vorbereiten. (Präsentation mit Idee, Team und Demo-Ablauf erstellen, Aufgaben für die Vorführung verteilen, Plakat aktualisieren)

### Kaito – CTO & Spiellogik
- [x] Vorführversion vorbereiten. (Startanleitung im README ergänzen, Server mit einem Befehl starten, Spiel auf einem anderen Laptop testen)

 ### Laurentiu – COO & Rätselentwicklung   
- [x] Rätsel für den Abschluss dokumentieren. (Rätsel und Lösungen aller Levels übersichtlich im README festhalten, Lösungsblatt für die Vorführung erstellen)

## Rätsel und Lösungen für die Vorführung

Stand 11.12.2026. Die Eingaben sind mit der aktuellen Lösungsprüfung und den
Glitch-Hinweisen im Code abgeglichen. Das druckbare
[Lösungsblatt](Loesungsblatt.pdf) enthält alle 15 Lösungen mit kurzen Erklärungen.

| Level | Objekt / Rätsel | Eingabe oder Auswahl | Herleitung |
|---|---|---|---|
| 1 | Schrank / Zahlenschloss | **2048** | Rot, Blau, Grün, Gelb ergeben im Glitch-Modus 2, 0, 4, 8. |
| 1 | Terminal / Geheimschrift | **★ → ▲ → ● → ◆ → ■ → ✚** | Die Symbole stehen für G, L, I, T, C, H. In dieser Reihenfolge anklicken. |
| 1 | Stromkasten / Energieschalter | **A AN, B AUS, C AN** | Zwei Schalter müssen an sein. B ist defekt. |
| 2 | Konsole / Verschobene Daten | **RESET** | UHVHW mit jedem Buchstaben drei Stellen im Alphabet zurück entschlüsseln. |
| 2 | Tresor / Datenfragmente | **6842** | C, A, D, B ablesen. Die zugehörigen Ziffern sind 6, 8, 4, 2. |
| 2 | Server / Sicherer Neustart | **nur B und D einschalten** | A und C sind beschädigt. B und D sind intakt. |
| 3 | Zugriffsterminal / Chipreihenfolge | **9 → 7 → 6 → 2 → 4** | 9 steht direkt links von 7, zwei Chips liegen zwischen 9 und 2, 4 steht rechts von 7 und 6, 6 liegt neben 2. |
| 3 | Datenpuffer / Bitfehler | **Position 6**, Nutzbits **1011** | Fehler in B und C, aber nicht A. Position 6 umdrehen ergibt 0110011. Positionen 3, 5, 6, 7 lesen. |
| 3 | Routenpult / Quarantäne | **S → B → C → D → Z** | Kosten 3+2+2+3=10. C wird besucht, nur D–Z ist instabil. Ab dem vorgegebenen S auf B, C, D, Z klicken. |
| 4 | Wartungsschacht / Zehnerräder | **7285** | Endstellungen A=2, B=5, C=7, D=8. In der Reihenfolge C, A, D, B lesen. Gibt die Zugangskarte. |
| 4 | Signalverstärker / XOR-Filter | **000100** | Maske 101101 um zwei Stellen nach links drehen ergibt 110110. XOR mit 110010 ergibt 000100. Nur das vierte Ausgabebit von links einschalten. |
| 4 | Kontrollraum / Prozessplan | Start C **5**, Start E **10**, Ende E **12** | A endet bei 3, B bei 5, C bei 9, D bei 10. E wartet auf C und D. Zugangskarte erforderlich. |
| 5 | Schlüsselkern / Vier Ziffern | **A=2, B=5, C=6, D=1** | Summen 7 und 7, Produkt A×C=12, B>D und A<C. Gibt den Ausstiegsschlüssel mit Wert 25. |
| 5 | Notversorgung / Modulauswahl | **B, C und D** | Leistung 10, Wärme 8, Signal 19. Gateway B ist dabei. Das ist die stärkste zulässige Dreiergruppe und gibt das Signalmodul mit Wert 19. |
| 5 | Ausstiegsprogramm / Reparatur | Anweisung **3×x+1**, Wert nach dem dritten Durchlauf **34** | Startwert 25+19=44. Sechs Durchläufe ergeben 44 → 22 → 11 → 34 → 17 → 52 → 26. Beide Gegenstände erforderlich. |

### Ablauf für die Demo

1. Für einen vollständigen Durchgang im Hauptmenü „Spiel starten“ wählen.
   Die Bestzeit zählt bei einem Start ab Level 1.
2. Ein Objekt öffnen und „Hinweise anzeigen“ aktivieren, um den Glitch-Modus
   zu demonstrieren. Danach die Lösung aus der Übersicht eingeben.
3. Nach drei gelösten Rätseln den Ausgang des jeweiligen Raums anklicken.
   Die Zeitlimits betragen für Level 1 bis 3 je 5 Minuten, für Level 4
   7 Minuten und für Level 5 10 Minuten.
4. In Level 4 zuerst den Wartungsschacht lösen. Die Zugangskarte ermöglicht
   den Kontrollraum. In Level 5 vor dem Ausstiegsprogramm Schlüsselkern und
   Notversorgung lösen. Die Gegenstände werden automatisch verwendet.
5. Nach dem letzten Ausgang den Abschlussbildschirm zeigen. Die Rangliste
   benötigt den laufenden Express-Server.

Bei einer kurzen Vorführung kann ein bereits freigeschaltetes Level über die
Levelauswahl gestartet werden. Dieser Einstieg zählt nicht als vollständiger
Bestzeit-Durchgang. Ein Level-Neustart setzt dessen Rätsel und Gegenstände
zurück. Denkanstösse bieten zusätzliche Hilfe bei den späteren Levels.
