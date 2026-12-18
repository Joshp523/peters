// The Studio: everything the owner edits. Only signed-in owners can save (enforced by the database too).
import { db } from './db.js';
import { store, loadAll, t } from './app.js';
import { FIELDS } from './content.js';
import { esc, money, byOrder, slugify, $, $$, toast, icon, shrinkImage, showroomSort, isVideo, coverOf } from './ui.js';

const TABLE_KEY = { sections: 'sections', categories: 'categories', option_groups: 'option_groups', options: 'options', category_option_groups: 'cog', measurement_sets: 'msets', textiles: 'textiles', pieces: 'pieces' };
const STATUSES = ['new', 'in conversation', 'accepted', 'in progress', 'finished', 'declined'];
let commissions = null;
let P = null; // piece being edited
let uploading = 0; // photos still on their way up
const root = () => $('#app');
const go = (h) => { location.hash = h; };

// ---------- store helpers ----------
function applyLocal(table, id, patch) {
  const list = store[TABLE_KEY[table]]; if (!list) return;
  const r = list.find(x => x.id === id); if (r) Object.assign(r, patch);
  list.sort(byOrder);
}
async function save(table, id, patch, quiet) {
  try { await db.update(table, id, patch); applyLocal(table, id, patch); if (!quiet) toast('Saved'); return true; }
  catch (e) { toast('Could not save: ' + e.message, 'error'); return false; }
}
async function add(table, row) {
  try { const r = await db.insert(table, row); store[TABLE_KEY[table]].push(r); store[TABLE_KEY[table]].sort(byOrder); return r; }
  catch (e) { toast('Could not add: ' + e.message, 'error'); return null; }
}
async function del(table, id) {
  try { await db.remove(table, id); const k = TABLE_KEY[table]; store[k] = store[k].filter(x => x.id !== id); return true; }
  catch (e) { toast('Could not delete: ' + e.message, 'error'); return false; }
}
const nextSort = (list) => (list.reduce((m, x) => Math.max(m, x.sort ?? 0), 0) + 1);
async function uploadPhoto(file, folder) {
  const blob = await shrinkImage(file, db.mode === 'demo' ? 1000 : 2400);
  return (await db.upload(blob, folder)).url;
}

// ---- Films: portrait product videos that play silently on their own ----
const FILM_MAX_MB = 50;            // Supabase's largest file on the free plan
const FILM_SUGGEST_MB = 15;        // anything bigger loads slowly on a phone
const isFilmFile = (f) => (f.type || '').startsWith('video/') || /\.(mp4|m4v|mov|webm)$/i.test(f.name || '');
// iPhones record in HEVC ("High Efficiency") unless set otherwise. Safari plays it; Chrome on Windows and Firefox often don't.
async function looksHevc(file) {
  const scan = async (from, to) => { const b = new Uint8Array(await file.slice(from, to).arrayBuffer()); const t = new TextDecoder('latin1').decode(b); return /hvc1|hev1/.test(t); };
  const n = 4 * 1024 * 1024;
  return (await scan(0, Math.min(n, file.size))) || (file.size > n && await scan(Math.max(file.size - n, 0), file.size));
}
function probeFilm(file) {
  return new Promise((res) => {
    const v = document.createElement('video'); const url = URL.createObjectURL(file);
    const done = (r) => { clearTimeout(timer); URL.revokeObjectURL(url); res(r); };
    const timer = setTimeout(() => done({ ok: false }), 10000);
    v.muted = true; v.preload = 'metadata';
    v.onloadedmetadata = () => done({ ok: v.videoWidth > 0, w: v.videoWidth, h: v.videoHeight, secs: v.duration });
    v.onerror = () => done({ ok: false });
    v.src = url;
  });
}
async function uploadFilm(file) {
  const mb = file.size / 1048576;
  const limit = db.mode === 'demo' ? 4 : FILM_MAX_MB;
  if (mb > limit) throw new Error(`the film is ${mb.toFixed(0)} MB and the most the shop can store is ${limit} MB. Make a smaller copy (see the note under Photographs and films).`);
  const [hevc, info] = await Promise.all([looksHevc(file), probeFilm(file)]);
  if (hevc && !confirm(`“${file.name}” is in the iPhone's High Efficiency (HEVC) format. It plays on iPhones, iPads and Macs, but many visitors using Chrome or Firefox will see only the cover photo.\n\nUpload it anyway?`)) throw new Error('not uploaded, because it is in HEVC format. Make a “Most Compatible” (H.264) copy and add that instead.');
  if (!hevc && !info.ok && !confirm(`This browser could not play “${file.name}”, so some visitors may not be able to either.\n\nUpload it anyway?`)) throw new Error('not uploaded, because this browser could not play it.');
  if (mb > FILM_SUGGEST_MB) toast(`This film is ${mb.toFixed(0)} MB. It will work, but a copy under ${FILM_SUGGEST_MB} MB loads faster on phones.`);
  let type = file.type;
  if (!type || type === 'video/quicktime') type = /\.webm$/i.test(file.name) ? 'video/webm' : 'video/mp4';   // .mov files play as MP4 in every browser that can play them
  const blob = file.slice(0, file.size, type);
  return (await db.upload(blob, 'films')).url;
}
function pickFile(multiple = false) {
  return new Promise(res => { const i = document.createElement('input'); i.type = 'file'; i.accept = 'image/*'; i.multiple = multiple; i.onchange = () => res([...i.files]); i.click(); });
}
async function saveSettings(patch) {
  const next = { ...store.settings, ...patch };
  try { await db.saveSettings(next); store.settings = next; toast('Saved'); } catch (e) { toast('Could not save: ' + e.message, 'error'); }
}

// ---------- layout ----------
function layout(active, head, body) {
  const newCount = (commissions || []).filter(c => c.status === 'new').length;
  const nav = [['pieces', 'Pieces'], ['commissions', 'Commissions'], ['shop', 'Shop setup'], ['text', 'Page text']];
  root().innerHTML = `<div class="studio">
    <nav class="studio-nav" aria-label="Studio">
      <a href="#/" style="flex-direction:column;align-items:flex-start;gap:0;border:0;padding:4px 14px 26px"><span class="brand-name" style="font-size:26px;color:var(--bone)">${esc(t('brand_name'))}</span><span class="ey c-brass" style="font-size:10px">Studio</span></a>
      ${nav.map(([k, l]) => `<a href="#/studio/${k}" class="${active === k ? 'on' : ''}">${l}${k === 'commissions' && newCount ? `<span class="badge">${newCount} new</span>` : ''}</a>`).join('')}
      <a href="#/" style="margin-top:22px">View the site ↗</a>
      <a href="#/studio" id="signOut">Sign out</a>
    </nav>
    <main class="studio-main" id="main">
      ${db.mode === 'demo' ? `<div class="demo-flag"><strong>Demo mode.</strong> Changes are saved only in this browser. Connect Supabase (README) to publish them for real. <button type="button" class="btn btn-small btn-ghost" id="resetDemo" style="margin-left:8px">Reset demo</button></div>` : ''}
      <div class="studio-head">${head}</div>${body}
    </main></div>`;
  $('#signOut').onclick = async (e) => { e.preventDefault(); await db.signOut(); store.owner = false; await loadAll(); go('#/'); };
  const rd = $('#resetDemo'); if (rd) rd.onclick = async () => { if (!confirm('Put the demo shop back to how it started?')) return; await db.resetDemo(); await loadAll(); commissions = null; renderStudio({ parts: ['studio'], q: new URLSearchParams() }); };
  window.scrollTo(0, 0);
}

