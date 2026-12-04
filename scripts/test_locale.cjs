/* Routing policy and browser/storage failure regressions, without network I/O. */
const test = require('node:test');
const assert = require('node:assert/strict');
const locale = require('../static/locale.js');

function storage(initial = {}) {
  const values = new Map(Object.entries(initial));
  return { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) };
}

function browser(options = {}) {
  const url = new URL(options.path || '/', 'https://example.test');
  const events = new Map();
  const calls = { redirects: [], fetches: [], events };
  const local = storage(options.saved ? { 'ft.language.v1': options.saved } : {});
  const session = storage();
  const win = {
    location: { href: url.href, origin: url.origin, replace: target => calls.redirects.push(target) },
    history: { state: null, replaceState: (_state, _title, href) => { win.location.href = href; } },
    navigator: { languages: options.languages || ['en-US'], language: options.language || 'en-US', userAgent: options.userAgent || 'Browser' },
    performance: { getEntriesByType: () => [{ type: options.navigation || 'navigate' }] },
    localStorage: local, sessionStorage: session,
    document: {
      readyState: 'complete', referrer: options.referrer || '',
      documentElement: { lang: options.pageLanguage || (url.pathname.startsWith('/ru/') ? 'ru' : 'en') },
      querySelectorAll: () => options.links || [],
      addEventListener: (name, fn) => events.set(name, fn),
      removeEventListener: name => events.delete(name)
    },
    AbortController, setTimeout, clearTimeout,
    fetch: async (href, config) => {
      calls.fetches.push({ href, config });
      return { ok: true, text: async () => 'ip=not-recorded\nloc=' + (options.country || 'US') + '\n' };
    }
  };
  if (options.blocked) for (const name of ['localStorage', 'sessionStorage']) Object.defineProperty(win, name, { get() { throw new Error('Storage denied'); } });
  return { win, calls };
}

test('only English and Russian are supported', () => {
  assert.equal(locale.normalizeLanguage('en-US'), 'en');
  assert.equal(locale.normalizeLanguage('ru-RU'), 'ru');
  assert.equal(locale.normalizeLanguage('zh-CN'), null);
});

test('only neutral entry hubs can be redirected', () => {
  for (const path of ['/ru/', '/zh-cn/articles/', '/articles/example/', '/FMA/', '/TKSBrokerAPI/']) assert.equal(locale.destination('https://example.test' + path, 'ru'), null);
  assert.equal(locale.destination('https://example.test/articles/?q=a%20b#item', 'ru'), 'https://example.test/ru/articles/?q=a%20b#item');
  assert.equal(locale.destination('https://example.test/', 'zh-CN'), null);
  assert.equal(locale.destination('https://example.test/', '//evil.test'), null);
});

for (const language of ['ru-RU', 'zh-CN', 'en-GB', 'de-DE']) {
  test('direct catalogue defaults to English with browser ' + language, async () => {
    const { win, calls } = browser({ path: '/articles/?q=one#section', languages: [language] });
    await locale.start(win);
    assert.deepEqual(calls.redirects, []);
    assert.deepEqual(calls.fetches, []);
  });
}

test('saved manual English overrides Russian browser and country', async () => {
  const { win, calls } = browser({ saved: 'en', languages: ['ru'], country: 'RU' });
  await locale.start(win);
  assert.equal(calls.redirects.length, 0);
  assert.equal(calls.fetches.length, 0);
});

test('saved manual Russian overrides English browser', async () => {
  const { win, calls } = browser({ saved: 'ru', languages: ['en'], visited: true });
  await locale.start(win);
  assert.deepEqual(calls.redirects, ['https://example.test/ru/']);
});

test('ignores a saved Chinese preference and old query marker', async () => {
  const { win, calls } = browser({ saved: 'zh-CN', path: '/?lang=zh-CN' });
  await locale.start(win);
  assert.equal(locale.savedPreference(win), null);
  assert.deepEqual(calls.redirects, []);
  assert.deepEqual(calls.fetches, []);
});

for (const options of [
  { path: '/ru/' }, { path: '/zh-cn/articles/' }, { path: '/articles/example/' },
  { path: '/FMA/' }, { referrer: 'https://example.test/FMA/' },
  { navigation: 'back_forward' }, { userAgent: 'Googlebot' }, { visited: true }
]) {
  test('explicit navigation remains stable: ' + JSON.stringify(options), async () => {
    const { win, calls } = browser({ languages: ['ru'], ...options });
    await locale.start(win);
    assert.equal(calls.redirects.length, 0);
    assert.equal(calls.fetches.length, 0);
  });
}

test('blocked storage still honors explicit English and keeps its marker', async () => {
  const { win, calls } = browser({ path: '/?lang=en&x=1#intro', languages: ['ru'], blocked: true });
  await locale.start(win);
  assert.equal(calls.redirects.length, 0);
  assert.equal(win.location.href, 'https://example.test/?lang=en&x=1#intro');
});

test('session choice wins when persistent storage becomes read-only', () => {
  const { win } = browser({ saved: 'ru' });
  win.localStorage.setItem = () => { throw new Error('Quota exceeded'); };
  assert.equal(locale.savePreference(win, 'en'), true);
  assert.equal(locale.savedPreference(win), 'en');
});

test('explicit language is saved and control parameter removed without dropping query/hash', async () => {
  const { win, calls } = browser({ path: '/articles/?lang=ru&x=1#intro' });
  await locale.start(win);
  assert.equal(locale.savedPreference(win), 'ru');
  assert.deepEqual(calls.redirects, ['https://example.test/ru/articles/?x=1#intro']);
});

test('language-switch links carry choice into new tabs even without storage', async () => {
  const link = { href: '/?q=one#intro', getAttribute: () => 'en' };
  const { win } = browser({ path: '/ru/', links: [link] });
  await locale.start(win);
  assert.equal(link.href, 'https://example.test/?q=one&lang=en#intro');
});
