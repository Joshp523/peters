// The commission form. Built entirely from the shop setup in the Studio:
// sections → items (categories) → textile → option groups → measurements → contact.
import { db } from './db.js';
import { store, t, E } from './app.js';
import { esc, money, byOrder, $, $$, shrinkImage, toast, coverOf } from './ui.js';

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV'];
let S; // form state

const activeCats = () => store.sections.filter(s => s.visible)
  .flatMap(s => store.categories.filter(c => c.active && c.section_id === s.id).sort(byOrder));
const groupsFor = (cat) => store.cog.filter(x => x.category_id === cat.id)
  .map(x => store.option_groups.find(g => g.id === x.group_id)).filter(Boolean).sort(byOrder);
const optsOf = (g) => store.options.filter(o => o.group_id === g.id && o.active).sort(byOrder);
const msetOf = (cat) => store.msets.find(m => m.id === cat.measurement_set_id);

function defaultsFor(cat) {
  const choices = {};
  for (const g of groupsFor(cat)) {
    const os = optsOf(g);
    if (!os.length) continue;
    if (g.multi) { const none = os.find(o => o.is_none); choices[g.id] = none ? [none.id] : []; }
    else choices[g.id] = g.required ? [os[0].id] : [];
  }
  return choices;
}

export function renderCommission(root, route) {
  const cats = activeCats();
  const fromPiece = store.pieces.find(p => p.slug === route.q.get('from'));
  const want = cats.find(c => c.slug === route.q.get('item')) || cats[0];
  S = {
    cat: want ? want.id : null, source: 'own', textile: null, choices: want ? defaultsFor(want) : {},
    meas: {}, delivery: 'pickup', fromPiece,
  };
  const prefill = fromPiece ? (route.q.get('ask') ? `A question about ${fromPiece.title}: ` : `Inspired by ${fromPiece.title}. `) : '';

  root.innerHTML = `
  <section class="comm-head">
    ${E('comm_eyebrow', 'span', 'class="ey c-cognac"')}
    ${E('comm_title', 'h1', 'class="h1" style="margin:12px 0"')}
    ${E('comm_body', 'p', 'class="pre c-muted" style="margin:0 auto;max-width:620px;font-size:17px"')}
    ${fromPiece ? `<p class="note" style="margin:26px auto 0;max-width:620px;display:flex;gap:14px;align-items:center;text-align:left">
      ${coverOf(fromPiece) ? `<img src="${esc(coverOf(fromPiece))}" alt="" style="width:52px;height:64px;object-fit:cover">` : ''}
      <span>Starting from <strong>${esc(fromPiece.title)}</strong>. Change anything you like.</span></p>` : ''}
  </section>
  ${!cats.length ? `<p class="empty">Commissions are closed for the moment.</p>` : `
  <div class="wrap comm">
    <form class="comm-main" id="commForm" novalidate>
      <section aria-labelledby="h-item">${stepHead(1, 'comm_step_item', 'h-item')}<div id="itemList">${itemList()}</div></section>
      <div id="dyn" style="display:flex;flex-direction:column;gap:72px"></div>
      <section aria-labelledby="h-you" id="stepYou">
        <div class="comm-step-head"><span class="num" id="youNum"></span>${E('comm_step_you', 'h2', 'id="h-you"')}</div>
        <div class="fields">
          <label class="field"><span>Name</span><input class="in" name="name" autocomplete="name" required></label>
          <label class="field"><span>Email</span><input class="in" name="email" type="email" autocomplete="email" required></label>
          <label class="field"><span>Phone (optional)</span><input class="in" name="phone" type="tel" autocomplete="tel"></label>
        </div>
        <div class="pills" style="margin:20px 0" role="group" aria-label="Delivery">
          <button type="button" class="opt pill" data-delivery="pickup" aria-pressed="true">${E('comm_pickup')}</button>
          <button type="button" class="opt pill" data-delivery="mail" aria-pressed="false">${E('comm_ship')}</button>
        </div>
        <label class="field" id="addrField" style="margin-bottom:18px;display:none"><span>Shipping address</span><textarea class="in" name="address" rows="3" autocomplete="street-address" style="min-height:90px"></textarea></label>
        <label class="field" style="margin-bottom:18px"><span>Inspiration photo (optional)</span><input class="in" name="photo" type="file" accept="image/*"></label>
        <label class="field"><span>Anything else we should know</span><textarea class="in" name="notes" rows="4" placeholder="${esc(t('comm_notes_ph'))}">${esc(prefill)}</textarea></label>
      </section>
      <p class="err" id="formErr" role="alert"></p>
    </form>
    <aside class="summary" id="summary" aria-label="Your commission"></aside>
  </div>`}`;
  if (!cats.length) return;

  const form = $('#commForm');
  form.addEventListener('click', onClick);
  form.addEventListener('input', (e) => { if (e.target.dataset.meas) S.meas[e.target.dataset.meas] = e.target.value; });
  form.addEventListener('change', (e) => { if (e.target.dataset.meas) { S.meas[e.target.dataset.meas] = e.target.value; } });
  form.addEventListener('submit', (e) => { e.preventDefault(); submit(); });
  drawDynamic(); drawSummary();
}

