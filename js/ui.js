// Small helpers shared by every page.
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const money = (n) => '$' + Number(n || 0).toLocaleString('en-US', { maximumFractionDigits: 2 });
export const byOrder = (a, b) => (a.sort ?? 0) - (b.sort ?? 0) || String(a.name || a.title || '').localeCompare(String(b.name || b.title || ''));
export const slugify = (s) => String(s || '').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[’']/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'item';
export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

// A piece keeps its photos and films in one list ("images"). A film is any entry that ends in a video file type.
// The cover is always the first photo, never a film, so cards and order forms keep working with films in the list.
export const isVideo = (u) => /^data:video\//i.test(u || '') || /\.(mp4|m4v|mov|webm)(?:[?#]|$)/i.test(u || '');
export const stillsOf = (p) => ((p && p.images) || []).filter(u => !isVideo(u));
export const coverOf = (p) => stillsOf(p)[0] || '';
export const filmOf = (p) => ((p && p.images) || []).find(isVideo) || '';
export const calmMotion = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

// Shrinks a photo in the browser before upload, so phone pictures don't fill the storage.
export async function shrinkImage(file, maxSide = 2000, quality = 0.85) {
  let bmp;
  try { bmp = await createImageBitmap(file); }
  catch (e) { throw new Error(`Could not read “${file.name}”. If it is a HEIC photo, export it as JPEG first (on iPhone, Safari converts it for you).`); }
  const scale = Math.min(1, maxSide / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas');
  c.width = Math.round(bmp.width * scale); c.height = Math.round(bmp.height * scale);
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
  return await new Promise(res => c.toBlob(res, 'image/jpeg', quality));
}

let toastTimer;
export function toast(msg, kind = '') {
  let el = $('#toast');
  if (!el) { el = document.createElement('div'); el.id = 'toast'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
  el.textContent = msg; el.className = 'toast show ' + kind;
  clearTimeout(toastTimer); toastTimer = setTimeout(() => el.className = 'toast', kind === 'error' ? 6000 : 2600);
}

export const icon = {
  menu: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M3 7h18M3 12h18M3 17h18"/></svg>',
  close: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  up: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>',
  down: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>',
  upload: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M12 16V4M6 10l6-6 6 6M4 20h16"/></svg>',
};

// ---- How pieces are ordered ----
// "Finished" can be typed loosely: "March 2026", "Mar 2026", "2026-03", "3/2026", "Winter 2025", "2025".
const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
const SEASONS = { winter: 0, spring: 3, summer: 6, fall: 9, autumn: 9 };
export function madeTime(p) {
  const s = String(p.made_on || '').trim().toLowerCase();
  const y = s.match(/(?:19|20)\d{2}/);
  if (y) {
    let m = 0;
    const iso = s.match(/(?:19|20)\d{2}[\/\-.](\d{1,2})/);
    const us = s.match(/\b(\d{1,2})[\/\-.](?:\d{1,2}[\/\-.])?(?:19|20)\d{2}/);
    const name = MONTHS.findIndex(n => s.includes(n));
    const season = Object.keys(SEASONS).find(k => s.includes(k));
    if (iso) m = +iso[1] - 1; else if (name >= 0) m = name; else if (us) m = +us[1] - 1; else if (season) m = SEASONS[season];
    return Date.UTC(+y[0], Math.min(Math.max(m, 0), 11), 15);
  }
  const t = Date.parse(p.created_at || '');
  return isNaN(t) ? 0 : t;
}
// Showroom order: most photos first, then most recently made, then most recently posted.
export function showroomSort(list) {
  return [...list].sort((a, b) =>
    (b.images || []).length - (a.images || []).length ||
    madeTime(b) - madeTime(a) ||
    String(b.created_at || '').localeCompare(String(a.created_at || '')));
}
