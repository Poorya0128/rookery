// ROOKERY boot. Import order is deliberate (data -> engine -> fx/audio ->
// render -> flow -> shots) so the dossier outline reads in layer order.
import './data/cards.js';
import './data/campaign.js';
import './state/storage.js';
import './rules/clash.js';
import './rules/duel.js';
import './ai/hint.js';
import './fx/effects.js';
import './audio/sound.js';
import { drawTableScreen } from './render/board.js';
import { drawTitleScreen, drawVictoryScreen, drawDefeatScreen } from './render/screens.js';
import { drawModal } from './render/modals.js';
import { createApp, stepClash } from './flow/game-flow.js';
import { attachInput } from './flow/input.js';
import { applyShot } from './state/shots.js';

const canvas = document.getElementById('rookery-canvas');
canvas.width = 1280;
canvas.height = 800;
const app = createApp(canvas);
window.__ROOKERY_APP = app;

function draw() {
  const ctx = app.ctx;
  app.hitboxes.length = 0; // fresh hitboxes in paint order, every frame
  ctx.save();
  ctx.fillStyle = '#14231c';
  ctx.fillRect(0, 0, 1280, 800);
  if (app.screen === 'table') drawTableScreen(ctx, app);
  else if (app.screen === 'victory') drawVictoryScreen(ctx, app);
  else if (app.screen === 'defeat') drawDefeatScreen(ctx, app);
  else drawTitleScreen(ctx, app);
  if (app.modal) drawModal(ctx, app);
  const fx = app.fx;
  if (fx) {
    try {
      if (typeof fx.draw === 'function') fx.draw(ctx, app);
      else if (typeof fx.drawFx === 'function') fx.drawFx(ctx, fx, app);
      else if (typeof fx.render === 'function') fx.render(ctx, app);
    } catch { /* fx must never break a frame */ }
  }
  ctx.restore();
}

const params = new URLSearchParams(window.location.search);
if (params.has('shot')) {
  // Screenshot mode: build a real state, paint exactly one frame, signal ready.
  applyShot(app, params);
  draw();
  window.__ROOKERY_SHOT_READY = true;
} else {
  attachInput(canvas, app);
  let last = performance.now();
  const frame = (now) => {
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now;
    app.time += dt;
    if (app.clashSeq && !app.modal) stepClash(app, dt);
    if (app.fx && !app.modal) {
      try {
        if (typeof app.fx.update === 'function') app.fx.update(dt, app);
        else if (typeof app.fx.updateFx === 'function') app.fx.updateFx(app.fx, dt, app.settings);
      } catch { /* fx must never break a frame */ }
    }
    draw();
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
