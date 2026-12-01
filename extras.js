/* Compartido por todas las páginas: modo sin conexión, sonido opcional y el secreto. */
(() => {
  const root = document.documentElement;
  const store = {
    get: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* sin almacenamiento */ } }
  };

  /* Modo sin conexión: guarda el sitio en el dispositivo */
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
  }

  /* Sonido, apagado hasta que la persona lo active */
  let on = store.get('sonido') === '1';
  let ctx = null;
  const audio = () => {
    if (!ctx) { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null; ctx = new AC(); }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  };
  const ready = () => on && ctx && ctx.state === 'running';
  const out = (c, peak, attack, release) => {
    const g = c.createGain(), t = c.currentTime;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + attack + release);
    g.connect(c.destination);
    return g;
  };
  const Sound = {
    /* Acorde suave, para cuando se tocan los dedos */
    chord() {
      if (!ready()) return;
      const c = ctx, t = c.currentTime, g = out(c, 0.14, 0.06, 4.4);
      [261.63, 329.63, 392.0, 523.25, 783.99].forEach((f, i) => {
        const o = c.createOscillator(), v = c.createGain();
        o.type = i === 4 ? 'triangle' : 'sine'; o.frequency.value = f; o.detune.value = (i % 2 ? 4 : -4);
        v.gain.value = [0.5, 0.35, 0.3, 0.22, 0.08][i];
        o.connect(v); v.connect(g); o.start(t + i * 0.07); o.stop(t + 4.6);
      });
    },
    /* Zumbido grave, para los ojos de Lucifer */
    drone(strength = 1) {
      if (!ready()) return;
      const c = ctx, t = c.currentTime, g = out(c, 0.16 * strength, 0.25, 1.6);
      const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(180, t); lp.frequency.linearRampToValueAtTime(520, t + 0.4); lp.frequency.linearRampToValueAtTime(160, t + 1.8);
      lp.connect(g);
      [55, 55.6, 82.4].forEach((f) => { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.connect(lp); o.start(t); o.stop(t + 2); });
    },
    /* Nota corta, para pasar por las cajas */
    note(f) {
      if (!ready()) return;
      const c = ctx, t = c.currentTime, g = out(c, 0.05, 0.01, 0.7);
      const o = c.createOscillator(); o.type = 'sine'; o.frequency.value = f; o.connect(g); o.start(t); o.stop(t + 0.8);
    }
  };
  window.PollSound = Sound;

  const btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'snd';
  btn.innerHTML = '<span class="bars" aria-hidden="true"><i></i><i></i><i></i></span><span class="txt"></span>';
  const paint = () => {
    btn.setAttribute('aria-pressed', String(on));
    const T = { en: ['Sound on', 'Turn on sound', 'Turn off sound'], pt: ['Som ativado', 'Ativar som', 'Desativar som'], zh: ['声音已开启', '开启声音', '关闭声音'], ru: ['Звук включён', 'Включить звук', 'Выключить звук'] }[(window.PollLang && PollLang.lang) || 'es'] || ['Sonido activado', 'Activar sonido', 'Desactivar sonido'];
    btn.querySelector('.txt').textContent = on ? T[0] : T[1];
    btn.setAttribute('aria-label', on ? T[2] : T[1]);
  };
  btn.addEventListener('click', () => {
    on = !on; store.set('sonido', on ? '1' : '0'); paint();
    if (on) { audio(); setTimeout(() => Sound.chord(), 60); }
  });
  paint();
  document.body.appendChild(btn);
  // El navegador solo deja sonar después de un toque: si ya estaba activado, despierta el audio con el primero.
  const wake = () => { if (on) audio(); removeEventListener('pointerdown', wake); removeEventListener('keydown', wake); };
  addEventListener('pointerdown', wake); addEventListener('keydown', wake);

  /* El secreto: escribir "lucifer", o tocar seis veces seguidas lo que tenga data-secret */
  let busy = false;
  const infernal = () => {
    if (busy) return; busy = true;
    root.classList.add('infernal'); Sound.drone(1.4);
    setTimeout(() => { root.classList.remove('infernal'); busy = false; }, 4600);
  };
  window.PollInfernal = infernal;
  let typed = '';
  addEventListener('keydown', (e) => {
    if (!e.key || e.key.length !== 1 || e.target.closest('input, textarea')) return;
    typed = (typed + e.key.toLowerCase()).slice(-7);
    if (typed === 'lucifer') { typed = ''; infernal(); }
  });
  let taps = [], lastEl = null;
  addEventListener('pointerdown', (e) => {
    const el = e.target.closest && e.target.closest('[data-secret]');
    if (!el) { taps = []; return; }
    const now = Date.now();
    if (el !== lastEl) taps = []; lastEl = el;
    taps = taps.filter((t) => now - t < 2500); taps.push(now);
    if (taps.length >= 6) { taps = []; infernal(); }
  });
})();
