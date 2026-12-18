// App shell: loads the shop, routes between pages, draws header/footer, and runs on-page editing.
import { db } from './db.js';
import { DEFAULTS } from './content.js';
import { esc, byOrder, $, $$, toast, icon, shrinkImage, showroomSort } from './ui.js';
import * as pages from './pages.js';
import { renderCommission } from './commission.js';

export const store = {
  settings: {}, sections: [], categories: [], option_groups: [], options: [], cog: [],
  msets: [], textiles: [], pieces: [], owner: false, loaded: false,
};

export async function loadAll() {
  const [settings, sections, categories, option_groups, options, cog, msets, textiles, pieces] = await Promise.all(
    ['settings', 'sections', 'categories', 'option_groups', 'options', 'category_option_groups', 'measurement_sets', 'textiles', 'pieces'].map(t => db.all(t)));
  Object.assign(store, {
    settings: (settings[0] && settings[0].content) || {},
    sections: sections.sort(byOrder), categories: categories.sort(byOrder), option_groups: option_groups.sort(byOrder),
    options: options.sort(byOrder), cog, msets, textiles: textiles.sort(byOrder),
    pieces: pieces.sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0) || String(b.created_at || '').localeCompare(String(a.created_at || ''))),
    loaded: true,
  });
}

// ---- Text helpers: every editable line goes through these ----
export const t = (k) => (store.settings[k] ?? DEFAULTS[k] ?? '');
// Editable text element
export const E = (k, tag = 'span', attrs = '') => `<${tag} data-k="${k}" ${attrs}>${esc(t(k))}</${tag}>`;
// Editable photo
export const IMG = (k, alt, wrapAttrs = '', imgAttrs = '') =>
  `<div data-kimg="${k}" ${wrapAttrs}><img src="${esc(t(k))}" alt="${esc(alt)}" ${imgAttrs}><button type="button" class="btn btn-small btn-light img-replace" data-replace="${k}">Replace photo</button></div>`;

export const sectionOf = (cat) => store.sections.find(s => s.id === cat?.section_id);
export const catOf = (piece) => store.categories.find(c => c.id === piece?.category_id);
export const published = () => showroomSort(store.pieces.filter(p => p.published));

