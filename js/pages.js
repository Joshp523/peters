// Public pages: Home, Collection, Piece, The House.
import { store, t, E, IMG, catOf, sectionOf, published } from './app.js';
import { esc, isVideo, coverOf, filmOf, calmMotion } from './ui.js';

const cover = coverOf;   // the first photo; a film is never the cover
const NO_PHOTO = (label) => `<div class="noimg">${esc(label)}</div>`;

export function pieceCard(p) {
  const c = catOf(p);
  return `<a class="card" href="#/piece/${esc(p.slug)}">
    <div class="card-img">${cardMedia(p)}
      ${p.commissionable ? '<span class="ey card-tag">Commission one like it</span>' : ''}</div>
    <span class="ey c-muted" style="font-size:11px">${esc(c ? c.name : '')}</span>
    <span class="card-title">${esc(p.title)}</span>
    ${p.textile ? `<span class="card-sub">${esc(p.textile)}</span>` : ''}
  </a>`;
}

// A card shows the cover photo. If the piece has a film, the film plays silently over it while the card is on screen.
function cardMedia(p) {
  const img = cover(p), film = filmOf(p);
  const still = img ? `<img src="${esc(img)}" alt="${esc(p.title)}" loading="lazy">` : (film ? '' : NO_PHOTO(p.title));
  if (!film) return still;
  return `${still}<video class="card-film" muted loop playsinline preload="${img ? 'none' : 'metadata'}" ${img ? `poster="${esc(img)}"` : ''} data-src="${esc(film)}" aria-hidden="true"></video>
    <span class="film-badge ey" aria-label="Has a film"><svg width="9" height="10" viewBox="0 0 9 10" aria-hidden="true"><path d="M0 0l9 5-9 5z" fill="currentColor"/></svg>Film</span>`;
}

