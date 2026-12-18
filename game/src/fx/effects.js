// ROOKERY FX: sparks, clash beams, floating numbers, damped shake.
// Purpose-built only: impact feedback + score change. No ambient glow.
const MAX = 140;
const clamp01 = (v) => Math.max(0, Math.min(1, v));

export function createFx(opts = {}) {
  const reduced = !!opts.reducedMotion;
  const fx = {
    particles: [], beams: [], floaters: [],
    shake: 0, shakeX: 0, shakeY: 0, time: 0, reducedMotion: reduced,

    burst(x, y, color = '#F2C14E', n = 14) {
      if (!Number.isFinite(x) || !Number.isFinite(y)) { x = 640; y = 400; }
      const count = reduced ? Math.floor(n / 4) : n;
      for (let i = 0; i < count; i++) {
        if (fx.particles.length >= MAX) fx.particles.shift();
        const a = (i / Math.max(1, count)) * Math.PI * 2 + Math.random() * 0.5;
        const sp = 60 + Math.random() * 190;
        fx.particles.push({
          x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40,
          life: 0, ttl: 0.45 + Math.random() * 0.4,
          size: 2.5 + Math.random() * 4, color, rot: Math.random() * Math.PI,
        });
      }
    },

    beam(x1, y1, x2, y2, color = '#F2C14E') {
      fx.beams.push({ x1, y1, x2, y2, color, life: 0, ttl: reduced ? 0.18 : 0.42 });
      fx.burst(x2, y2, color, 16);
    },

    floater(x, y, text, color = '#FF5768') {
      fx.floaters.push({ x, y, text: String(text), color, life: 0, ttl: 0.95 });
    },

    addShake(n = 6) { if (!reduced) fx.shake = Math.max(fx.shake, Math.min(11, n)); },

    // flow-facing choreography hooks (positions match board geometry)
    spawnDealArcs() { fx.burst(953, 736, '#F2C14E', 10); },
    spawnPlaySnap(app, source, idx, perch) {
      const px = 16 + (perch || 0) * 332 + 158;
      fx.beam(610, 640, px, 444, '#F2C14E');
    },
    spawnClashBeam(app, perch, res) {
      const px = 16 + (perch || 0) * 332 + 158;
      const hurtRival = !res || res.winner !== 'rival';
      fx.beam(px, 325, hurtRival ? 284 : 238, hurtRival ? 56 : 634,
        hurtRival ? '#F2C14E' : '#FF5768');
      fx.addShake(7);
    },
    initVictoryParticles() {
      for (let i = 0; i < 5; i++) fx.burst(240 + i * 200, 180 + (i % 2) * 90,
        ['#F2C14E', '#E03B4E', '#20A86B', '#2D86EB', '#FFF9EC'][i], 18);
    },
    initDefeatParticles() { fx.burst(640, 118, '#FF5768', 22); fx.addShake(5); },

    clear() { fx.particles.length = 0; fx.beams.length = 0; fx.floaters.length = 0; fx.shake = 0; fx.shakeX = 0; fx.shakeY = 0; },

    update(dt) {
      if (!(dt > 0)) dt = 0.016;
      if (dt > 0.5) dt /= 1000;              // tolerate ms callers
      dt = Math.min(dt, 0.05);
      fx.time += dt;
      for (let i = fx.particles.length - 1; i >= 0; i--) {
        const p = fx.particles[i]; p.life += dt;
        if (p.life >= p.ttl) { fx.particles.splice(i, 1); continue; }
        p.vy += 340 * dt; p.vx *= (1 - 2.2 * dt);
        p.x += p.vx * dt; p.y += p.vy * dt; p.rot += dt * 7;
      }
      for (let i = fx.beams.length - 1; i >= 0; i--) {
        fx.beams[i].life += dt;
        if (fx.beams[i].life >= fx.beams[i].ttl) fx.beams.splice(i, 1);
      }
      for (let i = fx.floaters.length - 1; i >= 0; i--) {
        const f = fx.floaters[i]; f.life += dt; f.y -= 46 * dt;
        if (f.life >= f.ttl) fx.floaters.splice(i, 1);
      }
      if (fx.shake > 0.05) {
        fx.shake *= Math.exp(-dt * 11);
        fx.shakeX = fx.shake * Math.sin(fx.time * 78);
        fx.shakeY = fx.shake * 0.62 * Math.cos(fx.time * 91);
      } else { fx.shake = 0; fx.shakeX = 0; fx.shakeY = 0; }
    },

    draw(ctx) {
      ctx.save(); ctx.lineCap = 'round';
      for (const b of fx.beams) {
        const t = clamp01(b.life / b.ttl), a = Math.sin(Math.PI * Math.min(1, t * 1.15));
        ctx.globalAlpha = 0.32 * a; ctx.strokeStyle = b.color; ctx.lineWidth = 20;
        ctx.beginPath(); ctx.moveTo(b.x1, b.y1); ctx.lineTo(b.x2, b.y2); ctx.stroke();
        ctx.globalAlpha = 0.9 * a; ctx.lineWidth = 7;
        ctx.beginPath(); ctx.moveTo(b.x1, b.y1); ctx.lineTo(b.x2, b.y2); ctx.stroke();
        ctx.globalAlpha = a; ctx.strokeStyle = '#FFF9EC'; ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.moveTo(b.x1, b.y1); ctx.lineTo(b.x2, b.y2); ctx.stroke();
        // impact star at target
        ctx.fillStyle = b.color;
        ctx.beginPath(); ctx.arc(b.x2, b.y2, 9 + 15 * t, 0, Math.PI * 2);
        ctx.globalAlpha = 0.35 * (1 - t); ctx.fill();
      }
      for (const p of fx.particles) {
        const t = clamp01(p.life / p.ttl);
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
        ctx.globalAlpha = 1 - t; ctx.fillStyle = p.color;
        const s = p.size * (1 - t * 0.45);
        ctx.beginPath(); // diamond spark, matches brass inlay motif
        ctx.moveTo(0, -s); ctx.lineTo(s * 0.62, 0); ctx.lineTo(0, s); ctx.lineTo(-s * 0.62, 0);
        ctx.closePath(); ctx.fill(); ctx.restore();
      }
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      for (const f of fx.floaters) {
        const t = clamp01(f.life / f.ttl);
        const pop = t < 0.16 ? 0.7 + (t / 0.16) * 0.42 : 1.12 - Math.min(0.12, (t - 0.16) * 0.2);
        ctx.save(); ctx.translate(f.x, f.y); ctx.scale(pop, pop);
        ctx.globalAlpha = t > 0.72 ? 1 - (t - 0.72) / 0.28 : 1;
        ctx.font = "800 30px 'Trebuchet MS','Segoe UI',sans-serif";
        ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(10,14,12,0.9)'; ctx.lineJoin = 'round';
        ctx.strokeText(f.text, 0, 0);
        ctx.fillStyle = f.color; ctx.fillText(f.text, 0, 0);
        ctx.restore();
      }
      ctx.restore();
    },
  };
  return fx;
}
export default createFx;
