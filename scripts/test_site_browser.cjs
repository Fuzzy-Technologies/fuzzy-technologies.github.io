/* Exercise published HTML and real browser navigation, with English as the default. */
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const origin = new URL(process.env.SITE_TEST_ORIGIN || 'http://127.0.0.1:8765').origin;
const output = process.env.SITE_BROWSER_OUTPUT || '_browser-test-results';

(async function () {
  const browser = await chromium.launch({ headless: true });
  const results = [];
  fs.mkdirSync(output, { recursive: true });

  async function setup(options = {}) {
    const context = await browser.newContext({ locale: options.locale || 'en-US', viewport: { width: options.width || 390, height: 844 } });
    const page = await context.newPage();
    const errors = [];
    const geoRequests = [];
    page.on('pageerror', error => errors.push(error.message));
    await context.route(/https:\/\/(?:mc\.yandex\.ru|fonts\.googleapis\.com|cdn\.jsdelivr\.net)\//, route => route.abort());
    await context.route('https://www.cloudflare.com/cdn-cgi/trace', route => {
      geoRequests.push(route.request().url());
      if (options.geoError) return route.abort();
      return route.fulfill({ status: 200, contentType: 'text/plain',
        headers: { 'access-control-allow-origin': '*' }, body: 'loc=' + (options.country || 'US') + '\n' });
    });
    if (options.blocked) await context.addInitScript(() => {
      for (const key of ['localStorage', 'sessionStorage']) Object.defineProperty(window, key, { get() { throw new DOMException('Storage denied', 'SecurityError'); } });
    });
    if (options.saved) await context.addInitScript(value => localStorage.setItem('ft.language.v1', value), options.saved);
    return { context, page, errors, geoRequests };
  }

  async function check(name, options, route, expected) {
    const session = await setup(options);
    try {
      await session.page.goto(origin + route, { waitUntil: 'domcontentloaded' });
      await session.page.waitForURL(url => url.pathname === expected, { timeout: 10000 });
      assert.equal(new URL(session.page.url()).pathname, expected, name);
      assert.deepEqual(session.errors, [], name + ': unexpected browser errors');
      if (options.noGeo) assert.equal(session.geoRequests.length, 0, name + ': geo must not override explicit routes or manual language');
      else assert.equal(session.geoRequests.length, 1, name + ': one first-entry country lookup');
      if (options.query) {
        assert.equal(new URL(session.page.url()).search, '?q=a%20b');
        assert.equal(new URL(session.page.url()).hash, '#anchor');
      }
      const canonical = await session.page.locator('link[rel="canonical"]').getAttribute('href');
      assert.ok(canonical.endsWith(expected), name + ': canonical must match rendered locale');
      if (options.screenshot) {
        await session.page.locator('.site-header').screenshot({ path: path.join(output, name + '.png') });
      }
      results.push({ name, path: expected, status: 'passed' });
    } finally { await session.context.close(); }
  }

  for (const width of [1440, 390]) {
    for (const language of ['ru-RU', 'zh-CN', 'en-US']) {
      await check('home-' + language + '-' + width, { locale: language, width, screenshot: true }, '/', '/');
      await check('catalogue-' + language + '-' + width, { locale: language, width, query: true }, '/articles/?q=a%20b#anchor', '/articles/');
    }
  }
  await check('Russian-IP-home', { locale: 'en-US', country: 'RU' }, '/', '/ru/');
  await check('Russian-IP-catalogue', { locale: 'en-US', country: 'RU', query: true }, '/articles/?q=a%20b#anchor', '/ru/articles/');
  await check('non-Russian-IP-Russian-browser', { locale: 'ru-RU', country: 'KZ' }, '/', '/');
  await check('Chinese-IP-remains-English', { locale: 'zh-CN', country: 'CN' }, '/', '/');
  await check('lookup-failure-remains-English', { locale: 'ru-RU', geoError: true }, '/', '/');
  await check('saved-English', { locale: 'ru-RU', saved: 'en', country: 'RU', noGeo: true }, '/', '/');
  await check('saved-Russian', { locale: 'en-US', saved: 'ru', noGeo: true }, '/articles/', '/ru/articles/');
  await check('explicit-Russian-URL', { locale: 'zh-CN', noGeo: true }, '/ru/', '/ru/');
  await check('ignored-old-Chinese-choice', { saved: 'zh-CN', noGeo: true }, '/?lang=zh-CN', '/');
  for (const route of ['/zh-cn/', '/zh-cn/articles/', '/zh-cn/FMA/', '/FMA/zh-cn/', '/manuals/1337/0.3.0/zh-cn/']) {
    const response = await browser.newContext();
    try {
      const result = await response.request.get(origin + route);
      assert.equal(result.status(), 404, 'Retired route: ' + route);
      results.push({ name: 'retired-route', path: route, status: 'passed' });
    } finally { await response.close(); }
  }
  await check('deep-English-article', { locale: 'ru-RU', noGeo: true }, '/articles/2025-04-10-fuzzy-scales/', '/articles/2025-04-10-fuzzy-scales/');
  await check('deep-product', { locale: 'ru-RU', noGeo: true }, '/FMA/', '/FMA/');

  for (const blocked of [false, true]) {
    const session = await setup({ locale: 'ru-RU', blocked, country: 'RU' });
    try {
      await session.page.goto(origin + '/ru/', { waitUntil: 'domcontentloaded' });
      const english = session.page.locator('.language-switch a[lang="en"]');
      await english.waitFor();
      const href = await english.getAttribute('href');
      assert.equal(new URL(href, origin).searchParams.get('lang'), 'en');
      await english.click();
      await session.page.waitForURL(url => url.pathname === '/');
      await session.page.reload({ waitUntil: 'domcontentloaded' });
      assert.equal(new URL(session.page.url()).pathname, '/');
      const tab = await session.context.newPage();
      await tab.goto(href, { waitUntil: 'domcontentloaded' });
      assert.equal(new URL(tab.url()).pathname, '/');
      assert.deepEqual(session.errors, []);
      results.push({ name: 'manual-English-reload-new-tab-' + blocked, status: 'passed' });
    } finally { await session.context.close(); }
  }

  const session = await setup({ locale: 'ru-RU' });
  try {
    await session.page.goto(origin + '/FMA/', { waitUntil: 'domcontentloaded' });
    await session.page.locator('.hero-actions a[href="/articles/"]').click();
    await session.page.waitForURL(url => url.pathname === '/articles/');
    assert.equal(new URL(session.page.url()).pathname, '/articles/');
    assert.equal(session.geoRequests.length, 0);
    results.push({ name: 'internal-English-navigation', status: 'passed' });
  } finally { await session.context.close(); }

  for (const prefix of ['/', '/ru/']) {
    const shop = await setup({ width: prefix === '/' ? 1440 : 390, saved: 'en' });
    try {
      const { page } = shop;
      await page.goto(origin + prefix, { waitUntil: 'domcontentloaded' });
      const academy = page.locator('[data-academy-notice]');
      const github = academy.locator('..').getByRole('link', {name: /GitHub/});
      assert.equal(await github.getAttribute('href'), 'https://github.com/Fuzzy-Technologies/Academy');
      const home = page.url();
      const alert = page.waitForEvent('dialog', {timeout: 5000});
      const click = academy.click();
      const dialog = await alert;
      assert.equal(dialog.type(), 'alert');
      assert.equal(dialog.message(), prefix === '/' ? 'The Academy is coming soon!' : 'Академия скоро откроется!');
      await dialog.accept();
      await click;
      assert.equal(page.url(), home);
      await page.locator('.hero-actions a[href="' + prefix + 'store/"]').click();
      await page.locator('.store-card').first().waitFor();
      const catalog = await (await page.request.get(origin + '/store/catalog.v1.json')).json();
      const language = prefix === '/' ? 'en' : 'ru';
      const order = (a, b) => a.order - b.order;
      const products = catalog.items.filter(i => ['books', 'calendars'].includes(i.category));
      const active = products.filter(i => (i.sale_status ?? 'active') === 'active').sort(order);
      assert.deepEqual(await page.locator('.store-card').evaluateAll(cards => cards.map(c => c.id)),
        active.map(i => i.id));
      for (const product of products.filter(i => i.sale_status === 'withdrawn')) {
        assert.equal(await page.locator('[id="' + product.id + '"]').count(), 0);
      }
      const expected = active
        .flatMap(i => i.formats.filter(f => f.enabled).sort(order)
          .flatMap(f => f.links.filter(l => l.enabled).sort(order).map(l => [l.label[language], l.url])));
      assert.ok(expected.length);
      assert.deepEqual(await page.locator('.store-format a').evaluateAll(as => as.map(a => [a.textContent, a.href])), expected);
      assert.equal(await page.locator('#store-link').getAttribute('href'), catalog.shop.url);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
      assert.deepEqual(shop.errors, []);
      results.push({ name: 'store-' + language, status: 'passed' });
    } finally { await shop.context.close(); }
  }

  for (const blocked of [false, true]) {
    const { context, page, errors } = await setup({ blocked, width: blocked ? 320 : 1440, saved: blocked ? null : 'en' });
    try {
      await page.goto(origin + '/ru/', { waitUntil: 'domcontentloaded' });
      const toggle = page.locator('.language-switch #theme');
      const current = () => page.locator('html').getAttribute('data-theme');
      assert.equal(await current(), 'dark');
      assert.equal(await toggle.getAttribute('aria-label'), 'Светлая тема');
      assert.equal(await toggle.innerText(), '☀');
      await toggle.press('Enter');
      assert.equal(await current(), 'light');
      assert.equal(await toggle.getAttribute('aria-label'), 'Тёмная тема');
      assert.equal(await page.evaluate(() => getComputedStyle(document.documentElement).colorScheme), 'light');
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
      if (!blocked) {
        await page.locator('.hero-actions a[href="/ru/store/"]').click();
        await page.locator('.store-card').first().waitFor();
        assert.equal(await current(), 'light');
        assert.equal(await page.locator('.store-heading h1').innerText(), 'Магазин');
        await page.locator('.language-switch a[lang="en"]').click();
        await page.locator('.store-card').first().waitFor();
        assert.equal(await page.locator('.store-heading h1').innerText(), 'Shop');
        assert.equal(await toggle.getAttribute('aria-label'), 'Dark theme');
        assert.equal(await toggle.innerText(), '☾');
        assert.equal(await current(), 'light');
      }
      await toggle.click();
      assert.equal(await current(), 'dark');
      await page.reload({ waitUntil: 'domcontentloaded' });
      assert.equal(await current(), 'dark');
      assert.deepEqual(errors, []);
      results.push({ name: blocked ? 'theme-without-storage' : 'theme-across-locales', status: 'passed' });
    } finally { await context.close(); }
  }


  // Follow each real homepage CTA, then switch the Playroom locale.
  const playroomSlugs = ['one-nation-chronicles', 'bankrupt', 'stickman-chronicles', 'tomato-blaster', 'torquasar'];
  const playroomTitles = {
    en: ['One Nation Chronicles', 'Bankrupt! 12 Months to Freedom', 'Stickman Chronicles', 'Tomato Blaster', 'TORQUASAR'],
    ru: ['История одного народа', 'Банкрот! 12 месяцев до свободы', 'Stickman Chronicles', 'Томатный переполох', 'Торквазар']
  };
  for (const width of [1440, 320]) {
    for (const lang of ['en', 'ru']) {
      const session = await setup({ width, saved: lang });
      const { page } = session;
      try {
        const prefix = lang === 'ru' ? '/ru/' : '/';
        const destination = prefix + 'games/';
        await page.goto(origin + prefix, { waitUntil: 'domcontentloaded' });
        await page.getByRole('link', { name: lang === 'ru' ? 'Поиграть' : 'Play', exact: true }).click();
        await page.waitForURL(url => url.pathname === destination);
        assert.equal(await page.locator('html').getAttribute('lang'), lang);
        assert.equal(await page.locator('main h1').count(), 1);
        assert.equal((await page.locator('main h1').textContent()).trim().replace(/\s+/gu, ' '),
          lang === 'ru' ? 'Игровая 🎮' : 'Playroom 🎮');
        assert.equal(await page.locator('main h1 [aria-hidden="true"]').isVisible(), true);
        assert.equal(new URL(await page.locator('link[rel="canonical"]').getAttribute('href'), origin).pathname, destination);
        for (const [locale, route] of [['en', '/games/'], ['ru', '/ru/games/'], ['x-default', '/games/']]) {
          const href = await page.locator('link[hreflang="' + locale + '"]').getAttribute('href');
          assert.equal(new URL(href, origin).pathname, route);
        }
        const cards = page.locator('#playroom-games > .project-card.fma-product-card');
        assert.equal(await cards.count(), playroomSlugs.length);
        assert.deepEqual(await cards.locator('h3').allTextContents(), playroomTitles[lang]);
        assert.deepEqual(await cards.locator('.card-label').allTextContents(),
          Array(playroomSlugs.length).fill(lang === 'ru' ? 'В разработке' : 'In development'));
        const expectedDemoUrls = [
          "https://one-nation-chronicles.tim55667757.chatgpt.site/",
          "https://bankrupt-demo.tim55667757.chatgpt.site/",
          "https://stickman-chronicles-demo.tim55667757.chatgpt.site/",
          "https://tomato-blaster-demo.tim55667757.chatgpt.site/"
        ];
        assert.deepEqual(await cards.locator('a').evaluateAll(anchors => anchors.map(a => a.getAttribute('href'))),
          expectedDemoUrls, 'Each card must link only to its approved public demo');
        for (const [index, card] of (await cards.all()).entries()) {
          if (index >= expectedDemoUrls.length) {
            assert.equal(await card.locator('a, button').count(), 0, 'TORQUASAR must not link to a demo yet');
            continue;
          }
          const label = lang === 'ru' ? 'Демо' : 'Demo';
          const demo = card.getByRole('link', { name: label + ': ' + playroomTitles[lang][index], exact: true });
          assert.equal(await demo.innerText(), label);
          assert.equal(await demo.evaluate(link => {
            const row = link.parentElement.getBoundingClientRect();
            const status = link.previousElementSibling.getBoundingClientRect();
            const box = link.getBoundingClientRect();
            return box.left >= status.right && Math.abs(box.right - row.right) <= 1;
          }), true, 'Demo link stays to the right of the status');
        }
        const posters = cards.locator('img');
        assert.deepEqual(await posters.evaluateAll(images => images.map(image => image.getAttribute('src'))),
          playroomSlugs.map(slug => '/static/images/games/' + slug + '.webp'));
        for (const poster of await posters.all()) {
          await poster.scrollIntoViewIfNeeded();
          assert.ok(await poster.getAttribute('alt'));
          assert.ok(await poster.evaluate(async image => {
            await image.decode();
            return image.naturalWidth > 0;
          }));
        }
        assert.equal(await page.locator('#playroom-games.fma-product-grid').evaluate(grid =>
          getComputedStyle(grid).gridTemplateColumns.split(' ').length), width === 1440 ? 2 : 1);
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
        await page.locator('main').screenshot({ path: path.join(output, 'playroom-' + lang + '-' + width + '.png') });
        await page.locator('#theme').click();
        assert.equal(await page.locator('html').getAttribute('data-theme'), 'light');
        const other = lang === 'ru' ? 'en' : 'ru';
        await page.locator('.language-switch a[lang="' + other + '"]').click();
        await page.waitForURL(url => url.pathname === (other === 'ru' ? '/ru/games/' : '/games/'));
        assert.equal(await page.locator('html').getAttribute('lang'), other);
        assert.equal(await page.locator('html').getAttribute('data-theme'), 'light');
        await page.locator('#theme').click();
        assert.equal(await page.locator('html').getAttribute('data-theme'), 'dark');
        assert.equal(session.geoRequests.length, 0);
        assert.deepEqual(session.errors, []);
        results.push({ name: 'playroom-' + lang + '-' + width, status: 'passed' });
      } finally { await session.context.close(); }
    }
  }

  const noScript = await browser.newContext({ javaScriptEnabled: false });
  const page = await noScript.newPage();
  await page.goto(origin + '/articles/', { waitUntil: 'domcontentloaded' });
  assert.equal(await page.locator('html').getAttribute('lang'), 'en');
  assert.ok((await page.locator('.language-switch a[lang="ru"]').getAttribute('href')).includes('/ru/articles/'));
  assert.equal(await page.locator('#theme').count(), 0);
  await noScript.close();
  results.push({ name: 'no-JavaScript-navigation', status: 'passed' });

  fs.writeFileSync(path.join(output, 'report.json'), JSON.stringify({ origin, browser: browser.version(), tests: results }, null, 2));
  console.log('PASS: ' + results.length + ' real-browser locale scenarios at ' + origin);
  await browser.close();
})().catch(error => { console.error(error); process.exit(1); });
