---
name: start
description: Chef-Übersicht zum Sitzungsbeginn. Liest STATUS.md und wissen/werkzeugkasten.md und sagt in einfachen Worten, wo der Nutzer steht, was die nächsten 3 Schritte sind und was fehlt. Benutzen bei /start, "wo stehe ich", "was ist der Stand", "was mache ich als Nächstes".
---

# /start – Wo stehe ich?

1. Lies `STATUS.md` (Hauptordner) und `wissen/werkzeugkasten.md`. Sonst nichts lesen, keine Befehle ausführen.
2. Kurz prüfen, ob `STATUS.md` noch stimmt: `git branch -a` und `git log --oneline -3`. Wenn ein Branch inzwischen gemergt ist oder neue Arbeit dazukam, das in einem Satz erwähnen.
3. Antworte auf Deutsch, einfach, **höchstens 12 Zeilen**, genau in dieser Form:

```
Stand: <2–3 Sätze: Projekte, Kunden, was fertig ist>

Nächste 3 Schritte:
1. …
2. …
3. …

Es fehlt: <Kundenmaterial, Tools, Wissen – je ein kurzer Punkt>
```

4. Zum Schluss eine Frage: «Womit fangen wir an?»

Regeln:
- Keine Tabellen, keine langen Erklärungen, keine Fachwörter ohne Erklärung.
- Tools aus dem Werkzeugkasten nur nennen, wenn sie für die nächsten Schritte wichtig sind.
- Am Ende **jeder** Sitzung (nicht nur bei /start) `STATUS.md` aktualisieren: Datum, Tabelle, nächste 3 Schritte, was fehlt. Max. ein Bildschirm.
