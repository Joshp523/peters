// Data layer: one small API, two backends.
//   live — Supabase (when js/config.js is filled in)
//   demo — sample data kept in this browser's localStorage
import { SUPABASE_URL, SUPABASE_ANON_KEY } from './config.js';
import { DEMO } from './demo-data.js';

const DEMO_KEY = 'peters-demo-v1';
const uuid = () => (crypto.randomUUID ? crypto.randomUUID() : 'id-' + Date.now() + '-' + Math.random().toString(16).slice(2));

function demoBackend() {
  const load = () => {
    try { const s = localStorage.getItem(DEMO_KEY); if (s) return JSON.parse(s); } catch (e) { /* fall through */ }
    return JSON.parse(JSON.stringify(DEMO));
  };
  let data = load();
  const save = () => {
    try { localStorage.setItem(DEMO_KEY, JSON.stringify(data)); }
    catch (e) { throw new Error('This browser is out of room for demo photos. Connect Supabase to store real photos.'); }
  };
  let signedIn = sessionStorage.getItem('peters-demo-owner') === '1';
  return {
    mode: 'demo',
    async all(t) { return JSON.parse(JSON.stringify(data[t] || [])); },
    async insert(t, row) { const r = { id: uuid(), created_at: new Date().toISOString(), ...row }; (data[t] ||= []).push(r); save(); return r; },
    async update(t, id, patch) { const r = (data[t] || []).find(x => x.id === id); if (!r) throw new Error('Not found'); Object.assign(r, patch); save(); return r; },
    async remove(t, id) { data[t] = (data[t] || []).filter(x => x.id !== id); save(); },
    async saveSettings(content) { data.settings = [{ id: 1, content }]; save(); },
    async upload(blob) {
      const url = await new Promise((res, rej) => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.onerror = rej; fr.readAsDataURL(blob); });
      return { url, path: url };
    },
    async uploadInspiration(blob) { return (await this.upload(blob)).path; },
    async inspirationUrl(path) { return path; },
    async session() { return signedIn ? { email: 'demo@owner' } : null; },
    async isOwner() { return signedIn; },
    async signIn() { signedIn = true; sessionStorage.setItem('peters-demo-owner', '1'); return true; },
    async signOut() { signedIn = false; sessionStorage.removeItem('peters-demo-owner'); },
    async resetDemo() { localStorage.removeItem(DEMO_KEY); data = load(); },
  };
}

async function liveBackend() {
  const { createClient } = await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm');
  const sb = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  const check = ({ data, error }) => { if (error) throw new Error(error.message); return data; };
  return {
    mode: 'live',
    sb,
    async all(t) { return check(await sb.from(t).select('*')); },
    async insert(t, row, { returning = true } = {}) {
      if (!returning) { check(await sb.from(t).insert(row)); return row; }
      return check(await sb.from(t).insert(row).select().single());
    },
    async update(t, id, patch) { return check(await sb.from(t).update(patch).eq('id', id).select().single()); },
    async remove(t, id) { check(await sb.from(t).delete().eq('id', id)); },
    async saveSettings(content) { check(await sb.from('settings').upsert({ id: 1, content, updated_at: new Date().toISOString() })); },
    async upload(blob, folder = 'photos') {
      const ext = ({ 'video/mp4': 'mp4', 'video/webm': 'webm', 'video/quicktime': 'mov' })[blob.type] || 'jpg';   // films keep a video ending, so the site knows to play them
      const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
      check(await sb.storage.from('media').upload(path, blob, { contentType: blob.type || 'image/jpeg', upsert: false }));
      return { url: sb.storage.from('media').getPublicUrl(path).data.publicUrl, path };
    },
    async uploadInspiration(blob) {
      const path = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}.jpg`;
      check(await sb.storage.from('inspiration').upload(path, blob, { contentType: 'image/jpeg' }));
      return path;
    },
    async inspirationUrl(path) { const d = check(await sb.storage.from('inspiration').createSignedUrl(path, 3600)); return d.signedUrl; },
    async session() { const { data } = await sb.auth.getSession(); return data.session ? { email: data.session.user.email } : null; },
    async isOwner() {
      const { data } = await sb.auth.getSession(); if (!data.session) return false;
      const { data: rows } = await sb.from('owners').select('user_id').eq('user_id', data.session.user.id);
      return !!(rows && rows.length);
    },
    async signIn(email, password) { check(await sb.auth.signInWithPassword({ email, password })); return true; },
    async signOut() { await sb.auth.signOut(); },
  };
}

export const db = (SUPABASE_URL && SUPABASE_ANON_KEY) ? await liveBackend() : demoBackend();
