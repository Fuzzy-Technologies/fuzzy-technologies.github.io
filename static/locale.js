/* First-entry language selection; explicit content URLs remain stable. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else api.start(root);
})(typeof window === 'object' ? window : null, function () {
  'use strict';

  const preferenceKey = 'ft.language.v1';

  function normalizeLanguage(value) {
    if (typeof value !== 'string') return null;
    const language = value.toLowerCase().split(/[-_]/)[0];
    return ['en', 'ru'].includes(language) ? language : null;
  }

  function entryPath(pathname) {
    if (['/', '/index.html'].includes(pathname)) return '/';
    if (['/articles', '/articles/', '/articles/index.html'].includes(pathname)) return '/articles/';
    return null;
  }

  function destination(href, language) {
    const url = new URL(href);
    const entry = entryPath(url.pathname);
    if (!entry || language !== 'ru') return null;
    url.pathname = '/ru' + entry;
    return url.href;
  }

  function read(win, storageName, key) {
    try { return win[storageName].getItem(key); } catch (_) { return null; }
  }

  function write(win, storageName, key, value) {
    try {
      win[storageName].setItem(key, value);
      return win[storageName].getItem(key) === value;
    } catch (_) { return false; }
  }

  function savePreference(win, language) {
    const session = write(win, 'sessionStorage', preferenceKey, language);
    const persistent = write(win, 'localStorage', preferenceKey, language);
    return persistent || session;
  }

  function savedPreference(win) {
    for (const storage of ['sessionStorage', 'localStorage']) {
      const value = read(win, storage, preferenceKey);
      if (['en', 'ru'].includes(value)) return value;
    }
    return null;
  }

  function bindSwitcher(win) {
    win.document.querySelectorAll('.language-switch a[lang]').forEach(function (link) {
      const language = normalizeLanguage(link.getAttribute('lang'));
      const url = new URL(link.href, win.location.href);
      if (!language || url.origin !== win.location.origin) return;
      // A query marker also carries an explicit English choice into new tabs
      // and survives browsers that reject both local and session storage.
      url.searchParams.set('lang', language);
      link.href = url.href;
    });
    win.document.addEventListener('click', function (event) {
      const link = event.target.closest && event.target.closest('.language-switch a[lang]');
      if (!link || new URL(link.href, win.location.href).origin !== win.location.origin) return;
      const language = normalizeLanguage(link.getAttribute('lang'));
      if (language) savePreference(win, language);
    });
  }

  function start(win) {
    if (!win || !win.document) return;
    if (win.document.readyState === 'loading') {
      win.document.addEventListener('DOMContentLoaded', function () { bindSwitcher(win); }, { once: true });
    } else bindSwitcher(win);

    const url = new URL(win.location.href);
    const entry = entryPath(url.pathname);
    const explicit = normalizeLanguage(url.searchParams.get('lang'));
    if (explicit) {
      const visible = normalizeLanguage(win.document.documentElement.lang);
      const chosen = entry ? explicit : visible || explicit;
      const persisted = savePreference(win, chosen);
      if (persisted) {
        url.searchParams.delete('lang');
        try { win.history.replaceState(win.history.state, '', url.href); } catch (_) { /* Keep the explicit marker if history is restricted. */ }
      }
      const target = destination(url.href, chosen);
      if (target) win.location.replace(target);
      return;
    }

    if (!entry) return;
    if (/\b(?:Googlebot|bingbot|Baiduspider|YandexBot|DuckDuckBot|Slurp)\b/i.test(win.navigator.userAgent || '')) return;
    const navigation = win.performance && win.performance.getEntriesByType('navigation')[0];
    if (navigation && navigation.type === 'back_forward') return;
    try {
      if (win.document.referrer && new URL(win.document.referrer).origin === url.origin) return;
    } catch (_) { /* An unreadable referrer does not establish an internal visit. */ }

    const target = destination(url.href, savedPreference(win));
    if (target) win.location.replace(target);
  }

  return { normalizeLanguage, entryPath, destination, savePreference, savedPreference, start };
});
