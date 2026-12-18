# Lizenzen aslan-v2 (Stand 17. Dezember 2026, keine Rechtsberatung)

| Baustein | Lizenz | Im Repo? |
|---|---|---|
| GSAP 3.15.1, ScrollTrigger | GSAP Standard "No Charge" License, wie in `../aslan-barbershop/` | ja, `vendor/` |
| Lenis 1.3.30 | MIT (`vendor/LICENSE-lenis.txt`) | ja |
| three.js r171 mit RoomEnvironment, RoundedBoxGeometry, GLTFLoader, BufferGeometryUtils | MIT (`vendor/LICENSE-three.txt`) | ja |
| Cabinet Grotesk (Titel), Satoshi (Text) | ITF Free Font License 2.0: nicht verändern, nicht weitergeben, nicht ins Repo | nein, Fontshare-API |
| HDRI «Venice Sunset» (Poly Haven, über das three.js-Repo), nur zum Rendern der Spiegelung | CC0 | ja, `tools/venice_sunset_1k.hdr` |
| RGBELoader (three.js r171, nur im Render-Werkzeug) | MIT | ja, `tools/` |
| Fotos, Clips, Logo aus dem Instagram-Profil barbershop_aslan | Rechte bei Aslan bzw. dem Filmer, nur interne Demo, vor Veröffentlichung Erlaubnis holen | ja, `media/` |
| Alte Unsplash-Platzhalter `img/` | Unsplash-Lizenz, nicht mehr in der Seite benutzt | ja |
| Löwenmodell `models/loewe.glb` «Seated Lion» von Rigsters (https://skfb.ly/69Ksx, Original https://sketchfab.com/3d-models/seated-lion-e7e957b26c4b480ab2daf47fe93beede) | CC BY 4.0: kommerziell erlaubt, Namensnennung Pflicht (steht im Footer). Wir haben es komprimiert (Meshopt, WebP), mit warmer Bronze-Tönung und dunkler Patina vorgerendert (Bildfolge `media/loewe/`, erzeugt mit `tools/render-lion.js`). Das ist im Footer angegeben. | ja, 2 MB |
| Meshopt-Decoder (meshoptimizer 0.18, `vendor/meshopt_decoder.module.js`) | MIT | ja |

Für die echte Kundenseite: Schriften selbst hosten (Originaldateien von Fontshare, auf dem Server des Kunden), Fotos und Video durch Material von Aslan ersetzen, Datenschutz wegen Fontshare-API beachten.
