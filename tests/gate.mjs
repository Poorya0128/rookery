// ROOKERY sealed gate (guide 10.2): verifies a built hand-in directory
// against the grader caps and CSP rules before any upload.
// Usage: node tests/gate.mjs [outDir]   (default /tmp/out1)
import { createHash } from 'node:crypto';
import { existsSync, lstatSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const out = process.argv[2] || '/tmp/out1';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
let failures = 0;
const ok = (cond, label) => { console.log(`${cond ? 'PASS' : 'FAIL'}  ${label}`); if (!cond) failures++; };
const FORBIDDEN = /https?:\/\/|\/\/cdn|\beval\s*\(|new\s+Function\s*\(|document\.cookie|serviceWorker|data:text\/javascript/i;
const TEXT = /\.(html|js|mjs|css|json|glsl|vert|frag|wgsl)$/i;

function walk(dir, rel = '', acc = []) {
  for (const name of readdirSync(dir).sort()) {
    const path = join(dir, name), r = rel ? rel + '/' + name : name;
    const st = lstatSync(path);
    acc.push({ rel: r, path, st });
    if (st.isDirectory()) walk(path, r, acc);
  }
  return acc;
}
function jpegDims(buf) {
  if (buf[0] !== 0xff || buf[1] !== 0xd8 || buf[2] !== 0xff) return null;
  let i = 2;
  while (i + 9 < buf.length) {
    if (buf[i] !== 0xff) { i++; continue; }
    const m = buf[i + 1];
    if (m === 0xc0 || m === 0xc2) return { h: buf.readUInt16BE(i + 5), w: buf.readUInt16BE(i + 7) };
    i += 2 + buf.readUInt16BE(i + 2);
  }
  return null;
}

const gameDir = join(out, 'game');
ok(existsSync(gameDir), `game/ exists in ${out}`);
if (existsSync(gameDir)) {
  const entries = walk(gameDir);
  const files = entries.filter((e) => e.st.isFile());
  const bytes = files.reduce((s, e) => s + e.st.size, 0);
  ok(entries.length <= 993, `game/ entries ${entries.length} <= 993`);
  ok(bytes <= 48 * 1024 * 1024, `game/ bytes ${bytes} <= 48 MiB`);
  ok(entries.every((e) => Buffer.byteLength(e.rel) <= 240), 'every game/ path <= 240 bytes');
  ok(entries.every((e) => !e.st.isSymbolicLink()), 'zero symlinks in game/');
  const index = files.find((e) => e.rel === 'index.html');
  ok(!!index && index.st.size <= 1024 * 1024, `game/index.html present, ${index?.st.size ?? 0} B <= 1 MiB`);
  let clean = true;
  for (const f of files.filter((e) => TEXT.test(e.rel))) {
    if (FORBIDDEN.test(readFileSync(f.path, 'utf8'))) { clean = false; console.log(`  forbidden pattern in game/${f.rel}`); }
  }
  ok(clean, 'zero forbidden patterns (external URLs, eval, Function, cookie, serviceWorker)');
  console.log('  game files:', files.map((f) => f.rel).join(', '));
}
const shotsDir = join(out, 'screenshots');
const shots = existsSync(shotsDir) ? readdirSync(shotsDir).filter((n) => !n.startsWith('.')).sort() : [];
ok(shots.length === 4, `screenshots/ holds 4 images (found ${shots.length}: ${shots.join(', ')})`);
for (const name of shots) {
  const buf = readFileSync(join(shotsDir, name));
  const d = jpegDims(buf);
  ok(!!d && d.w === 1280 && d.h === 800 && buf.length <= 262144,
    `screenshots/${name} JPEG ${d ? d.w + 'x' + d.h : 'bad magic'}, ${buf.length} B <= 262144`);
}
const dossierPath = join(out, 'dossier.json');
ok(existsSync(dossierPath), 'dossier.json exists');
if (existsSync(dossierPath)) {
  const buf = readFileSync(dossierPath);
  ok(buf.length <= 1572864, `dossier.json ${buf.length} B <= 1572864`);
  ok(!buf.includes('left out'), 'dossier.json has zero "left out" truncation');
}
const vendor = join(root, 'vendor', 'makefun-game.ts');
if (existsSync(vendor)) {
  const sha = createHash('sha256').update(readFileSync(vendor)).digest('hex');
  ok(sha === 'dc67187521b24025ff952f8c231485a6eb92d6d71d29edd2a08154ffb4376129', `vendor/makefun-game.ts sha256 ${sha.slice(0, 12)}... unchanged`);
}
console.log(failures ? `\nGATE FAIL (${failures})` : '\nGATE PASS');
process.exitCode = failures ? 1 : 0;