const stepHead = (n, key, id, hint = '') => `<div class="comm-step-head"><span class="num">${ROMAN[n - 1]}.</span>${E(key, 'h2', `id="${id}"`)}${hint}</div>`;
const plainHead = (n, label, id, hint = '') => `<div class="comm-step-head"><span class="num">${ROMAN[n - 1]}.</span><h2 id="${id}">${esc(label)}</h2>${hint ? `<span class="hint">${esc(hint)}</span>` : ''}</div>`;
const priceTxt = (c) => c.base_price == null ? t('comm_quote') : 'From ' + money(c.base_price);

function itemList() {
  const cats = activeCats();
  return store.sections.filter(s => s.visible).map(s => {
    const cs = cats.filter(c => c.section_id === s.id);
    if (!cs.length) return '';
    return `<p class="ey sec-label">${esc(s.name)}</p><div class="opts big" style="margin-bottom:28px">${cs.map(c => `
      <button type="button" class="opt item" data-cat="${c.id}" aria-pressed="${S.cat === c.id}">
        ${c.image_url ? `<img src="${esc(c.image_url)}" alt="" loading="lazy">` : `<span class="noimg">${esc(c.name)}</span>`}
        <span class="row"><span class="nm">${esc(c.name)}</span></span>
        <span class="p" style="padding:0 14px 14px;margin-top:-8px;text-align:left">${esc(priceTxt(c))}</span>
      </button>`).join('')}</div>`;
  }).join('');
}