const page_is_list = (r) => r.parts[1] === 'commissions';
export async function renderStudio(route) {
  document.body.classList.remove('editing');
  document.title = 'Studio — ' + t('brand_name');
  if (!(await db.isOwner())) return login();
  if (!store.owner) { store.owner = true; await loadAll(); }
  if (!commissions || page_is_list(route)) { try { commissions = (await db.all('commissions')).sort((a, b) => String(b.created_at).localeCompare(String(a.created_at))); } catch (e) { commissions = []; } }
  const [, page, id] = route.parts;
  if (page === 'piece') return pieceEditor(id);
  if (page === 'commissions') return commissionsList();
  if (page === 'commission') return commissionDetail(id);
  if (page === 'shop') return shop(route.q.get('tab') || 'items');
  if (page === 'text') return pageText();
  return piecesList();
}

function login() {
  root().innerHTML = `<form class="login" id="loginForm">
    <span class="brand-name" style="font-size:30px;text-align:center">${esc(t('brand_name'))}</span>
    <h1 class="sf" style="margin:0;font-size:34px;text-align:center">Studio sign-in</h1>
    ${db.mode === 'demo' ? `<p class="demo-flag" style="margin:0">Demo mode: Supabase isn't connected yet, so anyone can enter and changes stay in this browser.</p>
      <button class="btn btn-dark" type="submit">Enter the demo Studio</button>` : `
      <label class="field"><span>Email</span><input class="in" name="email" type="email" autocomplete="username" required></label>
      <label class="field"><span>Password</span><input class="in" name="password" type="password" autocomplete="current-password" required></label>
      <button class="btn btn-dark" type="submit">Sign in</button>
      <p class="err" id="loginErr" role="alert"></p>`}
    <a href="#/" style="text-align:center;font-size:14px">Back to the site</a></form>`;
  $('#loginForm').onsubmit = async (e) => {
    e.preventDefault(); const fd = new FormData(e.target);
    try {
      await db.signIn(fd.get('email'), fd.get('password'));
      if (!(await db.isOwner())) { await db.signOut(); throw new Error('This account is not set up as the owner yet (README step 4).'); }
      store.owner = true; await loadAll(); commissions = null; renderStudio({ parts: ['studio'], q: new URLSearchParams() });
    } catch (err) { const el = $('#loginErr'); if (el) el.textContent = err.message; }
  };
}

// ---------- Pieces ----------
function catName(id) { const c = store.categories.find(x => x.id === id); return c ? c.name : '—'; }
function piecesList() {
  const drafts = store.pieces.filter(p => !p.published).sort((a, b) => String(b.created_at || '').localeCompare(String(a.created_at || '')));
  const rows = [...drafts, ...showroomSort(store.pieces.filter(p => p.published))];
  layout('pieces', `<div><span class="ey c-cognac">Collection</span><h1>Pieces</h1></div><a class="btn btn-dark" href="#/studio/piece/new">Post a new piece</a>`,
    `<div class="panel" style="padding:0"><div class="tbl-wrap"><table class="tbl">
      <thead><tr><th style="padding-left:24px">Piece</th><th>Item</th><th>Status</th><th>Photos</th></tr></thead>
      <tbody>${rows.map((p, i) => `<tr class="click" data-open="${p.id}">
        <td style="padding-left:24px"><div style="display:flex;gap:12px;align-items:center">${coverOf(p) ? `<img class="thumb" src="${esc(coverOf(p))}" alt="">` : '<span class="thumb"></span>'}<a href="#/studio/piece/${p.id}">${esc(p.title)}</a></div></td>
        <td>${esc(catName(p.category_id))}</td>
        <td>${p.published ? 'Published' : '<span class="status">Draft</span>'}${p.featured ? ' · Featured' : ''}${store.settings.focus_piece === p.slug ? ' · In focus' : ''}</td>
        <td>${(p.images || []).length}</td>
      </tr>`).join('') || '<tr><td colspan="4" class="empty">No pieces yet.</td></tr>'}</tbody></table></div></div>
      <p class="c-muted" style="font-size:14px">Drafts are listed first. The collection shows pieces with the most photos first, then the most recently finished (the “Finished” date, or the day you posted it if that's empty). Featured pieces appear in “Recent pieces” on the home page.</p>`);
  $('#main').onclick = async (e) => {
    const tr = e.target.closest('[data-open]'); if (tr && !e.target.closest('a')) go('#/studio/piece/' + tr.dataset.open);
  };
}

async function moveIn(table, siblings, id, dir) {
  const list = [...siblings].sort(byOrder); const i = list.findIndex(x => x.id === id); const j = i + dir;
  if (i < 0 || j < 0 || j >= list.length) return;
  [list[i], list[j]] = [list[j], list[i]];
  for (let k = 0; k < list.length; k++) if ((list[k].sort ?? 0) !== (k + 1) * 10) await save(table, list[k].id, { sort: (k + 1) * 10 }, true);
}

