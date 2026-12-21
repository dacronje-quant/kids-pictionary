/* Confetti, flying stars and little sparkles. All of it respects the animation switch. */
(function () {
  const MOTION_KEY = 'doodle_party_motion_v1';
  const COLORS = ['#FF5D7A', '#FFD23E', '#35CB92', '#4FC3F7', '#9F7BF2', '#FF9142'];
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let motion = null;
  try { motion = localStorage.getItem(MOTION_KEY); } catch (e) {}

  let bits = [];
  let frame = null;

  function star(ctx, r) {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5;
      const d = i % 2 ? r * 0.48 : r;
      ctx.lineTo(Math.cos(a) * d, Math.sin(a) * d);
    }
    ctx.closePath();
    ctx.fill();
  }

  const FX = {
    get motion() { return motion === null ? !reduced.matches : motion === '1'; },
    setMotion(on) {
      motion = on ? '1' : '0';
      try { localStorage.setItem(MOTION_KEY, motion); } catch (e) {}
      if (!on) FX.clear();
      FX.apply();
    },
    apply() { document.body.classList.toggle('calm', !FX.motion); },

    clear() {
      bits = [];
      cancelAnimationFrame(frame);
      frame = null;
      const c = document.getElementById('confetti');
      c.getContext('2d').clearRect(0, 0, c.width, c.height);
      document.getElementById('fx').replaceChildren();
    },

    confetti(big = false) {
      if (!FX.motion) return;
      const canvas = document.getElementById('confetti');
      const ctx = canvas.getContext('2d');
      const w = canvas.width = window.innerWidth;
      const h = canvas.height = window.innerHeight;
      const count = big ? 150 : 90;
      for (let i = 0; i < count; i++) {
        const fromLeft = i % 2 === 0;
        // Two party poppers, one in each bottom corner.
        const angle = (fromLeft ? -1 : -2.14) + (Math.random() - 0.5) * 0.75;
        const speed = h * (0.016 + Math.random() * 0.016);
        bits.push({
          x: fromLeft ? -10 : w + 10, y: h * 0.86, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
          size: 7 + Math.random() * 9, color: COLORS[i % COLORS.length], kind: i % 4,
          turn: Math.random() * 6, spin: (Math.random() - 0.5) * 0.25, life: 170 + Math.random() * 80,
          wait: big ? Math.floor(i / 50) * 26 : 0
        });
      }
      if (frame) return;
      let before = performance.now();
      const step = (now) => {
        const dt = Math.min(3, (now - before) / 16.7); // Same speed at 60 and 120 Hz.
        before = now;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        bits = bits.filter((b) => b.life > 0 && b.y < h + 40);
        for (const b of bits) {
          if ((b.wait -= dt) > 0) continue;
          b.vy += 0.24 * dt;
          const drag = Math.pow(0.978, dt);
          b.vx *= drag;
          b.vy *= drag;
          b.x += b.vx * dt;
          b.y += b.vy * dt;
          b.turn += b.spin * dt;
          b.life -= dt;
          ctx.save();
          ctx.globalAlpha = Math.min(1, b.life / 40);
          ctx.translate(b.x, b.y);
          ctx.rotate(b.turn);
          ctx.fillStyle = b.color;
          if (b.kind === 0) star(ctx, b.size);
          else if (b.kind === 1) { ctx.beginPath(); ctx.arc(0, 0, b.size * 0.5, 0, 7); ctx.fill(); }
          else { ctx.scale(1, Math.cos(b.turn * 2)); ctx.fillRect(-b.size / 2, -b.size / 3, b.size, b.size * 0.66); }
          ctx.restore();
        }
        if (bits.length) frame = requestAnimationFrame(step);
        else { frame = null; ctx.clearRect(0, 0, canvas.width, canvas.height); }
      };
      frame = requestAnimationFrame(step);
    },

    sparkle(x, y, color = '#FFD23E') {
      if (!FX.motion) return;
      const layer = document.getElementById('fx');
      for (let i = 0; i < 8; i++) {
        const dot = document.createElement('i');
        dot.className = 'spark-dot';
        dot.style.cssText = `left:${x}px;top:${y}px;background:${i % 2 ? '#FFF' : color}`;
        layer.appendChild(dot);
        const a = i * Math.PI / 4;
        dot.animate([
          { transform: 'translate(-50%,-50%) scale(1)', opacity: 1 },
          { transform: `translate(calc(-50% + ${Math.cos(a) * 58}px), calc(-50% + ${Math.sin(a) * 58}px)) scale(.2)`, opacity: 0 }
        ], { duration: 520, easing: 'cubic-bezier(.2,.8,.4,1)' }).onfinish = () => dot.remove();
      }
    },

    /* Send a gold star in an arc from one element to another. Resolves on landing. */
    flyStar(from, to, delay = 0) {
      if (!FX.motion) return Promise.resolve();
      const a = from.getBoundingClientRect();
      const b = to.getBoundingClientRect();
      const x0 = a.left + a.width / 2, y0 = a.top + a.height / 2;
      const x1 = b.left + b.width / 2, y1 = b.top + b.height / 2;
      const peak = Math.min(y0, y1) - window.innerHeight * 0.24;
      const el = document.createElement('div');
      el.className = 'fly-star';
      el.innerHTML = '<svg viewBox="0 0 52 52"><use href="#i-star"/></svg>';
      document.getElementById('fx').appendChild(el);
      const frames = Array.from({ length: 19 }, (_, i) => {
        const t = i / 18, u = 1 - t;
        const x = u * u * x0 + 2 * u * t * (x0 + x1) / 2 + t * t * x1;
        const y = u * u * y0 + 2 * u * t * peak + t * t * y1;
        const s = t < 0.35 ? 0.3 + t * 4 : 1.7 - (t - 0.35) * 1.4;
        return { transform: `translate(${x}px,${y}px) translate(-50%,-50%) scale(${s}) rotate(${t * 540}deg)` };
      });
      const flight = el.animate(frames, { duration: 1050, delay, easing: 'cubic-bezier(.45,.05,.55,.95)', fill: 'both' });
      return flight.finished.catch(() => {}).then(() => {
        if (!el.isConnected) return;
        el.remove();
        FX.sparkle(x1, y1);
      });
    }
  };
  window.FX = FX;
})();