function drawDynamic() {
  const cat = store.categories.find(c => c.id === S.cat);
  let n = 2; const parts = [];
  if (cat && cat.description) parts.push(`<p class="note" style="margin-top:-48px">${esc(cat.description)}</p>`);
  if (cat && cat.uses_textile) {
    const avail = store.textiles.filter(x => x.available);
    parts.push(`<section aria-labelledby="h-tex">${stepHead(n++, 'comm_step_textile', 'h-tex')}
      <div class="opts wide" style="margin-bottom:18px">
        <button type="button" class="opt text" data-source="own" aria-pressed="${S.source === 'own'}"><span class="sf" style="font-size:24px;font-weight:400">${esc(t('comm_own'))}</span><span class="c-muted" style="font-size:14px">${esc(t('comm_own_sub'))}</span></button>
        ${avail.length ? `<button type="button" class="opt text" data-source="archive" aria-pressed="${S.source === 'archive'}"><span class="sf" style="font-size:24px;font-weight:400">${esc(t('comm_archive'))}</span><span class="c-muted" style="font-size:14px">${esc(t('comm_archive_sub'))}</span></button>` : ''}
      </div>
      ${S.source === 'archive' ? `<div class="opts" style="grid-template-columns:repeat(auto-fill,minmax(110px,1fr))">${avail.map(x => `
        <button type="button" class="opt" data-textile="${x.id}" aria-pressed="${S.textile === x.id}" style="padding:0 0 8px"><img src="${esc(x.image_url)}" alt="" style="aspect-ratio:1;object-fit:cover"><span style="font-size:13px">${esc(x.name)}</span><span class="p">+${money(x.price)}</span></button>`).join('')}</div>`
        : `<p class="note pre">${esc(t('comm_own_note'))}</p>`}
    </section>`);
  }
  if (cat) for (const g of groupsFor(cat)) {
    const os = optsOf(g); if (!os.length) continue;
    const pictured = os.some(o => o.image_url);
    const sel = S.choices[g.id] || [];
    const hint = g.help || (g.multi ? 'Choose any.' : '');
    parts.push(`<section aria-labelledby="h-${g.id}">${plainHead(n++, g.name, 'h-' + g.id, hint)}
      <div class="${pictured ? 'opts' : 'pills'}" role="group" aria-label="${esc(g.name)}">${os.map(o => `
        <button type="button" class="opt${pictured ? '' : ' pill'}" data-group="${g.id}" data-opt="${o.id}" aria-pressed="${sel.includes(o.id)}">
          ${pictured ? (o.image_url ? `<img src="${esc(o.image_url)}" alt="" loading="lazy">` : '<span class="noimg" style="aspect-ratio:1;font-size:16px"></span>') : ''}
          <span style="font-size:15px">${esc(o.name)}</span>${pictured ? `<span class="p">${o.price ? '+' + money(o.price) : 'Included'}</span>` : (o.price ? ` <span class="c-muted" style="font-size:14px">+${money(o.price)}</span>` : '')}
        </button>`).join('')}</div></section>`);
  }
  const ms = cat && msetOf(cat);
  if (ms && (ms.fields || []).length) {
    parts.push(`<section aria-labelledby="h-meas">${stepHead(n++, 'comm_step_measure', 'h-meas')}
      <div style="display:flex;flex-wrap:wrap;gap:32px">
        <div style="flex:1 1 320px;display:flex;flex-direction:column;gap:18px">${ms.fields.map(f => measField(f)).join('')}</div>
        ${ms.intro ? `<div style="flex:1 1 240px"><p class="note pre" style="margin:0">${esc(ms.intro)}</p></div>` : ''}
      </div></section>`);
  }
  $('#dyn').innerHTML = parts.join('');
  $('#youNum').textContent = ROMAN[n - 1] + '.';
}

function measField(f) {
  const v = S.meas[f.key] ?? '';
  const lab = `${esc(f.label)}${f.unit ? ` (${esc(f.unit)})` : ''}${f.required ? '' : ' — optional'}`;
  if (f.type === 'select') return `<div class="field"><span>${lab}</span><div class="pills" role="group" aria-label="${esc(f.label)}" style="gap:8px">${(f.options || []).map(o =>
    `<button type="button" class="size" data-measpick="${esc(f.key)}" data-val="${esc(o)}" aria-pressed="${v === o}">${esc(o)}</button>`).join('')}</div></div>`;
  return `<label class="field"><span>${lab}</span><input class="in" data-meas="${esc(f.key)}" type="${f.type === 'number' ? 'number' : 'text'}" ${f.type === 'number' ? 'step="0.25" inputmode="decimal"' : ''} value="${esc(v)}">${f.help ? `<small class="c-muted">${esc(f.help)}</small>` : ''}</label>`;
}

