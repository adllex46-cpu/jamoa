'use strict';
// Sahifa va service worker birga ishlatadigan kichik xotira (IndexedDB) va server manzili.
self.SERVER = 'https://script.google.com/macros/s/AKfycbx6hbJR5lKf4N-7wCMyOgknDHDq_TLfX9CWka49Hlwk6-jo9jYYm9UNxToGPqHTm-hv/exec';
self.ombor = (() => {
  let db;
  const och = () => db || (db = new Promise((ok, xato) => {
    const r = indexedDB.open('jamoa', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('kv');
    r.onsuccess = () => ok(r.result);
    r.onerror = () => xato(r.error);
  }));
  const ish = async (rejim, f) => {
    const t = (await och()).transaction('kv', rejim), r = f(t.objectStore('kv'));
    return new Promise((ok, xato) => { t.oncomplete = () => ok(r.result); t.onerror = () => xato(t.error); });
  };
  return { ol: (k) => ish('readonly', (s) => s.get(k)), qoy: (k, v) => ish('readwrite', (s) => s.put(v, k)), och: (k) => ish('readwrite', (s) => s.delete(k)) };
})();
self.sorov = async (amal, b = {}) => {
  const token = await ombor.ol('token');
  const r = await fetch(SERVER, { method: 'POST', body: JSON.stringify({ ...b, amal, token }) });
  if (!r.ok) throw new Error('Server javob bermadi. Qayta urinib ko\'ring.');
  const j = await r.json();
  if (!j.ok) throw Object.assign(new Error(j.xato), { kirish: j.xato === 'KIRISH' });
  if (j.d) j.r._d = j.d;
  return j.r;
};
