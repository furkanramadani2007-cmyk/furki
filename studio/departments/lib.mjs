// Gemeinsame Helfer für alle Abteilungen.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

export const STUDIO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const ENGINE = path.join(STUDIO, 'engine');

const ROLE_COL = { CEO: 33, Scout: 36, Design: 35, Coder: 34, QA: 32, Marketing: 31, Studio: 37 };
export function log(role, msg) {
  const c = ROLE_COL[role] || 37;
  console.log(`\x1b[${c}m[${role.padEnd(9)}]\x1b[0m ${msg}`);
}
export const slugify = (s) => String(s).toLowerCase()
  .replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
  .replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 48) || 'kunde';
export const readJSON = (p, fb = null) => { try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch { return fb; } };
export const writeJSON = (p, v) => { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, JSON.stringify(v, null, 2)); };
export function projectDir(slug) { return path.join(STUDIO, 'out', slug); }

// HTTP über curl: nutzt automatisch Proxy-Einstellungen und läuft auf Mac, Linux und Windows
export function fetchText(url, timeout = 25) {
  return execFileSync('curl', ['-sSL', '--compressed', '-m', String(timeout), '-A', 'Mozilla/5.0 (StudioEngine)', url], { maxBuffer: 30 * 1024 * 1024 }).toString('utf8');
}
export function fetchFile(url, dest, timeout = 40) {
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  execFileSync('curl', ['-sSfL', '-m', String(timeout), '-A', 'Mozilla/5.0 (StudioEngine)', '-o', dest, url]);
  return dest;
}
export function which(cmd) {
  try { execFileSync(process.platform === 'win32' ? 'where' : 'which', [cmd], { stdio: 'ignore' }); return true; } catch { return false; }
}
export function deepMerge(a, b) {
  if (Array.isArray(b) || typeof b !== 'object' || b === null) return b === undefined ? a : b;
  const out = { ...(a || {}) };
  for (const [k, v] of Object.entries(b)) out[k] = deepMerge(a ? a[k] : undefined, v);
  return out;
}
export function copyDir(src, dst) {
  fs.mkdirSync(dst, { recursive: true });
  for (const e of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, e.name), d = path.join(dst, e.name);
    if (e.isDirectory()) copyDir(s, d); else fs.copyFileSync(s, d);
  }
}