function onClick(e) {
  if (document.body.classList.contains('editing')) return;
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.cat) { if (S.cat !== b.dataset.cat) { S.cat = b.dataset.cat; const c = store.categories.find(x => x.id === S.cat); S.choices = defaultsFor(c); if (!c.uses_textile) S.source = 'own'; } $('#itemList').innerHTML = itemList(); drawDynamic(); }
  else if (b.dataset.source) { S.source = b.dataset.source; drawDynamic(); }
  else if (b.dataset.textile) { S.textile = b.dataset.textile; drawDynamic(); }
  else if (b.dataset.opt) { pickOption(b.dataset.group, b.dataset.opt); drawDynamic(); }
  else if (b.dataset.measpick) { S.meas[b.dataset.measpick] = b.dataset.val; drawDynamic(); }
  else if (b.dataset.delivery) {
    S.delivery = b.dataset.delivery;
    $$('[data-delivery]').forEach(x => x.setAttribute('aria-pressed', x.dataset.delivery === S.delivery));
    $('#addrField').style.display = S.delivery === 'mail' ? '' : 'none';
  } else return;
  drawSummary();
}

function pickOption(gid, oid) {
  const g = store.option_groups.find(x => x.id === gid); const o = store.options.find(x => x.id === oid);
  let cur = S.choices[gid] || [];
  if (!g.multi) cur = (cur[0] === oid && !g.required) ? [] : [oid];
  else if (o.is_none) cur = [oid];
  else if (cur.includes(oid)) cur = cur.filter(x => x !== oid);
  else {
    cur = cur.filter(x => { const xo = store.options.find(y => y.id === x); return !(xo && (xo.is_none || (o.exclusive_tag && xo.exclusive_tag === o.exclusive_tag))); });
    cur.push(oid);
  }
  S.choices[gid] = cur;
}

function compute() {
  const cat = store.categories.find(c => c.id === S.cat);
  if (!cat) return { lines: [], total: null, cat };
  const lines = [{ k: cat.name, v: cat.base_price == null ? t('comm_quote') : money(cat.base_price) }];
  let total = cat.base_price == null ? null : Number(cat.base_price);
  let extras = 0;
  if (cat.uses_textile) {
    const tx = store.textiles.find(x => x.id === S.textile);
    if (S.source === 'archive') { lines.push({ k: 'Textile', v: tx ? `${tx.name} · ${money(tx.price)}` : 'Archive (choose one)' }); if (tx) extras += Number(tx.price); }
    else lines.push({ k: 'Textile', v: 'Your own' });
  }
  for (const g of groupsFor(cat)) {
    const chosen = (S.choices[g.id] || []).map(id => store.options.find(o => o.id === id)).filter(Boolean);
    if (!optsOf(g).length) continue;
    const sum = chosen.reduce((a, o) => a + Number(o.price || 0), 0); extras += sum;
    lines.push({ k: g.name, v: chosen.length ? chosen.map(o => o.name).join(', ') + (sum ? ' · ' + money(sum) : '') : '—' });
  }
  const ms = msetOf(cat);
  const size = ms && (ms.fields || []).find(f => f.type === 'select');
  if (size && S.meas[size.key]) lines.push({ k: size.label, v: S.meas[size.key] });
  return { lines, total: total == null ? null : total + extras, extras, cat };
}

function drawSummary() {
  const { lines, total, extras, cat } = compute();
  let img = cat && cat.image_url;
  if (S.source === 'archive' && S.textile) img = (store.textiles.find(x => x.id === S.textile) || {}).image_url || img;
  if (S.fromPiece && coverOf(S.fromPiece) && cat && S.fromPiece.category_id === cat.id && !(S.source === 'archive' && S.textile)) img = coverOf(S.fromPiece);
  $('#summary').innerHTML = `
    <span class="ey c-brass">Your commission</span>
    ${img ? `<img src="${esc(img)}" alt="">` : `<div class="noimg">${esc(cat ? cat.name : '')}</div>`}
    <ul>${lines.map(l => `<li><span>${esc(l.k)}</span><span>${esc(l.v)}</span></li>`).join('')}</ul>
    <div class="total"><span class="ey c-brass">Estimate</span>${total == null
      ? `<span class="sf" style="font-size:24px;text-align:right">${esc(t('comm_quote'))}${extras ? `<br><small style="font-size:15px;font-family:var(--sans);color:var(--cream-on-dark)">plus ${money(extras)} in options</small>` : ''}</span>`
      : `<span class="sf">${money(total)}</span>`}</div>
    <button type="submit" form="commForm" class="btn btn-light" id="submitBtn" style="min-height:56px">${esc(t('comm_submit'))}</button>
    <p class="pre" style="margin:0;font-size:13px;color:#C9C1B0">${esc(t('comm_fine'))}</p>`;
}

