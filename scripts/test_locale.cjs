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
  const session = storage(options.visited ? { 'ft.language.geo-attempted.v1': '1' } : {});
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
    assert.equal(calls.fetches.length, 1);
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
  { navigation: 'back_forward' }, { navigation: 'reload' }, { userAgent: 'Googlebot' }, { visited: true }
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

for (const path of ['/', '/articles/?q=one#intro']) {
  test('Russian IP selects Russian on first neutral entry: ' + path, async () => {
    const { win, calls } = browser({ path, country: 'RU', languages: ['en-US'] });
    await locale.start(win);
    assert.deepEqual(calls.redirects, ['https://example.test/ru' + path]);
    assert.deepEqual(calls.fetches.map(call => call.href), ['https://www.cloudflare.com/cdn-cgi/trace']);
    assert.equal(calls.fetches[0].config.credentials, 'omit');
    assert.equal(calls.fetches[0].config.referrerPolicy, 'no-referrer');
    assert.equal(locale.savedPreference(win), null);
  });
}

for (const country of ['CN', 'KZ', 'BY', 'DE', 'XX']) {
  test('non-Russian IP remains English: ' + country, async () => {
    const { win, calls } = browser({ country, languages: ['ru-RU'] });
    await locale.start(win);
    assert.deepEqual(calls.redirects, []);
    assert.equal(calls.fetches.length, 1);
  });
}

test('geo is attempted at most once in the same tab', async () => {
  const { win, calls } = browser({ country: 'RU' });
  await locale.start(win);
  await locale.start(win);
  assert.equal(calls.fetches.length, 1);
  assert.equal(calls.redirects.length, 1);
});

for (const response of ['network failure', 'malformed', 'non-success']) {
  test('leaves English on ' + response, async () => {
    const { win, calls } = browser();
    win.fetch = async () => {
      if (response === 'network failure') throw new Error('offline');
      return { ok: response !== 'non-success', text: async () => response === 'malformed' ? 'missing country' : 'loc=RU' };
    };
    await locale.start(win);
    assert.deepEqual(calls.redirects, []);
  });
}

test('does not redirect if the lookup times out', async () => {
  const { win, calls } = browser();
  win.setTimeout = callback => setTimeout(callback, 1);
  win.fetch = (_, { signal }) => new Promise((resolve, reject) => {
    signal.addEventListener('abort', () => reject(new Error('aborted')));
  });
  await locale.start(win);
  assert.deepEqual(calls.redirects, []);
});

for (const event of ['pointerdown', 'keydown', 'wheel', 'touchstart']) {
  test('a late Russian result cannot interrupt ' + event, async () => {
    const { win, calls } = browser();
    let finish;
    win.fetch = () => new Promise(resolve => { finish = resolve; });
    const running = locale.start(win);
    calls.events.get(event)();
    finish({ ok: true, text: async () => 'loc=RU' });
    await running;
    assert.deepEqual(calls.redirects, []);
  });
}

test('a late Russian result cannot override a new manual English preference', async () => {
  const { win, calls } = browser();
  let finish;
  win.fetch = () => new Promise(resolve => { finish = resolve; });
  const running = locale.start(win);
  locale.savePreference(win, 'en');
  finish({ ok: true, text: async () => 'loc=RU' });
  await running;
  assert.deepEqual(calls.redirects, []);
});