function catOptions(selected) {
  return store.sections.map(s => {
    const cs = store.categories.filter(c => c.section_id === s.id);
    return cs.length ? `<optgroup label="${esc(s.name)}">${cs.map(c => `<option value="${c.id}" ${c.id === selected ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</optgroup>` : '';
  }).join('') + store.categories.filter(c => !store.sections.some(s => s.id === c.section_id)).map(c => `<option value="${c.id}" ${c.id === selected ? 'selected' : ''}>${esc(c.name)}</option>`).join('');
}

function pieceEditor(id) {
  const isNew = id === 'new';
  const src = isNew ? null : store.pieces.find(p => p.id === id);
  if (!isNew && !src) return go('#/studio/pieces');
  P = src ? JSON.parse(JSON.stringify(src)) : { title: '', slug: '', category_id: store.categories[0]?.id || null, lead: '', textile: '', story_textile: '', story_technique: '', quote: '', details: [], images: [], made_on: '', featured: false, commissionable: true, published: false, sort: 0 };
  const inp = (name, label, ph = '', type = 'text') => `<label class="field"><span>${label}</span><input class="in" name="${name}" type="${type}" value="${esc(P[name] || '')}" placeholder="${esc(ph)}"></label>`;
  const area = (name, label, ph = '', rows = 5) => `<label class="field"><span>${label}</span><textarea class="in" name="${name}" rows="${rows}" placeholder="${esc(ph)}">${esc(P[name] || '')}</textarea></label>`;
  layout('pieces', `<div><span class="ey c-cognac"><a href="#/studio/pieces">Pieces</a> · ${isNew ? 'New' : 'Edit'}</span><h1>${isNew ? 'Post a new piece' : esc(P.title)}</h1></div>
    <div class="row">${!isNew ? `<a class="btn btn-ghost btn-small" href="#/piece/${esc(P.slug)}">View on site</a>` : ''}<button class="btn btn-dark" type="button" id="savePiece">${isNew ? 'Save piece' : 'Save changes'}</button></div>`,
  `<form id="pieceForm" class="cols" onsubmit="return false">
    <div class="main">
      <section class="panel"><h2>Photographs and films</h2><div id="photos"></div><p class="err" id="photoErr" role="alert" style="margin:10px 0 0"></p>
        <p class="c-muted" style="font-size:13px;margin:12px 0 0">The first photo is the cover. Use the arrows to reorder. Photos are resized automatically before upload.</p>
        <p class="c-muted" style="font-size:13px;margin:8px 0 0">You can add a portrait video (MP4 or MOV, up to ${FILM_MAX_MB} MB). It plays silently on a loop wherever it sits in the order, with a button for sound, and it plays over the cover photo in the collection. Put it first to open the piece page with it. For a video that plays in every browser, record or export it as H.264 (“Most Compatible” on iPhone), and keep it under ${FILM_SUGGEST_MB} MB.</p></section>
      <section class="panel"><div class="fields">
        <div style="grid-column:1/-1">${inp('title', 'Name of the piece', 'The Garden Jacket')}</div>
        <label class="field"><span>Item</span><select class="in" name="category_id">${catOptions(P.category_id)}</select></label>
        ${inp('made_on', 'Finished (sets its place in the collection)', 'e.g. March 2026')}
        <div style="grid-column:1/-1">${inp('lead', 'The line under the title', 'One sentence a customer reads first')}</div>
        ${inp('textile', 'Textile', 'Floral cotton quilt')}
        ${inp('slug', 'Web address', 'made from the name')}
      </div></section>
      <section class="panel" style="display:flex;flex-direction:column;gap:18px">
        ${area('story_textile', 'Chapter I · The textile', 'Where the cloth came from, who made it, what condition it arrived in…')}
        ${area('quote', 'A quote (optional)', 'A line from the client, or from you at the cutting table', 2)}
        ${area('story_technique', 'Chapter II · The technique', 'How it was cut, bound and finished…')}
        <p class="c-muted" style="font-size:13px;margin:0">Leave a chapter empty and it won't appear on the page.</p>
      </section>
      <section class="panel"><h2>Details shown beside the photos</h2><div id="details" class="rowlist"></div>
        <button type="button" class="btn btn-ghost btn-small" id="addDetail" style="margin-top:12px">+ Add a detail</button></section>
    </div>
    <aside class="side">
      <section class="panel" style="display:flex;flex-direction:column;gap:4px"><h2>Where it appears</h2>
        <label class="check"><input type="checkbox" name="published" ${P.published ? 'checked' : ''}> Published (visible to everyone)</label>
        <label class="check"><input type="checkbox" name="featured" ${P.featured ? 'checked' : ''}> Featured on the home page</label>
        <label class="check"><input type="checkbox" name="focus" ${P.slug && store.settings.focus_piece === P.slug ? 'checked' : ''}> The “In focus” piece on the home page</label>
        <label class="check"><input type="checkbox" name="commissionable" ${P.commissionable ? 'checked' : ''}> Offer “Commission one like this”</label>
      </section>
      ${!isNew ? `<section class="panel"><h2>Remove</h2><button type="button" class="btn btn-ghost btn-small danger" id="delPiece">Delete this piece</button></section>` : ''}
    </aside>
  </form>`);
  drawPhotos(); drawDetails();
  $('#addDetail').onclick = () => { syncDetails(); P.details.push({ label: '', value: '' }); drawDetails(); $$('#details input')[P.details.length * 2 - 2]?.focus(); };
  $('#savePiece').onclick = () => savePiece(isNew);
  const dp = $('#delPiece'); if (dp) dp.onclick = async () => { if (!confirm(`Delete “${P.title}”? This cannot be undone.`)) return; if (await del('pieces', P.id)) { toast('Deleted'); go('#/studio/pieces'); } };
}

function drawPhotos() {
  $('#photos').innerHTML = `<div class="photo-grid">${P.images.map((u, i) => `<div class="photo">${isVideo(u) ? `<video src="${esc(u)}" muted playsinline loop preload="metadata" aria-label="Film"></video><span class="filmtag ey">Film</span>` : `<img src="${esc(u)}" alt="Photo ${i + 1}">`}${u === coverOf(P) ? '<span class="cover ey">Cover</span>' : ''}
    <div class="tools"><button type="button" data-ph="left" data-i="${i}" aria-label="Move earlier" ${i === 0 ? 'disabled' : ''}>${icon.up}</button><button type="button" data-ph="del" data-i="${i}" aria-label="Remove ${isVideo(u) ? 'film' : 'photo'}">✕</button><button type="button" data-ph="right" data-i="${i}" aria-label="Move later" ${i === P.images.length - 1 ? 'disabled' : ''}>${icon.down}</button></div></div>`).join('')}
    ${Array.from({ length: uploading }, () => '<div class="drop" style="cursor:default;border-style:solid">Uploading…</div>').join('')}
    <label class="drop" id="drop">${icon.upload}<span>Drop photos or a film here, or tap to choose</span><input type="file" accept="image/*,video/mp4,video/quicktime,video/webm,.mp4,.mov,.m4v,.webm" multiple aria-label="Add photos or a film"></label></div>`;
  $$('#photos .photo video').forEach(v => { v.onmouseenter = () => v.play().catch(() => {}); v.onmouseleave = () => v.pause(); });
  $$('#photos [data-ph]').forEach(b => b.onclick = () => {
    const i = +b.dataset.i, a = P.images;
    if (b.dataset.ph === 'del') a.splice(i, 1);
    if (b.dataset.ph === 'left' && i > 0) [a[i - 1], a[i]] = [a[i], a[i - 1]];
    if (b.dataset.ph === 'right' && i < a.length - 1) [a[i + 1], a[i]] = [a[i], a[i + 1]];
    drawPhotos();
  });
  const drop = $('#drop'), fi = $('#drop input');
  fi.onchange = () => addPhotos([...fi.files]);
  drop.ondragover = (e) => { e.preventDefault(); drop.classList.add('over'); };
  drop.ondragleave = () => drop.classList.remove('over');
  drop.ondrop = (e) => { e.preventDefault(); drop.classList.remove('over'); addPhotos([...e.dataTransfer.files].filter(f => f.type.startsWith('image/') || isFilmFile(f))); };
}
async function addPhotos(files) {
  if (!files.length) return;
  const target = P;               // the piece these photos belong to, even if the editor changes meanwhile
  const errBox = $('#photoErr'); if (errBox) errBox.textContent = '';
  const failed = [];
  uploading += files.length; drawPhotos(); setSaveState();
  for (const f of files) {
    try { target.images.push(isFilmFile(f) ? await uploadFilm(f) : await uploadPhoto(f, 'pieces')); }
    catch (e) { console.error(e); failed.push(`${f.name}: ${e.message}`); }
    finally { uploading--; if (P === target) drawPhotos(); setSaveState(); }
  }
  if (failed.length) {
    const msg = `${failed.length === 1 ? 'This photo' : 'These photos'} did not upload, so ${failed.length === 1 ? 'it is' : 'they are'} not attached: ${failed.join(' · ')}`;
    const box = $('#photoErr'); if (box) box.textContent = msg; toast('A photo did not upload. See the message under Photographs.', 'error');
  } else toast(files.length === 1 ? 'Photo uploaded. Remember to save.' : 'Photos uploaded. Remember to save.');
}
function setSaveState() {
  const btn = $('#savePiece'); if (!btn) return;
  if (!btn.dataset.label) btn.dataset.label = btn.textContent;
  btn.disabled = uploading > 0;
  btn.textContent = uploading > 0 ? 'Waiting for photos…' : btn.dataset.label;
}
function drawDetails() {
  $('#details').innerHTML = P.details.map((d, i) => `<div class="row"><input class="in" data-d="label" data-i="${i}" value="${esc(d.label)}" placeholder="Label, e.g. Collar" aria-label="Detail label" style="flex:1 1 140px"><input class="in" data-d="value" data-i="${i}" value="${esc(d.value)}" placeholder="e.g. Rounded" aria-label="Detail" style="flex:2 1 200px"><button type="button" class="iconbtn" data-ddel="${i}" aria-label="Remove detail">✕</button></div>`).join('') || '<p class="c-muted" style="margin:0;font-size:14px">Item and textile are shown automatically. Add collar, pockets, lining…</p>';
  $$('#details [data-ddel]').forEach(b => b.onclick = () => { syncDetails(); P.details.splice(+b.dataset.ddel, 1); drawDetails(); });
}
function syncDetails() { $$('#details [data-d]').forEach(el => { P.details[+el.dataset.i][el.dataset.d] = el.value; }); }

async function savePiece(isNew) {
  syncDetails();
  const f = $('#pieceForm'); const v = (n) => f.elements[n];
  const row = {
    title: v('title').value.trim(), category_id: v('category_id').value || null, made_on: v('made_on').value.trim(),
    lead: v('lead').value.trim(), textile: v('textile').value.trim(), story_textile: v('story_textile').value.trim(),
    quote: v('quote').value.trim(), story_technique: v('story_technique').value.trim(),
    details: P.details.filter(d => d.label.trim() || d.value.trim()), images: P.images,
    published: v('published').checked, featured: v('featured').checked, commissionable: v('commissionable').checked,
  };
  if (uploading > 0) { toast('Wait a moment: photos are still uploading.', 'error'); return; }
  if (!row.title) { toast('Give the piece a name first.', 'error'); v('title').focus(); return; }
  if (row.published && !row.images.length && !confirm('This piece has no photos yet. Publish it anyway?')) return;
  let slug = slugify(v('slug').value.trim() || row.title);
  const taken = (s) => store.pieces.some(p => p.slug === s && p.id !== P.id);
  let n = 2, base = slug; while (taken(slug)) slug = `${base}-${n++}`;
  row.slug = slug;
  const btn = $('#savePiece'); btn.disabled = true;
  try {
    const oldSlug = P.slug;
    if (isNew) { row.sort = 0; const r = await db.insert('pieces', row); store.pieces.unshift(r); P = r; }
    else { await db.update('pieces', P.id, row); applyLocal('pieces', P.id, row); }
    const wantFocus = v('focus').checked, isFocus = store.settings.focus_piece === oldSlug;
    if (wantFocus && store.settings.focus_piece !== slug) await saveSettings({ focus_piece: slug });
    else if (!wantFocus && isFocus) await saveSettings({ focus_piece: '' });
    else if (isFocus && oldSlug !== slug) await saveSettings({ focus_piece: slug });
    toast(row.published ? 'Saved and published.' : 'Saved as a draft.');
    if (isNew) go('#/studio/piece/' + P.id); else pieceEditor(P.id);
  } catch (e) { toast('Could not save: ' + e.message, 'error'); btn.disabled = false; }
}

// ---------- Commissions ----------
function commissionsList() {
  const fmt = (d) => d ? new Date(d).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : '';
  layout('commissions', `<div><span class="ey c-cognac">Requests</span><h1>Commissions</h1></div>`,
    `<div class="panel" style="padding:0"><div class="tbl-wrap"><table class="tbl"><thead><tr><th style="padding-left:24px">Received</th><th>From</th><th>Item</th><th>Estimate</th><th>Status</th></tr></thead>
    <tbody>${commissions.map(c => `<tr class="click" data-open="${c.id}"><td style="padding-left:24px">${fmt(c.created_at)}</td><td><a href="#/studio/commission/${c.id}">${esc(c.name)}</a></td><td>${esc((c.summary?.find(l => l.k !== 'Started from') || {}).k || catName(c.category_id))}</td><td>${c.estimate == null ? 'Quote' : money(c.estimate)}</td><td><span class="status ${c.status === 'new' ? 'new' : ''}">${esc(c.status)}</span></td></tr>`).join('')
      || '<tr><td colspan="5" class="empty">No commissions yet. When a customer sends one, it appears here.</td></tr>'}</tbody></table></div></div>`);
  $('#main').onclick = (e) => { const tr = e.target.closest('[data-open]'); if (tr && !e.target.closest('a')) go('#/studio/commission/' + tr.dataset.open); };
}

async function commissionDetail(id) {
  const c = commissions.find(x => x.id === id); if (!c) return go('#/studio/commissions');
  const meas = Object.entries(c.measurements || {});
  const subject = encodeURIComponent(`Your ${t('brand_name')} commission`);
  layout('commissions', `<div><span class="ey c-cognac"><a href="#/studio/commissions">Commissions</a></span><h1>${esc(c.name)}</h1></div>
    <a class="btn btn-dark" href="mailto:${esc(c.email)}?subject=${subject}">Reply by email</a>`,
  `<div class="cols"><div class="main">
    <section class="panel"><h2>What they chose</h2><table class="tbl" style="min-width:0"><tbody>${(c.summary || []).map(l => `<tr><td class="c-muted" style="width:40%">${esc(l.k)}</td><td>${esc(l.v)}</td></tr>`).join('')}
      <tr><td class="c-muted">Estimate</td><td><strong>${c.estimate == null ? 'To be quoted' : money(c.estimate)}</strong></td></tr></tbody></table></section>
    ${meas.length ? `<section class="panel"><h2>Measurements</h2><table class="tbl" style="min-width:0"><tbody>${meas.map(([k, v]) => `<tr><td class="c-muted" style="width:40%">${esc(k)}</td><td>${esc(v)}</td></tr>`).join('')}</tbody></table></section>` : ''}
    ${c.notes ? `<section class="panel"><h2>Their notes</h2><p class="pre" style="margin:0">${esc(c.notes)}</p></section>` : ''}
    ${c.inspiration_path ? `<section class="panel"><h2>Inspiration photo</h2><div id="insp" class="c-muted">Loading…</div></section>` : ''}
  </div><aside class="side">
    <section class="panel" style="display:flex;flex-direction:column;gap:10px"><h2>Contact</h2>
      <a href="mailto:${esc(c.email)}">${esc(c.email)}</a>${c.phone ? `<a href="tel:${esc(c.phone)}">${esc(c.phone)}</a>` : ''}
      <span>${esc(c.delivery || '')}</span>${c.address ? `<span class="pre c-muted">${esc(c.address)}</span>` : ''}
      <span class="c-muted" style="font-size:13px">Received ${esc(new Date(c.created_at).toLocaleString())}</span></section>
    <section class="panel" style="display:flex;flex-direction:column;gap:14px"><h2>Your notes</h2>
      <label class="field"><span>Status</span><select class="in" id="cStatus">${STATUSES.map(s => `<option ${s === c.status ? 'selected' : ''}>${s}</option>`).join('')}</select></label>
      <label class="field"><span>Private notes</span><textarea class="in" id="cNotes" rows="5" placeholder="Agreed price, dates, fabric received…">${esc(c.owner_notes || '')}</textarea></label>
      <button class="btn btn-dark btn-small" type="button" id="cSave">Save</button>
      <button class="btn btn-ghost btn-small danger" type="button" id="cDel">Delete request</button></section>
  </aside></div>`);
  $('#cSave').onclick = async () => {
    const patch = { status: $('#cStatus').value, owner_notes: $('#cNotes').value.trim() || null };
    try { await db.update('commissions', c.id, patch); Object.assign(c, patch); toast('Saved'); commissionDetail(id); } catch (e) { toast('Could not save: ' + e.message, 'error'); }
  };
  $('#cDel').onclick = async () => { if (!confirm('Delete this commission request? This cannot be undone.')) return; try { await db.remove('commissions', c.id); commissions = commissions.filter(x => x.id !== c.id); toast('Deleted'); go('#/studio/commissions'); } catch (e) { toast(e.message, 'error'); } };
  if (c.inspiration_path) { try { const u = await db.inspirationUrl(c.inspiration_path); $('#insp').innerHTML = `<a href="${esc(u)}" target="_blank" rel="noopener"><img src="${esc(u)}" alt="Customer's inspiration photo" style="max-width:100%;max-height:420px"></a>`; } catch (e) { $('#insp').textContent = 'Could not load the photo: ' + e.message; } }
}

// ---------- Shop setup ----------
const yes = (b) => b ? 'checked' : '';
const auto = (table, id, field, kind = 'text') => `data-t="${table}" data-id="${id}" data-f="${field}" data-kind="${kind}"`;
const thumbBtn = (table, id, url, label) => `<button type="button" class="iconbtn" data-img="${table}:${id}" aria-label="${url ? 'Replace' : 'Add'} photo for ${esc(label)}" style="width:64px;height:64px;padding:0;overflow:hidden">${url ? `<img src="${esc(url)}" alt="" style="width:100%;height:100%;object-fit:cover">` : '+ photo'}</button>`;

function shop(tab) {
  const tabs = [['items', 'Sections & items'], ['options', 'Order form options'], ['measure', 'Measurements'], ['textiles', 'Textile archive']];
  const body = { items: shopItems, options: shopOptions, measure: shopMeasure, textiles: shopTextiles }[tab] || shopItems;
  layout('shop', `<div><span class="ey c-cognac">Shop setup</span><h1>${tabs.find(x => x[0] === tab)?.[1] || 'Shop'}</h1></div>`,
    `<nav class="tabs" aria-label="Shop setup">${tabs.map(([k, l]) => `<a href="#/studio/shop?tab=${k}" class="${k === tab ? 'on' : ''}">${l}</a>`).join('')}</nav>
     <p class="c-muted" style="font-size:14px;margin:-4px 0 20px">Changes save as soon as you leave a field.</p>${body()}`);
  wireShop(tab);
}

function shopItems() {
  const sets = store.msets;
  const catRow = (c) => {
    const gids = store.cog.filter(x => x.category_id === c.id).map(x => x.group_id);
    return `<div class="panel" style="margin:14px 0 0;background:#FBF9F5">
      <div class="row" style="align-items:flex-start;gap:14px">${thumbBtn('categories', c.id, c.image_url, c.name)}
        <div style="flex:1 1 400px;display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px">
          <label class="field"><span>Item name</span><input class="in" value="${esc(c.name)}" ${auto('categories', c.id, 'name')}></label>
          <label class="field"><span>Starting price ($) — blank = quote</span><input class="in" type="number" min="0" step="1" value="${c.base_price ?? ''}" placeholder="On consultation" ${auto('categories', c.id, 'base_price', 'num')}></label>
          <label class="field"><span>Section</span><select class="in" ${auto('categories', c.id, 'section_id', 'id')}>${store.sections.map(s => `<option value="${s.id}" ${s.id === c.section_id ? 'selected' : ''}>${esc(s.name)}</option>`).join('')}</select></label>
          <label class="field"><span>Measurements asked</span><select class="in" ${auto('categories', c.id, 'measurement_set_id', 'id')}><option value="">None</option>${sets.map(m => `<option value="${m.id}" ${m.id === c.measurement_set_id ? 'selected' : ''}>${esc(m.name)}</option>`).join('')}</select></label>
          <label class="field" style="grid-column:1/-1"><span>Note shown when chosen (optional)</span><input class="in" value="${esc(c.description || '')}" ${auto('categories', c.id, 'description')}></label>
        </div></div>
      <div class="row" style="margin-top:12px;gap:4px 22px">
        <span class="ey c-muted" style="font-size:10.5px">Order form steps:</span>
        ${store.option_groups.map(g => `<label class="check" style="min-height:36px"><input type="checkbox" data-cog="${c.id}:${g.id}" ${gids.includes(g.id) ? 'checked' : ''}> ${esc(g.name)}</label>`).join('')}
        <label class="check" style="min-height:36px"><input type="checkbox" ${auto('categories', c.id, 'uses_textile', 'bool')} ${yes(c.uses_textile)}> Ask about textile</label>
        <label class="check" style="min-height:36px"><input type="checkbox" ${auto('categories', c.id, 'active', 'bool')} ${yes(c.active)}> Open for orders</label>
        <span style="flex:1"></span>
        <button type="button" class="iconbtn" data-move="categories:${c.id}:-1" aria-label="Move ${esc(c.name)} up">↑</button><button type="button" class="iconbtn" data-move="categories:${c.id}:1" aria-label="Move ${esc(c.name)} down">↓</button>
        <button type="button" class="btn btn-ghost btn-small danger" data-del="categories:${c.id}">Delete</button>
      </div></div>`;
  };
  return store.sections.map(s => `<section class="panel">
      <div class="row" style="align-items:flex-end">
        <label class="field" style="flex:1 1 220px"><span>Section</span><input class="in" style="font-family:var(--serif);font-size:22px" value="${esc(s.name)}" ${auto('sections', s.id, 'name')}></label>
        <label class="field" style="flex:3 1 320px"><span>Introduction</span><input class="in" value="${esc(s.intro || '')}" ${auto('sections', s.id, 'intro')}></label>
      </div>
      <div class="row" style="margin-top:8px"><label class="check"><input type="checkbox" ${auto('sections', s.id, 'visible', 'bool')} ${yes(s.visible)}> Shown on the site</label><span style="flex:1"></span>
        <button type="button" class="iconbtn" data-move="sections:${s.id}:-1" aria-label="Move section up">↑</button><button type="button" class="iconbtn" data-move="sections:${s.id}:1" aria-label="Move section down">↓</button>
        <button type="button" class="btn btn-ghost btn-small danger" data-del="sections:${s.id}">Delete section</button></div>
      ${store.categories.filter(c => c.section_id === s.id).sort(byOrder).map(catRow).join('')}
      <button type="button" class="btn btn-ghost btn-small" data-addcat="${s.id}" style="margin-top:14px">+ Add an item to ${esc(s.name)}</button>
    </section>`).join('') +
    (store.categories.some(c => !store.sections.some(s => s.id === c.section_id)) ? `<section class="panel"><h2>Items without a section (hidden)</h2>${store.categories.filter(c => !store.sections.some(s => s.id === c.section_id)).map(catRow).join('')}</section>` : '') +
    `<button type="button" class="btn btn-dark" id="addSection">+ Add a section</button>`;
}

function shopOptions() {
  return store.option_groups.map(g => {
    const used = store.cog.filter(x => x.group_id === g.id).map(x => catName(x.category_id));
    return `<section class="panel">
      <div class="row" style="align-items:flex-end">
        <label class="field" style="flex:1 1 200px"><span>Step name</span><input class="in" style="font-family:var(--serif);font-size:22px" value="${esc(g.name)}" ${auto('option_groups', g.id, 'name')}></label>
        <label class="field" style="flex:3 1 300px"><span>Hint for customers</span><input class="in" value="${esc(g.help || '')}" ${auto('option_groups', g.id, 'help')}></label>
      </div>
      <div class="row" style="margin:6px 0 4px"><label class="check"><input type="checkbox" ${auto('option_groups', g.id, 'multi', 'bool')} ${yes(g.multi)}> Customers may pick several</label>
        <label class="check"><input type="checkbox" ${auto('option_groups', g.id, 'required', 'bool')} ${yes(g.required)}> A choice is required</label><span style="flex:1"></span>
        <button type="button" class="iconbtn" data-move="option_groups:${g.id}:-1" aria-label="Move step earlier">↑</button><button type="button" class="iconbtn" data-move="option_groups:${g.id}:1" aria-label="Move step later">↓</button>
        <button type="button" class="btn btn-ghost btn-small danger" data-del="option_groups:${g.id}">Delete step</button></div>
      <p class="c-muted" style="font-size:13px;margin:0 0 8px">Used by: ${used.length ? esc(used.join(', ')) : 'no items yet — tick it under Sections & items'}</p>
      ${store.options.filter(o => o.group_id === g.id).sort(byOrder).map(o => `<div class="opt-row">
        ${thumbBtn('options', o.id, o.image_url, o.name)}
        <label class="field"><span>Option</span><input class="in" value="${esc(o.name)}" ${auto('options', o.id, 'name')}></label>
        <label class="field"><span>Adds ($)</span><input class="in" type="number" min="0" step="1" value="${o.price ?? 0}" ${auto('options', o.id, 'price', 'num0')}></label>
        <label class="field"><span>Can't combine with tag</span><input class="in" value="${esc(o.exclusive_tag || '')}" placeholder="optional" ${auto('options', o.id, 'exclusive_tag', 'nullable')}></label>
        <div class="row" style="gap:4px">
          <label class="check" style="min-height:36px;font-size:13px" title="Picking it clears the others"><input type="checkbox" ${auto('options', o.id, 'is_none', 'bool')} ${yes(o.is_none)}> “None”</label>
          <label class="check" style="min-height:36px;font-size:13px"><input type="checkbox" ${auto('options', o.id, 'active', 'bool')} ${yes(o.active)}> On</label>
          <button type="button" class="iconbtn" data-move="options:${o.id}:-1" aria-label="Move up">↑</button><button type="button" class="iconbtn" data-move="options:${o.id}:1" aria-label="Move down">↓</button>
          <button type="button" class="iconbtn danger" data-del="options:${o.id}" aria-label="Delete ${esc(o.name)}">✕</button>
        </div></div>`).join('')}
      <button type="button" class="btn btn-ghost btn-small" data-addopt="${g.id}" style="margin-top:12px">+ Add an option</button>
    </section>`;
  }).join('') + `<button type="button" class="btn btn-dark" id="addGroup">+ Add an order form step</button>
  <p class="c-muted" style="font-size:13px;margin-top:14px">Tip: line drawings look best on a plain or transparent background. Options without pictures show as simple buttons, like Lining.</p>`;
}

function shopMeasure() {
  return store.msets.map(m => `<section class="panel">
    <div class="row" style="align-items:flex-end"><label class="field" style="flex:1 1 220px"><span>Measurement set</span><input class="in" style="font-family:var(--serif);font-size:22px" value="${esc(m.name)}" ${auto('measurement_sets', m.id, 'name')}></label>
      <label class="field" style="flex:3 1 320px"><span>Guidance shown to customers</span><input class="in" value="${esc(m.intro || '')}" ${auto('measurement_sets', m.id, 'intro')}></label></div>
    <p class="c-muted" style="font-size:13px;margin:10px 0">Used by: ${esc(store.categories.filter(c => c.measurement_set_id === m.id).map(c => c.name).join(', ') || 'no items')}</p>
    ${(m.fields || []).map((f, i) => `<div class="row" style="border-top:1px solid #E4DDD0;padding:10px 0;align-items:flex-end">
      <label class="field" style="flex:2 1 200px"><span>Question</span><input class="in" value="${esc(f.label)}" data-ms="${m.id}" data-fi="${i}" data-ff="label"></label>
      <label class="field" style="flex:1 1 120px"><span>Answer type</span><select class="in" data-ms="${m.id}" data-fi="${i}" data-ff="type">${[['number', 'Number'], ['text', 'Words'], ['select', 'Pick one']].map(([v, l]) => `<option value="${v}" ${f.type === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
      ${f.type === 'select' ? `<label class="field" style="flex:2 1 200px"><span>Choices (comma separated)</span><input class="in" value="${esc((f.options || []).join(', '))}" data-ms="${m.id}" data-fi="${i}" data-ff="options"></label>`
        : `<label class="field" style="flex:0 1 90px"><span>Unit</span><input class="in" value="${esc(f.unit || '')}" placeholder="in" data-ms="${m.id}" data-fi="${i}" data-ff="unit"></label>`}
      <label class="check" style="min-height:44px"><input type="checkbox" ${yes(f.required)} data-ms="${m.id}" data-fi="${i}" data-ff="required"> Required</label>
      <button type="button" class="iconbtn" data-fmove="${m.id}:${i}:-1" aria-label="Move up">↑</button><button type="button" class="iconbtn" data-fmove="${m.id}:${i}:1" aria-label="Move down">↓</button>
      <button type="button" class="iconbtn danger" data-fdel="${m.id}:${i}" aria-label="Delete question">✕</button></div>`).join('')}
    <div class="row" style="margin-top:12px"><button type="button" class="btn btn-ghost btn-small" data-addfield="${m.id}">+ Add a question</button><span style="flex:1"></span>
      <button type="button" class="btn btn-ghost btn-small danger" data-del="measurement_sets:${m.id}">Delete set</button></div>
  </section>`).join('') + `<button type="button" class="btn btn-dark" id="addSet">+ Add a measurement set</button>`;
}

function shopTextiles() {
  return `<section class="panel">${store.textiles.map(x => `<div class="opt-row" style="grid-template-columns:64px minmax(140px,1fr) 110px minmax(140px,2fr) auto">
      ${thumbBtn('textiles', x.id, x.image_url, x.name)}
      <label class="field"><span>Name</span><input class="in" value="${esc(x.name)}" ${auto('textiles', x.id, 'name')}></label>
      <label class="field"><span>Price ($)</span><input class="in" type="number" min="0" value="${x.price ?? 0}" ${auto('textiles', x.id, 'price', 'num0')}></label>
      <label class="field"><span>Description</span><input class="in" value="${esc(x.description || '')}" placeholder="optional" ${auto('textiles', x.id, 'description')}></label>
      <div class="row" style="gap:4px"><label class="check" style="min-height:36px;font-size:13px"><input type="checkbox" ${auto('textiles', x.id, 'available', 'bool')} ${yes(x.available)}> Available</label>
        <button type="button" class="iconbtn" data-move="textiles:${x.id}:-1" aria-label="Move up">↑</button><button type="button" class="iconbtn" data-move="textiles:${x.id}:1" aria-label="Move down">↓</button>
        <button type="button" class="iconbtn danger" data-del="textiles:${x.id}" aria-label="Delete ${esc(x.name)}">✕</button></div></div>`).join('') || '<p class="c-muted">No textiles yet.</p>'}
    <button type="button" class="btn btn-dark btn-small" id="addTextile" style="margin-top:14px">+ Add a textile</button>
    <p class="c-muted" style="font-size:13px;margin:12px 0 0">Untick “Available” once a quilt has been used, and it disappears from the order form.</p></section>`;
}

function siblingsOf(table, row) {
  const k = TABLE_KEY[table];
  if (table === 'categories') return store.categories.filter(c => c.section_id === row.section_id);
  if (table === 'options') return store.options.filter(o => o.group_id === row.group_id);
  return store[k];
}

function wireShop(tab) {
  const m = $('#main'); const redraw = () => shop(tab);
  m.onchange = async (e) => {
    const el = e.target;
    if (el.dataset.t) {
      const k = el.dataset.kind; let v = el.value;
      if (k === 'bool') v = el.checked; else if (k === 'num') v = v === '' ? null : Number(v); else if (k === 'num0') v = Number(v || 0);
      else if (k === 'id' || k === 'nullable') v = v || null; else v = v.trim();
      if (el.dataset.f === 'name' && !v) { toast('A name is needed.', 'error'); return; }
      await save(el.dataset.t, el.dataset.id, { [el.dataset.f]: v });
      if (['section_id', 'measurement_set_id'].includes(el.dataset.f) || k === 'bool') redraw();
    } else if (el.dataset.cog) {
      const [cid, gid] = el.dataset.cog.split(':');
      if (el.checked) { if (await add('category_option_groups', { category_id: cid, group_id: gid })) toast('Saved'); }
      else { const row = store.cog.find(x => x.category_id === cid && x.group_id === gid); if (row && await del('category_option_groups', row.id)) toast('Saved'); }
    } else if (el.dataset.ms) {
      const set = store.msets.find(x => x.id === el.dataset.ms); const fields = JSON.parse(JSON.stringify(set.fields || []));
      const f = fields[+el.dataset.fi]; const ff = el.dataset.ff;
      if (ff === 'required') f.required = el.checked;
      else if (ff === 'options') f.options = el.value.split(',').map(s => s.trim()).filter(Boolean);
      else f[ff] = el.value.trim();
      if (ff === 'label') f.key = f.key || slugify(f.label).replace(/-/g, '_');
      await save('measurement_sets', set.id, { fields });
      if (ff === 'type') redraw();
    }
  };
  m.onclick = async (e) => {
    const b = e.target.closest('button'); if (!b) return;
    const d = b.dataset;
    if (d.img) {
      const [table, id] = d.img.split(':'); const [f] = await pickFile(); if (!f) return;
      try { toast('Uploading…'); const url = await uploadPhoto(f, table); if (await save(table, id, { image_url: url })) redraw(); } catch (err) { toast(err.message, 'error'); }
    } else if (d.move) {
      const [table, id, dir] = d.move.split(':'); const row = store[TABLE_KEY[table]].find(x => x.id === id);
      await moveIn(table, siblingsOf(table, row), id, +dir); redraw();
    } else if (d.del) {
      const [table, id] = d.del.split(':'); const row = store[TABLE_KEY[table]].find(x => x.id === id);
      const warn = { sections: 'Its items will be hidden until you move them to another section.', categories: 'Pieces of this item stay in the collection.', option_groups: 'All of its options will be deleted too.', measurement_sets: 'Items using it will no longer ask for measurements.' }[table] || '';
      if (!confirm(`Delete “${row?.name || 'this'}”? ${warn}`)) return;
      if (await del(table, id)) {
        if (table === 'option_groups') { store.options = store.options.filter(o => o.group_id !== id); store.cog = store.cog.filter(x => x.group_id !== id); }
        if (table === 'categories') store.cog = store.cog.filter(x => x.category_id !== id);
        toast('Deleted'); redraw();
      }
    } else if (d.addcat) {
      const name = prompt('Name of the new item (e.g. Child’s coat, Messenger bag):'); if (!name) return;
      let slug = slugify(name); let n = 2; while (store.categories.some(c => c.slug === slug)) slug = slugify(name) + '-' + n++;
      if (await add('categories', { section_id: d.addcat, name, slug, base_price: null, uses_textile: true, active: true, sort: nextSort(store.categories.filter(c => c.section_id === d.addcat)) * 10 })) { toast('Added. Choose its order form steps below.'); redraw(); }
    } else if (d.addopt) {
      const name = prompt('Name of the new option:'); if (!name) return;
      if (await add('options', { group_id: d.addopt, name, price: 0, active: true, is_none: false, sort: nextSort(store.options.filter(o => o.group_id === d.addopt)) * 10 })) { toast('Added'); redraw(); }
    } else if (d.addfield) {
      const set = store.msets.find(x => x.id === d.addfield); const fields = [...(set.fields || []), { key: 'q' + Date.now().toString(36), label: 'New question', type: 'number', unit: 'in', required: false }];
      if (await save('measurement_sets', set.id, { fields })) redraw();
    } else if (d.fdel || d.fmove) {
      const [sid, i, dir] = (d.fdel || d.fmove).split(':'); const set = store.msets.find(x => x.id === sid); const fields = [...(set.fields || [])];
      if (d.fdel) { if (!confirm(`Remove “${fields[+i].label}”?`)) return; fields.splice(+i, 1); }
      else { const j = +i + +dir; if (j < 0 || j >= fields.length) return; [fields[+i], fields[j]] = [fields[j], fields[+i]]; }
      if (await save('measurement_sets', sid, { fields }, true)) redraw();
    } else if (b.id === 'addSection') {
      const name = prompt('Name of the new section (e.g. Home goods):'); if (!name) return;
      let slug = slugify(name); let n = 2; while (store.sections.some(s => s.slug === slug)) slug = slugify(name) + '-' + n++;
      if (await add('sections', { name, slug, intro: '', visible: true, sort: nextSort(store.sections) * 10 })) { toast('Added'); redraw(); }
    } else if (b.id === 'addGroup') {
      const name = prompt('Name of the new order form step (e.g. Hardware, Monogram, Leather colour):'); if (!name) return;
      if (await add('option_groups', { name, help: '', multi: false, required: true, sort: nextSort(store.option_groups) * 10 })) { toast('Added. Now add its options, and tick it on the items that need it.'); redraw(); }
    } else if (b.id === 'addSet') {
      const name = prompt('Name of the new measurement set (e.g. Messenger bag):'); if (!name) return;
      if (await add('measurement_sets', { name, intro: '', fields: [] })) { toast('Added'); redraw(); }
    } else if (b.id === 'addTextile') {
      const [f] = await pickFile(); if (!f) return;
      try { toast('Uploading…'); const url = await uploadPhoto(f, 'textiles');
        if (await add('textiles', { name: 'Archive No. ' + String(store.textiles.length + 1).padStart(2, '0'), description: '', image_url: url, price: 55, available: true, sort: nextSort(store.textiles) })) { toast('Added'); redraw(); }
      } catch (err) { toast(err.message, 'error'); }
    }
  };
}

// ---------- Page text ----------
function pageText() {
  const groups = [...new Set(FIELDS.map(f => f.page))];
  const pubs = store.pieces.filter(p => p.published);
  layout('text', `<div><span class="ey c-cognac">Words and photos</span><h1>Page text</h1></div><a class="btn btn-ghost btn-small" href="#/">Edit on the page instead</a>`,
    `<p class="c-muted" style="font-size:14px;margin:-8px 0 20px">Easiest way: open any page of the site and press “Edit text on this page”. This list has everything in one place. Changes save when you leave a field.</p>
    <section class="panel"><h2>Home page</h2><label class="field"><span>The “In focus” piece</span><select class="in" data-setting="focus_piece"><option value="">First featured piece</option>${pubs.map(p => `<option value="${esc(p.slug)}" ${store.settings.focus_piece === p.slug ? 'selected' : ''}>${esc(p.title)}</option>`).join('')}</select></label></section>
    ${groups.map(g => `<section class="panel"><h2>${esc(g)}</h2><div style="display:flex;flex-direction:column;gap:14px">${FIELDS.filter(f => f.page === g).map(f => {
      const v = t(f.key);
      if (f.type === 'image') return `<div class="row" style="align-items:center;gap:14px"><img src="${esc(v)}" alt="" style="width:72px;height:88px;object-fit:cover;background:var(--paper)"><div class="field" style="flex:1"><span>${esc(f.label)}</span><button type="button" class="btn btn-ghost btn-small" data-setimg="${f.key}" style="align-self:flex-start">Replace photo</button></div></div>`;
      if (f.type === 'long') return `<label class="field"><span>${esc(f.label)}</span><textarea class="in" rows="3" data-setting="${f.key}">${esc(v)}</textarea></label>`;
      return `<label class="field"><span>${esc(f.label)}</span><input class="in" value="${esc(v)}" data-setting="${f.key}" ${f.type === 'url' ? 'type="url"' : ''}></label>`;
    }).join('')}</div></section>`).join('')}`);
  const m = $('#main');
  m.onchange = (e) => { const k = e.target.dataset.setting; if (k) saveSettings({ [k]: e.target.value.trim() }); };
  m.onclick = async (e) => {
    const b = e.target.closest('[data-setimg]'); if (!b) return;
    const [f] = await pickFile(); if (!f) return;
    try { toast('Uploading…'); const url = await uploadPhoto(f, 'pages'); await saveSettings({ [b.dataset.setimg]: url }); pageText(); } catch (err) { toast(err.message, 'error'); }
  };
}