export function home() {
  const pubs = published();
  const featured = pubs.filter(p => p.featured);
  const recent = (featured.length ? featured : pubs).slice(0, 4);
  const focus = pubs.find(p => p.slug === store.settings.focus_piece) || featured[0] || pubs[0];
  const fc = focus && catOf(focus);
  const secs = store.sections.filter(s => s.visible);
  const secImage = (s) => {
    const cats = store.categories.filter(c => c.section_id === s.id);
    const p = pubs.find(p => cats.some(c => c.id === p.category_id) && cover(p));
    return p ? cover(p) : (cats.find(c => c.image_url) || {}).image_url;
  };
  const textiles = store.textiles.filter(x => x.available).slice(0, 5);

  return `
  <section class="split band-dark">
    <div class="split-text">
      ${E('hero_eyebrow', 'span', 'class="ey c-brass"')}
      <h1 class="h1">${E('hero_title')}<br><em>${E('hero_title_em')}</em></h1>
      ${E('hero_body', 'p', 'class="hero-body pre"')}
      <div class="btn-row"><a class="btn btn-light" href="#/collection">${E('hero_btn1')}</a><a class="btn btn-ghost-dark" href="#/commission">${E('hero_btn2')}</a></div>
    </div>
    ${IMG('hero_image', t('hero_caption') || 'Featured piece', 'class="hero-img"')}
  </section>

  ${recent.length ? `<section class="wrap sec">
    <div class="sec-head"><div>${E('recent_eyebrow', 'span', 'class="ey c-cognac"')}${E('recent_title', 'h2', 'class="h2" style="margin-top:12px"')}</div>
      <a class="ey ulink" href="#/collection">${E('recent_link')}</a></div>
    <div class="grid-cards">${recent.map(pieceCard).join('')}</div>
  </section>` : ''}

  ${focus ? `<section class="split band-paper">
    <div class="focus-img">${cover(focus) ? `<img src="${esc(cover(focus))}" alt="${esc(focus.title)}">` : NO_PHOTO(focus.title)}</div>
    <div class="split-text">
      ${E('focus_eyebrow', 'span', 'class="ey c-cognac"')}
      <h2 class="h2" style="font-size:clamp(38px,4.4vw,56px)">${esc(focus.title)}</h2>
      ${focus.lead ? `<p class="lead-it">${esc(focus.lead)}</p>` : ''}
      <dl class="dl">${[['Item', fc && fc.name], ['Textile', focus.textile], ...(focus.details || []).slice(0, 3).map(d => [d.label, d.value])]
        .filter(([, v]) => v).map(([l, v]) => `<dt class="ey">${esc(l)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>
      <a class="ey ulink" style="align-self:flex-start;margin-top:8px" href="#/piece/${esc(focus.slug)}">${E('focus_link')}</a>
    </div>
  </section>` : ''}

  ${secs.length ? `<section class="wrap sec">
    <div class="sec-head"><div>${E('sections_eyebrow', 'span', 'class="ey c-cognac"')}${E('sections_title', 'h2', 'class="h2" style="margin-top:12px"')}</div></div>
    <div class="section-tiles">${secs.map(s => { const img = secImage(s); return `
      <a class="section-tile" href="#/collection/${esc(s.slug)}" style="padding:0;overflow:hidden">
        ${img ? `<img src="${esc(img)}" alt="" style="width:100%;aspect-ratio:4/3;object-fit:cover">` : `<div class="noimg" style="aspect-ratio:4/3">${esc(s.name)}</div>`}
        <div style="padding:18px 22px 24px;display:flex;flex-direction:column;gap:6px"><span class="sf" style="font-size:30px;line-height:1.1">${esc(s.name)}</span>
        ${s.intro ? `<span class="c-muted" style="font-size:14px">${esc(s.intro)}</span>` : ''}</div></a>`; }).join('')}</div>
  </section>` : ''}

  <section class="band-dark sec"><div class="wrap">
    <div class="sec-head" style="gap:24px 80px">
      <div style="flex:1 1 420px">${E('archive_eyebrow', 'span', 'class="ey c-brass"')}${E('archive_title', 'h2', 'class="h2" style="margin-top:12px"')}</div>
      ${E('archive_body', 'p', 'class="pre" style="flex:1 1 380px;margin:0;color:var(--cream-on-dark);font-weight:300;font-size:17px"')}
    </div>
    ${textiles.length ? `<div class="swatches">${textiles.map(x => `<figure><img src="${esc(x.image_url)}" alt="${esc(x.name)}" loading="lazy"><figcaption class="ey">${esc(x.name)}</figcaption></figure>`).join('')}</div>` : ''}
  </div></section>

  <section class="wrap sec">
    <div style="text-align:center;margin-bottom:60px">${E('craft_eyebrow', 'span', 'class="ey c-cognac"')}${E('craft_title', 'h2', 'class="h2" style="margin-top:12px"')}</div>
    <div class="cols3">${[1, 2, 3].map((n, i) => `<div class="step"><span class="step-num">${['I.', 'II.', 'III.'][i]}</span>${E(`craft_${n}_title`, 'h3', 'class="h3"')}${E(`craft_${n}_body`, 'p', 'class="pre c-muted" style="margin:0"')}</div>`).join('')}</div>
  </section>

  <section class="band-paper sec"><div class="wrap">
    ${E('worn_eyebrow', 'span', 'class="ey c-cognac"')}${E('worn_title', 'h2', 'class="h2" style="margin:12px 0 44px"')}
    <div class="photos3">${[1, 2, 3].map(n => IMG(`worn_${n}`, 'A Peters piece being worn')).join('')}</div>
  </div></section>

  <section class="center-cta">
    ${E('cta_eyebrow', 'span', 'class="ey c-cognac"')}${E('cta_title', 'h2', 'class="h2"')}
    ${E('cta_body', 'p', 'class="pre c-muted" style="margin:0;max-width:560px;font-size:17px"')}
    <a class="btn btn-dark" href="#/commission">${E('cta_btn')}</a>
  </section>`;
}

export function collection(route) {
  const secSlug = route.parts[1] || '';
  const catSlug = route.q.get('c') || '';
  const sec = store.sections.find(s => s.slug === secSlug);
  const secs = store.sections.filter(s => s.visible);
  const secCats = sec ? store.categories.filter(c => c.section_id === sec.id && c.active) : [];
  let list = published();
  if (sec) list = list.filter(p => secCats.some(c => c.id === p.category_id));
  const cat = secCats.find(c => c.slug === catSlug);
  if (cat) list = list.filter(p => p.category_id === cat.id);
  const firstCat = cat || secCats[0];

  return `
  <section class="wrap" style="padding-top:88px;padding-bottom:40px;display:flex;flex-wrap:wrap;gap:24px 80px;align-items:flex-end">
    <div style="flex:1 1 520px">${E('coll_eyebrow', 'span', 'class="ey c-cognac"')}
      ${sec ? `<h1 class="h1" style="margin-top:12px">${esc(sec.name)}</h1>` : E('coll_title', 'h1', 'class="h1" style="margin-top:12px"')}</div>
    ${sec ? `<p style="flex:1 1 360px;margin:0;color:var(--muted);font-size:17px">${esc(sec.intro || '')}</p>` : E('coll_body', 'p', 'class="pre" style="flex:1 1 360px;margin:0;color:var(--muted);font-size:17px"')}
  </section>
  <div class="wrap">
    <div class="filters">
      <nav class="chips" aria-label="Sections">
        <a class="chip${!sec ? ' on' : ''}" href="#/collection" ${!sec ? 'aria-current="page"' : ''}>All</a>
        ${secs.map(s => `<a class="chip${sec && sec.id === s.id ? ' on' : ''}" href="#/collection/${esc(s.slug)}" ${sec && sec.id === s.id ? 'aria-current="page"' : ''}>${esc(s.name)}</a>`).join('')}
      </nav>
      <span class="c-muted" style="font-size:14px">${list.length} ${list.length === 1 ? 'piece' : 'pieces'}</span>
    </div>
    ${secCats.length > 1 ? `<nav class="chips subchips" aria-label="Item types" style="padding-top:12px">
      <a class="chip${!cat ? ' on' : ''}" href="#/collection/${esc(sec.slug)}">Everything</a>
      ${secCats.map(c => `<a class="chip${cat && cat.id === c.id ? ' on' : ''}" href="#/collection/${esc(sec.slug)}?c=${esc(c.slug)}">${esc(c.name)}</a>`).join('')}</nav>` : ''}
  </div>
  <section class="wrap" style="padding-top:44px;padding-bottom:120px">
    ${list.length ? `<div class="grid-cards">${list.map(pieceCard).join('')}</div>`
      : `<div class="empty"><p class="lead-it" style="margin:0 auto 24px;max-width:560px">${esc(t('coll_empty'))}</p>
         <a class="btn btn-dark" href="#/commission${firstCat ? '?item=' + esc(firstCat.slug) : ''}">Commission ${firstCat ? esc(firstCat.name.toLowerCase()) : 'a piece'}</a></div>`}
  </section>`;
}

export function piece(route) {
  const p = store.pieces.find(x => x.slug === route.parts[1] && (x.published || store.owner));
  if (!p) return notFound();
  const c = catOf(p); const s = sectionOf(c);
  const imgs = p.images || [];
  const hasFilm = imgs.some(isVideo);
  const idx = Math.min(parseInt(route.q.get('i') || '0', 10) || 0, Math.max(imgs.length - 1, 0));
  const pubs = published().filter(x => x.id !== p.id);
  const sameSec = pubs.filter(x => { const xc = catOf(x); return s && xc && xc.section_id === s.id; });
  const related = [...sameSec, ...pubs.filter(x => !sameSec.includes(x))].slice(0, 4);
  const details = [['Item', c && c.name], ['Textile', p.textile], ...(p.details || []).map(d => [d.label, d.value]), ['Made', p.made_on]].filter(([, v]) => v);
  const commHref = `#/commission?${c ? 'item=' + encodeURIComponent(c.slug) + '&' : ''}from=${encodeURIComponent(p.slug)}`;

  return `
  <div class="wrap crumbs"><a href="#/collection">Collection</a>${s ? ` <span aria-hidden="true">/</span> <a href="#/collection/${esc(s.slug)}">${esc(s.name)}</a>` : ''} <span aria-hidden="true">/</span> ${esc(p.title)}</div>
  ${!p.published ? '<div class="wrap"><p class="demo-flag" style="margin-top:16px">Draft: only you can see this piece.</p></div>' : ''}
  <section class="wrap piece-top">
    <div class="gallery${hasFilm ? ' tall' : ''}" id="gallery" data-slug="${esc(p.slug)}" data-title="${esc(p.title)}" data-i="${idx}">
      <div class="gallery-main"><div class="gal-stage" id="galStage">${imgs[idx] ? galleryMedia(p, idx) : NO_PHOTO(p.title)}</div>
        ${imgs.length > 1 ? `<button type="button" class="gal-arrow prev" data-step="-1" aria-label="Previous photo"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg></button>
        <button type="button" class="gal-arrow next" data-step="1" aria-label="Next photo"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg></button>
        <span class="gal-count" id="galleryCount" aria-live="polite">${idx + 1} / ${imgs.length}</span>` : ''}</div>
      ${imgs.length > 1 ? `<div class="thumbs">${imgs.map((u, i) => `<a href="#/piece/${esc(p.slug)}?i=${i}&keep=1" data-i="${i}" aria-label="${isVideo(u) ? 'Film' : 'Photo ' + (i + 1)}" class="${i === idx ? 'on' : ''}" ${i === idx ? 'aria-current="true"' : ''}>${thumbMedia(p, u)}</a>`).join('')}</div>` : ''}
    </div>
    <div class="piece-info">
      <span class="ey c-cognac">${esc(c ? c.name : '')} · One of one</span>
      <h1 class="h1" style="font-size:clamp(40px,5vw,60px)">${esc(p.title)}</h1>
      ${p.lead ? `<p class="lead-it">${esc(p.lead)}</p>` : ''}
      ${details.length ? `<dl class="dl" style="border-top:1px solid var(--line);padding-top:22px">${details.map(([l, v]) => `<dt class="ey">${esc(l)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>` : ''}
      ${p.commissionable ? `<a class="btn btn-dark" href="${commHref}">${E('piece_cta')}</a>` : ''}
      <a class="btn btn-ghost" href="${commHref}&ask=1">${E('piece_ask')}</a>
      ${E('piece_note', 'p', 'class="pre c-muted" style="margin:0;font-size:13px"')}
    </div>
  </section>

  ${(p.story_textile || p.quote) ? `<section class="band-dark sec"><div class="wrap"><div class="chapter" style="margin:0 auto">
    <div>${E('piece_ch1', 'span', 'class="ey c-brass"')}${E('piece_ch1_title', 'h2', 'class="h2" style="margin:14px 0 22px"')}
      ${p.story_textile ? `<p class="pre" style="margin:0;color:var(--cream-on-dark);font-weight:300;font-size:17px">${esc(p.story_textile)}</p>` : ''}</div>
    ${p.quote ? `<blockquote class="quote">“${esc(p.quote.replace(/^[“"]|[”"]$/g, ''))}”</blockquote>` : '<div></div>'}
  </div></div></section>` : ''}

  ${p.story_technique ? `<section class="wrap sec">
    ${E('piece_ch2', 'span', 'class="ey c-cognac"')}${E('piece_ch2_title', 'h2', 'class="h2" style="margin:14px 0 26px"')}
    <p class="pre" style="margin:0;max-width:760px;font-size:18px;color:var(--soft)">${esc(p.story_technique)}</p>
  </section>` : ''}

  ${related.length ? `<section class="band-paper sec" style="padding-top:90px;padding-bottom:90px"><div class="wrap">
    <div class="sec-head" style="margin-bottom:36px">${E('piece_more', 'h2', 'class="h2" style="font-size:44px"')}<a class="ey ulink" href="#/collection">View the collection</a></div>
    <div class="grid-cards">${related.map(pieceCard).join('')}</div>
  </div></section>` : ''}

  <section class="center-cta">${E('piece_bottom', 'h2', 'class="h2"')}<a class="btn btn-dark" href="#/commission">${E('cta_btn')}</a></section>`;
}

export function house() {
  return `
  <section class="house-intro">
    ${E('house_eyebrow', 'span', 'class="ey c-cognac"')}${E('house_title', 'h1', 'class="h1"')}
    ${E('house_lead', 'p', 'class="lead-it pre" style="margin:0 auto;max-width:760px;font-size:clamp(22px,2.4vw,28px)"')}
  </section>
  <section class="wrap" style="padding-bottom:120px;display:flex;flex-wrap:wrap;gap:64px;align-items:center">
    ${IMG('house_image', 'The maker', 'style="flex:1 1 440px;min-width:0"', 'style="width:100%;aspect-ratio:4/5;object-fit:cover"')}
    <div class="stack" style="flex:1 1 440px;min-width:0">
      ${E('house_maker_eyebrow', 'span', 'class="ey c-cognac"')}${E('house_maker_title', 'h2', 'class="h2"')}
      ${E('house_maker_body', 'p', 'class="pre" style="margin:0;font-size:17px;color:var(--soft)"')}
    </div>
  </section>
  <section class="band-dark sec"><div class="wrap values">
    ${[1, 2, 3].map(n => `<div class="value">${E(`house_v${n}_label`, 'span', 'class="ey c-brass"')}${E(`house_v${n}`, 'p')}</div>`).join('')}
  </div></section>
  <section class="wrap sec"><div class="photos3">${[1, 2, 3].map(n => IMG(`house_g${n}`, 'From the workroom', '', 'style="aspect-ratio:3/4"')).join('')}</div></section>
  <section class="center-cta" style="padding-top:20px">${E('house_cta', 'h2', 'class="h2"')}<a class="btn btn-dark" href="#/commission">${E('cta_btn')}</a></section>`;
}

export function notFound() {
  return `<section class="center-cta"><h1 class="h2">This page has gone missing.</h1><a class="btn btn-dark" href="#/">Back to the showroom</a></section>`;
}

// ---- Piece gallery: arrows beside the big photo, and the keyboard's left/right keys ----
// A film plays on its own, silently and on a loop (phones only allow that when the sound is off); a button turns the sound on.
function galleryMedia(p, i) {
  const imgs = p.images || [], u = imgs[i];
  if (!isVideo(u)) return `<img id="galleryImg" src="${esc(u)}" alt="${esc(p.title)}, photo ${i + 1} of ${imgs.length}">`;
  const poster = cover(p), calm = calmMotion();
  return `<video id="galleryFilm" class="gal-film" src="${esc(u)}" ${poster ? `poster="${esc(poster)}"` : ''} muted loop playsinline preload="auto" ${calm ? 'controls' : 'autoplay'} aria-label="${esc(p.title)}, film"></video>
    ${calm ? '' : `<button type="button" class="gal-sound" id="galSound" aria-pressed="false" aria-label="Turn sound on">${SOUND_OFF}<span>Sound</span></button>`}`;
}
const SOUND_OFF = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M17 9l5 6M22 9l-5 6"/></svg>';
const SOUND_ON = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M17 8.5a5 5 0 0 1 0 7M19.5 6a8.5 8.5 0 0 1 0 12"/></svg>';
function thumbMedia(p, u) {
  if (!isVideo(u)) return `<img src="${esc(u)}" alt="">`;
  const poster = cover(p);
  return `${poster ? `<img src="${esc(poster)}" alt="">` : `<video src="${esc(u)}" muted playsinline preload="metadata"></video>`}<span class="thumb-play" aria-hidden="true"><svg width="12" height="14" viewBox="0 0 9 10"><path d="M0 0l9 5-9 5z" fill="currentColor"/></svg></span>`;
}
function galleryImages() {
  const g = document.getElementById('gallery'); if (!g) return null;
  const p = store.pieces.find(x => x.slug === g.dataset.slug);
  return p && p.images && p.images.length > 1 ? { g, imgs: p.images } : null;
}
export function galleryStep(step) {
  const s = galleryImages(); if (!s) return;
  const { g, imgs } = s;
  const i = (((+g.dataset.i || 0) + step) % imgs.length + imgs.length) % imgs.length;
  g.dataset.i = i;
  const p = store.pieces.find(x => x.slug === g.dataset.slug);
  const stage = document.getElementById('galStage'); if (stage && p) stage.innerHTML = galleryMedia(p, i);
  const c = document.getElementById('galleryCount'); if (c) c.textContent = `${i + 1} / ${imgs.length}`;
  g.querySelectorAll('.thumbs a').forEach(a => { const on = +a.dataset.i === i; a.classList.toggle('on', on); if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
  history.replaceState(null, '', `#/piece/${encodeURIComponent(g.dataset.slug)}?i=${i}&keep=1`);   // keeps the photo on reload, without filling the Back button
  [imgs[(i + 1) % imgs.length], imgs[(i - 1 + imgs.length) % imgs.length]].filter(u => !isVideo(u)).forEach(u => { const pre = new Image(); pre.src = u; });
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('.gal-arrow'); if (!b || document.body.classList.contains('editing')) return;
  e.preventDefault(); galleryStep(+b.dataset.step);
});
document.addEventListener('keydown', (e) => {
  if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
  if (e.altKey || e.ctrlKey || e.metaKey || document.body.classList.contains('editing')) return;
  const t = e.target; if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
  if (!galleryImages()) return;
  e.preventDefault(); galleryStep(e.key === 'ArrowRight' ? 1 : -1);
});

// Sound button, and a tap on the film pauses or resumes it.
document.addEventListener('click', (e) => {
  const film = document.getElementById('galleryFilm'); if (!film) return;
  const b = e.target.closest('#galSound');
  if (b) {
    e.preventDefault();
    film.muted = !film.muted; if (film.paused) film.play().catch(() => {});
    b.setAttribute('aria-pressed', String(!film.muted)); b.setAttribute('aria-label', film.muted ? 'Turn sound on' : 'Turn sound off');
    b.innerHTML = (film.muted ? SOUND_OFF : SOUND_ON) + '<span>Sound</span>';
    return;
  }
  if (e.target === film && !film.controls) { if (film.paused) film.play().catch(() => {}); else film.pause(); }
});
// A landscape film gets the ordinary photo frame instead of the tall one.
document.addEventListener('loadedmetadata', (e) => {
  const v = e.target; if (v.id !== 'galleryFilm') return;
  const g = document.getElementById('gallery'); if (g && v.videoWidth > v.videoHeight) g.classList.remove('tall');
}, true);

// Films on cards load and play only while they are on screen, so the collection stays light on a phone.
let filmWatch;
document.addEventListener('peters:rendered', () => {
  if (filmWatch) filmWatch.disconnect();
  const films = [...document.querySelectorAll('video.card-film')];
  if (!films.length || calmMotion() || !('IntersectionObserver' in window)) return;
  filmWatch = new IntersectionObserver((entries) => entries.forEach(({ target: v, isIntersecting }) => {
    if (isIntersecting) {
      if (!v.src) v.src = v.dataset.src;
      v.play().then(() => v.classList.add('on')).catch(() => {});
    } else if (!v.paused) v.pause();
  }), { threshold: 0.35 });
  films.forEach(v => filmWatch.observe(v));
});
