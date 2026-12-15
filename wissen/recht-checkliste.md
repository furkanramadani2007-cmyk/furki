# Rechts-Checkliste (damit du nicht in Schwierigkeiten kommst)

**Wichtig:** Das ist keine Rechtsberatung, sondern eine Sammlung der Punkte, die du klären solltest. Stand der Recherche: Dezember 2026. Bei Unsicherheit: Beratungsstelle für Selbständige, Treuhänder oder Anwalt fragen.

## 1. Claude Pro und geschäftliche Nutzung

- Claude Pro gehört zu den **Consumer-Bedingungen** (für Einzelpersonen). Die Recherche hat **nicht eindeutig** ergeben, ob und wie du Pro für Kundenarbeit nutzen darfst. In der EU-Fassung der Bedingungen überträgt Anthropic die Rechte an den Ergebnissen („Outputs“) an dich, solange du die Bedingungen einhältst; ob jede Fassung das gleich regelt, ist nicht bestätigt.
- Anthropics **Commercial Terms** (für API, Team, Enterprise) regeln Geschäftsnutzung klar: Der Kunde besitzt seine Outputs. Wenn du richtig Geld verdienst, ist ein Team-Plan oder die API der sichere Weg.
- **Aufgabe:** Lies die aktuellen Consumer-Bedingungen selbst durch (anthropic.com/legal/consumer-terms) und frage bei Unklarheit den Support. Teile dein Konto nicht und baue keinen Dienst, der Claude Pro für fremde Kunden im Hintergrund laufen lässt (dafür gibt es API/Team).
- Die fertige **Engine läuft ohne KI**: Was sie erzeugt, besteht aus deinem eigenen Code (siehe `studio/`), das ist rechtlich einfacher.

## 2. Bilder, Logos, Texte der Kunden

- Fotos und Logos auf einer Firmen-Website gehören der Firma oder dem Fotografen. **Ohne Zustimmung nicht öffentlich zeigen oder verwenden.**
- Unsere Demos sind **privat**, tragen den Vermerk „Designkonzept – kein offizieller Auftritt“ und werden nicht veröffentlicht, bis ein Auftrag da ist.
- Fremde Schriften, Musik, Videos nur mit passender Lizenz (siehe `gratis-werkzeuge.md`).
- Lemo-Opuscar-Stile (CC BY-NC) sind **nicht-kommerziell**: für bezahlte Kundenarbeit vorher bei LemoLab anfragen; unsere eigene Engine (`studio/`) ist davon unabhängig.

## 3. Werbe-E-Mails und Akquise (Schweiz)

- Nach Art. 3 Abs. 1 lit. o UWG handelt unlauter, wer **Massenwerbung** per Telekommunikation (z. B. E-Mail) verschickt, ohne vorher die Einwilligung einzuholen, den korrekten Absender anzugeben oder eine einfache Abmeldung zu bieten. Der Begriff „Massenwerbung“ wird weit verstanden. Ob **B2B-Kaltakquise** (Firma → Firma) ausgenommen ist, ist aus den gefundenen Quellen **nicht klar**.
- **Sicher:** persönlich vorbeigehen, anrufen (Eintrag im Telefonbuch beachten, Sterneintrag), Brief, oder jemanden, der **bereits angefragt** hat. Keine Massenmails.
- Wenn du doch schreibst: einzeln, persönlich, mit voller Absenderangabe und Abmeldehinweis. `studio/out/<kunde>/email.md` ist ein **Entwurf** – nichts wird automatisch versendet.

## 4. Pflichtangaben und Datenschutz auf Kundenseiten

- **Impressum:** Wer ist verantwortlich (Name, Adresse, Kontakt)? In der Schweiz verlangt das UWG bei Online-Angeboten klare Angaben zur Identität.
- **Datenschutzerklärung:** nötig, sobald Daten erhoben werden (Kontaktformular, Statistik, eingebettete Karten/Schriften von Drittanbietern). Das revidierte Schweizer Datenschutzgesetz gilt seit 2023.
- Die Engine-Seiten laden Google Fonts von Google; für Kunden besser Schriften selbst hosten (Aufgabe für spätere Version).

## 5. Dich selbst absichern

- **Selbständig anmelden:** In der Schweiz bei der Ausgleichskasse (AHV) melden, Einnahmen versteuern. Mehrwertsteuer wird bei höherem Umsatz relevant (Grenze beim Steueramt/ESTV prüfen).
- **Vertrag oder Auftragsbestätigung** mit Leistung, Preis, Frist, Rechten (wer besitzt was), Wartung und Kündigung. Auch kurz ist besser als keiner.
- **Rechnung** mit allen Pflichtangaben.
- Keine Versprechen wie „Platz 1 bei Google“ oder „doppelt so viele Kunden“.
- KI-Nutzung offen sagen, wenn der Kunde fragt; Fakten (Preise, Zeiten) immer mit dem Kunden prüfen.

## Quellen

- Anthropic: Consumer Terms of Service und Commercial Terms of Service (anthropic.com/legal)
- Schweizer UWG Art. 3 Abs. 1 lit. o und Erläuterungen (u. a. weka.ch, Universität Zürich Lehrmaterial)
