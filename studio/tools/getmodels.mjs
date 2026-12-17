// Lädt zwei Beispiel-Figuren (Mixamo-Skelett, .glb) aus dem three.js-Repo nach engine/models/.
//   node studio/tools/getmodels.mjs
// Benutzen: in out/<kunde>/overrides.json  { "scene": { "figures": "glb" } }  und neu bauen.
// Lizenz: die Modelle stammen von Mixamo (Adobe). Für eigene Projekte lieber eigene Figuren von mixamo.com laden
// (kostenlos mit Adobe-Konto) und als .glb in engine/models/ legen; die Liste steht in scene.models.
import path from 'node:path';
import { ENGINE, fetchFile, log } from '../departments/lib.mjs';

const BASE = 'https://raw.githubusercontent.com/mrdoob/three.js/r170/examples/models/gltf';
for (const [src, dst] of [['Michelle.glb', 'michelle.glb'], ['Xbot.glb', 'xbot.glb']]) {
  const f = fetchFile(`${BASE}/${src}`, path.join(ENGINE, 'models', dst), 120);
  log('Studio', `Geladen: ${path.relative(process.cwd(), f)}`);
}
log('Studio', 'Hinweis: Mixamo-Lizenz prüfen, bevor Kunden-Seiten mit diesen Modellen öffentlich online gehen. Die Dateien sind in .gitignore und kommen nicht ins Repo.');
