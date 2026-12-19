// Lightweight i18n: Turkish source text is the key; translations live in translations.js.
// Text nodes and a few attributes are translated in place, including windows opened later,
// so templates in index.html stay plain Turkish.
import { translations } from './translations.js';

export const LANGUAGES = [
  { code: 'tr', label: 'TR', name: 'Türkçe', locale: 'tr-TR' },
  { code: 'en', label: 'EN', name: 'English', locale: 'en-GB' },
  { code: 'de', label: 'DE', name: 'Deutsch', locale: 'de-DE' },
  { code: 'ru', label: 'RU', name: 'Русский', locale: 'ru-RU' },
];
const STORAGE_KEY = 'samed.lang';
const ATTRIBUTES = ['aria-label', 'title', 'placeholder', 'alt'];
const SKIP = 'script,style,noscript,[data-i18n-skip]';
const supported = code => LANGUAGES.some(l => l.code === code);

// Any known string in any language maps back to its Turkish source.
const sources = new Map();
for (const table of Object.values(translations)) {
  for (const [source, text] of Object.entries(table)) {
    sources.set(source, source);
    if (!sources.has(text)) sources.set(text, source);
  }
}

function detect() {
  const fromUrl = new URLSearchParams(location.search).get('lang');
  if (supported(fromUrl)) return fromUrl;
  try { const saved = localStorage.getItem(STORAGE_KEY); if (supported(saved)) return saved; } catch { /* storage unavailable */ }
  // Crawlers get the Turkish default; each language has its own ?lang= URL for indexing.
  if (/bot|crawl|spider|slurp|lighthouse/i.test(navigator.userAgent)) return 'tr';
  for (const pref of navigator.languages || [navigator.language]) {
    const code = String(pref || '').slice(0, 2).toLowerCase();
    if (supported(code)) return code;
  }
  return 'tr';
}

let lang = detect();
const listeners = new Set();

export const getLang = () => lang;
export const getLocale = () => LANGUAGES.find(l => l.code === lang).locale;
export function t(source) {
  if (lang === 'tr') return source;
  return translations[lang]?.[source] ?? source;
}
export const onLanguageChange = fn => listeners.add(fn);

function translateText(value) {
  const core = value.trim();
  if (!core) return value;
  const source = sources.get(core);
  if (!source) return value;
  const next = t(source);
  return next === core ? value : value.replace(core, next);
}

export function translateTree(root) {
  if (root.nodeType === Node.TEXT_NODE) {
    if (!root.parentElement?.closest(SKIP)) {
      const next = translateText(root.nodeValue);
      if (next !== root.nodeValue) root.nodeValue = next;
    }
    return;
  }
  if (root.nodeType === Node.ELEMENT_NODE && root.closest(SKIP)) return;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
    acceptNode: node => node.nodeType === Node.ELEMENT_NODE && node.matches(SKIP) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT,
  });
  for (let node = root.nodeType === Node.ELEMENT_NODE ? root : walker.nextNode(); node; node = walker.nextNode()) {
    if (node.nodeType === Node.TEXT_NODE) {
      const next = translateText(node.nodeValue);
      if (next !== node.nodeValue) node.nodeValue = next;
      continue;
    }
    for (const attr of ATTRIBUTES) {
      if (!node.hasAttribute(attr)) continue;
      const value = node.getAttribute(attr), next = translateText(value);
      if (next !== value) node.setAttribute(attr, next);
    }
    if (node.tagName === 'TEMPLATE') translateTree(node.content);
  }
}

function translateDocument() {
  document.documentElement.lang = lang;
  document.title = t('Samed Birelli | Telegram Botu, Mini App & Otomasyon');
  document.querySelector('meta[name="description"]')?.setAttribute('content', t('Samed Birelli — Telegram botları, mini uygulamalar ve otomasyon projeleri. Etkileşimli kişisel masaüstü.'));
  const canonical = document.querySelector('link[rel="canonical"]');
  if (canonical) canonical.href = 'https://www.samedbrll.com/' + (lang === 'tr' ? '' : '?lang=' + lang);
  document.querySelectorAll('template').forEach(tpl => translateTree(tpl.content));
  translateTree(document.body);
  const picker = document.getElementById('lang-picker');
  if (picker) picker.value = lang;
}

export function setLang(code) {
  if (!supported(code) || code === lang) return;
  lang = code;
  try { localStorage.setItem(STORAGE_KEY, code); } catch { /* storage unavailable */ }
  const url = new URL(location.href);
  if (code === 'tr') url.searchParams.delete('lang'); else url.searchParams.set('lang', code);
  history.replaceState(history.state, '', url);
  translateDocument();
  listeners.forEach(fn => fn(lang));
}

function buildPicker() {
  const host = document.querySelector('.menubar .system');
  if (!host || document.getElementById('lang-picker')) return;
  const label = document.createElement('label');
  label.className = 'lang-switch';
  const select = document.createElement('select');
  select.id = 'lang-picker';
  select.setAttribute('aria-label', 'Dil / Language');
  select.setAttribute('data-i18n-skip', '');
  for (const l of LANGUAGES) {
    const option = document.createElement('option');
    option.value = l.code;
    option.textContent = l.label;
    option.title = l.name;
    select.append(option);
  }
  select.value = lang;
  select.onchange = () => setLang(select.value);
  label.append(select);
  host.prepend(label);
}

export function setupI18n() {
  buildPicker();
  translateDocument();
  // Translate anything added later (opened windows, bot messages, notices).
  new MutationObserver(records => {
    if (lang === 'tr') return;
    for (const record of records) {
      if (record.type === 'attributes') translateTree(record.target);
      else if (record.type === 'characterData') translateTree(record.target);
      else record.addedNodes.forEach(node => translateTree(node));
    }
  }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRIBUTES });
}
