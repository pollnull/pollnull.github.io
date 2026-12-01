/* Idioma de la página: el que elegiste, o el de tu navegador. Español, inglés, portugués, chino y ruso.
   El texto en español está en el HTML; las traducciones vienen en window.I18N de cada página. */
(() => {
  const SUP = ['es', 'en', 'pt', 'zh', 'ru'];
  const NAMES = { es: 'Español', en: 'English', pt: 'Português', zh: '中文', ru: 'Русский' };
  const pick = () => {
    try { const s = localStorage.getItem('lang'); if (SUP.includes(s)) return s; } catch (e) { /* sin almacenamiento */ }
    for (const l of navigator.languages || [navigator.language || '']) {
      const b = String(l).toLowerCase().split('-')[0];
      if (SUP.includes(b)) return b;
    }
    return 'en';
  };
  const lang = pick();
  const root = document.documentElement;
  root.lang = lang === 'zh' ? 'zh-Hans' : lang;

  // Mientras se traduce, la página no se muestra en español para no parpadear
  if (lang !== 'es') {
    root.classList.add('i18n-wait');
    document.head.insertAdjacentHTML('beforeend', '<style>.i18n-wait body{visibility:hidden}</style>');
    setTimeout(() => root.classList.remove('i18n-wait'), 1500);   // por si algo falla, se muestra igual
  }

  const dict = () => window.I18N || {};
  const t = (key, fallback) => {
    const e = dict()[key];
    return (e && e[lang]) || fallback || key;
  };
  const fill = (s, vars) => String(s).replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m));

  const apply = () => {
    if (lang !== 'es') {
      document.querySelectorAll('[data-i18n]').forEach((el) => { const v = dict()[el.dataset.i18n]; if (v && v[lang]) el.textContent = v[lang]; });
      document.querySelectorAll('[data-i18n-html]').forEach((el) => { const v = dict()[el.dataset.i18nHtml]; if (v && v[lang]) el.innerHTML = v[lang]; });
      document.querySelectorAll('[data-i18n-attr]').forEach((el) => el.dataset.i18nAttr.split(';').forEach((pair) => {
        const [attr, key] = pair.split('='); const v = dict()[key]; if (v && v[lang]) el.setAttribute(attr, v[lang]);
      }));
      const ti = dict()._title; if (ti && ti[lang]) document.title = ti[lang];
    }
    // Selector de idioma, donde la página lo pida
    document.querySelectorAll('[data-lang-switch]').forEach((box) => {
      const sel = document.createElement('select');
      sel.className = 'lang-switch';
      sel.setAttribute('aria-label', { es: 'Idioma', en: 'Language', pt: 'Idioma', zh: '语言', ru: 'Язык' }[lang]);
      SUP.forEach((l) => { const o = document.createElement('option'); o.value = l; o.textContent = NAMES[l]; o.selected = l === lang; sel.append(o); });
      sel.addEventListener('change', () => { try { localStorage.setItem('lang', sel.value); } catch (e) { /* sin almacenamiento */ } location.reload(); });
      box.append(sel);
    });
    root.classList.remove('i18n-wait');
  };

  window.PollLang = { lang, t, fill, locale: { es: 'es-AR', en: 'en', pt: 'pt-BR', zh: 'zh-CN', ru: 'ru' }[lang] };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', apply); else apply();
})();
