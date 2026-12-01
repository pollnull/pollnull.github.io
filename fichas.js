/* Fichas de OpenSesame, Micutre y NodeAssistant: se abren al tocar una tarjeta con data-tool. */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const L = (window.PollLang && PollLang.lang) || 'es';
  const LOC = (window.PollLang && PollLang.locale) || 'es-AR';
  const TR = {"en": {"ui": {"close": "Close", "looking": "Looking for the latest version…", "ver": "Version {tag}, released {ago}.", "dl1": "{n} download in total.", "dln": "{n} downloads in total.", "code": "View the code"}, "opensesame": {"what": "A password-protected vault for your files.", "where": "Works in the browser, Android, Windows and Linux.", "items": ["Pick a file and a password, and it’s encrypted into the vault.", "Uses AES-256-GCM, with the key derived by Argon2id.", "Can hide the file name.", "Shows photos, videos and audio without leaving copies on disk.", "Exports to .sesame so you can open it on another device.", "No accounts, no internet needed: everything happens on your device."], "note": "It’s a learning project and its encryption hasn’t been audited. Don’t use it as the only protection for important data.", "pri": "Try it in the browser", "sec": "Download the apps"}, "micutre": {"what": "Your phone as a microphone for a Bluetooth speaker.", "where": "Works on Android.", "items": ["Talk into your phone and it plays instantly on the speaker.", "Has voice effects: higher, deeper, echo and robot.", "Accepts your own effect presets in JSON.", "Includes a soundboard for your audio: MP3, WAV, M4A, OGG, Opus and FLAC.", "Available in Spanish, English and Simplified Chinese."], "note": "Bluetooth adds some delay, and for now it doesn’t stream with the screen off.", "pri": "Download the APK"}, "nodeassistant": {"what": "A voice assistant: press Ctrl + Alt + N, talk to it, and it answers.", "where": "Works on Windows.", "items": ["Opens apps, folders and games, searches the web and controls the volume.", "Saves notes, tasks and your journal in Obsidian.", "Speaks with local voices (Piper, Kokoro) or cloud voices (ElevenLabs).", "Sends you a daily summary on Telegram at 8 p.m.", "Has a private mode where nothing leaves your PC.", "Set it up with /setup, no code needed."], "note": "All of its code was written by an AI (Claude) and it hasn’t had a professional security review.", "pri": "Download the installer"}}, "pt": {"ui": {"close": "Fechar", "looking": "Buscando a versão mais recente…", "ver": "Versão {tag}, publicada {ago}.", "dl1": "{n} download no total.", "dln": "{n} downloads no total.", "code": "Ver o código"}, "opensesame": {"what": "Um cofre para seus arquivos, protegido por senha.", "where": "Funciona no navegador, Android, Windows e Linux.", "items": ["Você escolhe um arquivo e uma senha, e ele fica criptografado no cofre.", "Usa AES-256-GCM, com a chave derivada por Argon2id.", "Pode ocultar o nome do arquivo.", "Mostra fotos, vídeos e áudio sem deixar cópias no disco.", "Exporta para .sesame para abrir em outro dispositivo.", "Não pede contas nem internet: tudo acontece no seu dispositivo."], "note": "É um projeto de aprendizado e sua criptografia não foi auditada. Não o use como única proteção de dados importantes.", "pri": "Testar no navegador", "sec": "Baixar os apps"}, "micutre": {"what": "Seu celular como microfone para uma caixa de som Bluetooth.", "where": "Funciona no Android.", "items": ["Você fala no celular e o som sai na hora pela caixa.", "Tem efeitos de voz: mais aguda, mais grave, eco e robô.", "Aceita presets de efeitos próprios em JSON.", "Traz um soundboard para seus áudios: MP3, WAV, M4A, OGG, Opus e FLAC.", "Está em espanhol, inglês e chinês simplificado."], "note": "O Bluetooth adiciona um pouco de atraso e, por enquanto, não transmite com a tela desligada.", "pri": "Baixar o APK"}, "nodeassistant": {"what": "Um assistente de voz: aperte Ctrl + Alt + N, fale com ele e ele responde.", "where": "Funciona no Windows.", "items": ["Abre apps, pastas e jogos, pesquisa na web e controla o volume.", "Guarda notas, tarefas e seu diário no Obsidian.", "Fala com vozes locais (Piper, Kokoro) ou na nuvem (ElevenLabs).", "Manda um resumo do dia pelo Telegram às 20h.", "Tem um modo privado em que nada sai do seu PC.", "Configura-se com /setup, sem mexer em código."], "note": "Todo o código foi escrito por uma IA (Claude) e não passou por revisão de segurança profissional.", "pri": "Baixar o instalador"}}, "zh": {"ui": {"close": "关闭", "looking": "正在查找最新版本…", "ver": "版本 {tag}，发布于{ago}。", "dl1": "累计下载 {n} 次。", "dln": "累计下载 {n} 次。", "code": "查看源代码"}, "opensesame": {"what": "一个用密码保护的文件保险库。", "where": "支持浏览器、Android、Windows 和 Linux。", "items": ["选择文件和密码，文件就会加密存入保险库。", "使用 AES-256-GCM，密钥由 Argon2id 派生。", "可以隐藏文件名。", "查看照片、视频和音频时不会在磁盘上留下副本。", "可导出为 .sesame，在其他设备上打开。", "无需账号和网络：一切都在你的设备上完成。"], "note": "这是一个学习项目，其加密未经审计。请不要把它作为重要数据的唯一保护。", "pri": "在浏览器中试用", "sec": "下载应用"}, "micutre": {"what": "把手机变成蓝牙音箱的麦克风。", "where": "适用于 Android。", "items": ["对着手机说话，音箱立刻播放。", "有变声效果：变尖、变低、回声和机器人。", "支持自定义 JSON 效果预设。", "内置音效板，支持 MP3、WAV、M4A、OGG、Opus 和 FLAC。", "提供西班牙语、英语和简体中文。"], "note": "蓝牙会带来一些延迟，目前熄屏时无法传输。", "pri": "下载 APK"}, "nodeassistant": {"what": "语音助手：按下 Ctrl + Alt + N，对它说话，它就会回答。", "where": "适用于 Windows。", "items": ["打开应用、文件夹和游戏，搜索网页，调节音量。", "在 Obsidian 中保存笔记、任务和日记。", "可用本地语音（Piper、Kokoro）或云端语音（ElevenLabs）。", "每天 20:00 通过 Telegram 发送当日摘要。", "有隐私模式，数据不会离开你的电脑。", "用 /setup 即可配置，无需写代码。"], "note": "它的全部代码由 AI（Claude）编写，未经过专业安全审查。", "pri": "下载安装程序"}}, "ru": {"ui": {"close": "Закрыть", "looking": "Ищу последнюю версию…", "ver": "Версия {tag}, опубликована {ago}.", "dl1": "Всего скачиваний: {n}.", "dln": "Всего скачиваний: {n}.", "code": "Посмотреть код"}, "opensesame": {"what": "Хранилище для ваших файлов, защищённое паролем.", "where": "Работает в браузере, на Android, Windows и Linux.", "items": ["Выберите файл и пароль — и он будет зашифрован в хранилище.", "Использует AES-256-GCM, ключ получается через Argon2id.", "Может скрывать имя файла.", "Показывает фото, видео и аудио, не оставляя копий на диске.", "Экспортирует в .sesame, чтобы открыть на другом устройстве.", "Не нужны ни аккаунты, ни интернет: всё происходит на вашем устройстве."], "note": "Это учебный проект, его шифрование не проходило аудит. Не используйте его как единственную защиту важных данных.", "pri": "Попробовать в браузере", "sec": "Скачать приложения"}, "micutre": {"what": "Телефон как микрофон для Bluetooth-колонки.", "where": "Работает на Android.", "items": ["Говорите в телефон — и звук сразу идёт из колонки.", "Есть эффекты голоса: выше, ниже, эхо и робот.", "Поддерживает собственные пресеты эффектов в JSON.", "Есть саундборд для ваших записей: MP3, WAV, M4A, OGG, Opus и FLAC.", "Доступен на испанском, английском и упрощённом китайском."], "note": "Bluetooth добавляет небольшую задержку, и пока приложение не передаёт звук при выключенном экране.", "pri": "Скачать APK"}, "nodeassistant": {"what": "Голосовой помощник: нажмите Ctrl + Alt + N, скажите что-нибудь — и он ответит.", "where": "Работает на Windows.", "items": ["Открывает приложения, папки и игры, ищет в интернете и регулирует громкость.", "Сохраняет заметки, задачи и дневник в Obsidian.", "Говорит локальными голосами (Piper, Kokoro) или облачными (ElevenLabs).", "Каждый день в 20:00 присылает сводку в Telegram.", "Есть приватный режим, в котором ничего не покидает ваш ПК.", "Настраивается командой /setup, без правки кода."], "note": "Весь его код написан ИИ (Claude), и он не проходил профессиональную проверку безопасности.", "pri": "Скачать установщик"}}, "es": {"ui": {"close": "Cerrar", "looking": "Buscando la última versión…", "ver": "Versión {tag}, publicada {ago}.", "dl1": "{n} descarga en total.", "dln": "{n} descargas en total.", "code": "Ver el código"}}};
  const UI = (TR[L] || TR.es).ui;
  const fmt = (s, v) => s.replace(/\{(\w+)\}/g, (m, k) => (k in v ? v[k] : m));
  document.body.insertAdjacentHTML('beforeend', '<dialog class="info" id="info" aria-labelledby="info-title"><button class="close" type="button" aria-label="' + UI.close + '">×</button><div class="in"></div></dialog>');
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
  const rtf = new Intl.RelativeTimeFormat(LOC, { numeric: 'auto' });
  const ago = (iso) => { const s = (new Date(iso) - Date.now()) / 1000; for (const [k, v] of [['year', 31536e3], ['month', 2592e3], ['week', 604800], ['day', 86400], ['hour', 3600], ['minute', 60]]) if (Math.abs(s) >= v) return rtf.format(Math.round(s / v), k); return 'recién'; };
  const num = new Intl.NumberFormat(LOC);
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
    el.textContent = UI.looking;
    loadRel(repo).then((v) => {
      if (!v) { el.remove(); return; }
      const dl = v.dl ? ' ' + fmt(v.dl === 1 ? UI.dl1 : UI.dln, { n: num.format(v.dl) }) : '';
      el.textContent = fmt(UI.ver, { tag: v.tag, ago: ago(v.date) }) + dl;
      el.classList.add('ok');
    }).catch(() => el.remove());
  };
  setTimeout(() => Object.values(INFO).forEach((d) => loadRel(d.repo).catch(() => {})), 3500);

  const esc = (s) => s.replace(/[&<>"]/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
  const ext = (u) => /^https?:/.test(u) ? ' target="_blank" rel="noopener"' : '';
  let opener = null;
  const open = (key, from) => {
    const base = INFO[key], tr = (TR[L] || {})[key] || {};
    const d = { ...base, ...tr, pri: tr.pri ? [tr.pri, base.pri[1]] : base.pri, sec: base.sec && tr.sec ? [tr.sec, base.sec[1]] : base.sec };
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
         <a class="sec" href="${d.code}" target="_blank" rel="noopener">${esc(UI.code)}</a>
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
