// Only the company site renders in the browser. The journal builds its own HTML.
const root = document.querySelector('#store');
const lang = document.documentElement.lang;
const byOrder = (a, b) => a.order - b.order;

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function external(node, value) {
  const url = new URL(value);
  if (url.protocol !== 'https:' || url.username || url.password) throw Error('Invalid catalog URL');
  node.href = value;
  return node;
}

function photo(asset, title, thumbnail = false) {
  const figure = element('figure');
  const link = external(element('a'), asset.url);
  const image = element('img');
  const variants = asset.previews;
  image.alt = asset.caption ? asset.caption[lang] + ' · ' + title : title;
  image.width = asset.width;
  image.height = asset.height;
  image.loading = 'lazy';
  image.sizes = thumbnail ? '140px' : '(max-width: 700px) 65vw, 288px';
  image.srcset = variants.map(v => v.url + ' ' + v.width + 'w').join(', ');
  image.src = variants.at(-1).url;
  link.append(image);
  figure.append(link);
  if (asset.caption) figure.append(element('figcaption', '', asset.caption[lang]));
  return figure;
}

function card(item) {
  const article = element('article', 'direction-card store-card');
  article.id = item.id;
  const title = item.title[lang];
  const gallery = element('div', 'store-gallery');
  gallery.append(photo(item.cover, title));
  if (item.gallery) {
    const row = element('div', 'store-photos');
    row.append(...item.gallery.map(image => photo(image, title, true)));
    gallery.append(row);
  }
  const copy = element('div', 'store-copy');
  copy.append(element('span', 'card-label', item.kind[lang]), element('h2', '', title),
    element('p', 'store-subtitle', item.subtitle[lang]), element('p', 'store-author', item.author[lang]),
    element('p', '', item.description[lang]));
  for (const format of item.formats.filter(f => f.enabled).sort(byOrder)) {
    const links = format.links.filter(link => link.enabled).sort(byOrder);
    if (!links.length) throw Error('No external seller for ' + item.id + '/' + format.id);
    const section = element('section', 'store-format');
    section.dataset.format = format.id;
    const actions = element('div', 'project-links');
    for (const link of links) actions.append(external(element('a', '', link.label[lang]), link.url));
    section.append(element('h3', '', format.title[lang]), actions);
    if (format.note) section.append(element('p', 'store-note', format.note[lang]));
    copy.append(section);
  }
  if (!copy.querySelector('a')) throw Error('No formats for ' + item.id);
  article.append(gallery, copy);
  return article;
}

async function showStore() {
  const response = await fetch('/store/catalog.v1.json', {cache: 'no-cache', signal: AbortSignal.timeout(15000)});
  if (!response.ok) throw Error('Catalog HTTP ' + response.status);
  const catalog = await response.json();
  if (catalog.schema_version !== 1) throw Error('Unsupported catalog version');
  const categories = root.dataset.categories.split(/\s+/);
  const ids = root.dataset.ids.split(/\s+/);
  const cards = catalog.items.filter(i =>
    (i.sale_status === undefined || i.sale_status === 'active') &&
    (categories.includes(i.category) || ids.includes(i.id)));
  if (!cards.length) throw Error('Empty catalog selection');
  const content = cards.sort(byOrder).map(card);
  const shop = external(document.querySelector('#store-link'), catalog.shop.url);
  shop.textContent = catalog.shop.label[lang] + ' ↗';
  shop.hidden = false;
  root.replaceChildren(...content);
}

showStore().catch(error => {
  console.error(error);
  root.textContent = lang === 'ru' ? 'Не удалось загрузить каталог. Обновите страницу позже.'
    : 'The catalog could not be loaded. Please try again later.';
});
