// Nutzung: node poster-reel/render.mjs <config.json> <ausgabe.mp4> [--stills=0.5,2.5,4.5]
// Nimmt jedes Bild mit Playwright auf und packt mit ffmpeg zu MP4 (mit Ton, wenn config.audio da ist).
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { readFile, writeFile } from 'node:fs/promises';
import { extname, join, resolve, dirname } from 'node:path';
const [cfgPath, out, ...flags] = process.argv.slice(2);
const stills = (flags.find(f => f.startsWith('--stills=')) || '').slice(9).split(',').filter(Boolean).map(Number);
const root = resolve(dirname(new URL(import.meta.url).pathname));
const cfgAbs = resolve(cfgPath), cfgDir = dirname(cfgAbs);
const mime = { '.html': 'text/html', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg' };
const srv = createServer(async (q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]);
  const f = u.startsWith('/cfg/') ? join(cfgDir, u.slice(5)) : join(root, u === '/' ? 'index.html' : u);
  try { r.setHeader('content-type', mime[extname(f)] || 'application/octet-stream'); r.end(await readFile(f)); } catch { r.statusCode = 404; r.end(); }
}).listen(0);
await new Promise(r => srv.on('listening', r));
const base = `http://127.0.0.1:${srv.address().port}`;
const browser = await chromium.launch();
const p = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
p.on('pageerror', e => console.log('Fehler:', e.message));
await p.goto(base + '/');
await p.evaluate(u => init(u), '/cfg/' + cfgAbs.split('/').pop());
const clip = { x: 0, y: 0, width: 1080, height: 1920 };
const dur = await p.evaluate(() => CFG.duration), fps = await p.evaluate(() => FPS);
if (stills.length) {
  for (const t of stills) { await p.evaluate(t => renderFrame(t), t); await p.screenshot({ path: `${out}-${t}.png`, clip }); }
} else {
  const audio = await p.evaluate(() => CFG.audio);
  const args = ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-'];
  if (audio) args.push('-i', join(cfgDir, audio));
  args.push('-c:v', 'libx264', '-preset', 'slow', '-crf', '16', '-pix_fmt', 'yuv420p', '-r', String(fps), '-t', String(dur));
  if (audio) args.push('-c:a', 'aac', '-b:a', '192k');
  args.push('-movflags', '+faststart', out);
  const ff = spawn('ffmpeg', args, { stdio: ['pipe', 'inherit', 'inherit'] });
  const N = Math.round(dur * fps);
  for (let i = 0; i < N; i++) {
    await p.evaluate(t => renderFrame(t), i / fps);
    const b = await p.screenshot({ type: 'jpeg', quality: 95, clip });
    if (!ff.stdin.write(b)) await new Promise(r => ff.stdin.once('drain', r));
  }
  ff.stdin.end(); await new Promise(r => ff.on('close', r));
}
await browser.close(); srv.close();
