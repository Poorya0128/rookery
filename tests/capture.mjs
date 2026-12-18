// ROOKERY screenshot capture: 4 shots from shots.json at 1280x800, JPEG
// quality stepped 88 -> 82 -> 76 -> ... until each file is <= 240,000 bytes,
// plus a /tmp/contact.jpg contact sheet (768x640). Playwright if available,
// else system Chromium headless + Python PIL. Starts serve.ts if --url is down.
// Usage: node tests/capture.mjs [--url http://127.0.0.1:8080]
import { execFileSync, spawn } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const urlArg = args.indexOf('--url');
const base = (urlArg >= 0 ? args[urlArg + 1] : 'http://127.0.0.1:8080').replace(/\/$/, '');
const shots = JSON.parse(readFileSync(join(root, 'shots.json'), 'utf8'));
mkdirSync(join(root, 'screenshots'), { recursive: true });
const MAX = 240000, QUALITIES = [88, 82, 76, 70, 62, 54];

export function jpegDims(buf) {
  if (buf[0] !== 0xff || buf[1] !== 0xd8 || buf[2] !== 0xff) return null;
  let i = 2;
  while (i + 9 < buf.length) {
    if (buf[i] !== 0xff) { i++; continue; }
    const marker = buf[i + 1];
    if (marker === 0xc0 || marker === 0xc2) return { h: buf.readUInt16BE(i + 5), w: buf.readUInt16BE(i + 7) };
    i += 2 + buf.readUInt16BE(i + 2);
  }
  return null;
}
function check(name, buf) {
  const d = jpegDims(buf);
  if (!d || d.w !== 1280 || d.h !== 800) throw new Error(`${name}: not a 1280x800 JPEG (${d ? d.w + 'x' + d.h : 'bad magic'})`);
  if (buf.length > MAX) throw new Error(`${name}: ${buf.length} bytes > ${MAX}`);
  console.log(`[capture] ${name} 1280x800 ${buf.length} B SOF=OK`);
}
async function ensureServer() {
  try { const r = await fetch(base + '/'); if (r.ok) return null; } catch { /* start our own */ }
  const port = new URL(base).port || '8080';
  const child = spawn(process.execPath, [join(root, 'serve.ts'), '--port', port], { cwd: root, stdio: 'ignore' });
  for (let i = 0; i < 50; i++) {
    await new Promise((r) => setTimeout(r, 100));
    try { const r = await fetch(base + '/'); if (r.ok) return child; } catch { /* wait */ }
  }
  child.kill(); throw new Error(`server did not come up at ${base}`);
}
async function viaPlaywright() {
  const { chromium } = await import('playwright');
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 });
    const bufs = [];
    for (const shot of shots) {
      await page.goto(base + '/' + shot.query, { waitUntil: 'load' });
      await page.waitForFunction(() => window.__ROOKERY_SHOT_READY === true, null, { timeout: 15000 });
      let buf = null;
      for (const q of QUALITIES) {
        buf = await page.screenshot({ type: 'jpeg', quality: q });
        if (buf.length <= MAX) break;
      }
      check(shot.name, buf);
      writeFileSync(join(root, 'screenshots', shot.name), buf);
      bufs.push(buf);
    }
    // Contact sheet in the browser canvas: cover 768x480, three 256x160 below.
    const dataUrls = bufs.map((b) => 'data:image/jpeg;base64,' + b.toString('base64'));
    const sheet = await page.evaluate(async (urls) => {
      const imgs = await Promise.all(urls.map((u) => new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = u; })));
      const c = document.createElement('canvas'); c.width = 768; c.height = 640;
      const x = c.getContext('2d');
      x.drawImage(imgs[0], 0, 0, 768, 480);
      for (let i = 1; i < 4; i++) x.drawImage(imgs[i], (i - 1) * 256, 480, 256, 160);
      return c.toDataURL('image/jpeg', 0.86).split(',')[1];
    }, dataUrls);
    writeFileSync('/tmp/contact.jpg', Buffer.from(sheet, 'base64'));
    console.log('[capture] /tmp/contact.jpg written (768x640)');
  } finally { await browser.close(); }
}
function chromiumBin() {
  for (const name of [process.env.CHROME, 'chromium', 'chromium-browser', 'google-chrome', 'google-chrome-stable'].filter(Boolean)) {
    try { return execFileSync('which', [name], { encoding: 'utf8' }).trim(); } catch { /* next */ }
  }
  throw new Error('no playwright and no system chromium found');
}
function viaChromium() {
  const bin = chromiumBin();
  const pngs = [];
  for (const shot of shots) {
    const png = `/tmp/rookery-${shot.name}.png`;
    execFileSync(bin, ['--headless=new', '--no-sandbox', '--disable-gpu', '--window-size=1280,800',
      '--virtual-time-budget=5000', `--screenshot=${png}`, base + '/' + shot.query], { stdio: 'pipe' });
    pngs.push(png);
  }
  const py = `
import json, sys
from PIL import Image
shots = json.load(open(${JSON.stringify(join(root, 'shots.json'))}))
pngs = ${JSON.stringify(pngs)}
imgs = []
for shot, png in zip(shots, pngs):
    im = Image.open(png).convert('RGB')
    assert im.size == (1280, 800), (shot['name'], im.size)
    out = ${JSON.stringify(join(root, 'screenshots'))} + '/' + shot['name']
    for q in ${JSON.stringify(QUALITIES)}:
        im.save(out, quality=q)
        import os
        if os.path.getsize(out) <= ${MAX}: break
    print('[capture]', shot['name'], '1280x800', os.path.getsize(out), 'B')
    imgs.append(im)
sheet = Image.new('RGB', (768, 640))
sheet.paste(imgs[0].resize((768, 480)), (0, 0))
for i in range(1, 4):
    sheet.paste(imgs[i].resize((256, 160)), ((i - 1) * 256, 480))
sheet.save('/tmp/contact.jpg', quality=86)
print('[capture] /tmp/contact.jpg written (768x640)')`;
  execFileSync('python3', ['-c', py], { stdio: 'inherit' });
  for (const shot of shots) check(shot.name, readFileSync(join(root, 'screenshots', shot.name)));
}
const server = await ensureServer();
try {
  try { await viaPlaywright(); }
  catch (err) { console.log(`[capture] playwright unavailable (${err.message}); falling back to system chromium`); viaChromium(); }
} finally { server?.kill(); }
