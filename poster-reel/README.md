# Poster-Reel-Vorlage

9:16, Papier-Collage in Schwarz-Weiss, eine Akzentfarbe (Gold-Kreis), harter Schnitt pro Beat.

Austauschen kannst du nur:
- **Wörter:** `runs` in der Config (`["Je","thin"],["der","bold"]`)
- **Bilder:** freigestellte PNGs in `assets/` (rembg), Pfad in `src`
- **Audio:** `audio` in der Config (WAV/MP3); `bpm` und `length` (Schläge pro Poster) anpassen
- **Farbe:** `gold`

Rendern (Cloud: Playwright ist installiert, kein npm install):
`NODE_PATH=$(npm root -g) node poster-reel/render.mjs poster-reel/aslan.json out.mp4`
Nur Standbilder: `... out --stills=1.5,5.5`

Beat selber machen: `python3 poster-reel/tools/beat.py 120 12 audio/beat.wav`
Freistellen: `pip install "rembg[cpu]"`, dann `rembg i in.jpg out.png`. Funktioniert bei Köpfen, **nicht** bei unscharfen Nahaufnahmen von Werkzeug (schneidet Hände/Fragmente) – dort Papier-Ausschnitt mit gerissenem Rand nehmen.
Schrift Cabinet Grotesk wird beim Rendern von Fontshare geladen (nicht im Repo, Lizenz).
Aslan-Bilder: Erlaubnis des Ladens nötig, bevor etwas veröffentlicht wird.
