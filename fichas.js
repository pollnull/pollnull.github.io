/* Fichas de OpenSesame, Micutre y NodeAssistant: se abren al tocar una tarjeta con data-tool. */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.body.insertAdjacentHTML('beforeend', '<dialog class="info" id="info" aria-labelledby="info-title"><button class="close" type="button" aria-label="Cerrar">×</button><div class="in"></div></dialog>');
  /* Fichas */
  const GH = 'https://github.com/pollnull/';
  const INFO = {
    opensesame: {
      emoji: '🔒', name: 'OpenSesame', repo: 'OpenSesame',
      what: 'Una bóveda para tus archivos, protegida con contraseña.',
      where: 'Funciona en el navegador, Android, Windows y Linux.',
      items: ['Elegís un archivo y una contraseña, y queda encriptado en la bóveda.', 'Usa AES-256-GCM, con la clave derivada por Argon2id.', 'Puede ocultar el nombre del archivo.', 'Muestra fotos, videos y audio sin dejar copias en el disco.', 'Exporta a .sesame para abrirlo en otro dispositivo.', 'No pide cuentas ni internet: todo pasa en tu dispositivo.'],
      note: 'Es un proyecto de aprendizaje y su cifrado no fue auditado. No lo uses como única protección de datos importantes.',
      pri: ['Probar en el navegador', 'opensesame.html'], sec: ['Descargar las apps', GH + 'OpenSesame/releases/latest'], code: GH + 'OpenSesame'
    },
    micutre: {
      emoji: '🎤', name: 'Micutre', repo: 'Micutre',
      what: 'Tu celular como micrófono para un parlante Bluetooth.',
      where: 'Funciona en Android.',
      items: ['Hablás al celular y se escucha al instante en el parlante.', 'Tiene efectos de voz: más aguda, más grave, eco y robot.', 'Acepta presets de efectos propios en JSON.', 'Trae un soundboard para tus audios: MP3, WAV, M4A, OGG, Opus y FLAC.', 'Está en español, inglés y chino simplificado.'],
      note: 'El Bluetooth suma algo de retraso, y por ahora no transmite con la pantalla apagada.',
      pri: ['Descargar el APK', GH + 'Micutre/releases/latest'], code: GH + 'Micutre'
    },
    nodeassistant: {
      emoji: '🤖', name: 'NodeAssistant', repo: 'NodeAssistant',
      what: 'Un asistente de voz: apretás Ctrl + Alt + N, le hablás y te contesta.',
      where: 'Funciona en Windows.',
      items: ['Abre apps, carpetas y juegos, busca en la web y maneja el volumen.', 'Guarda notas, tareas y tu diario en Obsidian.', 'Habla con voces locales (Piper, Kokoro) o en la nube (ElevenLabs).', 'Te manda un resumen del día por Telegram a las 20:00.', 'Tiene un modo privado en el que nada sale de tu PC.', 'Se configura con /setup, sin tocar código.'],
      note: 'Todo su código lo escribió una IA (Claude) y no tuvo una revisión de seguridad profesional.',
      pri: ['Descargar el instalador', GH + 'NodeAssistant/releases/latest'], code: GH + 'NodeAssistant'
    }
  };
  const dlg = document.getElementById('info');
  const box = dlg.querySelector('.in');

  /* Última versión y descargas, leídas de GitHub (se guardan una hora) */
  const REL = {};
  const rtf = new Intl.RelativeTimeFormat('es', { numeric: 'auto' });
  const ago = (iso) => { const s = (new Date(iso) - Date.now()) / 1000; for (const [k, v] of [['year', 31536e3], ['month', 2592e3], ['week', 604800], ['day', 86400], ['hour', 3600], ['minute', 60]]) if (Math.abs(s) >= v) return rtf.format(Math.round(s / v), k); return 'recién'; };
  const num = new Intl.NumberFormat('es-AR');
  const loadRel = (repo) => REL[repo] || (REL[repo] = (async () => {
    const KEY = 'gh:rel:' + repo;
    try { const c = JSON.parse(localStorage.getItem(KEY) || 'null'); if (c && Date.now() - c.t < 3600e3) return c.v; } catch (e) { /* sin caché */ }
    const r = await fetch(`https://api.github.com/repos/pollnull/${repo}/releases?per_page=100`, { headers: { Accept: 'application/vnd.github+json' } });
    if (!r.ok) throw new Error('GitHub ' + r.status);
    const all = (await r.json()).filter((x) => !x.draft);
    const latest = all.find((x) => !x.prerelease) || all[0];
    const v = latest ? { tag: latest.tag_name, date: latest.published_at, dl: all.reduce((n, x) => n + (x.assets || []).reduce((m, a) => m + (a.download_count || 0), 0), 0) } : null;
    try { localStorage.setItem(KEY, JSON.stringify({ t: Date.now(), v })); } catch (e) { /* sin caché */ }
    return v;
  })());
  const paintLive = (repo) => {
    const el = dlg.querySelector(`.live[data-repo="${repo}"]`); if (!el) return;
    el.textContent = 'Buscando la última versión…';
    loadRel(repo).then((v) => {
      if (!v) { el.remove(); return; }
      const dl = v.dl ? ` ${num.format(v.dl)} ${v.dl === 1 ? 'descarga' : 'descargas'} en total.` : '';
      el.textContent = `Versión ${v.tag}, publicada ${ago(v.date)}.${dl}`;
      el.classList.add('ok');
    }).catch(() => el.remove());
  };
  setTimeout(() => Object.values(INFO).forEach((d) => loadRel(d.repo).catch(() => {})), 3500);

  const esc = (s) => s.replace(/[&<>"]/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
  const ext = (u) => /^https?:/.test(u) ? ' target="_blank" rel="noopener"' : '';
  let opener = null;
  const open = (key, from) => {
    const d = INFO[key];
    opener = from;
    dlg.style.setProperty('--c', getComputedStyle(from).getPropertyValue('--c'));
    box.innerHTML =
      `<span class="big" aria-hidden="true">${d.emoji}</span>
       <h2 id="info-title">${esc(d.name)}</h2>
       <p class="what">${esc(d.what)}</p>
       <p class="where">${esc(d.where)}</p>
       <p class="live" data-repo="${d.repo}"></p>
       <ul>${d.items.map((t, i) => `<li style="animation-delay:${0.1 + i * 0.05}s">${esc(t)}</li>`).join('')}</ul>
       <p class="note">${esc(d.note)}</p>
       <div class="acts">
         <a class="pri" href="${d.pri[1]}"${ext(d.pri[1])}>${esc(d.pri[0])}</a>
         ${d.sec ? `<a class="sec" href="${d.sec[1]}"${ext(d.sec[1])}>${esc(d.sec[0])}</a>` : ''}
         <a class="sec" href="${d.code}" target="_blank" rel="noopener">Ver el código</a>
       </div>`;
    dlg.showModal();
    paintLive(d.repo);
  };
  const close = () => {
    if (!dlg.open) return;
    if (reduce) { dlg.close(); return; }
    dlg.classList.add('closing');
    setTimeout(() => { dlg.classList.remove('closing'); dlg.close(); }, 250);
  };
  dlg.addEventListener('close', () => { if (opener) opener.focus(); });
  dlg.addEventListener('cancel', (e) => { e.preventDefault(); close(); });
  dlg.querySelector('.close').addEventListener('click', close);
  dlg.addEventListener('click', (e) => { if (e.target === dlg) close(); });
  const NOTES = { opensesame: 523.25, micutre: 392.0, nodeassistant: 659.25 };
  document.querySelectorAll('a[data-tool]').forEach((a) => a.addEventListener('pointerenter', () => window.PollSound && PollSound.note(NOTES[a.dataset.tool])));
  document.querySelectorAll('a[data-tool]').forEach((a) => a.addEventListener('click', (e) => {
    if (typeof dlg.showModal !== 'function') return;   // sin soporte: el enlace funciona normal
    e.preventDefault(); open(a.dataset.tool, a);
  }));
})();