async function submit() {
  const form = $('#commForm'); const err = $('#formErr'); err.textContent = '';
  const fd = new FormData(form);
  const cat = store.categories.find(c => c.id === S.cat);
  const problems = [];
  if (!cat) problems.push('choose what you would like made');
  if (cat && cat.uses_textile && S.source === 'archive' && !S.textile) problems.push('pick a textile from the archive');
  if (cat) for (const g of groupsFor(cat)) if (g.required && optsOf(g).length && !(S.choices[g.id] || []).length) problems.push(`choose a ${g.name.toLowerCase()} option`);
  const ms = cat && msetOf(cat);
  if (ms) for (const f of ms.fields || []) if (f.required && !String(S.meas[f.key] ?? '').trim()) problems.push(`add ${f.label.toLowerCase()}`);
  const name = String(fd.get('name') || '').trim(), email = String(fd.get('email') || '').trim();
  if (!name) problems.push('add your name');
  if (!/^\S+@\S+\.\S+$/.test(email)) problems.push('add an email we can reply to');
  if (S.delivery === 'mail' && !String(fd.get('address') || '').trim()) problems.push('add a shipping address');
  if (problems.length) { err.textContent = 'Almost there: please ' + problems.join(', ') + '.'; err.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }

  const btn = $('#submitBtn'); btn.disabled = true; btn.textContent = 'Sending…';
  try {
    let inspiration_path = null;
    const file = fd.get('photo');
    if (file && file.size) inspiration_path = await db.uploadInspiration(await shrinkImage(file, db.mode === 'demo' ? 900 : 2000));
    const { lines, total } = compute();
    const measurements = {};
    if (ms) for (const f of ms.fields || []) if (S.meas[f.key]) measurements[f.label + (f.unit ? ` (${f.unit})` : '')] = S.meas[f.key];
    if (S.fromPiece) lines.unshift({ k: 'Started from', v: S.fromPiece.title });
    await db.insert('commissions', {
      status: 'new', name, email, phone: String(fd.get('phone') || '').trim() || null,
      delivery: S.delivery === 'mail' ? 'Ship' : 'Collect in person', address: S.delivery === 'mail' ? String(fd.get('address')).trim() : null,
      category_id: cat.id, summary: lines, measurements, notes: String(fd.get('notes') || '').trim() || null,
      inspiration_path, estimate: total,
    }, { returning: false });
    $('#main').innerHTML = `<section class="center-cta" style="min-height:60vh">
      <span class="ey c-cognac">${esc(t('comm_eyebrow'))}</span>
      <h1 class="h2">${esc(t('comm_thanks_title'))}</h1>
      <p class="pre c-muted" style="margin:0;max-width:560px;font-size:17px">${esc(t('comm_thanks_body'))}</p>
      <a class="btn btn-ghost" href="#/collection">Back to the collection</a></section>`;
    window.scrollTo(0, 0);
  } catch (e) {
    console.error(e); btn.disabled = false; btn.textContent = t('comm_submit');
    err.textContent = 'Something went wrong sending your commission: ' + e.message + '. Please try again.';
    toast('Could not send. Please try again.', 'error');
  }
}
