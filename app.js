// app.js — Мобильная PWA «Подручный ПТО» (Справочная версия + Именные одноразовые ссылки)
(function () {
  'use strict';

  const WEBAPP_URL = 'https://script.google.com/macros/s/AKfycbwHPNjbmfZB8_RN9EpW52bStB3YPcaHUPGuWHJ0_Q_kLNaWUTro_h6XEGcrDYp-GwYqsg/exec';
  const APP_VERSION = '23.17';
  const ENGINE_FOOTER = `Powered by YasperMoglot engine v.${APP_VERSION} Web`;
  const DEFAULT_MODEL = 'gemini-3.8-flash';
  const SUMMARY_MODEL = 'gemini-3.5-flash-lite';
  const CHAT_FALLBACK_MODELS = ['gemini-3.8-flash', 'gemini-3.6-flash', 'gemini-3.5-flash-lite'];
  const KB_SCHEMA_VER = 2;
  const CHUNK_CHAR_LIMIT = 2200;
  const CHUNK_HARD_LIMIT = 2600;
  const MAX_CONTEXT_CHARS = 48000;
  const DEFAULT_OBJECTS = [];

  const STORAGE_KEYS = {
    SESSION: 'pto_mobile_session_v1',
    DEVICE_ID: 'pto_mobile_device_id_v1',
    ACTIVE_OBJ: 'pto_mobile_active_obj_v1',
    OBJECTS_CACHE: 'pto_mobile_objects_v1',
    LINKS_CACHE: 'pto_mobile_links_v1',
    CHATS: 'pto_mobile_chats_v1',
    LAUNCHES: 'pto_mobile_launches_v1',
    INSTALL_DISMISSED: 'pto_mobile_install_dismissed_v1',
    MODEL: 'pto_mobile_model_v2'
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
      ver: 'v23.17 Web / PWA',
      title: 'Единые именные ссылки (Веб + ПК, до 3 устройств) и мастер-аккаунт',
      items: [
        'Единая именная ссылка-приглашение работает и в веб-версии, и в программе на ПК — одновременно до 3 устройств на сотрудника.',
        'В профиле добавлен список активных устройств («X из 3») с возможностью отключить неиспользуемое устройство.',
        'Для мастер-аккаунта добавлен раздел «Доступы» прямо в приложении: выдача новых именных ссылок, отправка в мессенджер, просмотр устройств и мгновенный отзыв.'
      ]
    },
    {
      ver: 'v23.16 Web / PWA',
      title: 'Усиленная защита данных (Zero-Leak), просмотр паспортов внутри приложения',
      items: [
        'Полная изоляция данных: список объектов, ссылки и паспорта загружаются исключительно после проверки активного персонального токена сессии.',
        'При отсутствии сессии, выходе или отзыве доступа автоматически стираются все локальные кэши ссылок, чатов и базы паспортов (localStorage, sessionStorage и IndexedDB).',
        'Клик по источнику в ответе ИИ открывает полный текст паспорта прямо во встроенном окне приложения (работает в том числе офлайн).'
      ]
    },
    {
      ver: 'v23.15 Web / PWA',
      title: 'Точный поиск по сметам и РД, Gemini 3.8 Flash и полноценные баг-репорты',
      items: [
        'Исправлен чанкинг паспортов: убраны мега-чанки, добавлены стемминг, нормализация ё/е, раскрытие сокращений («кирп/кладки», «ж/б») и прямое распознавание шифров РД и локальных смет.',
        'В фильтр чата и статистику базы добавлен раздел «Анализ смет» (ЛСР, КС-2, СВВР, Журнал объёмов).',
        'Основная модель чата переведена на Gemini 3.8 Flash с автофоллбэком и исправленной загрузкой списка моделей.',
        'Отчёты об ошибках защищены от повторной отправки и автоматически прикладывают имя сотрудника, параметры и историю активного чата.'
      ]
    },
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
        'Добавлена отправка отчётов об ошибках разработчику ПТО.'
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
    'тс', 'тх', 'ос', 'пв', 'гп', 'эч', 'сс', 'к1', 'в1', 'п1', 'м2', 'м3', 'жб',
    'дс', 'лр'
  ]);

  const STOP_WORDS = new Set([
    'как', 'что', 'где', 'какой', 'какие', 'какая', 'какую', 'каких', 'каким',
    'для', 'или', 'при', 'под', 'над', 'это', 'все', 'всех', 'его', 'ее', 'них',
    'были', 'была', 'было', 'быть', 'мне', 'нам', 'про', 'расскажи', 'покажи',
    'напиши', 'скажи', 'подскажи', 'найди', 'найти', 'сколько', 'нужно', 'можно',
    'есть', 'нет', 'этом', 'этой', 'этих', 'также', 'через', 'между', 'после',
    'перед', 'ли', 'же', 'по', 'на', 'из', 'от', 'до', 'за', 'во', 'со', 'об',
    'не', 'да', 'тут', 'там', 'если', 'уже', 'еще', 'очень', 'просто', 'весь'
  ]);

  const INTENT_META_STEMS = new Set([
    'смет', 'объем', 'проект', 'раздел', 'документ', 'рабоч', 'паспорт', 'таблиц',
    'работ', 'итого', 'сумм', 'количеств', 'данн', 'информац', 'вопрос'
  ]);

  const DOMAIN_ABBREV = {
    'кирп': ['кирпич'],
    'жб': ['железобетон'],
    'ж/б': ['железобетон'],
    'фунд': ['фундамент'],
    'арм': ['арматур'],
    'перег': ['перегород'],
    'вент': ['вентиляц'],
    'гидроиз': ['гидроизоляц'],
    'теплоиз': ['теплоизоляц'],
    'монол': ['монолит'],
    'перекр': ['перекрыт'],
    'штукат': ['штукатур'],
    'каб': ['кабел'],
    'труб': ['трубопровод', 'труб'],
    'смет': ['смет'],
    'кс2': ['кс-2'],
    'лср': ['лср', 'смет'],
    'сввр': ['сввр']
  };

  const RU_ENDINGS = [
    'иями', 'ями', 'ами', 'ого', 'его', 'ому', 'ему', 'ыми', 'ими',
    'иях', 'ях', 'ах', 'ость', 'ение', 'ание', 'ать', 'ять', 'еть', 'ить',
    'ов', 'ев', 'ей', 'ой', 'ий', 'ый', 'ая', 'яя', 'ое', 'ее', 'ые', 'ие',
    'ую', 'юю', 'ом', 'ем', 'им', 'ым', 'ам', 'ям', 'ии', 'ию', 'ия',
    'а', 'я', 'о', 'е', 'ы', 'и', 'у', 'ю', 'ь'
  ];

  const ADJ_N_STEMS = new Set([
    'кирпичн', 'бетонн', 'фундаментн', 'арматурн', 'сметн', 'проектн',
    'монолитн', 'стальн', 'цементн', 'кладочн', 'наружн', 'внутренн',
    'кровельн', 'фасадн', 'отделочн', 'монтажн', 'демонтажн', 'землян'
  ]);

  const $ = (id) => document.getElementById(id);

  // ==================== СОСТОЯНИЕ ПРИЛОЖЕНИЯ ====================
  const state = {
    session: null, // { token, user: { id, name, role } }
    pendingInviteCode: '',
    pendingInviteInfo: null,
    objects: [],
    activeObject: '',
    linksCache: {},
    kbByObj: {}, // { [obj]: { schemaVer, docs: [], chunks: [], stats: {}, updatedAt: '' } }
    chatsByObj: {}, // { [obj]: { activeId, chats: [{ id, title, updatedAt, summary, messages: [] }] } }
    activeTab: 'home',
    sending: false,
    syncing: false,
    deferredInstallPrompt: null,
    invitesAdmin: {
      data: null,
      navStaff: null,
      filter: 'active',
      query: ''
    },
    models: [
      { id: 'gemini-3.8-flash', label: 'Основная (Gemini 3.8 Flash)' },
      { id: 'gemini-4-hydrogen', label: 'Глубокая (Gemini 4 Hydrogen)' },
      { id: 'gemini-3.6-flash', label: 'Сбалансированная (Gemini 3.6 Flash)' },
      { id: 'gemini-3.5-flash-lite', label: 'Быстрая (Gemini 3.5 Flash Lite)' }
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

  function getOrCreateDeviceId() {
    try {
      const existing = localStorage.getItem(STORAGE_KEYS.DEVICE_ID);
      if (existing && /^dev_[A-Za-z0-9_-]{8,64}$/.test(existing)) return existing;
      const arr = new Uint8Array(12);
      if (window.crypto && window.crypto.getRandomValues) {
        window.crypto.getRandomValues(arr);
      } else {
        for (let i = 0; i < arr.length; i++) arr[i] = Math.floor(Math.random() * 256);
      }
      const hex = Array.from(arr).map((b) => b.toString(16).padStart(2, '0')).join('');
      const created = 'dev_' + hex;
      localStorage.setItem(STORAGE_KEYS.DEVICE_ID, created);
      return created;
    } catch {
      return 'dev_' + Math.random().toString(36).slice(2, 14);
    }
  }

  function isMasterSession() {
    return Boolean(state.session && (state.session.is_master || state.session.user?.is_master));
  }

  function formatShortIso(iso) {
    if (!iso) return '—';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return String(iso);
    return d.toLocaleString('ru-RU', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  async function copyTextSilent(text) {
    const val = String(text || '');
    if (!val) return false;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(val);
        return true;
      }
    } catch {}
    try {
      const ta = document.createElement('textarea');
      ta.value = val;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
      return true;
    } catch {
      return false;
    }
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
    if (!state.session || !state.session.token) {
      return;
    }
    const savedObjs = safeJsonParse(localStorage.getItem(STORAGE_KEYS.OBJECTS_CACHE), null);
    if (Array.isArray(savedObjs) && savedObjs.length) state.objects = savedObjs;
    const savedActive = localStorage.getItem(STORAGE_KEYS.ACTIVE_OBJ);
    if (savedActive && state.objects.includes(savedActive)) {
      state.activeObject = savedActive;
    } else if (state.objects.length) {
      state.activeObject = state.objects[0];
    }
    state.linksCache = safeJsonParse(localStorage.getItem(STORAGE_KEYS.LINKS_CACHE), {}) || {};
    state.chatsByObj = safeJsonParse(localStorage.getItem(STORAGE_KEYS.CHATS), {}) || {};
  }

  async function purgeAllClientData() {
    state.session = null;
    state.pendingInviteInfo = null;
    state.objects = [];
    state.activeObject = '';
    state.linksCache = {};
    state.kbByObj = {};
    state.chatsByObj = {};
    state.invitesAdmin.data = null;
    state.invitesAdmin.navStaff = null;
    try {
      Object.values(STORAGE_KEYS).forEach((k) => {
        if (k !== STORAGE_KEYS.INSTALL_DISMISSED && k !== STORAGE_KEYS.DEVICE_ID) {
          localStorage.removeItem(k);
        }
      });
    } catch {}
    try {
      sessionStorage.clear();
    } catch {}
    await idbClearAll();
    try {
      if ('indexedDB' in window) {
        indexedDB.deleteDatabase('PodruchnyPTO_KB_v1');
      }
    } catch {}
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
    purgeAllClientData().finally(() => {
      showLockScreen('manual', reason);
    });
  }

  // ==================== БАЗА ЗНАНИЙ (ПОРТ knowledge_base.py v23.15) ====================
  function normalizeRu(text) {
    return String(text || '')
      .toLowerCase()
      .replace(/ё/g, 'е')
      .replace(/м²/g, 'м2')
      .replace(/м³/g, 'м3')
      .replace(/\bкв\.?\s*м\b/g, 'м2')
      .replace(/\bкуб\.?\s*м\b/g, 'м3');
  }

  function extractDocSummaryLine(title, content) {
    const lines = String(content || '').split(/\r?\n/).slice(0, 12);
    for (const rawLn of lines) {
      const ln = rawLn.trim();
      if (!ln) continue;
      if (ln.startsWith('#')) {
        let clean = ln.replace(/^#{1,4}\s+/, '').trim();
        clean = clean.replace(/^(?:Паспорт\s+(?:ПД\/РД|РД|ПД|сметы|ИД|ЗД)|Рабочая документация\.?|Живая сводка)\s*:?\s*/i, '').trim();
        clean = clean.replace(/\s*\((?:Объект|УСК|УЛК|Корпус)[^)]*\)\s*$/i, '').trim();
        clean = clean.replace(/\s*Объект\s*:.*$/i, '').trim();
        if (clean && clean.toLowerCase() !== String(title || '').toLowerCase()) {
          return clean.slice(0, 95).replace(/[ .,\-;:]+$/, '');
        }
      }
    }
    return '';
  }

  function splitLargeBlock(block, maxChars, sectionHeader = '') {
    const lines = String(block || '').split('\n');
    if (lines.length <= 1) {
      const text = String(block || '').trim();
      const out = [];
      const prefix = (sectionHeader && !text.startsWith(sectionHeader)) ? (sectionHeader + '\n') : '';
      const effLimit = Math.max(600, maxChars - prefix.length);
      let start = 0;
      while (start < text.length) {
        let end = Math.min(text.length, start + effLimit);
        if (end < text.length) {
          const sp = text.lastIndexOf(' ', end);
          if (sp > start + Math.floor(effLimit * 0.6)) end = sp;
        }
        const part = text.slice(start, end).trim();
        if (part) {
          out.push((prefix && !part.startsWith(sectionHeader)) ? (prefix + part) : part);
        }
        start = end;
      }
      return out;
    }

    let tableHeader = '';
    if (lines.length >= 2 && lines[0].includes('|') && /^\s*\|?[\s:\-]+\|[\s|:\-]*$/.test(lines[1])) {
      tableHeader = lines[0] + '\n' + lines[1];
    }

    const outChunks = [];
    let curHeading = sectionHeader;
    let buf = [];
    let bufLen = 0;

    const flush = () => {
      if (buf.length) {
        const joined = buf.join('\n').trim();
        if (joined) outChunks.push(joined);
        buf = [];
        bufLen = 0;
      }
    };

    for (const ln of lines) {
      const stripped = ln.trim();
      if (/^#{1,4}\s+/.test(stripped)) curHeading = stripped;
      if (ln.length > maxChars) {
        flush();
        outChunks.push(...splitLargeBlock(ln, maxChars, curHeading));
        continue;
      }
      if (buf.length && bufLen + ln.length + 1 > maxChars) {
        flush();
        if (curHeading && !stripped.startsWith('#')) {
          buf.push(curHeading);
          bufLen += curHeading.length + 1;
        }
        if (tableHeader && ln.includes('|') && !stripped.startsWith('#')) {
          buf.push(tableHeader);
          bufLen += tableHeader.length + 1;
        }
      }
      buf.push(ln);
      bufLen += ln.length + 1;
    }
    flush();
    return outChunks;
  }

  function splitIntoChunks(text, maxChars = CHUNK_CHAR_LIMIT) {
    const raw = String(text || '').replace(/\r\n/g, '\n').trim();
    if (!raw) return [];
    const paragraphs = raw.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
    const chunks = [];
    let buf = [];
    let bufLen = 0;
    let activeHeading = '';

    for (const p of paragraphs) {
      const firstLn = (p.split('\n')[0] || '').trim();
      if (/^#{1,4}\s+/.test(firstLn)) activeHeading = firstLn;

      if (p.length > maxChars) {
        if (buf.length) {
          chunks.push(buf.join('\n\n'));
          buf = [];
          bufLen = 0;
        }
        chunks.push(...splitLargeBlock(p, maxChars, activeHeading));
        const pLines = p.split('\n');
        for (let k = pLines.length - 1; k >= 0; k--) {
          const sl = pLines[k].trim();
          if (/^#{1,4}\s+/.test(sl)) {
            activeHeading = sl;
            break;
          }
        }
        continue;
      }

      if (buf.length && bufLen + p.length + 2 > maxChars) {
        chunks.push(buf.join('\n\n'));
        if (activeHeading && !firstLn.startsWith('#')) {
          buf = [activeHeading, p];
          bufLen = activeHeading.length + p.length + 2;
        } else {
          buf = [p];
          bufLen = p.length;
        }
      } else {
        buf.push(p);
        bufLen += p.length + 2;
      }
    }
    if (buf.length) chunks.push(buf.join('\n\n'));
    return chunks.length ? chunks : [raw.slice(0, maxChars)];
  }

  function stemRu(word) {
    const w = normalizeRu(word).replace(/^-+|-+$/g, '');
    if (w.length < 4 || /\d/.test(w)) return w;
    if (DOMAIN_ABBREV[w]) return DOMAIN_ABBREV[w][0];

    let stem = w;
    for (const end of RU_ENDINGS) {
      if (stem.endsWith(end) && stem.length - end.length >= 4) {
        stem = stem.slice(0, -end.length);
        break;
      }
    }
    if (ADJ_N_STEMS.has(stem) && stem.length >= 6) {
      stem = stem.slice(0, -1);
    }
    if ((stem.endsWith('ок') || stem.endsWith('ек')) && stem.length >= 7) {
      stem = stem.slice(0, -2);
    }
    return stem;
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

  function extractExplicitRdCiphers(query) {
    const q = normalizeRu(query);
    const re = /(?:^|[^0-9a-zа-я])(?:(?:\d{3,6}|[а-яa-z]{2,6}\d{1,4})\s*[-–—]?\s*)?(кж[0-9]|кр[0-9]?|ар|аов|ов[0-9]?|вк[0-9]?|нвк|эм|эо|эн|эс|эч|тс[0-9]?|тх[0-9]?|гп|пв|итп|уутэ|спс|соуэ|спз|скуд|скс|свн|сктсо|дио|нсс|впк|сту|сэс|под)(?=$|[^0-9a-zа-я])/gi;
    const out = [];
    let m;
    while ((m = re.exec(q)) !== null) {
      const code = m[1].toLowerCase();
      if (code === 'ос' && !/(?:\b\d{3,6}\s*-)|рд|раздел|шифр|сигнализ|охран/.test(q)) continue;
      if (!out.includes(code)) out.push(code);
    }
    return out;
  }

  function extractExplicitSmetaCodes(query) {
    const matches = String(query || '').match(/\b\d{2}-\d{2}(?:-\d{2})?\b/g) || [];
    return [...new Set(matches)];
  }

  function detectQueryIntents(query) {
    const q = normalizeRu(query);
    const intents = new Set();
    if (
      /смет|лср|кс-?2|сввр|\bвор\b|дс\s*№?\s*\d|стоимост|расценк|тер-?\d|сколько\s+(?:м2|м3|шт|тонн|кг|м\b|п\.?м|квадрат|куб)|объем|количеств|по\s+смет|в\s+смет/.test(q) ||
      extractExplicitSmetaCodes(q).length
    ) {
      intents.add('Анализ смет');
    }
    if (
      /(?:^|[^а-яa-z0-9])(?:рд|пд)(?:$|[^а-яa-z0-9])|проект|чертеж|лист[аеу]?|ос[иьях]|отметк|марк[аиеу]\s+бетон|класс\s+арматур|фундамент|плит[аыеу]|колонн|балк|перекрыт|спецификац|аналог|изм\.?\s*\d/.test(q) ||
      extractExplicitRdCiphers(q).length
    ) {
      intents.add('Анализ проекта');
    }
    if (
      /(?:^|[^а-яa-z0-9])ид(?:$|[^а-яa-z0-9])|аоср|исполнительн|том\s*№?\s*\d|т\d+\.?р\d+|exon|экзон|акт[аыов]?\s+скрыт/.test(q) ||
      extractExplicitIdRefs(q).length
    ) {
      intents.add('Анализ ИД');
    }
    if (
      /(?:^|[^а-яa-z0-9])зд(?:$|[^а-яa-z0-9])|заводск|сертификат|паспорт[аы]?\s+качеств|декларац|срок\s+действ|производител/.test(q)
    ) {
      intents.add('Анализ заводской');
    }
    return intents;
  }

  function tokenizeQueryStems(query) {
    let q = normalizeRu(query);
    q = q.replace(/\bж\s*\/\s*б\b/g, 'железобетон жб');
    const rawWords = q.match(/[0-9a-zа-я]+(?:-[0-9a-zа-я]+)*/g) || [];
    const allToks = [];
    const seen = new Set();

    const add = (tok) => {
      const t = String(tok || '').replace(/^-+|-+$/g, '');
      if (!t || STOP_WORDS.has(t) || seen.has(t)) return;
      if (t.length >= 3 || SHORT_DOMAIN_TOKENS.has(t)) {
        seen.add(t);
        allToks.push(t);
      }
    };

    for (const w of rawWords) {
      if (STOP_WORDS.has(w)) continue;
      if (DOMAIN_ABBREV[w]) {
        DOMAIN_ABBREV[w].forEach(add);
        continue;
      }
      if (w.includes('-')) {
        add(w);
        for (const part of w.split('-')) {
          if (part.length >= 2 && (/[а-яa-z]/.test(part) || part.length >= 4)) {
            add(stemRu(part));
          }
        }
        continue;
      }
      const st = stemRu(w);
      add(st);
      if (DOMAIN_ABBREV[st]) DOMAIN_ABBREV[st].forEach(add);
    }

    if (!allToks.length) {
      for (const w of rawWords) {
        if (w.length >= 2 && !seen.has(w)) {
          seen.add(w);
          allToks.push(w);
        }
        if (allToks.length >= 6) break;
      }
    }

    const limited = allToks.slice(0, 16);
    const contentToks = limited.filter((t) => !INTENT_META_STEMS.has(t));
    return { allToks: limited, contentToks };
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
      const summaryLine = extractDocSummaryLine(title, content);
      docs.push({ doc_id: docId, category, title, url, updated, summaryLine });
      stats[category || 'Прочее'] = (stats[category || 'Прочее'] || 0) + 1;
      for (const ch of splitIntoChunks(content)) {
        chunks.push({
          doc_id: docId,
          category,
          title,
          url,
          text: ch,
          searchLow: normalizeRu(title + '\n' + ch)
        });
      }
    }
    return { schemaVer: KB_SCHEMA_VER, docs, chunks, stats, updatedAt: new Date().toISOString() };
  }

  function rechunkCachedKbIfNeeded(cached) {
    if (!cached || !Array.isArray(cached.docs) || !Array.isArray(cached.chunks)) return cached;
    const hasMega = cached.chunks.some((c) => (c.text || '').length > 4000);
    if (cached.schemaVer === KB_SCHEMA_VER && !hasMega) return cached;
    // Перенарезаем уже кэшированные документы локально (мгновенно, без сети)
    const byDoc = new Map();
    for (const ch of cached.chunks) {
      if (!byDoc.has(ch.doc_id)) byDoc.set(ch.doc_id, []);
      byDoc.get(ch.doc_id).push(ch.text || '');
    }
    const rebuiltPassports = cached.docs.map((d) => ({
      doc_id: d.doc_id,
      category: d.category,
      title: d.title,
      url: d.url,
      updated: d.updated,
      content: (byDoc.get(d.doc_id) || []).join('\n\n')
    }));
    const fresh = buildKbIndexFromPassports(rebuiltPassports);
    fresh.updatedAt = cached.updatedAt || fresh.updatedAt;
    return fresh;
  }

  function searchKbLocal(kb, query, categoryFilter = 'Все разделы', limit = 12) {
    if (!kb || !Array.isArray(kb.chunks) || !kb.chunks.length) return [];

    const effLimit = Math.max(1, limit);
    const results = [];
    const seenKeys = new Set();
    const perDocCnt = {};

    const addHit = (ch, maxPerDoc = 3) => {
      const k = ch.title + '::' + (ch.text || '').slice(0, 140);
      if (seenKeys.has(k)) return false;
      if ((perDocCnt[ch.title] || 0) >= maxPerDoc) return false;
      seenKeys.add(k);
      perDocCnt[ch.title] = (perDocCnt[ch.title] || 0) + 1;
      results.push({ category: ch.category, title: ch.title, url: ch.url, text: ch.text });
      return true;
    };

    const { allToks, contentToks } = tokenizeQueryStems(query);
    const scoreToks = contentToks.length ? contentToks : allToks;
    const intents = detectQueryIntents(query);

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
            if (addHit(ch, 5)) taken++;
            if (taken >= 5 || results.length >= Math.min(5, effLimit)) break;
          }
        }
      }
    }

    // 2. Явные шифры разделов РД (КЖ1, АР, ОВ и т.п.) и локальных смет
    const rdCodes = extractExplicitRdCiphers(query);
    if (rdCodes.length && (!categoryFilter || categoryFilter === 'Все разделы' || categoryFilter === 'Анализ проекта')) {
      const matchedRd = [];
      for (const d of kb.docs) {
        if (d.category !== 'Анализ проекта') continue;
        const tNorm = normalizeRu(d.title);
        for (const code of rdCodes) {
          const rx = new RegExp(`(?:^|[^0-9a-zа-я])${code.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?:$|[^0-9a-zа-я])`, 'i');
          if (rx.test(tNorm)) {
            const revM = tNorm.match(/изм\.?\s*(\d+)/);
            const prio = 10 + (revM ? parseInt(revM[1], 10) : 0);
            matchedRd.push({ prio, docId: d.doc_id });
            break;
          }
        }
      }
      matchedRd.sort((a, b) => b.prio - a.prio);
      for (const item of matchedRd.slice(0, 2)) {
        const docChunks = kb.chunks.filter((c) => c.doc_id === item.docId);
        const scoredRd = docChunks.map((c, idx) => {
          const hay = c.searchLow || normalizeRu(c.text);
          let sc = idx === 0 ? 2.0 : 0.0;
          for (const tk of scoreToks) if (hay.includes(tk)) sc += 3.0;
          return { sc, idx, c };
        });
        scoredRd.sort((a, b) => (b.sc - a.sc) || (a.idx - b.idx));
        for (const x of scoredRd.slice(0, 3)) {
          addHit(x.c, 4);
          if (results.length >= Math.min(6, effLimit)) break;
        }
      }
    }

    const smetaCodes = extractExplicitSmetaCodes(query);
    if (smetaCodes.length && (!categoryFilter || categoryFilter === 'Все разделы' || categoryFilter === 'Анализ смет')) {
      for (const d of kb.docs) {
        if (d.category !== 'Анализ смет') continue;
        const tNorm = normalizeRu(d.title);
        if (smetaCodes.some((sc) => tNorm.includes(sc))) {
          const docChunks = kb.chunks.filter((c) => c.doc_id === d.doc_id);
          const scoredSm = docChunks.map((c, idx) => {
            const hay = c.searchLow || normalizeRu(c.text);
            let sc = idx === 0 ? 1.5 : 0.0;
            for (const tk of scoreToks) if (hay.includes(tk)) sc += 3.0;
            return { sc, idx, c };
          });
          scoredSm.sort((a, b) => (b.sc - a.sc) || (a.idx - b.idx));
          for (const x of scoredSm.slice(0, 3)) {
            addHit(x.c, 4);
            if (results.length >= Math.min(6, effLimit)) break;
          }
        }
      }
    }

    // 3. Полнотекстовый IDF-поиск по стеммам с бустом категории и диверсификацией
    if (allToks.length && results.length < effLimit) {
      const pool = (categoryFilter && categoryFilter !== 'Все разделы')
        ? kb.chunks.filter((ch) => ch.category === categoryFilter)
        : kb.chunks;

      const df = {};
      allToks.forEach((t) => { df[t] = 0; });
      for (const ch of pool) {
        const hay = ch.searchLow || normalizeRu(ch.title + '\n' + ch.text);
        for (const t of allToks) {
          if (hay.includes(t)) df[t]++;
        }
      }

      const N = Math.max(1, pool.length);
      const idf = {};
      for (const t of allToks) {
        let base = Math.log(1 + N / (1 + (df[t] || 0)));
        if (INTENT_META_STEMS.has(t) && contentToks.length) base *= 0.30;
        idf[t] = base;
      }

      const scored = [];
      for (const ch of pool) {
        const hay = ch.searchLow || normalizeRu(ch.title + '\n' + ch.text);
        const tLow = normalizeRu(ch.title);
        const firstHdr = normalizeRu((ch.text || '').slice(0, 260));

        let score = 0;
        let matchedContent = 0;
        for (const tok of allToks) {
          const idx = hay.indexOf(tok);
          if (idx === -1) continue;
          const w = idf[tok] || 1;
          if (scoreToks.includes(tok)) matchedContent++;
          if (tLow.includes(tok)) score += 3.5 * w;
          else if (firstHdr.includes(tok)) score += 2.2 * w;
          else score += 1.5 * w;

          // Учёт повторяемости термина
          const secondIdx = hay.indexOf(tok, idx + tok.length);
          if (secondIdx !== -1) {
            const thirdIdx = hay.indexOf(tok, secondIdx + tok.length);
            score += (thirdIdx !== -1 ? 1.0 : 0.6) * w;
          }
        }
        if (score <= 0) continue;

        if (scoreToks.length >= 2) {
          const cov = matchedContent / scoreToks.length;
          if (matchedContent >= 2) score *= (1 + 1.15 * cov);
          else if (matchedContent === 1) score *= 0.65;
        }

        if (intents.size) {
          if (intents.has(ch.category)) {
            score *= 1.45;
            if (ch.category === 'Анализ смет' && /паспорт_смета_\d{2}-\d{2}/.test(tLow)) {
              score *= 1.25;
            }
            if (ch.category === 'Анализ проекта' && /изм\.?\s*\d/.test(tLow)) {
              score *= 1.12;
            }
          } else if (intents.has('Анализ смет') && ch.category === 'Анализ заводской') {
            score *= 0.70;
          }
        }

        scored.push({ score, ch });
      }

      scored.sort((a, b) => b.score - a.score);
      for (const item of scored) {
        addHit(item.ch, 3);
        if (results.length >= effLimit) break;
      }

      // Гарантируем попадание локальной сметы (ЛСР/ДС), если сметный запрос заняли только СВВР/Журнал
      if (
        intents.has('Анализ смет') &&
        (!categoryFilter || categoryFilter === 'Все разделы' || categoryFilter === 'Анализ смет') &&
        !results.some((r) => /Паспорт_Смета_\d{2}-\d{2}/.test(r.title))
      ) {
        const lsrHit = scored.find((x) => x.ch.category === 'Анализ смет' && /Паспорт_Смета_\d{2}-\d{2}/.test(x.ch.title));
        if (lsrHit) {
          const item = { category: lsrHit.ch.category, title: lsrHit.ch.title, url: lsrHit.ch.url, text: lsrHit.ch.text };
          if (results.length >= effLimit) results[results.length - 1] = item;
          else results.push(item);
        }
      }
    }

    return results.slice(0, effLimit);
  }

  function getCatalogSummary(kb, categoryFilter = 'Все разделы') {
    if (!kb || !kb.docs || !kb.docs.length) return '';
    const grouped = {};
    for (const d of kb.docs) {
      if (categoryFilter && categoryFilter !== 'Все разделы' && d.category !== categoryFilter) continue;
      const cat = d.category || 'Прочее';
      if (!grouped[cat]) grouped[cat] = [];
      const label = (cat === 'Анализ проекта' && d.summaryLine)
        ? `${d.title || ''} (${d.summaryLine})`
        : (d.title || '');
      grouped[cat].push(label);
    }
    const lines = [];
    for (const cat of ['Анализ проекта', 'Анализ смет', 'Анализ ИД', 'Анализ заводской']) {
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

  function sampleOverviewChunks(kb, categoryFilter = 'Все разделы', limit = 8) {
    if (!kb || !kb.chunks || !kb.chunks.length) return [];
    const cats = (categoryFilter && categoryFilter !== 'Все разделы')
      ? [categoryFilter]
      : ['Анализ проекта', 'Анализ смет', 'Анализ ИД', 'Анализ заводской'];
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
      const inf = state.pendingInviteInfo || {};
      $('redeemInviteUser').textContent = inf.name || 'Сотрудник ПТО';
      const metaEl = $('redeemInviteMeta');
      if (metaEl) {
        const used = Number(inf.devices_used || 0);
        const maxD = Number(inf.max_devices || 3);
        metaEl.textContent = `Подключено устройств: ${used} из ${maxD}`;
      }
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
        client_type: 'mobile',
        device_id: getOrCreateDeviceId(),
        device_info: getDeviceLabel(),
        is_standalone: isStandalone(),
        pwa_base_url: window.location.origin + window.location.pathname
      }, 25000);

      if (!res.ok || !res.session_token) {
        stripInviteFromUrl();
        showLockScreen('manual', res.message || res.error || 'Не удалось активировать приглашение.');
        return;
      }

      const isMaster = Boolean(res.is_master || res.user?.is_master);
      state.session = {
        token: res.session_token,
        is_master: isMaster,
        max_devices: res.max_devices || 3,
        devices_used: res.devices_used || 1,
        devices: Array.isArray(res.devices) ? res.devices : [],
        pwa_base_url: res.pwa_base_url || '',
        user: Object.assign(
          { name: state.pendingInviteInfo?.name || 'Сотрудник ПТО', role: 'Инженер ПТО' },
          res.user || {},
          { is_master: isMaster }
        )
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

    if (state.activeObject) {
      await loadKbFromCache(state.activeObject);
      ensureActiveChat(state.activeObject);
    }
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
        const isMaster = Boolean(who.is_master);
        state.session.is_master = isMaster;
        state.session.max_devices = who.max_devices || 3;
        state.session.devices_used = who.devices_used || 1;
        state.session.devices = Array.isArray(who.devices) ? who.devices : [];
        state.session.pwa_base_url = who.pwa_base_url || state.session.pwa_base_url || '';
        state.session.user = {
          id: who.user_id || '',
          name: who.user,
          role: who.role || 'Инженер ПТО',
          is_master: isMaster
        };
        saveSession();
        updateUserHeader();
      }
    } catch (e) {
      logEvent('whoami err: ' + e.message);
      return;
    }

    const prevObj = state.activeObject;
    await refreshObjectsList();
    if (!state.activeObject && state.objects.length) {
      state.activeObject = state.objects[0];
      localStorage.setItem(STORAGE_KEYS.ACTIVE_OBJ, state.activeObject);
    }
    if (state.activeObject && state.activeObject !== prevObj) {
      await loadKbFromCache(state.activeObject);
      ensureActiveChat(state.activeObject);
    }
    renderObjectSlider();
    updateUserHeader();
    renderChatScreen();

    // Параллельно подгружаем ссылки текущего объекта и модели
    Promise.allSettled([
      state.activeObject ? fetchObjectLinks(state.activeObject, true) : Promise.resolve(),
      refreshModelsList()
    ]).then(() => {
      updateCloudButtonsState();
    });

    // Если для объекта база ещё пустая, устарела схема индекса или старше 4 часов — синхронизируем автоматически
    if (state.activeObject) {
      const kb = state.kbByObj[state.activeObject];
      const stale = !kb || !kb.docs?.length || kb.schemaVer !== KB_SCHEMA_VER || !kb.updatedAt || (Date.now() - new Date(kb.updatedAt).getTime() > 4 * 3600 * 1000);
      if (stale) {
        syncKbFromCloud(state.activeObject, true);
      }
    }
  }

  function updateUserHeader() {
    const name = state.session?.user?.name || 'Сотрудник ПТО';
    const isMaster = isMasterSession();
    const icon = isMaster ? '👑' : '👤';
    const objLabel = state.activeObject || 'загрузка...';
    $('homeUserBadge').textContent = `${icon} ${name}`;
    $('homeObjName').textContent = objLabel;
    $('drawerObjName').textContent = objLabel;
    const sbUser = $('sbUserChip');
    if (sbUser) sbUser.textContent = `${icon} ${name}`;
    const tabInv = $('tabInvites');
    if (tabInv) tabInv.classList.toggle('hidden', !isMaster);
    if (!isMaster && state.activeTab === 'invites') {
      switchTab('home');
    }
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
        const migrated = rechunkCachedKbIfNeeded(cached);
        state.kbByObj[objectId] = migrated;
        if (migrated !== cached) {
          await idbPutKb(objectId, migrated);
        }
      } else {
        state.kbByObj[objectId] = { schemaVer: KB_SCHEMA_VER, docs: [], chunks: [], stats: {}, updatedAt: '' };
      }
    }
    updateKbStatsUi();
  }

  function updateKbStatsUi() {
    const kb = state.kbByObj[state.activeObject] || { docs: [], stats: {} };
    const total = kb.docs ? kb.docs.length : 0;
    const parts = Object.entries(kb.stats || {}).map(([k, v]) => {
      const short = k
        .replace('Анализ проекта', 'РД')
        .replace('Анализ смет', 'Сметы')
        .replace('Анализ ИД', 'ИД')
        .replace('Анализ заводской', 'ЗД');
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
        const excludedRe = /tts|image|live|transcribe|embedding|omni|banana|robotics|aqa|argon|deep-research|vision|computer-use|customtools|thinking|-exp|-latest/i;
        const legacyRe = /^gemini-(?:1(?:\.|$)|2(?:\.|-|$)|3\.1-flash-lite(?:$|-))/i;
        const datedRe = /(?:-\d{3}|-\d{2}-\d{2}|-0\d{2})$/;
        const preferredOrder = [
          'gemini-3.8-flash',
          'gemini-4-hydrogen',
          'gemini-3.6-flash',
          'gemini-3.5-flash-lite',
          'gemini-4-neon',
          'gemini-3.1-pro-preview',
          'gemini-4-carbon'
        ];
        const parsed = [];
        const seen = new Set();
        for (const m of res.models) {
          const id = typeof m === 'string' ? m.trim() : String(m?.id || '').trim();
          if (!id || seen.has(id)) continue;
          if (!/^gemini-(?:3|4)/i.test(id)) continue;
          if (excludedRe.test(id) || legacyRe.test(id) || datedRe.test(id)) continue;
          seen.add(id);
          const disp = (typeof m === 'object' && m?.display_name) ? String(m.display_name) : id;
          parsed.push({ id, label: id === DEFAULT_MODEL ? `${disp} (рекомендуется)` : disp });
        }
        if (parsed.length) {
          parsed.sort((a, b) => {
            const ia = preferredOrder.indexOf(a.id);
            const ib = preferredOrder.indexOf(b.id);
            return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
          });
          state.models = parsed.slice(0, 8);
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

  function openPassportSourceModal(title, category = '') {
    const kb = state.kbByObj[state.activeObject];
    const matching = (kb && Array.isArray(kb.chunks))
      ? kb.chunks.filter((c) => c.title === title && (!category || !c.category || c.category === category))
      : [];
    if (!matching.length) {
      showToast('Текст паспорта не найден в локальном кэше — нажмите «↻ База»');
      return;
    }
    const fullMd = matching.map((c) => c.text || '').join('\n\n');
    const headerBadge = category ? `<div style="font-size:12px;color:#64748B;margin-bottom:10px;font-weight:600">Раздел: ${esc(category)} • Объект: ${esc(state.activeObject)}</div>` : '';
    const html = `${headerBadge}<div class="md-body" style="font-size:13.5px;line-height:1.55">${renderMarkdown(fullMd)}</div>`;
    openModal(title || 'Паспорт документа', html, [
      {
        label: 'Копировать текст',
        cls: 'btn-light btn-sm',
        onClick: () => {
          navigator.clipboard?.writeText(fullMd)
            .then(() => showToast('Текст паспорта скопирован'))
            .catch(() => showToast('Не удалось скопировать'));
        }
      },
      { label: 'Закрыть', cls: 'btn-yellow btn-sm', onClick: closeModal }
    ]);
  }

  function renderChatScreen(scrollMode = 'bottom') {
    if (!state.activeObject) {
      const box = $('chatMessages');
      if (box) {
        box.innerHTML = `<div class="chat-empty"><div class="spinner"></div><p>Загрузка доступных объектов...</p></div>`;
      }
      return;
    }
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
          <p>Задайте вопрос по РД/ПД, сметам, ИД или ЗД, укажите шифр или комплект (например, <b>«ИД 9 1»</b>, <b>«марка бетона»</b>) — или нажмите на значок 🔍 слева для мгновенного офлайн-поиска по базе устройства.</p>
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
            <div class="msg-sources-title">Источники базы (${m.sources.length}):</div>
            ${m.sources.map((s) => s.url
              ? `<a class="source-link" href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">📄 ${esc(s.category ? `[${s.category}] ` : '')}${esc(s.title)} ↗</a>`
              : `<button type="button" class="source-link" data-src-title="${esc(s.title || '')}" data-src-cat="${esc(s.category || '')}" style="cursor:pointer;background:none;text-align:left;font-family:inherit">📄 ${esc(s.category ? `[${s.category}] ` : '')}${esc(s.title)}</button>`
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

    box.querySelectorAll('[data-src-title]').forEach((btn) => {
      btn.onclick = () => openPassportSourceModal(btn.dataset.srcTitle, btn.dataset.srcCat || '');
    });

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
    const hits = searchKbLocal(kb, question, categoryFilter, 12);

    // Контекстный подмес для уточняющих вопросов
    if ((tailTurns.length || cleanSummary) && (question.split(/\s+/).length <= 12 || hits.length < 4)) {
      const seed = [];
      if (tailTurns.length) seed.push(tailTurns[tailTurns.length - 1].question);
      if (cleanSummary) seed.push(cleanSummary.slice(0, 350));
      if (seed.length) {
        const ctxHits = searchKbLocal(kb, seed.join(' ') + ' ' + question, categoryFilter, 6);
        const seen = new Set(hits.map((h) => h.title + '::' + h.text.slice(0, 140)));
        for (const ch of ctxHits) {
          const k = ch.title + '::' + ch.text.slice(0, 140);
          if (!seen.has(k)) {
            hits.push(ch);
            seen.add(k);
          }
        }
      }
    }

    if (isOverview || hits.length < 3) {
      const existingTitles = new Set(hits.map((h) => h.title));
      for (const s of sampleOverviewChunks(kb, categoryFilter, 8)) {
        if (!existingTitles.has(s.title)) {
          hits.push(s);
          existingTitles.add(s.title);
        }
      }
    }

    const contextBlocks = [];
    const sources = [];
    const seenTitles = new Set();
    let usedChars = 0;
    hits.slice(0, 14).forEach((h, i) => {
      const chTxt = String(h.text || '').slice(0, CHUNK_HARD_LIMIT);
      const block = `[Источник ${i + 1}: ${h.category} | ${h.title}]\n${chTxt}`;
      if (usedChars + block.length > MAX_CONTEXT_CHARS && contextBlocks.length) return;
      contextBlocks.push(block);
      usedChars += block.length;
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
      : 'Отвечай строго на основе приведённого каталога, фрагментов облачной базы знаний объекта (Google Drive) и истории текущей беседы. Никаких домыслов от себя: если данных не хватает — прямо напиши об этом и укажи, какой раздел из каталога нужно открыть.';

    const prompt =
      `Ты — главный инженер ПТО объекта «${objName}».\n` +
      `Правила ответа:\n` +
      `1. Отвечай чётко, конкретно, без воды. Для каждого технического факта и цифры ОБЯЗАТЕЛЬНО указывай источник: ` +
      `шифр раздела РД (приоритет — у более позднего Изм.), номер локальной сметы и пункт, либо Том и Раздел ИД.\n` +
      `2. Строго различай источники объёмов: Смета контракта / ЛСР ≠ РД/ПД ≠ СВВР (факт ИД) ≠ КС-2 (подписано). ` +
      `Не выдавай частичный объём по СВВР/КС-2 за полный объём по смете контракта; если есть оба — приведи их раздельно.\n` +
      `3. Учитывай историю текущей беседы, если новый вопрос продолжает или уточняет предыдущий.\n` +
      `4. ${normsRule}\n\n` +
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
      const chain = [modelName, ...CHAT_FALLBACK_MODELS.filter((m) => m !== modelName)];
      let res = null;
      let usedModel = modelName;
      let lastErr = null;
      for (const mTry of chain) {
        try {
          const r = await gasPost({
            action: 'gemini_proxy',
            token: state.session.token,
            object: objId,
            task: 'chat',
            model: mTry,
            prompt,
            temperature: 0.2,
            use_google_search: useWebNorms
          }, 140000);
          if (r && r.ok) {
            res = r;
            usedModel = mTry;
            lastErr = null;
            break;
          }
          lastErr = new Error((r && r.error) || `HTTP ${(r && r.status) || 500}`);
          logEvent(`chat fallback (${mTry}): ${lastErr.message}`);
        } catch (err) {
          lastErr = err;
          logEvent(`chat fallback (${mTry}): ${err.message}`);
        }
      }

      if (!res || !res.ok) {
        throw lastErr || new Error('Не удалось получить ответ от облачного шлюза');
      }

      const answerText = String(res.text || '').trim() || 'Модель вернула пустой ответ.';
      chat.messages.push({
        role: 'ai',
        text: answerText,
        sources,
        model: usedModel,
        at: new Date().toISOString()
      });
      chat.updatedAt = new Date().toISOString();
      saveChats();
      renderChatScreen('last_ai_top');

      // Фоновое обновление накопительной памяти беседы (на быстрой модели)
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
        model: SUMMARY_MODEL,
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
    if (tab === 'invites' && !isMasterSession()) {
      tab = 'home';
    }
    state.activeTab = tab;
    $('screenHome').classList.toggle('hidden', tab !== 'home');
    $('screenChat').classList.toggle('hidden', tab !== 'chat');
    if ($('screenInvites')) $('screenInvites').classList.toggle('hidden', tab !== 'invites');
    $('tabHome').classList.toggle('active', tab === 'home');
    $('tabChat').classList.toggle('active', tab === 'chat');
    if ($('tabInvites')) $('tabInvites').classList.toggle('active', tab === 'invites');
    if (tab === 'chat') {
      renderChatScreen('bottom');
    } else if (tab === 'invites') {
      renderWebInvitesScreen();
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

  async function openAccountModal() {
    const u = state.session?.user || {};
    const kb = state.kbByObj[state.activeObject];
    const upd = kb?.updatedAt ? new Date(kb.updatedAt).toLocaleString('ru-RU') : 'ещё не загружена';

    const renderProfileBody = () => {
      const isMaster = isMasterSession();
      const devs = Array.isArray(state.session?.devices) ? state.session.devices : [];
      const used = state.session?.devices_used || devs.length || 1;
      const maxD = state.session?.max_devices || 3;
      const accessLabel = isMaster ? 'Мастер-аккаунт (выдача приглашений)' : 'Полный доступ (Веб + ПК)';

      const devsHtml = devs.length
        ? `<div class="pwa-dev-list">
            ${devs.map((d) => {
              const pTag = d.client_type === 'desktop' ? 'ПК' : 'Веб';
              const pCls = d.client_type === 'desktop' ? 'pc' : 'web';
              return `
                <div class="pwa-dev-row">
                  <div style="min-width:0;">
                    <div class="pwa-dev-title">
                      <span class="pwa-plat-chip ${pCls}">${pTag}</span>
                      <span>${esc(d.device_info || 'Устройство')}</span>
                      ${d.is_current ? '<span class="pwa-cur-chip">Это устр.</span>' : ''}
                    </div>
                    <div class="pwa-dev-meta">Активность: ${esc(formatShortIso(d.last_seen_at))}</div>
                  </div>
                  ${!d.is_current ? `<button type="button" class="btn btn-light btn-xs pwa-danger-text" data-my-dev-kill="${esc(d.session_id)}">Отключить</button>` : ''}
                </div>
              `;
            }).join('')}
           </div>`
        : `<div style="font-size:12.5px;color:#64748B;">Текущее устройство: ${esc(getDeviceLabel())}</div>`;

      return `
        <div class="ver-card">
          <div class="ver-card-head">${isMaster ? '👑' : '👤'} ${esc(u.name || 'Сотрудник ПТО')}</div>
          <div style="font-size:13px;color:#475569;display:flex;flex-direction:column;gap:4px">
            <div><b>Должность:</b> ${esc(u.role || 'Инженер ПТО')}</div>
            <div><b>Тип доступа:</b> ${esc(accessLabel)}</div>
            <div><b>Активных устройств:</b> <b>${used} из ${maxD}</b></div>
            <div><b>Кэш базы (${esc(state.activeObject || '—')}):</b> ${kb?.docs?.length || 0} док. (${esc(upd)})</div>
          </div>
          ${devsHtml}
        </div>
        <div style="display:flex;flex-direction:column;gap:8px">
          ${isMaster ? `<button class="btn btn-yellow btn-sm btn-block" id="mdlGoInvites">🔑 Управление доступами и ссылками</button>` : ''}
          <button class="btn btn-light btn-sm btn-block" id="mdlInstallHelp">📲 Как установить иконку на телефон</button>
          <button class="btn btn-light btn-sm btn-block" id="mdlClearKb">🧹 Очистить локальный кэш паспортов</button>
          <button class="btn btn-danger btn-sm btn-block" id="mdlLogout">🚪 Выйти на этом устройстве</button>
        </div>
      `;
    };

    const bindProfileActions = () => {
      if ($('mdlGoInvites')) {
        $('mdlGoInvites').onclick = () => {
          closeModal();
          switchTab('invites');
        };
      }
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
        if (!confirm('Выйти с этого устройства? Слот устройства (1 из 3) освободится, а локальные кэши на этом устройстве будут очищены.')) return;
        const tok = state.session?.token;
        closeModal();
        if (tok && navigator.onLine) {
          try {
            await gasPost({ action: 'logout', token: tok }, 10000);
          } catch {}
        }
        await purgeAllClientData();
        showLockScreen('manual', 'Вы вышли из аккаунта. Слот устройства освобождён, локальные данные очищены.');
      };

      $('modalBody').querySelectorAll('[data-my-dev-kill]').forEach((btn) => {
        btn.onclick = async () => {
          btn.disabled = true;
          try {
            const res = await gasPost({
              action: 'revoke_my_device',
              token: state.session.token,
              session_id: btn.dataset.myDevKill
            }, 20000);
            if (res.ok) {
              state.session.devices = res.devices || [];
              state.session.devices_used = res.devices_used || 1;
              state.session.max_devices = res.max_devices || 3;
              saveSession();
              $('modalBody').innerHTML = renderProfileBody();
              bindProfileActions();
              showToast('Устройство отключено');
            } else {
              btn.disabled = false;
              showToast(res.message || res.error || 'Ошибка отключения');
            }
          } catch (e) {
            btn.disabled = false;
            showToast('Ошибка: ' + e.message);
          }
        };
      });
    };

    openModal('Профиль и мои устройства', renderProfileBody());
    bindProfileActions();

    // Подгружаем актуальный список устройств с сервера
    if (navigator.onLine && state.session?.token) {
      try {
        const who = await gasGet({ action: 'mobile_whoami', token: state.session.token }, 15000);
        if (who && who.ok && !$('modalBackdrop').classList.contains('hidden')) {
          state.session.is_master = Boolean(who.is_master);
          state.session.max_devices = who.max_devices || 3;
          state.session.devices_used = who.devices_used || 1;
          state.session.devices = Array.isArray(who.devices) ? who.devices : [];
          if (state.session.user) state.session.user.is_master = Boolean(who.is_master);
          saveSession();
          updateUserHeader();
          if ($('mdlLogout')) {
            $('modalBody').innerHTML = renderProfileBody();
            bindProfileActions();
          }
        }
      } catch {}
    }
  }

  // ==================== ЭКРАН УПРАВЛЕНИЯ ПРИГЛАШЕНИЯМИ (МАСТЕР-АККАУНТ) ====================
  function buildWebInviteUrl(inv) {
    if (inv && inv.invite_link && /^https?:\/\//i.test(inv.invite_link)) {
      return inv.invite_link;
    }
    const base = window.location.origin + window.location.pathname;
    return `${base}#invite=${inv?.invite_code || ''}`;
  }

  async function fetchWebAdminInvites(force = false) {
    if (state.invitesAdmin.data && !force) return state.invitesAdmin.data;
    if (!state.session?.token) return null;
    try {
      const res = await gasGet({ action: 'invite_admin_list', token: state.session.token }, 25000);
      if (res && res.ok) {
        state.invitesAdmin.data = res;
        return res;
      }
      showToast(res?.message || res?.error || 'Не удалось загрузить доступы');
    } catch (e) {
      showToast('Ошибка загрузки доступов: ' + e.message);
    }
    return null;
  }

  // ---------- Сотрудники ПТО из Навигатора (чтение через шлюз, без телефонов/e-mail) ----------
  async function fetchNavigatorStaff(force = false) {
    if (state.invitesAdmin.navStaff && !force) return state.invitesAdmin.navStaff;
    if (!state.session?.token) return null;
    const res = await gasPost({ action: 'invite_admin_navigator_staff', token: state.session.token }, 30000);
    state.invitesAdmin.navStaff = res || null;
    return res;
  }

  function navStaffStatusChip(s) {
    if (s.is_master) return '<span class="pwa-inv-badge ok">👑 мастер</span>';
    if (s.has_active_invite) return '<span class="pwa-inv-badge ok">ключ выдан</span>';
    if (s.invite_status === 'revoked') return '<span class="pwa-inv-badge revoked">отозван</span>';
    return '<span class="pwa-inv-badge full">нет ключа</span>';
  }

  async function openNavigatorStaffModal() {
    openModal('Сотрудники ПТО из Навигатора', `<p style="font-size:13px;color:#64748B;">Загружаю список из Навигатора...</p>`, [
      { label: 'Закрыть', cls: 'btn-light btn-sm', onClick: closeModal }
    ]);
    let res = null;
    try {
      res = await fetchNavigatorStaff(true);
    } catch (e) {
      res = { ok: false, message: e.message };
    }
    renderNavigatorStaffModal(res);
  }

  function renderNavigatorStaffModal(res) {
    if (!res || !res.ok) {
      const needSource = !res || res.error === 'navigator_not_configured' || res.error === 'navigator_no_access' || res.error === 'navigator_no_sheet';
      const body = `
        <div style="display:flex;flex-direction:column;gap:10px;">
          <div style="font-size:13px;color:#B91C1C;">${esc(res?.message || res?.error || 'Не удалось получить список сотрудников.')}</div>
          ${needSource ? `
            <label style="font-size:12.5px;font-weight:700;">Ссылка на базу данных Навигатора (Google Таблица)</label>
            <input id="navSourceInput" type="text" class="text-input" placeholder="https://docs.google.com/spreadsheets/d/..." autocomplete="off" />
            <div style="font-size:12px;color:#64748B;">Ссылка сохраняется только на сервере шлюза (ScriptProperties) и не хранится в приложении.</div>` : ''}
        </div>`;
      const btns = [{ label: 'Закрыть', cls: 'btn-light btn-sm', onClick: closeModal }];
      if (needSource) {
        btns.push({
          label: 'Подключить',
          cls: 'btn-yellow btn-sm',
          onClick: async () => {
            const src = ($('navSourceInput')?.value || '').trim();
            if (!src) { showToast('Вставьте ссылку на таблицу'); return; }
            try {
              const r = await gasPost({ action: 'invite_admin_set_navigator_source', token: state.session.token, source: src }, 30000);
              state.invitesAdmin.navStaff = r || null;
              if (r && r.ok) showToast('Навигатор подключён');
              renderNavigatorStaffModal(r);
            } catch (e) {
              showToast('Ошибка: ' + e.message);
            }
          }
        });
      }
      openModal('Сотрудники ПТО из Навигатора', body, btns);
      return;
    }

    const staff = Array.isArray(res.staff) ? res.staff : [];
    const missing = staff.filter((s) => !s.has_active_invite);
    const body = `
      <div style="display:flex;flex-direction:column;gap:8px;">
        <div style="font-size:12.5px;color:#64748B;">Активные сотрудники с должностью «…ПТО» из листа «Сотрудники» Навигатора (уволенные исключены). Всего: ${staff.length}, без ключа: ${missing.length}.</div>
        ${staff.length ? staff.map((s, i) => `
          <div class="pwa-dev-row">
            <div style="min-width:0;">
              <div class="pwa-dev-title"><span>${esc(s.name)}</span></div>
              <div class="pwa-dev-meta">${esc(s.role || '')}${s.obj ? ' · ' + esc(s.obj) : ''}</div>
            </div>
            <div style="display:flex;gap:6px;align-items:center;">
              ${navStaffStatusChip(s)}
              ${!s.has_active_invite ? `<button class="btn btn-light btn-xs" data-nav-issue="${i}">Выдать</button>` : ''}
            </div>
          </div>`).join('') : '<div class="pwa-no-devs">В Навигаторе не найдено активных сотрудников ПТО.</div>'}
      </div>`;

    const issue = async (names) => {
      const btns = $('modalFoot')?.querySelectorAll('button') || [];
      btns.forEach((b) => { b.disabled = true; });
      try {
        const r = await gasPost({ action: 'invite_admin_issue_navigator_staff', token: state.session.token, names }, 40000);
        if (!r || !r.ok) throw new Error(r?.message || r?.error || 'Ошибка выдачи');
        state.invitesAdmin.data = r;
        state.invitesAdmin.navStaff = { ok: true, configured: true, staff: r.staff || [] };
        renderWebInvitesScreen();
        renderNavigatorStaffModal(state.invitesAdmin.navStaff);
        showToast(r.created?.length ? `Выдано ключей: ${r.created.length}` : 'Всем уже выданы ключи', 3000);
      } catch (e) {
        btns.forEach((b) => { b.disabled = false; });
        showToast('Ошибка: ' + e.message);
      }
    };

    const foot = [{ label: 'Закрыть', cls: 'btn-light btn-sm', onClick: closeModal }];
    if (missing.length) {
      foot.push({
        label: `Выдать всем без ключа (${missing.length})`,
        cls: 'btn-yellow btn-sm',
        onClick: () => {
          if (!confirm(`Выдать именные ключи (${missing.length}): ${missing.map((s) => s.name).join(', ')}?`)) return;
          issue(missing.map((s) => s.name));
        }
      });
    }
    openModal('Сотрудники ПТО из Навигатора', body, foot);
    document.querySelectorAll('[data-nav-issue]').forEach((b) => {
      b.onclick = () => {
        const s = staff[parseInt(b.dataset.navIssue, 10)];
        if (s) issue([s.name]);
      };
    });
  }

  function openWebInviteEditorModal(existing = null) {
    const isEdit = Boolean(existing);
    const navList = Array.isArray(state.invitesAdmin.navStaff?.staff) ? state.invitesAdmin.navStaff.staff : [];
    const body = `
      <div style="display:flex;flex-direction:column;gap:10px;">
        ${!isEdit ? `
        <div>
          <label style="font-size:12.5px;font-weight:700;">Сотрудник ПТО из Навигатора</label>
          <div style="display:flex;gap:8px;">
            <select id="webInvNavPick" class="text-input" style="flex:1;">
              <option value="">${navList.length ? '— выберите сотрудника —' : '— список не загружен —'}</option>
              ${navList.map((s, i) => `<option value="${i}">${esc(s.name)}${s.has_active_invite ? ' (ключ есть)' : ''}</option>`).join('')}
            </select>
            <button class="btn btn-light btn-sm" id="webInvNavLoad" type="button" title="Подтянуть из Навигатора">↻</button>
          </div>
        </div>` : ''}
        <div>
          <label style="font-size:12.5px;font-weight:700;">ФИО / Имя сотрудника *</label>
          <input id="webInvName" type="text" class="text-input" placeholder="Иванов Иван Иванович" value="${esc(existing ? existing.name : '')}" />
        </div>
        <div style="display:grid;grid-template-columns:1fr 110px;gap:8px;">
          <div>
            <label style="font-size:12.5px;font-weight:700;">Должность / Роль</label>
            <input id="webInvRole" type="text" class="text-input" placeholder="Инженер ПТО" value="${esc(existing ? existing.role : 'Инженер ПТО')}" />
          </div>
          <div>
            <label style="font-size:12.5px;font-weight:700;">Устройств</label>
            <input id="webInvMaxDev" type="number" min="1" max="10" class="text-input" value="${esc(existing ? (existing.max_devices || 3) : 3)}" />
          </div>
        </div>
        <div>
          <label style="font-size:12.5px;font-weight:700;">Срок действия (необязательно)</label>
          <input id="webInvExpires" type="date" class="text-input" value="${esc(existing && existing.expires_at ? String(existing.expires_at).slice(0, 10) : '')}" />
        </div>
        <div>
          <label style="font-size:12.5px;font-weight:700;">Примечание</label>
          <input id="webInvNote" type="text" class="text-input" placeholder="Объект или комментарий" value="${esc(existing ? (existing.note || '') : '')}" />
        </div>
        <div style="font-size:12px;color:#64748B;background:#F8FAFC;padding:8px 10px;border-radius:9px;border:1px solid #E2E8F0;">
          Единая именная ссылка даёт сотруднику полноценный доступ к Подручному ПТО в веб-версии и в программе на ПК (до 3 устройств).
        </div>
      </div>
    `;
    setTimeout(() => bindNavPicker(), 0);
    function bindNavPicker() {
      const pick = $('webInvNavPick');
      const load = $('webInvNavLoad');
      if (pick) {
        pick.onchange = () => {
          const list = state.invitesAdmin.navStaff?.staff || [];
          const s = list[parseInt(pick.value, 10)];
          if (!s) return;
          if ($('webInvName')) $('webInvName').value = s.name || '';
          if ($('webInvRole')) $('webInvRole').value = s.role || 'Инженер ПТО';
          if ($('webInvNote') && !$('webInvNote').value) $('webInvNote').value = s.obj ? `Навигатор: ${s.obj}` : 'Навигатор';
        };
      }
      if (load) {
        load.onclick = async () => {
          load.disabled = true;
          try {
            const r = await fetchNavigatorStaff(true);
            if (!r || !r.ok) {
              showToast(r?.message || 'Навигатор недоступен — подключите его кнопкой «⇩ Из Навигатора»', 3500);
              load.disabled = false;
              return;
            }
            const keep = { name: $('webInvName')?.value || '', role: $('webInvRole')?.value || '', note: $('webInvNote')?.value || '' };
            openWebInviteEditorModal(null);
            if ($('webInvName')) $('webInvName').value = keep.name;
            if ($('webInvRole') && keep.role) $('webInvRole').value = keep.role;
            if ($('webInvNote')) $('webInvNote').value = keep.note;
          } catch (e) {
            showToast('Ошибка: ' + e.message);
            load.disabled = false;
          }
        };
      }
    }
    openModal(isEdit ? 'Настройка именной ссылки' : 'Новая именная ссылка', body, [
      { label: 'Отмена', cls: 'btn-light btn-sm', onClick: closeModal },
      {
        label: isEdit ? 'Сохранить' : 'Создать и скопировать',
        cls: 'btn-yellow btn-sm',
        onClick: async () => {
          const name = ($('webInvName')?.value || '').trim();
          const role = ($('webInvRole')?.value || '').trim() || 'Инженер ПТО';
          const maxDev = Math.max(1, Math.min(10, parseInt($('webInvMaxDev')?.value || '3', 10) || 3));
          const expiresAt = ($('webInvExpires')?.value || '').trim();
          const note = ($('webInvNote')?.value || '').trim();

          if (!name) {
            showToast('Укажите ФИО / имя сотрудника');
            return;
          }
          if (!isEdit && Array.isArray(state.invitesAdmin.data?.invites)) {
            const norm = name.toLowerCase().replace(/\s+/g, ' ');
            const dup = state.invitesAdmin.data.invites.find(
              (x) => x.status === 'active' && String(x.name || '').trim().toLowerCase().replace(/\s+/g, ' ') === norm
            );
            if (dup && !confirm(`У «${name}» уже есть активная ссылка. Выпустить ещё одну?`)) return;
          }

          const btns = $('modalFoot').querySelectorAll('button');
          btns.forEach((b) => { b.disabled = true; });
          try {
            const res = await gasPost({
              action: 'invite_admin_save',
              token: state.session.token,
              invite: {
                id: existing ? existing.id : '',
                name,
                role,
                max_devices: maxDev,
                expires_at: expiresAt,
                note
              }
            }, 25000);
            if (!res.ok) throw new Error(res.message || res.error || 'Ошибка сохранения');
            state.invitesAdmin.data = res;
            closeModal();
            renderWebInvitesScreen();
            if (!isEdit && res.user) {
              const link = buildWebInviteUrl(res.user);
              await copyTextSilent(link);
              showToast('Ссылка создана и скопирована в буфер обмена!', 3500);
            } else {
              showToast('Изменения сохранены');
            }
          } catch (e) {
            btns.forEach((b) => { b.disabled = false; });
            showToast('Ошибка: ' + e.message);
          }
        }
      }
    ]);
  }

  async function renderWebInvitesScreen() {
    const box = $('invitesWebContainer');
    if (!box) return;
    if (!isMasterSession()) {
      box.innerHTML = `<div class="ver-card"><div class="ver-card-head">Доступ ограничен</div><p style="font-size:13px;color:#64748B;">Управление приглашениями доступно только мастер-аккаунту.</p></div>`;
      return;
    }

    if (!state.invitesAdmin.data) {
      box.innerHTML = `<div class="ver-card"><p style="font-size:13.5px;color:#64748B;">Загружаю список именных ссылок и устройств...</p></div>`;
      const loaded = await fetchWebAdminInvites(true);
      if (!loaded || state.activeTab !== 'invites') return;
    }

    const allInvites = Array.isArray(state.invitesAdmin.data?.invites) ? state.invitesAdmin.data.invites : [];
    const activeCnt = allInvites.filter((x) => x.status === 'active').length;
    const revokedCnt = allInvites.filter((x) => x.status === 'revoked').length;
    const q = state.invitesAdmin.query.trim().toLowerCase();
    const canShare = Boolean(navigator.share);

    const filtered = allInvites.filter((inv) => {
      if (state.invitesAdmin.filter !== 'all' && inv.status !== state.invitesAdmin.filter) return false;
      if (!q) return true;
      return [inv.name, inv.role, inv.note, inv.invite_code].some((v) => String(v || '').toLowerCase().includes(q));
    });

    box.innerHTML = `
      <section class="section-block">
        <div class="pwa-inv-hero">
          <div>
            <h2 class="section-title" style="font-size:16px;">Доступы команды (Веб + ПК • до 3 устр.)</h2>
            <div style="font-size:12.5px;color:#64748B;margin-top:3px;">Единые именные ссылки-приглашения Подручного ПТО</div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button class="btn btn-light btn-sm" id="btnWebInvNav" title="Сотрудники ПТО из Навигатора">⇩ Из Навигатора</button>
            <button class="btn btn-yellow btn-sm" id="btnWebInvCreate">+ Выдать ссылку</button>
          </div>
        </div>

        <div class="pwa-inv-toolbar">
          <div class="pwa-inv-pills">
            <button class="pwa-inv-pill ${state.invitesAdmin.filter === 'active' ? 'active' : ''}" data-winv-filter="active">Активные (${activeCnt})</button>
            <button class="pwa-inv-pill ${state.invitesAdmin.filter === 'revoked' ? 'active' : ''}" data-winv-filter="revoked">Отозванные (${revokedCnt})</button>
            <button class="pwa-inv-pill ${state.invitesAdmin.filter === 'all' ? 'active' : ''}" data-winv-filter="all">Все (${allInvites.length})</button>
          </div>
          <div style="display:flex;gap:8px;width:100%;max-width:340px;">
            <input type="search" id="webInvSearch" class="text-input text-input-sm" placeholder="Поиск по ФИО и роли..." value="${esc(state.invitesAdmin.query)}" />
            <button class="btn btn-light btn-sm" id="btnWebInvRefresh" title="Обновить">↻</button>
          </div>
        </div>

        ${
          filtered.length === 0
            ? `<div class="ver-card" style="text-align:center;color:#64748B;">Список ссылок по выбранному фильтру пуст.</div>`
            : `<div class="pwa-inv-grid">
                ${filtered.map((inv) => {
                  const isRev = inv.status === 'revoked';
                  const devs = Array.isArray(inv.devices) ? inv.devices : [];
                  const maxD = inv.max_devices || 3;
                  const usedD = inv.devices_used || devs.length || 0;
                  return `
                    <article class="pwa-inv-card ${isRev ? 'revoked' : ''} ${inv.is_master ? 'master' : ''}">
                      <div class="pwa-inv-top">
                        <div style="min-width:0;">
                          <div class="pwa-inv-name">${inv.is_master ? '👑 ' : ''}${esc(inv.name)}</div>
                          <div class="pwa-inv-sub">${esc(inv.role || 'Инженер ПТО')}${inv.expires_at ? ` · до ${esc(String(inv.expires_at).slice(0, 10))}` : ''}</div>
                        </div>
                        <span class="pwa-inv-badge ${isRev ? 'revoked' : usedD >= maxD ? 'full' : 'ok'}">
                          ${isRev ? 'отозвана' : `устр. ${usedD}/${maxD}`}
                        </span>
                      </div>

                      <div style="display:flex;gap:6px;flex-wrap:wrap;">
                        ${inv.is_master
                          ? `<span class="pwa-role-tag master">Мастер-аккаунт</span>`
                          : `<span class="pwa-role-tag">Полный доступ: Веб + ПК</span>`}
                      </div>

                      ${inv.note ? `<div class="pwa-inv-note">${esc(inv.note)}</div>` : ''}

                      <div class="pwa-inv-actions">
                        ${!isRev ? `<button class="btn btn-obsidian btn-xs" data-winv-copy="${esc(inv.id)}">Копировать ссылку</button>` : ''}
                        ${!isRev && canShare ? `<button class="btn btn-light btn-xs" data-winv-share="${esc(inv.id)}">Поделиться ↗</button>` : ''}
                        <button class="btn btn-light btn-xs" data-winv-edit="${esc(inv.id)}">Настроить</button>
                        <button class="btn btn-light btn-xs" data-winv-reset="${esc(inv.id)}">Перевыпустить</button>
                        ${!inv.is_master
                          ? (isRev
                              ? `<button class="btn btn-light btn-xs" data-winv-restore="${esc(inv.id)}">Восстановить</button>
                                 <button class="btn btn-light btn-xs pwa-danger-text" data-winv-del="${esc(inv.id)}">Удалить</button>`
                              : `<button class="btn btn-light btn-xs pwa-danger-text" data-winv-revoke="${esc(inv.id)}">Отозвать</button>`)
                          : ''}
                      </div>

                      ${
                        devs.length
                          ? `<div class="pwa-dev-list">
                              ${devs.map((d) => {
                                const pTag = d.client_type === 'desktop' ? 'ПК' : 'Веб';
                                const pCls = d.client_type === 'desktop' ? 'pc' : 'web';
                                return `
                                  <div class="pwa-dev-row">
                                    <div style="min-width:0;">
                                      <div class="pwa-dev-title">
                                        <span class="pwa-plat-chip ${pCls}">${pTag}</span>
                                        <span>${esc(d.device_info || 'Устройство')}</span>
                                        ${d.is_current ? '<span class="pwa-cur-chip">Это устр.</span>' : ''}
                                      </div>
                                      <div class="pwa-dev-meta">${esc(formatShortIso(d.last_seen_at))}</div>
                                    </div>
                                    ${!d.is_current ? `<button class="btn btn-light btn-xs pwa-danger-text" data-winv-kill-sess="${esc(d.session_id)}" data-winv-uid="${esc(inv.id)}">Отключить</button>` : ''}
                                  </div>
                                `;
                              }).join('')}
                            </div>`
                          : `<div class="pwa-no-devs">${isRev ? 'Устройства отключены' : 'Нет подключённых устройств'}</div>`
                      }
                    </article>
                  `;
                }).join('')}
              </div>`
        }
      </section>
    `;

    $('btnWebInvCreate').onclick = () => openWebInviteEditorModal(null);
    $('btnWebInvNav').onclick = () => openNavigatorStaffModal();
    $('btnWebInvRefresh').onclick = async () => {
      await fetchWebAdminInvites(true);
      renderWebInvitesScreen();
      showToast('Список доступов обновлён', 1500);
    };
    const sInp = $('webInvSearch');
    if (sInp) {
      sInp.oninput = () => {
        state.invitesAdmin.query = sInp.value;
        const pos = sInp.selectionStart;
        renderWebInvitesScreen();
        const nextInp = $('webInvSearch');
        if (nextInp) {
          nextInp.focus();
          try { nextInp.setSelectionRange(pos, pos); } catch {}
        }
      };
    }

    box.querySelectorAll('[data-winv-filter]').forEach((b) => {
      b.onclick = () => {
        state.invitesAdmin.filter = b.dataset.winvFilter;
        renderWebInvitesScreen();
      };
    });

    box.querySelectorAll('[data-winv-copy]').forEach((b) => {
      b.onclick = async () => {
        const item = allInvites.find((x) => x.id === b.dataset.winvCopy);
        if (!item) return;
        await copyTextSilent(buildWebInviteUrl(item));
        showToast(`Ссылка для «${item.name}» скопирована`);
      };
    });

    box.querySelectorAll('[data-winv-share]').forEach((b) => {
      b.onclick = async () => {
        const item = allInvites.find((x) => x.id === b.dataset.winvShare);
        if (!item || !navigator.share) return;
        try {
          await navigator.share({
            title: `Подручный ПТО — приглашение (${item.name})`,
            text: `Именная ссылка для входа в Подручный ПТО (Веб и ПК, до 3 устройств):`,
            url: buildWebInviteUrl(item)
          });
        } catch {}
      };
    });

    box.querySelectorAll('[data-winv-edit]').forEach((b) => {
      b.onclick = () => {
        const item = allInvites.find((x) => x.id === b.dataset.winvEdit);
        if (item) openWebInviteEditorModal(item);
      };
    });

    box.querySelectorAll('[data-winv-reset]').forEach((b) => {
      b.onclick = async () => {
        const item = allInvites.find((x) => x.id === b.dataset.winvReset);
        if (!item) return;
        if (!confirm(`Перевыпустить ссылку для «${item.name}»? Старый код и активные сессии сотрудника будут отключены.`)) return;
        try {
          const res = await gasPost({ action: 'invite_admin_reset_code', token: state.session.token, id: item.id }, 25000);
          if (res.ok) {
            state.invitesAdmin.data = res;
            if (res.user) await copyTextSilent(buildWebInviteUrl(res.user));
            renderWebInvitesScreen();
            showToast('Новая ссылка создана и скопирована!');
          } else {
            showToast(res.message || res.error || 'Ошибка перевыпуска');
          }
        } catch (e) {
          showToast('Ошибка: ' + e.message);
        }
      };
    });

    box.querySelectorAll('[data-winv-revoke]').forEach((b) => {
      b.onclick = async () => {
        const item = allInvites.find((x) => x.id === b.dataset.winvRevoke);
        if (!item) return;
        if (!confirm(`Отозвать доступ у «${item.name}»? Все его устройства (Веб и ПК) будут мгновенно отключены.`)) return;
        try {
          const res = await gasPost({ action: 'invite_admin_revoke', token: state.session.token, id: item.id }, 25000);
          if (res.ok) {
            state.invitesAdmin.data = res;
            renderWebInvitesScreen();
            showToast('Доступ отозван');
          } else {
            showToast(res.message || res.error || 'Ошибка отзыва');
          }
        } catch (e) {
          showToast('Ошибка: ' + e.message);
        }
      };
    });

    box.querySelectorAll('[data-winv-restore]').forEach((b) => {
      b.onclick = async () => {
        try {
          const res = await gasPost({ action: 'invite_admin_restore', token: state.session.token, id: b.dataset.winvRestore }, 25000);
          if (res.ok) {
            state.invitesAdmin.data = res;
            renderWebInvitesScreen();
            showToast('Ссылка восстановлена');
          } else {
            showToast(res.message || res.error || 'Ошибка восстановления');
          }
        } catch (e) {
          showToast('Ошибка: ' + e.message);
        }
      };
    });

    box.querySelectorAll('[data-winv-del]').forEach((b) => {
      b.onclick = async () => {
        const item = allInvites.find((x) => x.id === b.dataset.winvDel);
        if (!item) return;
        if (!confirm(`Удалить запись «${item.name}»?`)) return;
        try {
          const res = await gasPost({ action: 'invite_admin_delete', token: state.session.token, id: item.id }, 25000);
          if (res.ok) {
            state.invitesAdmin.data = res;
            renderWebInvitesScreen();
            showToast('Запись удалена');
          } else {
            showToast(res.message || res.error || 'Ошибка удаления');
          }
        } catch (e) {
          showToast('Ошибка: ' + e.message);
        }
      };
    });

    box.querySelectorAll('[data-winv-kill-sess]').forEach((b) => {
      b.onclick = async () => {
        try {
          const res = await gasPost({
            action: 'invite_admin_revoke_session',
            token: state.session.token,
            user_id: b.dataset.winvUid,
            session_id: b.dataset.winvKillSess
          }, 25000);
          if (res.ok) {
            state.invitesAdmin.data = res;
            renderWebInvitesScreen();
            showToast('Устройство отключено');
          } else {
            showToast(res.message || res.error || 'Ошибка отключения');
          }
        } catch (e) {
          showToast('Ошибка: ' + e.message);
        }
      };
    });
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

  function buildMobileErrorReportMarkdown(reportId, cat, desc) {
    const userName = state.session?.user?.name || 'Сотрудник ПТО';
    const objName = state.activeObject || '—';
    const kb = state.kbByObj[objName] || { docs: [], chunks: [], stats: {}, updatedAt: '' };
    const chat = getActiveChat();
    const curCat = $('chatCategorySelect') ? $('chatCategorySelect').value : 'Все разделы';
    const curModel = $('chatModelSelect') ? $('chatModelSelect').value : DEFAULT_MODEL;
    const useWeb = $('chatWebNormsCheck') ? Boolean($('chatWebNormsCheck').checked) : false;

    const lines = [
      `# Отчёт об ошибке \`${reportId}\``,
      '',
      '## 1. Описание пользователя',
      `- **Дата и время (устройство):** ${new Date().toLocaleString('ru-RU')}`,
      `- **Отправитель:** ${userName}`,
      `- **Устройство:** ${getDeviceLabel()}`,
      `- **Категория:** ${cat}`,
      `- **Версия приложения:** v${APP_VERSION} Mobile`,
      `- **Объект:** ${objName}`,
      `- **Фильтры чата:** раздел=\`${curCat}\`, модель=\`${curModel}\`, веб-СП/ГОСТ=\`${useWeb}\``,
      `- **Онлайн:** ${navigator.onLine ? 'Да' : 'Нет'}`,
      `- **База знаний в кэше:** ${kb.docs?.length || 0} док., ${kb.chunks?.length || 0} чанков (схема v${kb.schemaVer || 1}, обновл. ${kb.updatedAt || '—'})`,
      `- **Статистика БЗ:** ${JSON.stringify(kb.stats || {})}`,
      `- **User-Agent:** \`${navigator.userAgent}\``,
      '',
      '### Комментарий пользователя',
      desc,
      ''
    ];

    if (chat && Array.isArray(chat.messages) && chat.messages.length) {
      lines.push(`## 2. Активный чат «${chat.title || 'Новый чат'}» (последние сообщения)`);
      if (chat.summary) {
        lines.push('### Выжимка памяти чата');
        lines.push(chat.summary);
        lines.push('');
      }
      const tail = chat.messages.slice(-8);
      tail.forEach((m, idx) => {
        const who = m.role === 'user' ? 'Пользователь' : (m.role === 'sys' ? 'Система' : `Ассистент (${m.model || curModel}${m.isLocal ? ', локальный' : ''})`);
        lines.push(`### [${idx + 1}] ${who} (${m.at || ''})`);
        lines.push(String(m.text || '').slice(0, 3500));
        if (Array.isArray(m.sources) && m.sources.length) {
          lines.push('');
          lines.push('**Источники:** ' + m.sources.map((s) => `[${s.category || ''}] ${s.title || ''}`).join('; '));
        }
        lines.push('');
      });
    }

    lines.push('## 3. Журнал событий PWA (последние 40 записей)');
    lines.push('```');
    lines.push(...(state.recentLogs.slice(-40).length ? state.recentLogs.slice(-40) : ['(пусто)']));
    lines.push('```');
    return lines.join('\n');
  }

  function openBugReportModal() {
    let isSubmitting = false;
    const body = `
      <p style="font-size:13px;color:#475569">Отчёт уйдёт разработчику ПТО в защищённое хранилище вместе с вашим именем и последними сообщениями текущего чата.</p>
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
      <div id="bugSubmitStatus" class="hidden" style="margin-top:8px;font-size:12.5px;color:#64748B;font-weight:600"></div>
    `;
    openModal('Сообщить об ошибке', body, [
      { label: 'Отмена', cls: 'btn-light btn-sm', onClick: closeModal },
      {
        label: 'Отправить отчёт',
        cls: 'btn-yellow btn-sm',
        onClick: async () => {
          if (isSubmitting) return;
          const desc = ($('bugDescInput').value || '').trim();
          const cat = $('bugCatSelect').value || 'Другое';
          if (!desc) {
            showToast('Опишите, пожалуйста, проблему');
            return;
          }
          isSubmitting = true;
          const footBtns = $('modalFoot').querySelectorAll('button');
          footBtns.forEach((b) => { b.disabled = true; });
          const stEl = $('bugSubmitStatus');
          if (stEl) {
            stEl.classList.remove('hidden');
            stEl.style.color = '#64748B';
            stEl.textContent = '⏳ Отправляю отчёт и историю чата разработчику...';
          }
          try {
            const now = new Date();
            const pad = (n) => String(n).padStart(2, '0');
            const reportId = `BUG-${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}_${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
            const userName = state.session?.user?.name || 'Сотрудник ПТО';
            const reportMd = buildMobileErrorReportMarkdown(reportId, cat, desc);
            const res = await gasPost({
              action: 'submit_error_report',
              token: state.session.token,
              report_id: reportId,
              reporter: userName,
              mode: `Mobile PWA (${getDeviceLabel()})`,
              app_version: APP_VERSION + ' Mobile',
              object: state.activeObject,
              category: cat,
              description: desc,
              report_markdown: reportMd
            }, 35000);
            if (!res.ok) throw new Error(res.error || 'Ошибка отправки');
            closeModal();
            showToast(`Отчёт ${res.report_id || reportId} отправлен разработчику. Спасибо!`, 3500);
          } catch (e) {
            isSubmitting = false;
            footBtns.forEach((b) => { b.disabled = false; });
            if (stEl) {
              stEl.style.color = '#DC2626';
              stEl.textContent = 'Не удалось отправить: ' + e.message;
            }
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
    if ($('tabInvites')) $('tabInvites').onclick = () => switchTab('invites');
    if ($('sbUserChip')) $('sbUserChip').onclick = openAccountModal;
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

    // Без активной сессии гарантированно очищаем любые остаточные кэши в браузере
    await purgeAllClientData();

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
