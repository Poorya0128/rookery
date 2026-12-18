// ROOKERY hand-in entrypoint (Node 22, standard library only).
// Deterministically copies game/ and screenshots/ (sorted, code-unit order,
// no timestamps) into MAKEFUN_OUTPUT_DIR or /output, then writes dossier.json
// via the unchanged kit library in vendor/makefun-game.ts.
// Local play: `node serve.ts`, then open the printed address.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};
const cmp = (a: string, b: string): number => (a < b ? -1 : a > b ? 1 : 0);

function copySorted(src: string, dst: string): number {
  fs.mkdirSync(dst, { recursive: true });
  let files = 0;
  for (const name of fs.readdirSync(src).sort(cmp)) {
    const from = path.join(src, name);
    const to = path.join(dst, name);
    const stat = fs.lstatSync(from);
    if (stat.isSymbolicLink()) throw new Error(`Symlink forbidden: ${from}`);
    if (stat.isDirectory()) files += copySorted(from, to);
    else if (stat.isFile()) { fs.copyFileSync(from, to); files++; }
  }
  return files;
}

fs.mkdirSync(outDir, { recursive: true });
const gameFiles = copySorted(path.join(here, 'game'), path.join(outDir, 'game'));
const shotFiles = copySorted(path.join(here, 'screenshots'), path.join(outDir, 'screenshots'));
try {
  const dossier = buildDossier(outDir, CAPS);
  fs.writeFileSync(path.join(outDir, 'dossier.json'), dossier, 'utf8');
  console.log(`ROOKERY hand-in complete: ${gameFiles} files in game/, ${shotFiles} screenshots, dossier.json is ${Buffer.byteLength(dossier, 'utf8')} bytes.`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  process.exitCode = 1;
}
