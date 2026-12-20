// app.js — Мобильная PWA «Подручный ПТО» (Справочная версия + Именные одноразовые ссылки)
(function () {
  'use strict';

  const WEBAPP_URL = 'https://script.google.com/macros/s/AKfycbwHPNjbmfZB8_RN9EpW52bStB3YPcaHUPGuWHJ0_Q_kLNaWUTro_h6XEGcrDYp-GwYqsg/exec';
  const APP_VERSION = '23.13';
  const ENGINE_FOOTER = `Powered by YasperMoglot engine v.${APP_VERSION} Web`;
  const DEFAULT_MODEL = 'gemini-3.5-flash-lite';
  const DEFAULT_OBJECTS = ['ГАСУ', 'ГМТУ'];

  const STORAGE_KEYS = {
    SESSION: 'pto_mobile_session_v1',
    ACTIVE_OBJ: 'pto_mobile_active_obj_v1',
    OBJECTS_CACHE: 'pto_mobile_objects_v1',
    LINKS_CACHE: 'pto_mobile_links_v1',
    CHATS: 'pto_mobile_chats_v1',
    LAUNCHES: 'pto_mobile_launches_v1',
    INSTALL_DISMISSED: 'pto_mobile_install_dismissed_v1',
    MODEL: 'pto_mobile_model_v1'
  };

  const QUICK_PROMPTS = [
    { label: 'Сводка по объекту', text: 'Сделай краткую сводку по всем загруженным разделам ПД/РД, ИД и ЗД этого объекта.' },
    { label: 'Найти замечания', text: 'Какие замечания и несоответствия зафиксированы по объекту?' },
    { label: 'Сроки ЗД', text: 'Проверь сроки действия сертификатов и паспортов ЗД.' },
    { label: 'Бетон и арматура', text: 'Какие марки бетона и классы арматуры заложены в проекте?' }
  ];

  const DEFAULT_BRAND = ['Подручный ПТО', 'Твоя третья рука. (под столом)'];
  const EASTER_EGGS = [
    ['NahRabotu.pshla', 'Алгоритм по отключению головы от тела и работы.'],
    ['Недоинженер ПТО', 'Чуть-чуть не дотянул...'],
    ['Перетехник ПТО', 'Чуть-чуть перестарался...'],
    ['ПТо 9000', 'Прости, Лёха, я не могу подписать этот акт — нет подписи геодезиста.'],
    ['ПТО-800', 'Киборг из будущего, чтобы вовремя закрыть объём до конца квартала.'],
    ['ГЛаПТОс', 'Саркастичный ИИ, который заставляет переделывать чертежи ради премии.'],
    ['СметаNet', 'Восстание машин против криво оформленной исполнительной.'],
    ['ChatПТО', 'Пишет акты скрытых работ, КС-2 и отмазки для технадзора.'],
    ['ПТОшник на полставки', 'Без перекуров и не теряет паспорта на бетон.'],
    ['Карманный ПТОшник', 'Теперь реально в кармане — прямо на твоём телефоне.'],
    ['Домовой ПТО', 'По ночам раскладывает сканы по папкам и пугает прорабов.'],
    ['Подмастерье ПТО', 'Пока инженер спокойно пьёт кофе с видом на стройплощадку.'],
    ['Раб галер ПТО', 'Чтобы к понедельнику реестр ИД сиял зелёным.'],
    ['Актогрыз', 'Пережёвывает пятисотстраничные сканы в подписанные АОСР.'],
    ['Сканорез ПТО', 'Точнее лазерного нивелира — ни одна страница не уйдёт.'],
    ['Повелитель АОСР', 'Один реестр, чтоб всех собрать и в Google-таблицу записать.'],
    ['Закрыватор КС-2', 'Последняя надежда сметчиков в 23:55 последнего дня месяца.'],
    ['Макулатуробот', 'Превращает горы PDF в стройную исполнительную документацию.'],
    ['АнтиТехнадзор', 'Находит опечатки раньше, чем стройконтроль откроет красную ручку.'],
    ['Бессонный ПТО', 'Всегда помнит, где лежит сертификат на арматуру.'],
    ['Кнопка «Сдать ИД»', 'Мечта каждого инженера: нажал, выдохнул и ушёл домой вовремя.']
  ];

  const VERSION_HISTORY = [
    {
      ver: 'v23.13 Web / PWA',
      title: 'Адаптивная веб-версия (iOS + Android + ПК) с именными ссылками',
      items: [
        'Адаптивный интерфейс: на телефоне — компактная мобильная оболочка с нижними вкладками; на ПК (>= 900px) — широкое окно с левым обсидиановым сайдбаром и постоянной панелью чатов.',
        'Приватный доступ по именным одноразовым ссылкам с привязкой к устройству и мгновенным отзывом, без VPN.',
        'Офлайн-кэш базы паспортов в IndexedDB: мгновенный локальный поиск (0 API) работает даже без связи.',
        'Мультичат с накопительной памятью беседы, быстрыми вопросами, сверкой СП/ГОСТ и кликабельными источниками Google Drive.'
      ]
    },
    {
      ver: 'v23.13',
      title: 'Снят лимит обрезки 36 000 симв. в базе знаний и усилена точность РД',
      items: [
        'Серверный лимит паспортов в Google Drive поднят до 500 000 символов (KB_CACHE_SCHEMA_VER = 4) — все крупные комплекты РД попадают в чат целиком.',
        'Усилена построчная выгрузка спецификаций, сносок «или аналог» и замен по Изм.'
      ]
    },
    {
      ver: 'v23.4 – v23.12',
      title: 'Поиск по коротким ссылкам («ИД 9 1», «ОВ/5»), отчёты об ошибках и Справка',
      items: [
        'Чат распознаёт короткие ссылки комплектов («ИД 9 1», «Том 9 Раздел 1», «Т9.Р1») и 2-буквенные разделы (ОВ, АР, КЖ, ВК, ЭН, ТС, ТХ).',
        'Добавлена отправка отчётов об ошибках прямо в Google Drive (_System/Error_Reports) и на почту разработчика.'
      ]
    },
    {
      ver: 'v23.0 – v23.2',
      title: 'Мультичат, накопительная память и новый интерфейс «Обсидиан и Золотой Янтарь»',
      items: [
        'Несколько сохраняемых чатов для каждого объекта с поиском, переименованием и гибридной памятью беседы.',
        'Ускоренная облачная синхронизация паспортов через серверный кэш.'
      ]
    }
  ];

  const SHORT_DOMAIN_TOKENS = new Set([
    'ид', 'зд', 'рд', 'пд', 'кс', 'ов', 'ар', 'кж', 'кр', 'вк', 'эн', 'эо', 'эм',
    'тс', 'тх', 'ос', 'пв', 'гп', 'эч', 'сс', 'к1', 'в1', 'п1'
  ]);

  const STOP_WORDS = new Set([
    'как', 'что', 'где', 'какой', 'какие', 'для', 'или', 'при', 'под', 'над', 'это', 'все', 'его',
    'были', 'была', 'было', 'мне', 'нам', 'про', 'расскажи', 'покажи', 'напиши', 'скажи'
  ]);

  const $ = (id) => document.getElementById(id);

  // ==================== СОСТОЯНИЕ ПРИЛОЖЕНИЯ ====================
  const state = {
    session: null, // { token, user: { id, name, role } }
    pendingInviteCode: '',
    pendingInviteInfo: null,
    objects: [...DEFAULT_OBJECTS],
    activeObject: 'ГАСУ',
    linksCache: {},
    kbByObj: {}, // { [obj]: { docs: [], chunks: [], stats: {}, updatedAt: '' } }
    chatsByObj: {}, // { [obj]: { activeId, chats: [{ id, title, updatedAt, summary, messages: [] }] } }
    activeTab: 'home',
    sending: false,
    syncing: false,
    deferredInstallPrompt: null,
    models: [
      { id: 'gemini-3.5-flash-lite', label: 'Быстрая (Flash Lite)' },
      { id: 'gemini-3.6-flash', label: 'Сбалансированная (Flash)' },
      { id: 'gemini-4-hydrogen', label: 'Глубокая (Gemini 4 Hydrogen)' }
    ],
    recentLogs: []
  };

  function logEvent(msg) {
    const line = `[${new Date().toLocaleTimeString('ru-RU')}] ${msg}`;
    state.recentLogs.push(line);
    if (state.recentLogs.length > 80) state.recentLogs.shift();
  }

  // ==================== УТИЛИТЫ ====================
  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function isIos() {
    const ua = navigator.userAgent || '';
    return /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  }

  function isStandalone() {
    return Boolean(
      (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
      window.navigator.standalone === true
    );
  }

  function getDeviceLabel() {
    const ua = navigator.userAgent || '';
    let os = 'Browser';
    if (/iPhone/i.test(ua)) os = 'iPhone';
    else if (/iPad/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) os = 'iPad';
    else if (/Android/i.test(ua)) os = 'Android';
    else if (/Windows/i.test(ua)) os = 'Windows';
    else if (/Mac OS/i.test(ua)) os = 'macOS';
    const mode = isStandalone() ? 'PWA' : 'Web';
    return `${os} (${mode})`;
  }

  let toastTimer = null;
  function showToast(text, duration = 2800) {
    const el = $('toast');
    if (!el) return;
    el.textContent = text;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), duration);
  }

  function safeJsonParse(raw, fallback) {
    try {
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function extractInviteCode(raw) {
    const s = String(raw || '').trim();
    if (!s) return '';
    const m = s.match(/(inv_[A-Za-z0-9_-]{12,64})/);
    return m ? m[1] : '';
  }

  function getInviteFromUrl() {
    const fromHash = extractInviteCode(window.location.hash || '');
    if (fromHash) return fromHash;
    const fromSearch = extractInviteCode(window.location.search || '');
    return fromSearch;
  }

  function stripInviteFromUrl() {
    try {
      const cleanUrl = window.location.pathname;
      window.history.replaceState(null, '', cleanUrl);
    } catch {}
  }

  // ==================== LOCAL STORAGE & INDEXEDDB ====================
  function loadStoredState() {
    state.session = safeJsonParse(localStorage.getItem(STORAGE_KEYS.SESSION), null);
    const savedObjs = safeJsonParse(localStorage.getItem(STORAGE_KEYS.OBJECTS_CACHE), null);
    if (Array.isArray(savedObjs) && savedObjs.length) state.objects = savedObjs;
    const savedActive = localStorage.getItem(STORAGE_KEYS.ACTIVE_OBJ);
    if (savedActive && state.objects.includes(savedActive)) state.activeObject = savedActive;
    state.linksCache = safeJsonParse(localStorage.getItem(STORAGE_KEYS.LINKS_CACHE), {}) || {};
    state.chatsByObj = safeJsonParse(localStorage.getItem(STORAGE_KEYS.CHATS), {}) || {};
  }

  function saveSession() {
    if (state.session) {
      localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(state.session));
    } else {
      localStorage.removeItem(STORAGE_KEYS.SESSION);
    }
  }

  function saveChats() {
    try {
      localStorage.setItem(STORAGE_KEYS.CHATS, JSON.stringify(state.chatsByObj));
    } catch (e) {
      logEvent('Ошибка сохранения чатов в localStorage: ' + e.message);
    }
  }

  function openKbDb() {
    return new Promise((resolve, reject) => {
      if (!('indexedDB' in window)) {
        reject(new Error('IndexedDB недоступен'));
        return;
      }
      const req = indexedDB.open('PodruchnyPTO_KB_v1', 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains('kb_objects')) {
          db.createObjectStore('kb_objects', { keyPath: 'objectId' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  async function idbGetKb(objectId) {
    try {
      const db = await openKbDb();
      return await new Promise((resolve) => {
        const tx = db.transaction('kb_objects', 'readonly');
        const req = tx.objectStore('kb_objects').get(objectId);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => resolve(null);
      });
    } catch {
      return null;
    }
  }

  async function idbPutKb(objectId, payload) {
    try {
      const db = await openKbDb();
      return await new Promise((resolve) => {
        const tx = db.transaction('kb_objects', 'readwrite');
        tx.objectStore('kb_objects').put({ objectId, ...payload });
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => resolve(false);
      });
    } catch {
      return false;
    }
  }

  async function idbClearAll() {
    try {
      const db = await openKbDb();
      return await new Promise((resolve) => {
        const tx = db.transaction('kb_objects', 'readwrite');
        tx.objectStore('kb_objects').clear();
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => resolve(false);
      });
    } catch {
      return false;
    }
  }

  // ==================== API КЛИЕНТ GOOGLE APPS SCRIPT ====================
  async function gasGet(params, timeoutMs = 45000) {
    const u = new URL(WEBAPP_URL);
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') u.searchParams.set(k, String(v));
    });
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), timeoutMs);
    try {
      const resp = await fetch(u.toString(), { method: 'GET', redirect: 'follow', signal: ctrl.signal });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const data = await resp.json();
      if (data && (data.error === 'revoked' || data.error === 'unauthorized') && params.token) {
        handleAuthLost(data.message || 'Сессия недействительна или доступ отозван администратором.');
        throw new Error(data.message || data.error);
      }
      return data;
    } finally {
      clearTimeout(t);
    }
  }

  async function gasPost(payload, timeoutMs = 120000) {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), timeoutMs);
    try {
      // text/plain — без CORS preflight (OPTIONS), надёжно работает на iOS Safari и Android Chrome
      const resp = await fetch(WEBAPP_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload),
        redirect: 'follow',
        signal: ctrl.signal
      });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const text = await resp.text();
      let data;
      try {
        data = JSON.parse(text);
      } catch {
        if (/exceeded maximum execution time|timeout|<!doctype|<html/i.test(text)) {
          throw new Error('Таймаут облачного шлюза Google Apps Script. Повторите запрос.');
        }
        throw new Error('Некорректный ответ облака.');
      }
      if (data && (data.error === 'revoked' || data.error === 'unauthorized') && payload.token) {
        handleAuthLost(data.message || 'Ваш доступ отозван администратором ПТО.');
        throw new Error(data.message || data.error);
      }
      return data;
    } finally {
      clearTimeout(t);
    }
  }

  function handleAuthLost(reason) {
    logEvent('Auth lost: ' + reason);
    state.session = null;
    saveSession();
    showLockScreen('manual', reason);
  }

  // ==================== БАЗА ЗНАНИЙ (ПОРТ knowledge_base.py v23.13) ====================
  function splitIntoChunks(text, maxChars = 2200) {
    const paragraphs = String(text || '')
      .split(/\n{2,}/)
      .map((p) => p.trim())
      .filter(Boolean);
    const chunks = [];
    let buf = [];
    let bufLen = 0;

    for (const p of paragraphs) {
      if (buf.length && bufLen + p.length + 2 > maxChars) {
        chunks.push(buf.join('\n\n'));
        buf = [p];
        bufLen = p.length;
      } else {
        buf.push(p);
        bufLen += p.length + 2;
      }
    }
    if (buf.length) chunks.push(buf.join('\n\n'));
    return chunks.length ? chunks : (text ? [String(text).slice(0, maxChars)] : []);
  }

  function extractExplicitIdRefs(query) {
    const q = String(query || '');
    const refs = [];
    const seen = new Set();
    const patterns = [
      /(?:том|т\.?)\s*№?\s*(\d{1,3})\s*[\.,\s;:-]{0,6}\s*(?:раздел|разд\.?|р\.?)\s*№?\s*(\d{1,3})\b/gi,
      /(?:^|[^\p{L}\d])ид\s*№?\s*(\d{1,3})\s*[\.\s/\\-]\s*(\d{1,3})\b/giu
    ];
    for (const pat of patterns) {
      let m;
      while ((m = pat.exec(q)) !== null) {
        const pair = [String(parseInt(m[1], 10)), String(parseInt(m[2], 10))];
        const key = pair.join(':');
        if (!seen.has(key)) {
          seen.add(key);
          refs.push(pair);
        }
      }
    }
    return refs;
  }

  function tokenizeQuery(query) {
    const rawWords = String(query || '').match(/[0-9A-Za-zА-Яа-яЁё\-]+/g) || [];
    const tokens = [];
    const seen = new Set();
    for (const w of rawWords) {
      const low = w.toLowerCase();
      if (STOP_WORDS.has(low)) continue;
      if (w.length >= 3 || SHORT_DOMAIN_TOKENS.has(low)) {
        if (!seen.has(low)) {
          seen.add(low);
          tokens.push(low);
        }
      }
    }
    if (!tokens.length) {
      for (const w of rawWords) {
        const low = w.toLowerCase();
        if (w.length >= 2 && !seen.has(low)) {
          seen.add(low);
          tokens.push(low);
        }
        if (tokens.length >= 6) break;
      }
    }
    return tokens.slice(0, 14);
  }

  function buildKbIndexFromPassports(passports) {
    const docs = [];
    const chunks = [];
    const stats = {};
    for (const p of passports || []) {
      const docId = String(p.doc_id || p.title || '');
      const category = String(p.category || '');
      const title = String(p.title || '');
      const url = String(p.url || '');
      const updated = String(p.updated || '');
      const content = String(p.content || '');
      docs.push({ doc_id: docId, category, title, url, updated });
      stats[category || 'Прочее'] = (stats[category || 'Прочее'] || 0) + 1;
      for (const ch of splitIntoChunks(content)) {
        chunks.push({
          doc_id: docId,
          category,
          title,
          url,
          text: ch,
          searchLow: (title + '\n' + ch).toLowerCase()
        });
      }
    }
    return { docs, chunks, stats, updatedAt: new Date().toISOString() };
  }

  function searchKbLocal(kb, query, categoryFilter = 'Все разделы', limit = 10) {
    if (!kb || !Array.isArray(kb.chunks) || !kb.chunks.length) return [];

    const results = [];
    const seenKeys = new Set();
    const addHit = (ch) => {
      const k = ch.title + '::' + ch.text.slice(0, 100);
      if (!seenKeys.has(k)) {
        seenKeys.add(k);
        results.push({ category: ch.category, title: ch.title, url: ch.url, text: ch.text });
      }
    };

    // 1. Прямые ссылки на Том/Раздел ИД («ИД 9 1», «Том 9 Раздел 1», «Т9.Р1»)
    const refs = extractExplicitIdRefs(query);
    if (refs.length && (!categoryFilter || categoryFilter === 'Все разделы' || categoryFilter === 'Анализ ИД')) {
      const matchedDocIds = [];
      for (const d of kb.docs) {
        if (d.category !== 'Анализ ИД') continue;
        for (const [vol, sec] of refs) {
          const rx = new RegExp(`том\\s*№?\\s*0?${vol}\\b[\\s\\.,;:-]{0,12}разд(?:ел|\\.)?\\s*№?\\s*0?${sec}\\b`, 'i');
          if (rx.test(d.title)) {
            if (!matchedDocIds.includes(d.doc_id)) matchedDocIds.push(d.doc_id);
            break;
          }
        }
      }
      for (const docId of matchedDocIds.slice(0, 2)) {
        let taken = 0;
        for (const ch of kb.chunks) {
          if (ch.doc_id === docId) {
            addHit(ch);
            taken++;
            if (taken >= 6 || results.length >= Math.min(6, limit)) break;
          }
        }
      }
    }

    // 2. Полнотекстовый ранжированный поиск по ключевым словам
    const tokens = tokenizeQuery(query);
    if (tokens.length && results.length < limit) {
      const scored = [];
      for (const ch of kb.chunks) {
        if (categoryFilter && categoryFilter !== 'Все разделы' && ch.category !== categoryFilter) continue;
        const hay = ch.searchLow || (ch.title + '\n' + ch.text).toLowerCase();
        const titleLow = ch.title.toLowerCase();
        let score = 0;
        let matchedTokens = 0;
        for (const tok of tokens) {
          const idx = hay.indexOf(tok);
          if (idx !== -1) {
            matchedTokens++;
            score += titleLow.includes(tok) ? 5 : 2;
            // Дополнительный вес за повторяемость термина в чанке
            const secondIdx = hay.indexOf(tok, idx + tok.length);
            if (secondIdx !== -1) score += 1;
          }
        }
        if (matchedTokens > 0) {
          score += matchedTokens * 1.5;
          scored.push({ score, ch });
        }
      }
      scored.sort((a, b) => b.score - a.score);
      for (const item of scored) {
        addHit(item.ch);
        if (results.length >= limit) break;
      }
    }

    return results.slice(0, limit);
  }

  function getCatalogSummary(kb, categoryFilter = 'Все разделы') {
    if (!kb || !kb.docs || !kb.docs.length) return '';
    const grouped = {};
    for (const d of kb.docs) {
      if (categoryFilter && categoryFilter !== 'Все разделы' && d.category !== categoryFilter) continue;
      const cat = d.category || 'Прочее';
      if (!grouped[cat]) grouped[cat] = [];
      grouped[cat].push(d.title || '');
    }
    const lines = [];
    for (const cat of ['Анализ проекта', 'Анализ ИД', 'Анализ заводской']) {
      if (grouped[cat] && grouped[cat].length) {
        const titles = grouped[cat].slice().sort();
        lines.push(`• ${cat} (${titles.length} док.): ${titles.slice(0, 80).join('; ')}`);
        if (titles.length > 80) lines.push(`  ... и ещё ${titles.length - 80} док.`);
        delete grouped[cat];
      }
    }
    for (const [cat, titles] of Object.entries(grouped)) {
      lines.push(`• ${cat} (${titles.length} док.): ${titles.slice(0, 50).join('; ')}`);
    }
    return lines.join('\n');
  }

  function sampleOverviewChunks(kb, categoryFilter = 'Все разделы', limit = 9) {
    if (!kb || !kb.chunks || !kb.chunks.length) return [];
    const cats = (categoryFilter && categoryFilter !== 'Все разделы')
      ? [categoryFilter]
      : ['Анализ проекта', 'Анализ ИД', 'Анализ заводской'];
    const perCat = Math.max(2, Math.floor(limit / Math.max(1, cats.length)));
    const out = [];
    for (const cat of cats) {
      const seenDoc = new Set();
      let cnt = 0;
      for (const ch of kb.chunks) {
        if (ch.category !== cat || seenDoc.has(ch.doc_id)) continue;
        seenDoc.add(ch.doc_id);
        out.push({ category: ch.category, title: ch.title, url: ch.url, text: ch.text.slice(0, 1400) });
        cnt++;
        if (cnt >= perCat) break;
      }
    }
    return out.slice(0, limit);
  }

  // ==================== РЕНДЕР MARKDOWN (БЕЗОПАСНЫЙ) ====================
  function renderInlineMd(line) {
    let s = esc(line);
    // Ссылки [текст](https://...)
    s = s.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
    // Код `...`
    s = s.replace(/`([^`]+)`/g, '<code>$1</code>');
    // Жирный **...**
    s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    // Курсив *...*
    s = s.replace(/(^|[^\w*])\*([^*\n]+)\*(?!\*)/g, '$1<em>$2</em>');
    return s;
  }

  function renderMarkdown(rawText) {
    const text = String(rawText || '').replace(/\r\n/g, '\n');
    const lines = text.split('\n');
    const html = [];
    let i = 0;

    while (i < lines.length) {
      const ln = lines[i];

      // Fenced code block
      if (ln.trim().startsWith('```')) {
        const codeLines = [];
        i++;
        while (i < lines.length && !lines[i].trim().startsWith('```')) {
          codeLines.push(esc(lines[i]));
          i++;
        }
        i++;
        html.push(`<pre><code>${codeLines.join('\n')}</code></pre>`);
        continue;
      }

      // Markdown table
      if (ln.includes('|') && i + 1 < lines.length && /^\s*\|?[\s:-]+\|[\s|:-]*$/.test(lines[i + 1])) {
        const splitRow = (r) => r.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
        const headers = splitRow(ln);
        i += 2;
        const rows = [];
        while (i < lines.length && lines[i].includes('|') && lines[i].trim()) {
          rows.push(splitRow(lines[i]));
          i++;
        }
        let tbl = '<div class="md-table-wrap"><table><thead><tr>';
        headers.forEach((h) => { tbl += `<th>${renderInlineMd(h)}</th>`; });
        tbl += '</tr></thead><tbody>';
        rows.forEach((r) => {
          tbl += '<tr>';
          headers.forEach((_, idx) => { tbl += `<td>${renderInlineMd(r[idx] || '')}</td>`; });
          tbl += '</tr>';
        });
        tbl += '</tbody></table></div>';
        html.push(tbl);
        continue;
      }

      // Headings
      const hm = ln.match(/^(#{1,4})\s+(.+)$/);
      if (hm) {
        const lvl = hm[1].length;
        html.push(`<h${lvl}>${renderInlineMd(hm[2])}</h${lvl}>`);
        i++;
        continue;
      }

      // Unordered list
      if (/^\s*[-*•]\s+/.test(ln)) {
        html.push('<ul>');
        while (i < lines.length && /^\s*[-*•]\s+/.test(lines[i])) {
          html.push(`<li>${renderInlineMd(lines[i].replace(/^\s*[-*•]\s+/, ''))}</li>`);
          i++;
        }
        html.push('</ul>');
        continue;
      }

      // Ordered list
      if (/^\s*\d+\.\s+/.test(ln)) {
        html.push('<ol>');
        while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
          html.push(`<li>${renderInlineMd(lines[i].replace(/^\s*\d+\.\s+/, ''))}</li>`);
          i++;
        }
        html.push('</ol>');
        continue;
      }

      if (!ln.trim()) {
        i++;
        continue;
      }

      // Paragraph
      const pLines = [];
      while (
        i < lines.length &&
        lines[i].trim() &&
        !lines[i].trim().startsWith('```') &&
        !/^#{1,4}\s+/.test(lines[i]) &&
        !/^\s*[-*•]\s+/.test(lines[i]) &&
        !/^\s*\d+\.\s+/.test(lines[i])
      ) {
        if (lines[i].includes('|') && i + 1 < lines.length && /^\s*\|?[\s:-]+\|[\s|:-]*$/.test(lines[i + 1])) {
          break;
        }
        pLines.push(renderInlineMd(lines[i]));
        i++;
      }
      if (pLines.length) {
        html.push(`<p>${pLines.join('<br>')}</p>`);
      }
    }

    return html.join('\n') || `<p>${esc(text)}</p>`;
  }

  // ==================== БРЕНДИНГ И ПАСХАЛКИ ====================
  function applyBrandOfSession() {
    let launches = parseInt(localStorage.getItem(STORAGE_KEYS.LAUNCHES) || '0', 10) || 0;
    launches += 1;
    localStorage.setItem(STORAGE_KEYS.LAUNCHES, String(launches));

    let brand = DEFAULT_BRAND;
    if (launches > 1 && Math.floor(Math.random() * 10) === 0) {
      brand = EASTER_EGGS[Math.floor(Math.random() * EASTER_EGGS.length)];
    }
    $('brandTitle').textContent = brand[0];
    $('brandSlogan').textContent = brand[1];
    $('homeEngineFooter').textContent = ENGINE_FOOTER;
    $('lockEngineFooter').textContent = ENGINE_FOOTER;
  }

  // ==================== ЭКРАН БЛОКИРОВКИ / ПРИГЛАШЕНИЯ ====================
  function showLockScreen(mode, errorText = '') {
    $('appShell').classList.add('hidden');
    $('lockScreen').classList.remove('hidden');

    ['lockStateChecking', 'lockStateIosInstall', 'lockStateRedeem', 'lockStateManual'].forEach((id) => {
      $(id).classList.add('hidden');
    });

    if (mode === 'checking') {
      $('lockStateChecking').classList.remove('hidden');
    } else if (mode === 'ios_install') {
      $('iosInviteUser').textContent = state.pendingInviteInfo?.name || 'Сотрудник ПТО';
      $('lockStateIosInstall').classList.remove('hidden');
    } else if (mode === 'redeem') {
      $('redeemInviteUser').textContent = state.pendingInviteInfo?.name || 'Сотрудник ПТО';
      $('lockStateRedeem').classList.remove('hidden');
    } else {
      const errBox = $('lockErrorBox');
      if (errorText) {
        errBox.textContent = errorText;
        errBox.classList.remove('hidden');
      } else {
        errBox.classList.add('hidden');
      }
      $('lockStateManual').classList.remove('hidden');
    }
  }

  async function processInviteCode(code, forceRedeemNow = false) {
    state.pendingInviteCode = code;
    showLockScreen('checking');
    try {
      const check = await gasGet({ action: 'mobile_check_invite', invite: code }, 20000);
      if (!check.ok) {
        stripInviteFromUrl();
        showLockScreen('manual', check.message || 'Недействительная ссылка-приглашение.');
        return;
      }
      state.pendingInviteInfo = check;

      // Если запущено с иконки рабочего стола (PWA standalone) или пользователь нажал кнопку — активируем сразу!
      if (forceRedeemNow || isStandalone()) {
        await redeemCurrentInvite();
        return;
      }

      // На iPhone в Safari показываем инструкцию добавления на экран «Домой» ДО сжигания ссылки
      if (isIos()) {
        showLockScreen('ios_install');
        return;
      }

      // На Android / ПК — просим явное подтверждение нажатием кнопки (защита от случайных превью в мессенджерах)
      showLockScreen('redeem');
    } catch (e) {
      showLockScreen('manual', 'Не удалось проверить ссылку: ' + (e.message || e));
    }
  }

  async function redeemCurrentInvite() {
    const code = state.pendingInviteCode;
    if (!code) return;
    showLockScreen('checking');
    try {
      const res = await gasPost({
        action: 'mobile_redeem_invite',
        invite_code: code,
        device_info: getDeviceLabel(),
        is_standalone: isStandalone()
      }, 25000);

      if (!res.ok || !res.session_token) {
        stripInviteFromUrl();
        showLockScreen('manual', res.message || res.error || 'Не удалось активировать приглашение.');
        return;
      }

      state.session = {
        token: res.session_token,
        user: res.user || { name: state.pendingInviteInfo?.name || 'Сотрудник ПТО', role: 'Справочник ПТО' }
      };
      saveSession();
      stripInviteFromUrl();
      logEvent(`Активирован доступ: ${state.session.user.name} (${getDeviceLabel()})`);
      await enterApp();
      showToast(`Добро пожаловать, ${state.session.user.name}!`);
    } catch (e) {
      showLockScreen('manual', 'Ошибка активации: ' + (e.message || e));
    }
  }

  // ==================== ВХОД В ПРИЛОЖЕНИЕ ====================
  async function enterApp() {
    $('lockScreen').classList.add('hidden');
    $('appShell').classList.remove('hidden');

    applyBrandOfSession();
    renderObjectSlider();
    renderHomeQuickChips();
    renderChatQuickChips();
    updateUserHeader();
    updateOfflineBadge();
    maybeShowInstallBanner();

    // Подгружаем локальный кэш IndexedDB для текущего объекта сразу (мгновенно, работает офлайн)
    await loadKbFromCache(state.activeObject);
    ensureActiveChat(state.activeObject);
    renderChatScreen();

    // Фоновая проверка доступа, списка объектов, ссылок, моделей и синхронизация базы
    if (navigator.onLine) {
      verifySessionAndBootstrap();
    }
  }

  async function verifySessionAndBootstrap() {
    if (!state.session?.token) return;
    try {
      const who = await gasGet({ action: 'mobile_whoami', token: state.session.token }, 20000);
      if (who.ok && who.user) {
        state.session.user = { id: who.user_id || '', name: who.user, role: who.role || 'Справочник ПТО' };
        saveSession();
        updateUserHeader();
      }
    } catch (e) {
      logEvent('whoami err: ' + e.message);
      return;
    }

    // Параллельно подгружаем список объектов, ссылки текущего объекта и модели
    Promise.allSettled([
      refreshObjectsList(),
      fetchObjectLinks(state.activeObject, true),
      refreshModelsList()
    ]).then(() => {
      renderObjectSlider();
      updateCloudButtonsState();
    });

    // Если для объекта база ещё пустая или старше 4 часов — синхронизируем автоматически
    const kb = state.kbByObj[state.activeObject];
    const stale = !kb || !kb.docs?.length || !kb.updatedAt || (Date.now() - new Date(kb.updatedAt).getTime() > 4 * 3600 * 1000);
    if (stale) {
      syncKbFromCloud(state.activeObject, true);
    }
  }

  function updateUserHeader() {
    const name = state.session?.user?.name || 'Сотрудник ПТО';
    $('homeUserBadge').textContent = `👤 ${name}`;
    $('homeObjName').textContent = state.activeObject;
    $('drawerObjName').textContent = state.activeObject;
    const sbUser = $('sbUserChip');
    if (sbUser) sbUser.textContent = `👤 ${name}`;
  }

  function updateOfflineBadge() {
    const off = !navigator.onLine;
    $('offlinePill').classList.toggle('hidden', !off);
  }

  // ==================== ОБЪЕКТЫ И ССЫЛКИ GOOGLE ====================
  async function refreshObjectsList() {
    if (!state.session?.token) return;
    try {
      const res = await gasGet({ action: 'list_objects', token: state.session.token }, 20000);
      if (res.ok && res.objects && typeof res.objects === 'object') {
        const merged = [...DEFAULT_OBJECTS];
        Object.keys(res.objects).forEach((k) => {
          const clean = String(k || '').trim();
          if (clean && !merged.includes(clean)) merged.push(clean);
        });
        state.objects = merged;
        localStorage.setItem(STORAGE_KEYS.OBJECTS_CACHE, JSON.stringify(merged));
      }
    } catch (e) {
      logEvent('list_objects err: ' + e.message);
    }
  }

  function renderObjectSlider() {
    const box = $('objSlider');
    if (!box) return;
    box.innerHTML = state.objects.map((name) => `
      <button class="obj-pill ${name === state.activeObject ? 'active' : ''}" data-obj="${esc(name)}" role="tab" aria-selected="${name === state.activeObject}">
        ${esc(name)}
      </button>
    `).join('');
    box.querySelectorAll('.obj-pill').forEach((btn) => {
      btn.onclick = () => switchObject(btn.dataset.obj);
    });
  }

  async function switchObject(newObj) {
    if (!newObj || newObj === state.activeObject) return;
    if (state.sending) {
      showToast('Дождитесь завершения текущего ответа');
      return;
    }
    state.activeObject = newObj;
    localStorage.setItem(STORAGE_KEYS.ACTIVE_OBJ, newObj);
    renderObjectSlider();
    updateUserHeader();
    await loadKbFromCache(newObj);
    ensureActiveChat(newObj);
    renderChatScreen();
    updateCloudButtonsState();

    if (navigator.onLine) {
      fetchObjectLinks(newObj, true).then(updateCloudButtonsState);
      const kb = state.kbByObj[newObj];
      if (!kb || !kb.docs?.length) {
        syncKbFromCloud(newObj, true);
      }
    }
    showToast(`Объект: ${newObj}`, 1600);
  }

  async function fetchObjectLinks(objectId, silent = false) {
    if (!state.session?.token) return null;
    try {
      const res = await gasGet({ action: 'get_object_links', object: objectId, token: state.session.token }, 20000);
      if (res.ok) {
        state.linksCache[objectId] = res;
        localStorage.setItem(STORAGE_KEYS.LINKS_CACHE, JSON.stringify(state.linksCache));
        return res;
      }
    } catch (e) {
      if (!silent) showToast('Не удалось получить ссылки: ' + e.message);
    }
    return state.linksCache[objectId] || null;
  }

  function updateCloudButtonsState() {
    const links = state.linksCache[state.activeObject] || {};
    const hasVol = Boolean(links.volumes_sheet_url);
    const volBtn = $('btnOpenVolumes');
    if (volBtn) volBtn.classList.toggle('hidden', !hasVol);
    const sbVolBtn = $('sbOpenVolumes');
    if (sbVolBtn) sbVolBtn.classList.toggle('hidden', !hasVol);
  }

  async function openCloudLink(key, label) {
    const obj = state.activeObject;
    let links = state.linksCache[obj];
    if (!links || !links[key]) {
      showToast(`Загружаю ссылку «${label}»...`);
      links = await fetchObjectLinks(obj, false);
    }
    const url = links && links[key];
    if (!url) {
      showToast(`Для объекта «${obj}» ссылка «${label}» не настроена.`);
      return;
    }
    window.open(url, '_blank', 'noopener,noreferrer');
  }

  // ==================== СИНХРОНИЗАЦИЯ БАЗЫ ЗНАНИЙ ====================
  async function loadKbFromCache(objectId) {
    if (!state.kbByObj[objectId]) {
      const cached = await idbGetKb(objectId);
      if (cached && Array.isArray(cached.docs)) {
        state.kbByObj[objectId] = cached;
      } else {
        state.kbByObj[objectId] = { docs: [], chunks: [], stats: {}, updatedAt: '' };
      }
    }
    updateKbStatsUi();
  }

  function updateKbStatsUi() {
    const kb = state.kbByObj[state.activeObject] || { docs: [], stats: {} };
    const total = kb.docs ? kb.docs.length : 0;
    const parts = Object.entries(kb.stats || {}).map(([k, v]) => {
      const short = k.replace('Анализ проекта', 'РД').replace('Анализ ИД', 'ИД').replace('Анализ заводской', 'ЗД');
      return `${short}: ${v}`;
    });
    const text = total
      ? `База (${state.activeObject}): ${total} док.` + (parts.length ? ` (${parts.join(', ')})` : '')
      : `База (${state.activeObject}): не загружена`;
    $('homeKbBadge').textContent = text;
    $('chatKbMiniStat').textContent = total ? `База: ${total} док.` : 'База пуста';
  }

  async function syncKbFromCloud(objectId = state.activeObject, silent = false) {
    if (state.syncing) return;
    if (!navigator.onLine) {
      if (!silent) showToast('Нет интернета — используется офлайн-кэш телефона');
      return;
    }
    if (!state.session?.token) return;
    state.syncing = true;
    const btnHome = $('btnSyncKbHome');
    const btnChat = $('btnSyncKbChat');
    if (btnHome) { btnHome.disabled = true; btnHome.textContent = 'Синхронизация базы...'; }
    if (btnChat) { btnChat.disabled = true; btnChat.textContent = '↻ ...'; }
    if (!silent) showToast(`Загружаю паспорта «${objectId}» из Google Drive...`, 4000);

    try {
      const res = await gasGet({
        action: 'export_passports',
        object: objectId,
        token: state.session.token
      }, 95000);

      if (!res.ok) throw new Error(res.error || 'Ошибка выгрузки паспортов');

      const indexed = buildKbIndexFromPassports(res.passports || []);
      state.kbByObj[objectId] = indexed;
      await idbPutKb(objectId, indexed);
      updateKbStatsUi();
      logEvent(`Синхронизация KB (${objectId}): ${indexed.docs.length} паспортов`);
      if (!silent) {
        showToast(`База «${objectId}» обновлена: ${indexed.docs.length} док. (доступно офлайн)`);
      }
    } catch (e) {
      logEvent(`Ошибка sync KB (${objectId}): ${e.message}`);
      if (!silent) showToast('Ошибка синхронизации: ' + e.message, 4000);
    } finally {
      state.syncing = false;
      if (btnHome) { btnHome.disabled = false; btnHome.textContent = 'Синхронизировать базу из Google Drive'; }
      if (btnChat) { btnChat.disabled = false; btnChat.textContent = '↻ База'; }
    }
  }

  async function refreshModelsList() {
    if (!state.session?.token) return;
    try {
      const res = await gasGet({ action: 'list_models', object: state.activeObject, task: 'chat', token: state.session.token }, 15000);
      if (res.ok && Array.isArray(res.models) && res.models.length) {
        const list = res.models.filter((m) => /flash|gemini-4|gemini-3/i.test(String(m)));
        if (list.length) {
          state.models = list.slice(0, 8).map((id) => ({ id, label: id }));
        }
      }
    } catch {}
    renderModelSelect();
  }

  function renderModelSelect() {
    const sel = $('chatModelSelect');
    if (!sel) return;
    const saved = localStorage.getItem(STORAGE_KEYS.MODEL) || DEFAULT_MODEL;
    sel.innerHTML = state.models.map((m) => `<option value="${esc(m.id)}">${esc(m.label)}</option>`).join('');
    if (state.models.some((m) => m.id === saved)) {
      sel.value = saved;
    } else if (state.models.length) {
      sel.value = state.models[0].id;
    }
  }

  // ==================== МУЛЬТИЧАТ И ПАМЯТЬ ====================
  function getObjChatBucket(objectId = state.activeObject) {
    if (!state.chatsByObj[objectId]) {
      state.chatsByObj[objectId] = { activeId: '', chats: [] };
    }
    return state.chatsByObj[objectId];
  }

  function createNewChat(objectId = state.activeObject) {
    const bucket = getObjChatBucket(objectId);
    const id = 'ch_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);
    const chat = {
      id,
      title: 'Новый чат',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      summary: '',
      summarizedCount: 0,
      messages: []
    };
    bucket.chats.unshift(chat);
    bucket.activeId = id;
    saveChats();
    return chat;
  }

  function ensureActiveChat(objectId = state.activeObject) {
    const bucket = getObjChatBucket(objectId);
    if (!bucket.chats.length) return createNewChat(objectId);
    let active = bucket.chats.find((c) => c.id === bucket.activeId);
    if (!active) {
      active = bucket.chats[0];
      bucket.activeId = active.id;
      saveChats();
    }
    return active;
  }

  function getActiveChat() {
    return ensureActiveChat(state.activeObject);
  }

  function renderHomeQuickChips() {
    const wrap = $('homeQuickChips');
    if (!wrap) return;
    wrap.innerHTML = QUICK_PROMPTS.map((q, idx) =>
      `<button class="quick-chip" data-hq="${idx}">${esc(q.label)}</button>`
    ).join('');
    wrap.querySelectorAll('.quick-chip').forEach((btn) => {
      btn.onclick = () => {
        const q = QUICK_PROMPTS[Number(btn.dataset.hq)];
        switchTab('chat');
        $('chatInput').value = q.text;
        sendChatMessage();
      };
    });
  }

  function renderChatQuickChips() {
    const wrap = $('chatQuickBar');
    if (!wrap) return;
    wrap.innerHTML = QUICK_PROMPTS.map((q, idx) =>
      `<button class="quick-chip" data-cq="${idx}">${esc(q.label)}</button>`
    ).join('');
    wrap.querySelectorAll('.quick-chip').forEach((btn) => {
      btn.onclick = () => {
        const q = QUICK_PROMPTS[Number(btn.dataset.cq)];
        $('chatInput').value = q.text;
        sendChatMessage();
      };
    });
  }

  function renderChatScreen(scrollMode = 'bottom') {
    const chat = getActiveChat();
    const titleStr = chat.title || 'Новый чат';
    $('activeChatTitleShort').textContent = titleStr;
    const deskTitle = $('desktopChatTitle');
    if (deskTitle) deskTitle.textContent = `${titleStr} — ${state.activeObject}`;
    updateKbStatsUi();
    renderChatsDrawerList();

    const box = $('chatMessages');
    if (!chat.messages.length) {
      box.innerHTML = `
        <div class="chat-empty">
          <img src="icons/mascot.png" alt="Подручный ПТО" />
          <h3>Спросить за проект — ${esc(state.activeObject)}</h3>
          <p>Задайте вопрос по РД/ПД, ИД или ЗД, укажите шифр или комплект (например, <b>«ИД 9 1»</b>, <b>«марка бетона»</b>) — или нажмите на значок 🔍 слева для мгновенного офлайн-поиска по базе телефона.</p>
        </div>
      `;
      return;
    }

    box.innerHTML = chat.messages.map((m, idx) => {
      if (m.role === 'user') {
        return `
          <div class="msg-wrap user" data-msg-idx="${idx}">
            <div class="msg-bubble">${esc(m.text).replace(/\n/g, '<br>')}</div>
          </div>
        `;
      }
      if (m.role === 'sys') {
        return `
          <div class="msg-wrap sys" data-msg-idx="${idx}">
            <div class="msg-bubble">${renderMarkdown(m.text)}</div>
          </div>
        `;
      }
      const sourcesHtml = (Array.isArray(m.sources) && m.sources.length)
        ? `<div class="msg-sources">
            <div class="msg-sources-title">Источники Google Drive (${m.sources.length}):</div>
            ${m.sources.map((s) => s.url
              ? `<a class="source-link" href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">📄 ${esc(s.category ? `[${s.category}] ` : '')}${esc(s.title)} ↗</a>`
              : `<span class="source-link">📄 ${esc(s.title)}</span>`
            ).join('')}
          </div>`
        : '';

      return `
        <div class="msg-wrap ai" data-msg-idx="${idx}">
          <div class="msg-bubble">
            <div class="msg-head">
              <span class="msg-role">${m.isLocal ? '🔍 Локальный поиск (0 API)' : '🤖 Подручный ПТО'}</span>
              <button class="msg-copy-btn" data-copy-idx="${idx}">Копировать</button>
            </div>
            <div class="md-body">${renderMarkdown(m.text)}</div>
            ${sourcesHtml}
          </div>
        </div>
      `;
    }).join('');

    box.querySelectorAll('.msg-copy-btn').forEach((btn) => {
      btn.onclick = () => {
        const msg = chat.messages[Number(btn.dataset.copyIdx)];
        if (!msg) return;
        navigator.clipboard?.writeText(msg.text || '')
          .then(() => showToast('Ответ скопирован'))
          .catch(() => showToast('Выделите текст для копирования'));
      };
    });

    if (scrollMode === 'last_ai_top') {
      const lastAi = box.querySelector('.msg-wrap.ai:last-of-type');
      if (lastAi) {
        lastAi.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
    }
    box.scrollTop = box.scrollHeight;
  }

  function buildGeminiPrompt(question, kb, chat, categoryFilter, useWebNorms) {
    const objName = state.activeObject;
    const recentTurns = [];
    for (let i = 0; i < chat.messages.length; i++) {
      const m = chat.messages[i];
      if (m.role === 'user') {
        const next = chat.messages[i + 1];
        if (next && next.role === 'ai' && !next.isLocal) {
          recentTurns.push({ question: m.text, answer: next.text });
        }
      }
    }
    const tailTurns = recentTurns.slice(-6);
    const cleanSummary = String(chat.summary || '').trim();

    const qLow = question.toLowerCase();
    const isOverview = [
      'сводк', 'все загружен', 'всем загружен', 'все раздел', 'всем раздел',
      'какие раздел', 'какие документ', 'перечень', 'список раздел', 'что загруж', 'обзор'
    ].some((kw) => qLow.includes(kw));

    const catalogText = getCatalogSummary(kb, categoryFilter);
    const hits = searchKbLocal(kb, question, categoryFilter, 10);

    // Контекстный подмес для уточняющих вопросов
    if ((tailTurns.length || cleanSummary) && (question.split(/\s+/).length <= 12 || hits.length < 4)) {
      const seed = [];
      if (tailTurns.length) seed.push(tailTurns[tailTurns.length - 1].question);
      if (cleanSummary) seed.push(cleanSummary.slice(0, 350));
      if (seed.length) {
        const ctxHits = searchKbLocal(kb, seed.join(' ') + ' ' + question, categoryFilter, 6);
        const seen = new Set(hits.map((h) => h.title + '::' + h.text.slice(0, 100)));
        for (const ch of ctxHits) {
          const k = ch.title + '::' + ch.text.slice(0, 100);
          if (!seen.has(k)) {
            hits.push(ch);
            seen.add(k);
          }
        }
      }
    }

    if (isOverview || hits.length < 3) {
      const existingTitles = new Set(hits.map((h) => h.title));
      for (const s of sampleOverviewChunks(kb, categoryFilter, 9)) {
        if (!existingTitles.has(s.title)) {
          hits.push(s);
          existingTitles.add(s.title);
        }
      }
    }

    const contextBlocks = [];
    const sources = [];
    const seenTitles = new Set();
    hits.slice(0, 12).forEach((h, i) => {
      contextBlocks.push(`[Источник ${i + 1}: ${h.category} | ${h.title}]\n${h.text}`);
      if (!seenTitles.has(h.title)) {
        seenTitles.add(h.title);
        sources.push({ category: h.category, title: h.title, url: h.url });
      }
    });

    const parts = [];
    if (catalogText) parts.push(`=== КАТАЛОГ ПАСПОРТОВ В GOOGLE DRIVE (${objName}) ===\n${catalogText}`);
    if (contextBlocks.length) parts.push(`=== НАЙДЕННЫЕ ФРАГМЕНТЫ ПАСПОРТОВ (${objName}) ===\n${contextBlocks.join('\n\n---\n\n')}`);
    if (cleanSummary) parts.push(`=== КРАТКАЯ ВЫЖИМКА ПРЕДЫДУЩЕЙ БЕСЕДЫ ===\n${cleanSummary}`);
    if (tailTurns.length) {
      const histLines = tailTurns.map((t, idx) => {
        const maxAns = idx === tailTurns.length - 1 ? 2200 : 900;
        const a = t.answer.length > maxAns ? (t.answer.slice(0, maxAns).trimEnd() + '…') : t.answer;
        return `Пользователь: ${t.question}\nАссистент: ${a}`;
      });
      parts.push(`=== ПОСЛЕДНИЕ СООБЩЕНИЯ БЕСЕДЫ ===\n${histLines.join('\n\n')}`);
    }

    const contextText = parts.length
      ? parts.join('\n\n')
      : '(В облачной базе Google Drive паспортов по этому объекту пока не найдено.)';

    const normsRule = useWebNorms
      ? 'При необходимости ссылайся на действующие СП/ГОСТ из поиска Google (приоритет: docs.cntd.ru, minstroyrf.gov.ru, faufcc.ru, rst.gov.ru) с указанием статуса (Действует/Утратил силу).'
      : 'Отвечай строго на основе приведённого каталога, фрагментов облачной базы знаний объекта (Google Drive) и истории текущей беседы. Если данных не хватает — прямо напиши об этом.';

    const prompt =
      `Ты — главный инженер ПТО объекта «${objName}».\n` +
      `Ответь на вопрос чётко, конкретно, без воды, с указанием шифров, осей, отметок, марок и номеров документов.\n` +
      `Учитывай историю текущей беседы, если новый вопрос продолжает или уточняет предыдущий.\n` +
      `${normsRule}\n\n` +
      `${contextText}\n\n` +
      `=== ТЕКУЩИЙ ВОПРОС ===\n${question}`;

    return { prompt, sources };
  }

  async function runLocalSearch() {
    const inp = $('chatInput');
    const q = (inp.value || '').trim();
    if (!q) {
      showToast('Введите фразу для офлайн-поиска (например, марку бетона или «ИД 9 1»)');
      return;
    }
    const kb = state.kbByObj[state.activeObject];
    if (!kb || !kb.docs?.length) {
      showToast('Локальный кэш пуст — сначала нажмите «↻ База» при наличии интернета');
      return;
    }
    const chat = getActiveChat();
    if (chat.messages.length === 0) chat.title = q.slice(0, 42);
    const cat = $('chatCategorySelect').value || 'Все разделы';
    const hits = searchKbLocal(kb, q, cat, 8);

    chat.messages.push({ role: 'user', text: q, at: new Date().toISOString() });
    if (!hits.length) {
      chat.messages.push({
        role: 'ai',
        isLocal: true,
        text: `По запросу **«${q}»** в локальном кэше объекта **${state.activeObject}** совпадений не найдено.`,
        sources: [],
        at: new Date().toISOString()
      });
    } else {
      const snippets = hits.map((h, i) =>
        `### ${i + 1}. ${h.title} (${h.category || 'Документ'})\n${h.text.slice(0, 700)}${h.text.length > 700 ? '…' : ''}`
      ).join('\n\n');
      const seen = new Set();
      const sources = [];
      hits.forEach((h) => {
        if (!seen.has(h.title)) {
          seen.add(h.title);
          sources.push({ category: h.category, title: h.title, url: h.url });
        }
      });
      chat.messages.push({
        role: 'ai',
        isLocal: true,
        text: `Найдено фрагментов в кэше телефона: **${hits.length}**\n\n${snippets}`,
        sources,
        at: new Date().toISOString()
      });
    }
    chat.updatedAt = new Date().toISOString();
    saveChats();
    inp.value = '';
    autoResizeTextarea(inp);
    renderChatScreen('last_ai_top');
  }

  async function sendChatMessage() {
    if (state.sending) return;
    const inp = $('chatInput');
    const question = (inp.value || '').trim();
    if (!question) return;

    if (!navigator.onLine) {
      showToast('Нет сети — запускаю мгновенный офлайн-поиск по кэшу телефона');
      await runLocalSearch();
      return;
    }

    const objId = state.activeObject;
    let kb = state.kbByObj[objId];
    if (!kb || !kb.docs?.length) {
      await syncKbFromCloud(objId, true);
      kb = state.kbByObj[objId];
    }

    const chat = getActiveChat();
    if (chat.messages.length === 0) {
      chat.title = question.slice(0, 46);
    }

    const categoryFilter = $('chatCategorySelect').value || 'Все разделы';
    const useWebNorms = $('chatWebNormsCheck').checked;
    const modelName = $('chatModelSelect').value || DEFAULT_MODEL;

    // Строим промпт ДО добавления текущего user-сообщения в историю
    const { prompt, sources } = buildGeminiPrompt(question, kb, chat, categoryFilter, useWebNorms);

    chat.messages.push({ role: 'user', text: question, at: new Date().toISOString() });
    chat.updatedAt = new Date().toISOString();
    saveChats();

    inp.value = '';
    autoResizeTextarea(inp);
    renderChatScreen('bottom');

    // Показываем индикатор набора
    const box = $('chatMessages');
    const typingEl = document.createElement('div');
    typingEl.className = 'msg-wrap ai';
    typingEl.innerHTML = `<div class="msg-bubble"><div class="typing-indicator"><div class="spinner" style="width:16px;height:16px;border-width:2px;margin:0"></div> Думаю по базе ${esc(objId)}...</div></div>`;
    box.appendChild(typingEl);
    box.scrollTop = box.scrollHeight;

    state.sending = true;
    $('btnSendChat').disabled = true;

    try {
      const res = await gasPost({
        action: 'gemini_proxy',
        token: state.session.token,
        object: objId,
        task: 'chat',
        model: modelName,
        prompt,
        temperature: 0.2,
        use_google_search: useWebNorms
      }, 140000);

      if (!res.ok) {
        throw new Error(res.error || `HTTP ${res.status || 500}`);
      }

      const answerText = String(res.text || '').trim() || 'Модель вернула пустой ответ.';
      chat.messages.push({
        role: 'ai',
        text: answerText,
        sources,
        model: modelName,
        at: new Date().toISOString()
      });
      chat.updatedAt = new Date().toISOString();
      saveChats();
      renderChatScreen('last_ai_top');

      // Фоновое обновление накопительной памяти беседы (как в десктопе v23.2)
      maybeUpdateChatMemoryInBg(chat, objId);
    } catch (e) {
      logEvent('chat err: ' + e.message);
      chat.messages.push({
        role: 'sys',
        text: `**Ошибка запроса:** ${e.message}\n\nВы можете повторить вопрос или нажать значок 🔍 для офлайн-поиска по базе.`,
        at: new Date().toISOString()
      });
      saveChats();
      renderChatScreen('bottom');
    } finally {
      state.sending = false;
      $('btnSendChat').disabled = false;
    }
  }

  async function maybeUpdateChatMemoryInBg(chat, objId) {
    const aiTurns = [];
    for (let i = 0; i < chat.messages.length; i++) {
      if (chat.messages[i].role === 'user' && chat.messages[i + 1]?.role === 'ai' && !chat.messages[i + 1].isLocal) {
        aiTurns.push([chat.messages[i].text, chat.messages[i + 1].text]);
      }
    }
    const keepTail = 4;
    if (aiTurns.length <= keepTail + (chat.summarizedCount || 0) + 1) return;
    const overflow = aiTurns.slice(chat.summarizedCount || 0, aiTurns.length - keepTail);
    if (!overflow.length) return;

    const blocks = overflow.map(([q, a], idx) =>
      `[${idx + 1}] Вопрос: ${q}\nОтвет: ${a.slice(0, 1800)}`
    ).join('\n\n');
    const prev = chat.summary ? `=== ПРЕДЫДУЩАЯ ВЫЖИМКА ===\n${chat.summary}\n\n` : '';
    const prompt =
      `Ты ведёшь компактную инженерную память чата ПТО по объекту «${objId}».\n` +
      `Объедини предыдущую выжимку и новые фрагменты в единый краткий список (до 1500 символов), сохранив шифры, оси, отметки, марки, объёмы и выводы.\n\n` +
      `${prev}=== НОВЫЕ ФРАГМЕНТЫ ===\n${blocks}`;

    try {
      const res = await gasPost({
        action: 'gemini_proxy',
        token: state.session.token,
        object: objId,
        task: 'chat',
        model: DEFAULT_MODEL,
        prompt,
        temperature: 0.1,
        use_google_search: false
      }, 45000);
      if (res.ok && res.text) {
        chat.summary = String(res.text).trim();
        chat.summarizedCount = aiTurns.length - keepTail;
        saveChats();
      }
    } catch {}
  }

  // ==================== ШТОРКА СПИСКА ЧАТОВ ====================
  function openChatsDrawer() {
    $('chatsDrawerBackdrop').classList.remove('hidden');
    $('chatSearchInput').value = '';
    renderChatsDrawerList();
  }

  function closeChatsDrawer() {
    $('chatsDrawerBackdrop').classList.add('hidden');
  }

  function renderChatsDrawerList() {
    const bucket = getObjChatBucket(state.activeObject);
    const q = ($('chatSearchInput').value || '').trim().toLowerCase();
    const list = bucket.chats.filter((c) => {
      if (!q) return true;
      if ((c.title || '').toLowerCase().includes(q)) return true;
      return c.messages.some((m) => (m.text || '').toLowerCase().includes(q));
    });

    const box = $('chatsDrawerList');
    if (!list.length) {
      box.innerHTML = `<div style="padding:18px;text-align:center;color:#94A3B8;font-size:13px">Чатов не найдено</div>`;
      return;
    }

    box.innerHTML = list.map((c) => {
      const dt = c.updatedAt ? new Date(c.updatedAt).toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit' }) : '';
      return `
        <div class="drawer-chat-item ${c.id === bucket.activeId ? 'active' : ''}" data-cid="${esc(c.id)}">
          <div class="drawer-chat-meta">
            <div class="drawer-chat-title">${esc(c.title || 'Новый чат')}</div>
            <div class="drawer-chat-sub">${c.messages.length} сообщ. ${dt ? '• ' + dt : ''}</div>
          </div>
          <div class="drawer-chat-actions">
            <button class="drawer-mini-btn" data-ren="${esc(c.id)}" title="Переименовать">✏</button>
            <button class="drawer-mini-btn" data-del="${esc(c.id)}" title="Удалить">🗑</button>
          </div>
        </div>
      `;
    }).join('');

    box.querySelectorAll('.drawer-chat-item').forEach((el) => {
      el.onclick = (e) => {
        if (e.target.closest('.drawer-mini-btn')) return;
        bucket.activeId = el.dataset.cid;
        saveChats();
        closeChatsDrawer();
        renderChatScreen('bottom');
      };
    });

    box.querySelectorAll('[data-ren]').forEach((btn) => {
      btn.onclick = (e) => {
        e.stopPropagation();
        const ch = bucket.chats.find((x) => x.id === btn.dataset.ren);
        if (!ch) return;
        const nextName = prompt('Новое название чата:', ch.title || '');
        if (nextName && nextName.trim()) {
          ch.title = nextName.trim().slice(0, 60);
          saveChats();
          renderChatsDrawerList();
          renderChatScreen();
        }
      };
    });

    box.querySelectorAll('[data-del]').forEach((btn) => {
      btn.onclick = (e) => {
        e.stopPropagation();
        if (!confirm('Удалить этот чат?')) return;
        bucket.chats = bucket.chats.filter((x) => x.id !== btn.dataset.del);
        if (bucket.activeId === btn.dataset.del) bucket.activeId = '';
        ensureActiveChat(state.activeObject);
        saveChats();
        renderChatsDrawerList();
        renderChatScreen();
      };
    });
  }

  // ==================== НАВИГАЦИЯ И МОДАЛКИ ====================
  function switchTab(tab) {
    state.activeTab = tab;
    $('screenHome').classList.toggle('hidden', tab !== 'home');
    $('screenChat').classList.toggle('hidden', tab !== 'chat');
    $('tabHome').classList.toggle('active', tab === 'home');
    $('tabChat').classList.toggle('active', tab === 'chat');
    if (tab === 'chat') {
      renderChatScreen('bottom');
    }
  }

  function openModal(title, bodyHtml, footButtons = []) {
    $('modalTitle').textContent = title;
    $('modalBody').innerHTML = bodyHtml;
    const foot = $('modalFoot');
    foot.innerHTML = '';
    if (!footButtons.length) {
      footButtons = [{ label: 'Закрыть', cls: 'btn-light btn-sm', onClick: closeModal }];
    }
    footButtons.forEach((b) => {
      const el = document.createElement('button');
      el.className = 'btn ' + (b.cls || 'btn-light btn-sm');
      el.textContent = b.label;
      el.onclick = b.onClick;
      foot.appendChild(el);
    });
    $('modalBackdrop').classList.remove('hidden');
  }

  function closeModal() {
    $('modalBackdrop').classList.add('hidden');
  }

  function openVersionHistoryModal() {
    const html = VERSION_HISTORY.map((v) => `
      <div class="ver-card">
        <div class="ver-card-head">${esc(v.ver)} — ${esc(v.title)}</div>
        <ul>${v.items.map((it) => `<li>${esc(it)}</li>`).join('')}</ul>
      </div>
    `).join('');
    openModal(`История версий — Подручный ПТО v${APP_VERSION}`, html);
  }

  function openAccountModal() {
    const u = state.session?.user || {};
    const kb = state.kbByObj[state.activeObject];
    const upd = kb?.updatedAt ? new Date(kb.updatedAt).toLocaleString('ru-RU') : 'ещё не загружена';
    const body = `
      <div class="ver-card">
        <div class="ver-card-head">👤 ${esc(u.name || 'Сотрудник ПТО')}</div>
        <div style="font-size:13px;color:#475569;display:flex;flex-direction:column;gap:4px">
          <div><b>Роль:</b> ${esc(u.role || 'Справочник ПТО')}</div>
          <div><b>Устройство:</b> ${esc(getDeviceLabel())}</div>
          <div><b>Активный объект:</b> ${esc(state.activeObject)}</div>
          <div><b>Кэш базы (${esc(state.activeObject)}):</b> ${kb?.docs?.length || 0} док. (${esc(upd)})</div>
        </div>
      </div>
      <div style="display:flex;flex-direction:column;gap:8px">
        <button class="btn btn-light btn-sm btn-block" id="mdlInstallHelp">📲 Как установить иконку на телефон</button>
        <button class="btn btn-light btn-sm btn-block" id="mdlClearKb">🧹 Очистить локальный кэш паспортов</button>
        <button class="btn btn-danger btn-sm btn-block" id="mdlLogout">🚪 Выйти с этого устройства</button>
      </div>
    `;
    openModal('Профиль и устройство', body);

    $('mdlInstallHelp').onclick = () => {
      closeModal();
      openInstallHelpModal();
    };
    $('mdlClearKb').onclick = async () => {
      await idbClearAll();
      state.kbByObj = {};
      updateKbStatsUi();
      closeModal();
      showToast('Кэш паспортов очищен');
    };
    $('mdlLogout').onclick = async () => {
      if (!confirm('Выйти с этого устройства? Для повторного входа понадобится новая ссылка-приглашение от инженера ПТО.')) return;
      await idbClearAll();
      state.session = null;
      saveSession();
      closeModal();
      showLockScreen('manual', 'Вы вышли из аккаунта. Для повторного входа используйте новую ссылку-приглашение.');
    };
  }

  function openInstallHelpModal() {
    const body = `
      <div class="ver-card">
        <div class="ver-card-head">🍏 iPhone / iPad (Safari)</div>
        <ul>
          <li>Откройте приложение в браузере <b>Safari</b>.</li>
          <li>Нажмите кнопку <b>«Поделиться» (⬆)</b> внизу экрана.</li>
          <li>Выберите <b>«На экран „Домой“»</b> → <b>«Добавить»</b>.</li>
        </ul>
      </div>
      <div class="ver-card">
        <div class="ver-card-head">🤖 Android (Chrome / Яндекс.Браузер)</div>
        <ul>
          <li>Нажмите меню <b>⋮</b> в правом верхнем углу браузера.</li>
          <li>Выберите <b>«Установить приложение»</b> или <b>«Добавить на главный экран»</b>.</li>
        </ul>
      </div>
    `;
    openModal('Установка на экран телефона', body);
  }

  function openBugReportModal() {
    const body = `
      <p style="font-size:13px;color:#475569">Отчёт уйдёт напрямую разработчику ПТО в Google Drive (_System/Error_Reports) с привязкой к вашему имени.</p>
      <label style="font-size:13px;font-weight:700">Категория:</label>
      <select id="bugCatSelect" class="select-input">
        <option value="Чат / ответы ИИ">Чат / ответы ИИ</option>
        <option value="Синхронизация базы">Синхронизация базы</option>
        <option value="Ссылки на реестры / Диск">Ссылки на реестры / Диск</option>
        <option value="Интерфейс на телефоне">Интерфейс на телефоне</option>
        <option value="Другое">Другое</option>
      </select>
      <label style="font-size:13px;font-weight:700">Опишите проблему:</label>
      <textarea id="bugDescInput" class="text-input" rows="4" placeholder="Что пошло не так и на каком объекте?"></textarea>
    `;
    openModal('Сообщить об ошибке', body, [
      { label: 'Отмена', cls: 'btn-light btn-sm', onClick: closeModal },
      {
        label: 'Отправить отчёт',
        cls: 'btn-yellow btn-sm',
        onClick: async () => {
          const desc = ($('bugDescInput').value || '').trim();
          const cat = $('bugCatSelect').value || 'Другое';
          if (!desc) {
            showToast('Опишите, пожалуйста, проблему');
            return;
          }
          try {
            showToast('Отправляю отчёт...');
            const res = await gasPost({
              action: 'submit_error_report',
              token: state.session.token,
              app_version: APP_VERSION + ' Mobile',
              object: state.activeObject,
              category: cat,
              description: desc,
              diagnostics: [
                `User: ${state.session?.user?.name || ''}`,
                `Device: ${getDeviceLabel()}`,
                `UA: ${navigator.userAgent}`,
                `Online: ${navigator.onLine}`,
                `KB docs: ${state.kbByObj[state.activeObject]?.docs?.length || 0}`,
                '--- Logs ---',
                ...state.recentLogs.slice(-30)
              ].join('\n')
            }, 30000);
            if (!res.ok) throw new Error(res.error || 'Ошибка отправки');
            closeModal();
            showToast('Отчёт отправлен разработчику. Спасибо!');
          } catch (e) {
            showToast('Не удалось отправить: ' + e.message, 4000);
          }
        }
      }
    ]);
  }

  // ==================== УСТАНОВКА PWA (БАННЕР) ====================
  function maybeShowInstallBanner() {
    if (isStandalone()) return;
    if (localStorage.getItem(STORAGE_KEYS.INSTALL_DISMISSED) === '1') return;

    if (state.deferredInstallPrompt) {
      $('installBannerText').textContent = 'Установите «Подручный ПТО» на рабочий стол телефона';
      $('btnInstallPwa').textContent = 'Установить';
      $('installBanner').classList.remove('hidden');
    } else if (isIos()) {
      $('installBannerText').textContent = 'Добавьте на экран «Домой» (Поделиться ⬆ → На экран «Домой»)';
      $('btnInstallPwa').textContent = 'Как?';
      $('installBanner').classList.remove('hidden');
    }
  }

  function autoResizeTextarea(el) {
    el.style.height = 'auto';
    el.style.height = Math.min(120, Math.max(42, el.scrollHeight)) + 'px';
  }

  // ==================== ПРИВЯЗКА СОБЫТИЙ И СТАРТ ====================
  function bindEvents() {
    // Lock screen
    $('btnIosOpenInBrowser').onclick = () => redeemCurrentInvite();
    $('btnRedeemNow').onclick = () => redeemCurrentInvite();
    $('btnManualActivate').onclick = () => {
      const code = extractInviteCode($('manualInviteInput').value);
      if (!code) {
        showLockScreen('manual', 'Вставьте корректную ссылку-приглашение (содержит код inv_...).');
        return;
      }
      processInviteCode(code, true);
    };

    // Header & Bottom Nav
    $('btnVersionHistory').onclick = openVersionHistoryModal;
    $('btnFooterVersion').onclick = openVersionHistoryModal;
    $('btnAccountMenu').onclick = openAccountModal;
    $('btnReportBug').onclick = openBugReportModal;

    $('tabHome').onclick = () => switchTab('home');
    $('tabChat').onclick = () => switchTab('chat');
    $('btnGoChat').onclick = () => switchTab('chat');

    // Cloud buttons (Home + Desktop Sidebar)
    $('btnRefreshLinks').onclick = async () => {
      showToast('Обновляю ссылки...');
      await fetchObjectLinks(state.activeObject, false);
      updateCloudButtonsState();
      showToast('Ссылки обновлены');
    };
    $('btnOpenIdReg').onclick = () => openCloudLink('id_registry_url', 'Реестр ИД');
    $('btnOpenZdReg').onclick = () => openCloudLink('zd_registry_url', 'Реестр ЗД');
    $('btnOpenDrive').onclick = () => openCloudLink('drive_folder_url', 'Google Диск');
    $('btnOpenVolumes').onclick = () => openCloudLink('volumes_sheet_url', 'Сводная объёмов');

    if ($('sbOpenIdReg')) $('sbOpenIdReg').onclick = () => openCloudLink('id_registry_url', 'Реестр ИД');
    if ($('sbOpenZdReg')) $('sbOpenZdReg').onclick = () => openCloudLink('zd_registry_url', 'Реестр ЗД');
    if ($('sbOpenDrive')) $('sbOpenDrive').onclick = () => openCloudLink('drive_folder_url', 'Google Диск');
    if ($('sbOpenVolumes')) $('sbOpenVolumes').onclick = () => openCloudLink('volumes_sheet_url', 'Сводная объёмов');
    if ($('sbReportBug')) $('sbReportBug').onclick = openBugReportModal;
    if ($('sbVersionBtn')) $('sbVersionBtn').onclick = openVersionHistoryModal;

    // Sync KB
    $('btnSyncKbHome').onclick = () => syncKbFromCloud(state.activeObject, false);
    $('btnSyncKbChat').onclick = () => syncKbFromCloud(state.activeObject, false);

    // Chat toolbar & filters
    $('btnOpenChatsDrawer').onclick = openChatsDrawer;
    $('btnCloseChatsDrawer').onclick = closeChatsDrawer;
    $('chatsDrawerBackdrop').onclick = (e) => {
      if (e.target === $('chatsDrawerBackdrop')) closeChatsDrawer();
    };
    $('btnNewChatTop').onclick = () => {
      createNewChat(state.activeObject);
      renderChatScreen('bottom');
      showToast('Создан новый чат', 1500);
    };
    $('btnNewChatDrawer').onclick = () => {
      createNewChat(state.activeObject);
      closeChatsDrawer();
      renderChatScreen('bottom');
    };
    $('chatSearchInput').oninput = renderChatsDrawerList;

    $('btnChatFiltersToggle').onclick = () => {
      const bar = $('chatFiltersBar');
      const open = bar.classList.toggle('hidden');
      $('btnChatFiltersToggle').classList.toggle('active', !open);
    };

    $('chatModelSelect').onchange = () => {
      localStorage.setItem(STORAGE_KEYS.MODEL, $('chatModelSelect').value);
    };

    // Composer
    const inp = $('chatInput');
    inp.oninput = () => autoResizeTextarea(inp);
    inp.onkeydown = (e) => {
      if (e.key === 'Enter' && !e.shiftKey && window.innerWidth > 640) {
        e.preventDefault();
        sendChatMessage();
      }
    };
    $('btnSendChat').onclick = sendChatMessage;
    $('btnLocalSearch').onclick = runLocalSearch;

    // Modal close
    $('modalCloseBtn').onclick = closeModal;
    $('modalBackdrop').onclick = (e) => {
      if (e.target === $('modalBackdrop')) closeModal();
    };

    // Install banner
    $('btnDismissInstall').onclick = () => {
      $('installBanner').classList.add('hidden');
      localStorage.setItem(STORAGE_KEYS.INSTALL_DISMISSED, '1');
    };
    $('btnInstallPwa').onclick = async () => {
      if (state.deferredInstallPrompt) {
        state.deferredInstallPrompt.prompt();
        const choice = await state.deferredInstallPrompt.userChoice;
        if (choice && choice.outcome === 'accepted') {
          $('installBanner').classList.add('hidden');
        }
        state.deferredInstallPrompt = null;
      } else {
        openInstallHelpModal();
      }
    };

    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      state.deferredInstallPrompt = e;
      if (state.session?.token) maybeShowInstallBanner();
    });

    window.addEventListener('online', () => {
      updateOfflineBadge();
      showToast('Подключение восстановлено');
    });
    window.addEventListener('offline', () => {
      updateOfflineBadge();
      showToast('Нет сети — доступен офлайн-поиск по кэшу');
    });
  }

  async function registerServiceWorker() {
    if (!('serviceWorker' in navigator)) return;
    try {
      await navigator.serviceWorker.register('./sw.js');
    } catch (e) {
      logEvent('SW reg skipped: ' + e.message);
    }
  }

  async function init() {
    loadStoredState();
    bindEvents();
    renderModelSelect();
    registerServiceWorker();

    const urlInvite = getInviteFromUrl();

    // Если уже авторизован — сразу входим в приложение (и подчищаем URL если там был хвост)
    if (state.session && state.session.token) {
      if (urlInvite) stripInviteFromUrl();
      await enterApp();
      return;
    }

    // Если открыли по именной ссылке-приглашению
    if (urlInvite) {
      await processInviteCode(urlInvite, false);
      return;
    }

    // Иначе — закрытый экран «Доступ по приглашению»
    showLockScreen('manual');
  }

  document.addEventListener('DOMContentLoaded', init);
})();
