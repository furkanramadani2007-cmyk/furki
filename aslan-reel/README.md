# Aslan-Reel v2 (Designkonzept, nur intern)

«Taper. Fade. Nacken. Fertig.» 10 s, 1080x1920, 30 fps, mit leisem Maschinen-Summen, ohne Musik. Fertig: `aslan-reel-v2.mp4`.

- Ablauf: 4 Wörter à 1,8 s (letztes 2 s, Gold, langsamer Zoom), hart geschnitten, ein Wort pro Clip unten mittig über der Instagram-Leiste. 7,4–10 s Logo gold auf Schwarz, «Barbershop Aslan · Uster», 044 940 00 50.
- Material: Clips und Logo aus der Instagram-Aufnahme (`aslan-v2/media/`, PR 7), warmer Farblook wie die Website. Rechte bei Aslan bzw. Filmer, vor Veröffentlichung Erlaubnis holen. Logo ist aus dem Video freigestellt (rechts ein Stück abgeschnitten).
- Technik: `reel.html` zeichnet jedes Bild per `renderFrame(t)` auf ein Canvas, `render.cjs` (Playwright) macht daraus MP4 über ffmpeg. `build.sh` bereitet die Einzelbilder vor.
- Schrift: Cabinet Grotesk 800 (Fontshare, ITF Free Font License) nicht im Repo. Ton selbst erzeugt, keine Fremdlizenz.
- Stilidee (nur Technik, eigene Texte): Wort-für-Wort-Schnitt auf festem Takt, inspiriert von Prompt-Sammlungen «Videos aus Code» (siehe `wissen/werkzeugkasten.md`).
- Version 1 («Build the Floor»-Stapel) wurde verworfen: das Video wurde weggedrückt.
