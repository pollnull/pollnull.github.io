/* ImishTools: todo corre en el navegador. Ninguna imagen sale del dispositivo. */
(() => {
  const P = window.PollLang;
  const T = (key, es, vars) => { const s = P ? P.t(key, es) : es; return vars ? s.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m)) : s; };
  const LOC = (P && P.locale) || 'es-AR';
  const num = new Intl.NumberFormat(LOC, { maximumFractionDigits: 1 });
  const size = (b) => (b < 1024 * 1024 ? `${num.format(b / 1024)} KB` : `${num.format(b / 1024 / 1024)} MB`);
  const base = (name) => name.replace(/\.[^.]+$/, '') || 'imagen';
  const esc = (t) => String(t).replace(/[&<>"]/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
  const $ = (root, sel) => root.querySelector(sel);

  const save = (blob, name) => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name;
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  };
  const saveAll = async (items) => { for (const it of items) { save(it.blob, it.name); await new Promise((r) => setTimeout(r, 350)); } };

  /* ---------- Decodificar imágenes, HEIC incluido ---------- */
  const isHeic = (f) => /\.(heic|heif)$/i.test(f.name) || /hei[cf]/i.test(f.type);
  let heicLib = null;
  const loadHeic = () => heicLib || (heicLib = new Promise((res, rej) => {
    const s = document.createElement('script'); s.src = 'heic2any.min.js';
    s.onload = () => res(window.heic2any); s.onerror = () => { heicLib = null; rej(new Error('heic')); };
    document.head.append(s);
  }));
  const heicToJpeg = async (file, q = 0.92) => {
    const h = await loadHeic();
    const out = await h({ blob: file, toType: 'image/jpeg', quality: q });
    return Array.isArray(out) ? out[0] : out;
  };
  const decode = async (file) => {
    try { return await createImageBitmap(file, { imageOrientation: 'from-image' }); }
    catch (e) {
      if (!isHeic(file)) throw e;
      return createImageBitmap(await heicToJpeg(file));
    }
  };
  const encode = (bmp, type, q, maxSide = 0) => {
    let { width: w, height: h } = bmp;
    if (maxSide && Math.max(w, h) > maxSide) { const k = maxSide / Math.max(w, h); w = Math.round(w * k); h = Math.round(h * k); }
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const x = c.getContext('2d');
    if (type === 'image/jpeg') { x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); }
    x.imageSmoothingQuality = 'high';
    x.drawImage(bmp, 0, 0, w, h);
    return new Promise((res) => c.toBlob((b) => res(b), type, q));
  };
  const extFor = (type) => ({ 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' }[type] || 'jpg');

  /* ---------- Zona para soltar archivos ---------- */
  const dropzone = (root, onFiles) => {
    const zone = $(root, '[data-drop]'), input = $(root, '[data-input]');
    input.addEventListener('change', () => { if (input.files.length) onFiles([...input.files]); input.value = ''; });
    ['dragenter', 'dragover'].forEach((ev) => zone.addEventListener(ev, (e) => { e.preventDefault(); zone.classList.add('over'); }));
    ['dragleave', 'drop'].forEach((ev) => zone.addEventListener(ev, (e) => { e.preventDefault(); zone.classList.remove('over'); }));
    zone.addEventListener('drop', (e) => { const fs = [...e.dataTransfer.files].filter((f) => f.type.startsWith('image/') || isHeic(f)); if (fs.length) onFiles(fs); });
  };

  /* Lista de resultados con vista previa y botón de descarga */
  const resultList = (root) => {
    const list = $(root, '[data-list]'), bulk = $(root, '[data-bulk]'), all = $(root, '[data-all]');
    const done = [];
    all.addEventListener('click', () => saveAll(done));
    return {
      add(file) {
        const li = document.createElement('li');
        li.innerHTML = `<img alt=""><span class="nm">${esc(file.name)}</span><span class="info">${esc(T('it_work', 'Procesando…'))}</span><span class="act"></span>`;
        list.prepend(li);
        return {
          ok(blob, name, html) {
            $(li, 'img').src = URL.createObjectURL(blob);
            $(li, '.info').innerHTML = html;
            const b = document.createElement('button'); b.className = 'btn ghost'; b.type = 'button'; b.textContent = T('it_dl', 'Descargar');
            b.addEventListener('click', () => save(blob, name));
            $(li, '.act').append(b);
            done.push({ blob, name }); bulk.hidden = done.length < 2;
          },
          fail(msg) { $(li, '.info').innerHTML = `<span class="warn">${esc(msg)}</span>`; },
        };
      },
    };
  };

  /* ---------- 1. Foto en ASCII ---------- */
  (() => {
    const root = document.getElementById('ascii');
    const ui = $(root, '[data-ui]'), cv = $(root, '[data-canvas]'), stage = $(root, '[data-stage]');
    const colsIn = $(root, '[data-cols]'), colsOut = $(root, '[data-cols-out]'), rampIn = $(root, '[data-ramp]');
    const colorIn = $(root, '[data-color]'), lightIn = $(root, '[data-light]');
    const RAMPS = { clasico: ' .:;i!+=*cvzxoaeXYUJCLQ0OZmwqpdbkhM#W&8%B@', simple: ' .:-=+*#%@', bloques: ' ░▒▓█', binario: ' 01' };
    const FONT = 14, LINE = 14;
    let bmp = null, name = 'foto', text = '', raf = 0;

    const render = () => {
      raf = 0; if (!bmp) return;
      const cols = +colsIn.value, ramp = RAMPS[rampIn.value], light = lightIn.checked, color = colorIn.checked;
      const x = cv.getContext('2d');
      x.font = `500 ${FONT}px "IBM Plex Mono", ui-monospace, Menlo, Consolas, monospace`;
      const cw = x.measureText('M').width;
      const rows = Math.max(1, Math.round(bmp.height / bmp.width * cols * (cw / LINE)));
      // muestreo
      const s = document.createElement('canvas'); s.width = cols; s.height = rows;
      const sx = s.getContext('2d', { willReadFrequently: true }); sx.imageSmoothingQuality = 'high';
      sx.drawImage(bmp, 0, 0, cols, rows);
      const d = sx.getImageData(0, 0, cols, rows).data;
      const lum = new Float32Array(cols * rows);
      for (let i = 0; i < lum.length; i++) lum[i] = (0.2126 * d[i * 4] + 0.7152 * d[i * 4 + 1] + 0.0722 * d[i * 4 + 2]) / 255;
      const sorted = Float32Array.from(lum).sort();
      const lo = sorted[Math.floor(sorted.length * 0.02)], hi = sorted[Math.floor(sorted.length * 0.98)] || 1;
      // dibujo
      cv.width = Math.ceil(cols * cw); cv.height = rows * LINE;
      x.fillStyle = light ? '#ffffff' : '#000000'; x.fillRect(0, 0, cv.width, cv.height);
      x.font = `500 ${FONT}px "IBM Plex Mono", ui-monospace, Menlo, Consolas, monospace`; x.textBaseline = 'top';
      const lines = [];
      let last = '';
      for (let r = 0; r < rows; r++) {
        let line = '';
        for (let c = 0; c < cols; c++) {
          const i = r * cols + c;
          let v = Math.min(1, Math.max(0, (lum[i] - lo) / (hi - lo + 1e-6)));
          if (light) v = 1 - v;
          const ch = ramp[Math.min(ramp.length - 1, Math.round(v * (ramp.length - 1)))];
          line += ch;
          if (ch === ' ') continue;
          let fill;
          if (color) {
            let R = d[i * 4], G = d[i * 4 + 1], B = d[i * 4 + 2];
            if (!light) { const m = Math.max(R, G, B, 1), k = Math.min(255 / m, 1.6); R *= k; G *= k; B *= k; }
            else { R *= 0.8; G *= 0.8; B *= 0.8; }
            fill = `rgb(${R | 0},${G | 0},${B | 0})`;
          } else fill = light ? '#111' : '#ebe5d8';
          if (fill !== last) { x.fillStyle = fill; last = fill; }
          x.fillText(ch, c * cw, r * LINE);
        }
        lines.push(line.replace(/\s+$/, ''));
      }
      text = lines.join('\n');
      stage.classList.toggle('light', light);
    };
    const later = () => { colsOut.textContent = colsIn.value; if (!raf) raf = requestAnimationFrame(render); };
    [colsIn, rampIn, colorIn, lightIn].forEach((el) => el.addEventListener('input', later));
    dropzone(root, async ([file]) => {
      try {
        bmp = await decode(file); name = base(file.name); ui.hidden = false;
        if (document.fonts) await document.fonts.load('500 14px "IBM Plex Mono"').catch(() => {});
        later();
      } catch (e) { alert(T('it_bad', 'No se pudo abrir esa imagen.')); }
    });
    $(root, '[data-png]').addEventListener('click', () => cv.toBlob((b) => save(b, `${name}-ascii.png`), 'image/png'));
    $(root, '[data-txt]').addEventListener('click', () => save(new Blob([text], { type: 'text/plain;charset=utf-8' }), `${name}-ascii.txt`));
    $(root, '[data-copy]').addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(text); const n = $(root, '[data-copied]'); n.hidden = false; setTimeout(() => { n.hidden = true; }, 1800); } catch (e) { /* sin portapapeles */ }
    });
  })();

  /* ---------- 2. Limpiar metadatos ---------- */
  // Lee lo que guarda una foto JPEG: ubicación, teléfono, fecha, orientación
  const readExif = (buf) => {
    const v = new DataView(buf), out = { gps: false, xmp: false };
    if (v.getUint16(0) !== 0xffd8) return out;
    let p = 2;
    while (p + 4 < v.byteLength) {
      const m = v.getUint16(p), len = v.getUint16(p + 2);
      if (m === 0xffda) break;
      if (m === 0xffe1) {
        const head = String.fromCharCode(...new Uint8Array(buf, p + 4, Math.min(28, len - 2)));
        if (head.startsWith('Exif')) {
          const t = p + 10, le = v.getUint16(t) === 0x4949;
          const u16 = (o) => v.getUint16(t + o, le), u32 = (o) => v.getUint32(t + o, le);
          const str = (o, n) => { let s = ''; for (let i = 0; i < n; i++) { const c = v.getUint8(t + o + i); if (!c) break; s += String.fromCharCode(c); } return s.trim(); };
          const ifd = (off, fn) => { if (off + 2 > len) return; const n = u16(off); for (let i = 0; i < n; i++) { const e = off + 2 + i * 12; fn(u16(e), u16(e + 2), u32(e + 4), e + 8); } };
          const val = (type, count, vo) => (type === 2 ? str(count > 4 ? u32(vo) : vo, count) : type === 3 ? u16(vo) : u32(vo));
          try {
            ifd(u32(4), (tag, type, count, vo) => {
              if (tag === 0x010f) out.make = val(type, count, vo);
              if (tag === 0x0110) out.model = val(type, count, vo);
              if (tag === 0x0131) out.software = val(type, count, vo);
              if (tag === 0x0112) out.orientation = val(type, count, vo);
              if (tag === 0x8825) ifd(u32(vo), (gt) => { if (gt === 2 || gt === 4) out.gps = true; });
              if (tag === 0x8769) ifd(u32(vo), (et, ty, co, ev) => { if (et === 0x9003) out.date = val(ty, co, ev); });
            });
          } catch (e) { /* EXIF raro: alcanza con lo leído */ }
        } else if (head.startsWith('http://ns.adobe.com/xap')) out.xmp = true;
      }
      p += 2 + len;
    }
    return out;
  };
  // Saca los bloques de metadatos sin volver a comprimir la foto
  const stripJpeg = (buf) => {
    const src = new Uint8Array(buf), parts = [src.subarray(0, 2)];
    const v = new DataView(buf);
    let p = 2;
    while (p + 4 <= src.length) {
      const m = v.getUint16(p);
      if (m === 0xffda) { parts.push(src.subarray(p)); break; }
      const len = v.getUint16(p + 2);
      const drop = m === 0xffe1 || m === 0xffed || m === 0xfffe || m === 0xffec;
      if (!drop) parts.push(src.subarray(p, p + 2 + len));
      p += 2 + len;
    }
    return new Blob(parts, { type: 'image/jpeg' });
  };
  const PNG_DROP = new Set(['tEXt', 'iTXt', 'zTXt', 'eXIf', 'tIME']);
  const stripPng = (buf) => {
    const src = new Uint8Array(buf), v = new DataView(buf), parts = [src.subarray(0, 8)];
    let p = 8, found = 0;
    while (p + 8 <= src.length) {
      const len = v.getUint32(p), type = String.fromCharCode(...src.subarray(p + 4, p + 8));
      const end = p + 12 + len;
      if (PNG_DROP.has(type)) found++; else parts.push(src.subarray(p, end));
      p = end;
      if (type === 'IEND') break;
    }
    return { blob: new Blob(parts, { type: 'image/png' }), found };
  };

  (() => {
    const root = document.getElementById('metadatos');
    const list = resultList(root);
    dropzone(root, (files) => files.forEach(async (file) => {
      const row = list.add(file);
      try {
        const buf = await file.arrayBuffer();
        let blob, name, found = [];
        if (/jpe?g/i.test(file.type) || /\.jpe?g$/i.test(file.name)) {
          const ex = readExif(buf);
          if (ex.gps) found.push(T('mt_gps', 'ubicación GPS'));
          if (ex.make || ex.model) found.push(T('mt_phone', 'teléfono o cámara: {m}', { m: [ex.make, ex.model].filter(Boolean).join(' ') }));
          if (ex.date) found.push(T('mt_date', 'fecha: {d}', { d: ex.date.replace(/^(\d{4}):(\d\d):(\d\d)/, '$3/$2/$1') }));
          if (ex.software) found.push(T('mt_soft', 'programa: {s}', { s: ex.software }));
          if (ex.xmp) found.push(T('mt_xmp', 'datos de edición'));
          if (ex.orientation && ex.orientation !== 1) blob = await encode(await decode(file), 'image/jpeg', 0.95);   // así la foto no queda girada
          else blob = stripJpeg(buf);
          name = `${base(file.name)}-limpia.jpg`;
        } else if (file.type === 'image/png' || /\.png$/i.test(file.name)) {
          const r = stripPng(buf); blob = r.blob;
          if (r.found) found.push(T('mt_text', 'textos ocultos'));
          name = `${base(file.name)}-limpia.png`;
        } else {
          // HEIC, WebP y otros: se vuelve a guardar como JPG, sin nada adentro
          blob = await encode(await decode(file), 'image/jpeg', 0.92);
          found.push(T('mt_other', 'los datos que traiga este formato'));
          name = `${base(file.name)}-limpia.jpg`;
        }
        const head = found.length ? `${esc(T('mt_had', 'Tenía'))} ${found.map(esc).join(', ')}. ` : `${esc(T('mt_none', 'No tenía datos ocultos.'))} `;
        row.ok(blob, name, `${head}<span class="good">${esc(T('mt_clean', 'Copia limpia lista.'))}</span>`);
      } catch (e) { row.fail(T('it_bad', 'No se pudo abrir esa imagen.')); }
    }));
  })();

  /* ---------- 3. HEIC a JPG ---------- */
  (() => {
    const root = document.getElementById('heic');
    const list = resultList(root), qIn = $(root, '[data-q]');
    dropzone(root, async (files) => {
      for (const file of files) {
        const row = list.add(file);
        try {
          const q = +qIn.value;
          let blob;
          try { blob = await encode(await createImageBitmap(file, { imageOrientation: 'from-image' }), 'image/jpeg', q); }
          catch (e) { blob = await heicToJpeg(file, q); }
          row.ok(blob, `${base(file.name)}.jpg`, `${esc(size(file.size))} → ${esc(size(blob.size))}`);
        } catch (e) { row.fail(T('hc_bad', 'No se pudo convertir. ¿Es una foto HEIC?')); }
      }
    });
  })();

  /* ---------- 4. QR ---------- */
  (() => {
    const root = document.getElementById('qr');
    if (!window.qrcode) return;
    qrcode.stringToBytes = qrcode.stringToBytesFuncs['UTF-8'];
    const cv = $(root, '[data-qr]'), png = $(root, '[data-png]'), svg = $(root, '[data-svg]');
    const f = (k) => $(root, `[data-f="${k}"]`);
    let mode = 'link', qr = null;
    const wesc = (s) => s.replace(/([\\;,:"])/g, '\\$1');
    const payload = () => {
      if (mode === 'link') return f('text').value.trim();
      if (mode === 'wifi') {
        const ssid = f('ssid').value; if (!ssid) return '';
        const sec = f('sec').value;
        return `WIFI:T:${sec};S:${wesc(ssid)};${sec === 'nopass' ? '' : `P:${wesc(f('pass').value)};`}${f('hidden').checked ? 'H:true;' : ''};`;
      }
      const n = f('name').value.trim(), t = f('tel').value.trim(), m = f('mail').value.trim();
      if (!n && !t && !m) return '';
      return ['BEGIN:VCARD', 'VERSION:3.0', n && `FN:${n}`, n && `N:;${n};;;`, t && `TEL:${t}`, m && `EMAIL:${m}`, 'END:VCARD'].filter(Boolean).join('\n');
    };
    const draw = (canvas, px) => {
      const n = qr.getModuleCount(), cell = Math.floor(px / (n + 8)), off = Math.floor((px - cell * n) / 2);
      canvas.width = px; canvas.height = px;
      const x = canvas.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, px, px); x.fillStyle = '#000';
      for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (qr.isDark(r, c)) x.fillRect(off + c * cell, off + r * cell, cell, cell);
    };
    const update = () => {
      const data = payload();
      if (!data) { qr = null; const x = cv.getContext('2d'); cv.width = 460; cv.height = 460; x.fillStyle = '#fff'; x.fillRect(0, 0, 460, 460); png.disabled = svg.disabled = true; return; }
      try { qr = qrcode(0, 'M'); qr.addData(data); qr.make(); } catch (e) { qr = null; png.disabled = svg.disabled = true; return; }
      draw(cv, 460); png.disabled = svg.disabled = false;
    };
    root.querySelectorAll('[data-tab]').forEach((b) => b.addEventListener('click', () => {
      mode = b.dataset.tab;
      root.querySelectorAll('[data-tab]').forEach((o) => o.setAttribute('aria-selected', String(o === b)));
      root.querySelectorAll('[data-pane]').forEach((p) => { p.hidden = p.dataset.pane !== mode; });
      update();
    }));
    root.querySelectorAll('[data-f]').forEach((el) => el.addEventListener('input', update));
    png.addEventListener('click', () => { if (!qr) return; const c = document.createElement('canvas'); draw(c, 1200); c.toBlob((b) => save(b, 'qr.png'), 'image/png'); });
    svg.addEventListener('click', () => { if (qr) save(new Blob([qr.createSvgTag({ cellSize: 10, margin: 4, scalable: true })], { type: 'image/svg+xml' }), 'qr.svg'); });
    update();
  })();

  /* ---------- 5. Compresor ---------- */
  (() => {
    const root = document.getElementById('comprimir');
    const list = resultList(root);
    const qIn = $(root, '[data-q]'), qOut = $(root, '[data-q-out]'), maxIn = $(root, '[data-max]'), fmtIn = $(root, '[data-fmt]');
    qIn.addEventListener('input', () => { qOut.textContent = qIn.value; });
    dropzone(root, async (files) => {
      for (const file of files) {
        const row = list.add(file);
        try {
          const bmp = await decode(file);
          let type = fmtIn.value;
          let blob = await encode(bmp, type, +qIn.value / 100, +maxIn.value);
          if (!blob || blob.type !== type) { type = 'image/jpeg'; blob = await encode(bmp, type, +qIn.value / 100, +maxIn.value); }   // el navegador no sabe hacer WebP
          const saved = 1 - blob.size / file.size;
          const pct = Math.round(saved * 100);
          const info = `${esc(size(file.size))} → ${esc(size(blob.size))} ` + (saved > 0.01
            ? `<span class="good">${esc(T('cp_less', '{p}% menos', { p: pct }))}</span>`
            : `<span class="warn">${esc(T('cp_more', 'Ya estaba liviana: probá con menos calidad o un tamaño menor.'))}</span>`);
          row.ok(blob, `${base(file.name)}-comprimida.${extFor(type)}`, info);
        } catch (e) { row.fail(T('it_bad', 'No se pudo abrir esa imagen.')); }
      }
    });
  })();

  /* ---------- Buscador ---------- */
  (() => {
    const q = document.getElementById('q'), count = document.getElementById('count'), empty = document.getElementById('empty');
    const tools = [...document.querySelectorAll('.tool')];
    const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    const hay = tools.map((t) => norm(`${t.querySelector('h2').textContent} ${t.querySelector('.what').textContent} ${t.dataset.k}`));
    const run = () => {
      const words = norm(q.value).split(/\s+/).filter(Boolean);
      let shown = 0;
      tools.forEach((t, i) => { const ok = words.every((w) => hay[i].includes(w)); t.hidden = !ok; if (ok) shown++; });
      empty.hidden = shown > 0;
      count.textContent = words.length ? T('of', '{a} de {b}', { a: shown, b: tools.length }) : T('cnt', '{n} herramientas', { n: tools.length });
      if (words.length && shown === 1) tools.find((t) => !t.hidden).open = true;
    };
    q.addEventListener('input', run);
    run();
  })();

  /* Abrir la herramienta del enlace (imishtools.html#qr) y un sonido suave al abrir */
  const fromHash = () => { const t = location.hash && document.getElementById(location.hash.slice(1)); if (t && t.classList.contains('tool')) { t.open = true; t.scrollIntoView({ block: 'start' }); } };
  addEventListener('hashchange', fromHash); fromHash();
  document.querySelectorAll('.tool').forEach((t, i) => t.addEventListener('toggle', () => { if (t.open && window.PollSound) PollSound.note([392, 440, 523.25, 587.33, 659.25][i] || 440); }));

  /* El encabezado responde al dedo como el resto del sitio */
  const art = document.querySelector('.band .art');
  if (art && window.PollAscii && !matchMedia('(prefers-reduced-motion: reduce)').matches) PollAscii.finger(art);
})();
