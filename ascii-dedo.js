/* Al pasar el dedo sobre un dibujo en ASCII, las letras cercanas cambian y vuelven solas.
   Solo con el dedo: con mouse cada página tiene su propio efecto. */
window.PollAscii = {
  finger(art) {
    const NOISE = '@#%&8BWM*+=-:;!?<>[]{}01';
    const rows = [...art.querySelectorAll('.r')].map((r) => {
      let x = 0;
      return [...r.children].map((el) => { const o = { el, base: el.textContent, x0: x }; x += o.base.length; o.x1 = x; return o; });
    });
    if (!rows.length) return;
    const cols = Math.max(...rows.map((r) => (r.length ? r[r.length - 1].x1 : 0)));
    const dirty = new Map();
    let pend = null, raf = 0, sweep = 0;

    const restore = () => {
      const now = performance.now();
      for (const [s, until] of dirty) if (until <= now) { if (!s.el.classList.contains('glow')) s.el.textContent = s.base; dirty.delete(s); }
      if (!dirty.size) { clearInterval(sweep); sweep = 0; }
    };
    const paint = () => {
      raf = 0;
      if (!pend) return;
      const { x, y } = pend; pend = null;
      const b = art.getBoundingClientRect();
      const cw = b.width / cols, rh = b.height / rows.length;
      const R = Math.max(22, b.width * 0.09);              // radio en píxeles
      const c = (x - b.left) / cw, r = (y - b.top) / rh;
      const rc = R / cw, rr = R / rh;
      const now = performance.now();
      for (let i = Math.max(0, Math.floor(r - rr)); i <= Math.min(rows.length - 1, Math.ceil(r + rr)); i++) {
        const dy = (i + 0.5 - r) * rh;
        for (const s of rows[i]) {
          if (s.x1 < c - rc || s.x0 > c + rc || s.el.classList.contains('glow')) continue;
          let out = '';
          for (let k = 0; k < s.base.length; k++) {
            const d = Math.hypot((s.x0 + k + 0.5 - c) * cw, dy) / R;
            out += d < 1 && Math.random() < 1 - d * d ? NOISE[(Math.random() * NOISE.length) | 0] : s.base[k];
          }
          s.el.textContent = out;
          dirty.set(s, now + 260 + Math.random() * 260);
        }
      }
      if (!sweep) sweep = setInterval(restore, 70);
    };
    const touch = (e) => {
      const t = e.touches[0]; if (!t) return;
      pend = { x: t.clientX, y: t.clientY };
      if (!raf) raf = requestAnimationFrame(paint);
    };
    const host = art.closest('a, section, div') || art;
    host.addEventListener('touchstart', touch, { passive: true });
    host.addEventListener('touchmove', touch, { passive: true });
  }
};