// ---- Routing ----
export function parseRoute() {
  const raw = location.hash.replace(/^#\/?/, '');
  const [path, qs] = raw.split('?');
  return { parts: path.split('/').filter(Boolean).map(decodeURIComponent), q: new URLSearchParams(qs || '') };
}

const app = () => $('#app');
let editing = false;
let pendingImages = {};

function header(active) {
  const nav = [['collection', 'Collection'], ['house', 'The House']];
  const links = nav.map(([r, l]) => `<a class="ey${active === r ? ' on' : ''}" href="#/${r}">${l}</a>`).join('');
  const ann = t('announce');
  return `
  ${(ann && !announceSeen()) || editing ? `<div class="announce" id="announce">${E('announce')}<a href="#/commission">${E('announce_link')}</a></div>` : ''}
  <header class="site-header">
    <nav class="nav wrap" aria-label="Main">
      <div class="nav-side left"><button class="menu-btn" type="button" aria-label="Open menu" aria-expanded="false" id="menuBtn">${icon.menu}</button>${links}</div>
      <a class="brand" href="#/">${E('brand_name', 'span', 'class="brand-name"')}${E('brand_tag', 'span', 'class="brand-tag"')}</a>
      <div class="nav-side right"><a class="btn btn-dark btn-small" href="#/commission">${E('nav_cta')}</a><span class="menu-btn" aria-hidden="true"></span></div>
    </nav>
    <div class="mobile-menu" id="mobileMenu">
      <a class="ey" href="#/">Home</a>${nav.map(([r, l]) => `<a class="ey" href="#/${r}">${l}</a>`).join('')}
      ${store.sections.filter(s => s.visible).map(s => `<a href="#/collection/${esc(s.slug)}">${esc(s.name)}</a>`).join('')}
      <a class="btn btn-dark" href="#/commission">${esc(t('nav_cta'))}</a>
    </div>
  </header>`;
}

// Splits items into n columns whose lengths differ by at most one (7 → 3, 2, 2).
function balance(items, n) {
  const cols = []; let i = 0;
  for (let c = 0; c < n && i < items.length; c++) { const size = Math.ceil((items.length - i) / (n - c)); cols.push(items.slice(i, i + size)); i += size; }
  return cols;
}
function footer() {
  const links = [['#/collection', 'The Collection'], ...store.sections.filter(sec => sec.visible).map(sec => ['#/collection/' + sec.slug, sec.name]),
    ['#/house', 'The House'], ['#/commission', 'Commission a piece']];
  const social = (t('social_url') || editing) ? `<a href="${esc(t('social_url') || '#')}" target="_blank" rel="noopener">${E('social_label')}</a>` : '';
  return `
  <footer class="site-footer"><div class="wrap">
    <nav class="foot-links" aria-label="Footer">${balance([...links.map(([h, l]) => `<a href="${esc(h)}">${esc(l)}</a>`), ...(social ? [social] : [])], 3)
      .map(col => `<div class="foot-col">${col.join('')}</div>`).join('')}</nav>
    <a class="foot-studio" href="#/studio">Studio</a>
  </div></footer>`;
}
const titleCase = (s) => String(s).toLowerCase().replace(/\b\w/g, c => c.toUpperCase());

function ownerBar(route) {
  if (!store.owner) return '';
  const pieceSlug = route.parts[0] === 'piece' ? route.parts[1] : null;
  const piece = pieceSlug && store.pieces.find(p => p.slug === pieceSlug);
  if (editing) return `<div class="owner-bar" role="region" aria-label="Editing"><span class="lbl">Click any outlined text to change it</span>
    <button class="btn btn-light" type="button" id="saveEdits">Save changes</button><button class="btn btn-ghost-dark" type="button" id="cancelEdits">Cancel</button></div>`;
  return `<div class="owner-bar" role="region" aria-label="Owner tools">
    <button class="btn btn-light" type="button" id="startEdit">Edit text on this page</button>
    ${piece ? `<a class="btn btn-ghost-dark" href="#/studio/piece/${piece.id}">Edit this piece</a>` : ''}
    <a class="btn btn-ghost-dark" href="#/studio">Studio</a></div>`;
}

export async function render() {
  const route = parseRoute();
  const [page] = route.parts;
  if (page === 'studio' || page === 'login') {
    editing = false;
    const { renderStudio } = await import('./studio.js');
    return renderStudio(route);
  }
  let body = '';
  try {
    if (!page) body = pages.home();
    else if (page === 'collection') body = pages.collection(route);
    else if (page === 'piece') body = pages.piece(route);
    else if (page === 'house') body = pages.house();
    else if (page === 'commission') body = null;
    else body = pages.notFound();
  } catch (e) { console.error(e); body = pages.notFound(); }
  const active = page === 'piece' ? 'collection' : page;
  app().innerHTML = header(active) + `<main id="main">${body ?? ''}</main>` + footer() + ownerBar(route);
  document.dispatchEvent(new Event('peters:rendered'));   // lets the films on the page start
  if (page === 'commission') renderCommission($('#main'), route);
  document.body.classList.toggle('editing', editing);
  if (editing) $$('[data-k]').forEach(el => { el.setAttribute('contenteditable', 'plaintext-only'); if (el.contentEditable !== 'plaintext-only') el.contentEditable = 'true'; });
  wireChrome(route);
  if (!editing && !route.q.get('keep')) window.scrollTo(0, 0);
  const title = { collection: 'Collection', piece: 'A piece', house: 'The House', commission: 'Commission' }[page];
  document.title = (title ? title + ' — ' : '') + titleCase(t('brand_name'));
}

const ANNOUNCE_KEY = 'peters-announce-seen';
function announceSeen() { try { return sessionStorage.getItem(ANNOUNCE_KEY) === '1'; } catch (e) { return false; } }
let announceTimer;
function wireChrome(route) {
  clearTimeout(announceTimer);
  const bar = $('#announce');
  if (bar && !editing) announceTimer = setTimeout(() => {
    bar.classList.add('gone');
    try { sessionStorage.setItem(ANNOUNCE_KEY, '1'); } catch (e) { /* private mode: it just shows again next page */ }
  }, 5000);
  const mb = $('#menuBtn'), mm = $('#mobileMenu');
  if (mb) mb.onclick = () => { const o = mm.classList.toggle('open'); mb.setAttribute('aria-expanded', o); mb.innerHTML = o ? icon.close : icon.menu; };
  const se = $('#startEdit'); if (se) se.onclick = () => { editing = true; pendingImages = {}; render(); };
  const ce = $('#cancelEdits'); if (ce) ce.onclick = () => { editing = false; pendingImages = {}; render(); };
  const sv = $('#saveEdits'); if (sv) sv.onclick = saveEdits;
  $$('[data-replace]').forEach(b => b.onclick = () => replaceImage(b.dataset.replace));
}

async function saveEdits() {
  const next = { ...store.settings };
  $$('[data-k]').forEach(el => {
    const k = el.dataset.k; const v = el.innerText.replace(/ /g, ' ').replace(/\n{3,}/g, '\n\n').trim();
    if (v !== t(k)) next[k] = v;
  });
  Object.assign(next, pendingImages);
  try {
    $('#saveEdits').disabled = true;
    await db.saveSettings(next);
    store.settings = next; editing = false; pendingImages = {};
    toast('Saved. The page is updated for everyone.');
    render();
  } catch (e) { toast('Could not save: ' + e.message, 'error'); $('#saveEdits').disabled = false; }
}

function replaceImage(k) {
  const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*';
  inp.onchange = async () => {
    const f = inp.files[0]; if (!f) return;
    try {
      toast('Uploading photo…');
      const blob = await shrinkImage(f, db.mode === 'demo' ? 1200 : 2400);
      const { url } = await db.upload(blob, 'pages');
      pendingImages[k] = url;
      $$(`[data-kimg="${k}"] img`).forEach(i => i.src = url);
      toast('Photo ready. Press Save changes to keep it.');
    } catch (e) { toast(e.message, 'error'); }
  };
  inp.click();
}

// While editing, links and buttons on the page shouldn't navigate away.
document.addEventListener('click', (e) => {
  if (!editing) return;
  const a = e.target.closest('a, button');
  if (a && !a.closest('.owner-bar') && !a.matches('[data-replace]')) e.preventDefault();
}, true);
window.addEventListener('beforeunload', (e) => { if (editing) { e.preventDefault(); e.returnValue = ''; } });
let skipHash = false;
window.addEventListener('hashchange', () => {
  if (skipHash) { skipHash = false; return; }
  if (editing && !confirm('Leave without saving your text changes?')) { skipHash = true; history.back(); return; }
  editing = false; render();
});

export async function boot() {
  try {
    await loadAll();
    store.owner = await db.isOwner();
  } catch (e) {
    console.error(e);
    app().innerHTML = `<div class="wrap" style="padding:80px 24px"><h1 class="h2">The shop could not load.</h1><p>${esc(e.message)}</p></div>`;
    return;
  }
  render();
}
boot();
