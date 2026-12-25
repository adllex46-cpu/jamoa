/**
 * JAMOA serveri. ADL LEX Google hisobida ishlaydi.
 * Baza: Drive'dagi "JAMOA" papkasi ichidagi "JAMOA baza" jadvali. Fayllar: shu papkadagi "Fayllar".
 * Bir marta "ornatish" funksiyasi ishga tushiriladi.
 */
const JADVAL = {
  Xodimlar: ['id', 'ism', 'familiya', 'email', 'telefon', 'lavozim', 'rol', 'faol', 'yaratilgan', 'yonalish', 'rahbar'],
  Vazifalar: ['id', 'nom', 'tavsif', 'kategoriya', 'muhimlik', 'holat', 'masullar', 'boshlanish', 'muddat', 'jarayon',
    'rahbar_izohi', 'qaytarish_sababi', 'yaratgan', 'yaratilgan', 'topshirilgan', 'tasdiqlangan', 'yonalish', 'bajarganlar', 'eslatma'],
  Izohlar: ['id', 'vazifa', 'muallif', 'matn', 'yaratilgan', 'javob'],
  Fayllar: ['id', 'vazifa', 'yuklagan', 'nom', 'hajm', 'turi', 'drive_id', 'yaratilgan'],
  Bildirishnomalar: ['id', 'kimga', 'vazifa', 'tur', 'sarlavha', 'matn', 'yaratilgan', 'oqilgan'],
  Tarix: ['id', 'kim', 'vazifa', 'amal', 'tafsilot', 'yaratilgan'],
  Sudlar: ['id', 'nom', 'raqam', 'sud', 'sudya', 'davogar', 'javobgar', 'taraf', 'tur', 'kim', 'izoh', 'holat', 'ariza', 'tayyor', 'qaror', 'kuch', 'apel', 'apelq', 'kass', 'kassq', 'taft', 'taftq', 'ijro', 'yaratgan', 'yaratilgan', 'eslatma'],
  Majlislar: ['id', 'ish', 'vaqt', 'xona', 'izoh', 'instansiya', 'natija', 'sabab', 'keyingi', 'yozgan', 'yaratgan', 'yaratilgan', 'eslatma'],
};
const BELGI = { Xodimlar: 'X', Vazifalar: 'V', Izohlar: 'I', Fayllar: 'F', Bildirishnomalar: 'B', Tarix: 'T', Sudlar: 'S', Majlislar: 'M' };
const SESSIYA_KUN = 90;
const FAYL_MB = 10;
const SAYT = 'https://adllex46-cpu.github.io/jamoa/';
const PUSH_MANZIL = /^https:\/\/(fcm\.googleapis\.com|[a-z0-9-]+\.push\.services\.mozilla\.com|updates\.push\.services\.mozilla\.com|[a-z0-9.-]+\.notify\.windows\.com|web\.push\.apple\.com|[a-z0-9-]+\.push\.apple\.com)\//;

const xossa_ = () => PropertiesService.getScriptProperties();
const kesh_ = () => CacheService.getScriptCache();
const hozir_ = () => new Date().toISOString();
const Xato = class extends Error {};

/* ---------- O'rnatish ---------- */
function ornatish() {
  const p = xossa_();
  const eski = p.getProperty('PAPKA');
  let papka = null;
  if (eski) { try { papka = DriveApp.getFolderById(eski); if (papka.isTrashed()) papka = null; } catch (e) { papka = null; } }
  if (!papka) papka = DriveApp.createFolder('JAMOA');
  if (papka.getName() !== 'JAMOA') papka.setName('JAMOA');
  p.setProperty('PAPKA', papka.getId());
  if (!p.getProperty('BAZA')) {
    const k = SpreadsheetApp.create('JAMOA baza');
    DriveApp.getFileById(k.getId()).moveTo(papka);
    p.setProperty('BAZA', k.getId());
  }
  if (!p.getProperty('FAYLLAR')) p.setProperty('FAYLLAR', papka.createFolder('Fayllar').getId());
  if (!p.getProperty('ARXIV')) p.setProperty('ARXIV', papka.createFolder('Zaxira nusxalar').getId());
  const kitob = SpreadsheetApp.openById(p.getProperty('BAZA'));
  Object.keys(JADVAL).forEach((n) => {
    if (kitob.getSheetByName(n)) return;
    const s = kitob.insertSheet(n);
    s.getRange(1, 1, 1, JADVAL[n].length).setValues([JADVAL[n]]).setFontWeight('bold').setBackground('#2457d6').setFontColor('#ffffff');
    s.setFrozenRows(1);
  });
  kitob.getSheets().forEach((s) => { if (!JADVAL[s.getName()] && s.getLastRow() === 0) kitob.deleteSheet(s); });
  const egasi = Session.getEffectiveUser().getEmail().toLowerCase();
  if (!oqi_('Xodimlar').some((x) => x.email === egasi)) {
    qosh_('Xodimlar', { ism: 'ADL', familiya: 'LEX', email: egasi, telefon: '', lavozim: 'Jamoa rahbari', rol: 'ADMIN', faol: 'ha', yaratilgan: hozir_() });
  }
  if (!p.getProperty('VAPID_D')) {
    const k = vapidKalit_();
    p.setProperties({ VAPID_D: k.d, VAPID_PUB: k.pub, VAPID_EMAIL: egasi });
  }
  p.deleteProperty('KALIT');
  ScriptApp.getProjectTriggers().forEach((t) => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('kunlik').timeBased().everyDays(1).atHour(21).inTimezone('Asia/Tashkent').create();
  ScriptApp.newTrigger('ertalab').timeBased().everyDays(1).atHour(8).nearMinute(30).inTimezone('Asia/Tashkent').create();
  ScriptApp.newTrigger('soatlik').timeBased().everyHours(1).create();
  kesh_().remove('XODIMLAR');
  MailApp.getRemainingDailyQuota();
  console.log('Tayyor. Papka: ' + papka.getUrl());
}

/* Har kuni: baza nusxasi (30 kun), eskirgan sessiyalarni tozalash. */
function kunlik() {
  const p = xossa_();
  const arxiv = DriveApp.getFolderById(p.getProperty('ARXIV'));
  const kun = (d) => Utilities.formatDate(d, 'Asia/Tashkent', 'yyyy-MM-dd');
  const nom = 'JAMOA baza ' + kun(new Date());
  if (!arxiv.getFilesByName(nom).hasNext()) DriveApp.getFileById(p.getProperty('BAZA')).makeCopy(nom, arxiv);
  const chegara = kun(new Date(Date.now() - 30 * 864e5));
  const it = arxiv.getFiles();
  while (it.hasNext()) {
    const f = it.next(), m = /^JAMOA baza (\d{4}-\d\d-(\d\d))$/.exec(f.getName());
    if (m && m[1] < chegara && m[2] !== '01') f.setTrashed(true);
  }
  const h = p.getProperties();
  Object.keys(h).forEach((k) => { if (k.indexOf('S_') === 0 && JSON.parse(h[k]).tugash < Date.now()) p.deleteProperty(k); });
}

/* ---------- Jadval bilan ishlash ---------- */
let KITOB_ = null;
const OQILGAN_ = {};
function varaq_(n) {
  if (!KITOB_) KITOB_ = SpreadsheetApp.openById(xossa_().getProperty('BAZA'));
  return KITOB_.getSheetByName(n);
}
const matn_ = (v) => (v instanceof Date ? v.toISOString() : v === null || v === undefined ? '' : String(v));
function oqi_(n) {
  if (OQILGAN_[n]) return OQILGAN_[n];
  const q = varaq_(n).getDataRange().getValues(), bosh = q.shift().map(String);
  // Yangi versiya oxiriga ustun qo'shgan bo'lsa, sarlavhasi o'zi yoziladi.
  if (bosh.filter(Boolean).length < JADVAL[n].length && bosh.filter(Boolean).every((b, j) => b === JADVAL[n][j])) varaq_(n).getRange(1, 1, 1, JADVAL[n].length).setValues([JADVAL[n]]);
  const r = [];
  q.forEach((v, i) => {
    const o = { _q: i + 2 };
    bosh.forEach((b, j) => { if (b) o[b] = matn_(v[j]); });
    if (o.id) r.push(o);
  });
  return (OQILGAN_[n] = r);
}
// Boshidagi apostrof Sheets'ga "bu matn" deydi: sana va formula o'zgarib ketmaydi.
const yacheyka_ = (v) => { const s = matn_(v); return s === '' ? '' : "'" + s.slice(0, 45000); };
function qosh_(n, o) {
  const hammasi = oqi_(n), p = xossa_(), k = 'N_' + n;
  const eng = hammasi.reduce((m, x) => Math.max(m, Number(x.id.slice(1)) || 0), Number(p.getProperty(k)) || 0) + 1;
  p.setProperty(k, String(eng));
  const y = Object.assign({}, o, { id: BELGI[n] + eng }), s = varaq_(n), q = s.getLastRow() + 1;
  if (q > s.getMaxRows()) s.insertRowsAfter(s.getMaxRows(), 200);
  s.getRange(q, 1, 1, JADVAL[n].length).setValues([JADVAL[n].map((b) => yacheyka_(y[b]))]);
  JADVAL[n].forEach((b) => { y[b] = matn_(y[b]); });
  y._q = q;
  hammasi.push(y);
  return y;
}
function yangila_(n, o, farq) {
  Object.keys(farq).forEach((k) => { o[k] = matn_(farq[k]); });
  varaq_(n).getRange(o._q, 1, 1, JADVAL[n].length).setValues([JADVAL[n].map((b) => yacheyka_(o[b]))]);
  return o;
}
function ochir_(n, shart) {
  const q = oqi_(n).filter(shart).map((x) => x._q).sort((a, b) => b - a);
  q.forEach((i) => varaq_(n).deleteRow(i));
  delete OQILGAN_[n];
}
const top_ = (n, id) => oqi_(n).find((x) => x.id === id);

/* ---------- Kirish ---------- */
function xesh_(s) {
  return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, s, Utilities.Charset.UTF_8)
    .map((b) => ('0' + (b & 255).toString(16)).slice(-2)).join('');
}
const tasodif_ = () => xesh_(Utilities.getUuid() + Utilities.getUuid() + Utilities.getUuid());
const email_ = (s) => String(s || '').trim().toLowerCase().slice(0, 200);

function kodYubor_(b) {
  const e = email_(b.email), k = kesh_();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) throw new Xato("Email noto'g'ri yozilgan.");
  const x = oqi_('Xodimlar').find((y) => y.email.toLowerCase() === e && y.faol === 'ha');
  const h = xesh_(e);
  if (x && !k.get('R_' + h)) {
    const soni = Number(k.get('H_' + h)) || 0;
    if (soni < 6) {
      const kod = ('000000' + (parseInt(tasodif_().slice(0, 12), 16) % 1000000)).slice(-6);
      k.put('R_' + h, '1', 45);
      k.put('H_' + h, String(soni + 1), 3600);
      k.put('K_' + h, JSON.stringify({ x: xesh_(h + kod), n: 0 }), 600);
      MailApp.sendEmail({ to: e, name: 'JAMOA', subject: 'JAMOA kirish kodi: ' + kod,
        body: 'Kirish kodi: ' + kod + '\n\nKod 10 daqiqa amal qiladi. Uni hech kimga bermang.\nAgar siz so\'ramagan bo\'lsangiz, bu xatga e\'tibor bermang.' });
    }
  }
  return { yuborildi: true }; // email ro'yxatda bor-yo'qligini oshkor qilmaymiz
}
function kir_(b) {
  const h = xesh_(email_(b.email)), k = kesh_(), y = JSON.parse(k.get('K_' + h) || 'null');
  if (!y || y.n >= 5) throw new Xato("Kod eskirgan. Yangi kod so'rang.");
  if (y.x !== xesh_(h + String(b.kod || '').replace(/\D/g, ''))) {
    y.n++; k.put('K_' + h, JSON.stringify(y), 600);
    throw new Xato("Kod noto'g'ri.");
  }
  k.remove('K_' + h);
  const x = oqi_('Xodimlar').find((z) => xesh_(z.email.toLowerCase()) === h && z.faol === 'ha');
  if (!x) throw new Xato('Hisob faol emas.');
  const token = tasodif_();
  xossa_().setProperty('S_' + xesh_(token), JSON.stringify({ x: x.id, tugash: Date.now() + SESSIYA_KUN * 864e5 }));
  return { token: token };
}
// jim: so'rovni odam emas, bildirishnoma xizmati yubordi, faollik hisoblanmaydi.
function kim_(token, jim) {
  if (!token) throw new Xato('KIRISH');
  const h = xesh_(String(token)), k = kesh_();
  let s = k.get('S_' + h);
  if (!s) { s = xossa_().getProperty('S_' + h); if (s) k.put('S_' + h, s, 600); }
  s = s && JSON.parse(s);
  if (!s || s.tugash < Date.now()) throw new Xato('KIRISH');
  let r = k.get('XODIMLAR');
  if (!r) { r = JSON.stringify(oqi_('Xodimlar')); if (r.length < 90000) k.put('XODIMLAR', r, 600); }
  const x = JSON.parse(r).find((y) => y.id === s.x);
  if (!x || x.faol !== 'ha') throw new Xato('KIRISH');
  x.admin = x.rol === 'ADMIN';
  x.jamoa = x.admin ? [] : JSON.parse(r).filter((y) => y.rahbar === x.id && y.faol === 'ha').map((y) => y.id);
  x.sessiya = h;
  // Oxirgi faollik: 10 daqiqada ko'pi bilan bir marta yoziladi.
  if (!jim && !k.get('F_' + x.id)) { k.put('F_' + x.id, '1', 600); xossa_().setProperty('F_' + x.id, hozir_()); }
  return x;
}
function sessiyalarniYop_(id) {
  const p = xossa_(), h = p.getProperties();
  Object.keys(h).forEach((k) => {
    if ((k.indexOf('S_') === 0 || k.indexOf('P_') === 0) && JSON.parse(h[k]).x === id) { p.deleteProperty(k); kesh_().remove(k); }
  });
}

/* ---------- So'rovlar ---------- */
function doGet() { return javob_({ ok: true, nom: 'JAMOA' }); }
function doPost(e) {
  let b;
  try { b = JSON.parse(e.postData.contents); } catch (x) { return javob_({ ok: false, xato: "So'rov noto'g'ri." }); }
  try {
    if (b.amal === 'kod') return javob_({ ok: true, r: qulfda_(() => kodYubor_(b)) });
    if (b.amal === 'kir') return javob_({ ok: true, r: qulfda_(() => kir_(b)) });
    const men = kim_(b.token, b.amal === 'push');
    const bormi = (o) => Object.prototype.hasOwnProperty.call(o, b.amal);
    if (bormi(OQISH)) return javob_({ ok: true, r: OQISH[b.amal](b, men) });
    if (!bormi(YOZISH)) throw new Xato("Noma'lum amal.");
    NAVBAT_.length = 0;
    const r = qulfda_(() => { const j = YOZISH[b.amal](b, men); if (b.amal !== 'oqildi') versiya_(true); return j; });
    try { xabarTarqat_(); } catch (x) { console.error(x); }
    // Yangilangan ma'lumot shu javobning o'zida ketadi, ilova ikkinchi marta so'ramaydi.
    return javob_({ ok: true, r: r || {}, d: b.amal === 'chiqish' ? null : OQISH.hammasi(b, kim_(b.token)) });
  } catch (x) {
    if (!(x instanceof Xato)) console.error(x && x.stack || x);
    return javob_({ ok: false, xato: x instanceof Xato ? x.message : 'Serverda xato. Birozdan keyin qayta urining.' });
  }
}
const javob_ = (o) => ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
function qulfda_(f) {
  const q = LockService.getScriptLock();
  if (!q.tryLock(20000)) throw new Xato('Tizim band. Qayta urinib ko\'ring.');
  try { const r = f(); SpreadsheetApp.flush(); return r; } finally { q.releaseLock(); }
}
function versiya_(yangi) {
  const k = kesh_();
  let v = yangi ? null : k.get('VER');
  if (!v) { v = String(Date.now()); k.put('VER', v, 21600); }
  return v;
}
const masul_ = (v) => v.masullar.split(',').filter(Boolean);
/*
 * Kim nimani ko'radi va boshqaradi:
 *   bosh rahbar (ADMIN)  - hamma vazifa va hamma xodim;
 *   yo'nalish rahbari    - o'ziga bo'ysunadigan xodimlarning o'z yo'nalishidagi (yoki umumiy) vazifalarini ko'radi,
 *                          faqat shu xodimlarga vazifa beradi va o'zi bergan vazifani boshqaradi;
 *   xodim                - faqat o'ziga berilgan vazifa.
 */
const YONALISH = ['ISLOM', 'IQTISOD'];
const jamoa_ = (id) => oqi_('Xodimlar').filter((x) => x.rahbar === id && x.faol === 'ha').map((x) => x.id);
const mosYonalish_ = (v, x) => !v.yonalish || !x.yonalish || v.yonalish === x.yonalish;
const nazorat_ = (v, men) => men.jamoa.length > 0 && mosYonalish_(v, men) && masul_(v).some((x) => men.jamoa.indexOf(x) >= 0);
const korinadi_ = (v, men) => men.admin || masul_(v).indexOf(men.id) >= 0 || boshqaradi_(v, men) || nazorat_(v, men);
// Rahbar o'zi bergan vazifani va xodimi o'ziga kiritgan vazifani boshqaradi. O'zi bajaradigan vazifani o'zi tasdiqlay olmaydi.
const boshqaradi_ = (v, men) => men.admin || (men.jamoa.length > 0 && ((v.yaratgan === men.id && masul_(v).indexOf(men.id) < 0) || (men.jamoa.indexOf(v.yaratgan) >= 0 && mosYonalish_(v, men))));
// O'ziga vazifa kiritgan odam uni muddati o'tguncha tuzata oladi, muddat o'zgarsa rahbarga xabar boradi.
const tahrirlaydi_ = (v, men) => boshqaradi_(v, men) || (v.yaratgan === men.id && masul_(v).indexOf(men.id) >= 0 && v.holat === 'JARAYONDA' && v.muddat > hozir_());
// Bir necha kishilik vazifada kim o'z qismini qachon bajargani: "X4=vaqt,X6=vaqt".
const qism_ = (v) => { const r = {}, m = masul_(v); String(v.bajarganlar || '').split(',').forEach((q) => { const i = q.indexOf('='); if (i > 0 && m.indexOf(q.slice(0, i)) >= 0) r[q.slice(0, i)] = q.slice(i + 1); }); return r; };
const qismMatn_ = (o) => Object.keys(o).map((k) => k + '=' + o[k]).join(',');
const faolmi_ = (id) => { const x = top_('Xodimlar', id); return !!x && x.faol === 'ha'; };
const qolgan_ = (v) => { const q = qism_(v); return masul_(v).filter((x) => !q[x] && faolmi_(x)); };
const sanaM_ = (s) => Utilities.formatDate(new Date(s), 'Asia/Tashkent', 'dd.MM.yyyy HH:mm');
const nomlar_ = (ids) => ids.map((i) => { const x = top_('Xodimlar', i); return x ? x.ism : ''; }).filter(Boolean).join(', ');
// Rahbar uchun: xodim kirganmi, nechta qurilmada bildirishnoma yoqilgan, oxirgi marta qachon ochgan.
function ulanish_(men) {
  const h = xossa_().getProperties(), r = {};
  oqi_('Xodimlar').forEach((x) => { if (x.faol === 'ha' && (men.admin || men.jamoa.indexOf(x.id) >= 0)) r[x.id] = { qurilma: 0, push: 0, oxirgi: h['F_' + x.id] || '' }; });
  Object.keys(h).forEach((k) => {
    if (k.indexOf('S_') !== 0 && k.indexOf('P_') !== 0) return;
    const o = JSON.parse(h[k]);
    if (!r[o.x]) return;
    if (k.indexOf('P_') === 0) r[o.x].push++; else if (o.tugash > Date.now()) r[o.x].qurilma++;
  });
  return r;
}
const toza_ = (o) => { const c = Object.assign({}, o); delete c._q; delete c.drive_id; return c; };

const OQISH = {
  yangimi: () => ({ ver: versiya_() }),
  hammasi: (b, men) => {
    const ver = versiya_();
    const vz = oqi_('Vazifalar').filter((v) => korinadi_(v, men)), bor = {};
    vz.forEach((v) => { bor[v.id] = 1; });
    const oxiri = (n, f, k) => oqi_(n).filter(f).slice(-k).reverse().map(toza_);
    return {
      ver: ver, men: { id: men.id, admin: men.admin, email: men.email, jamoa: men.jamoa, yonalish: men.yonalish }, vapid: xossa_().getProperty('VAPID_PUB'),
      xodimlar: oqi_('Xodimlar').map((x) => (men.admin ? toza_(x) : { id: x.id, ism: x.ism, familiya: x.familiya, lavozim: x.lavozim, rol: x.rol, faol: x.faol, yonalish: x.yonalish, rahbar: x.rahbar })),
      ulanish: men.admin || men.jamoa.length ? ulanish_(men) : {},
      vazifalar: vz.map((v) => Object.assign(toza_(v), { boshqara: boshqaradi_(v, men), tahrir: tahrirlaydi_(v, men) })),
      izohlar: oqi_('Izohlar').filter((i) => bor[i.vazifa]).map(toza_),
      fayllar: oqi_('Fayllar').filter((i) => bor[i.vazifa]).map(toza_),
      xabarlar: oxiri('Bildirishnomalar', (x) => x.kimga === men.id, 100),
      sud: sudchi_(men) ? sudlar_() : null,
      tarix: men.admin ? oxiri('Tarix', () => true, 300) : men.jamoa.length ? oxiri('Tarix', (x) => bor[x.vazifa], 300) : [],
    };
  },
  // Service worker push kelganda shu yerdan matnni oladi.
  push: (b, men) => oqi_('Bildirishnomalar').filter((x) => x.kimga === men.id && !x.oqilgan && x.yaratilgan > String(b.keyin || '')).slice(-5).map(toza_),
  faylOl: (b, men) => {
    const f = top_('Fayllar', b.id), v = f && top_('Vazifalar', f.vazifa);
    if (!v || !korinadi_(v, men)) throw new Xato('Fayl topilmadi.');
    const m = DriveApp.getFileById(f.drive_id).getBlob();
    return { nom: f.nom, turi: f.turi, b64: Utilities.base64Encode(m.getBytes()) };
  },
};

const izohMatn_ = (men, m) => ism_(men) + ': ' + m.slice(0, 200);
const ism_ = (x) => (x.ism + ' ' + x.familiya).trim();
const kes_ = (s, n) => String(s === null || s === undefined ? '' : s).trim().slice(0, n);
const adminmi_ = (men) => { if (!men.admin) throw new Xato("Bu ish uchun bosh rahbar huquqi kerak."); };
function boshqar_(id, men) {
  const v = vazifa_(id, men);
  if (!boshqaradi_(v, men)) throw new Xato('Bu vazifani faqat uni bergan rahbar yoki bosh rahbar boshqaradi.');
  return v;
}
function bajaradi_(id, men) {
  const v = vazifa_(id, men);
  if (masul_(v).indexOf(men.id) < 0 && !boshqaradi_(v, men)) throw new Xato("Bu vazifa sizga berilmagan.");
  return v;
}
function sana_(s) {
  if (!s) return '';
  const d = new Date(s);
  if (isNaN(d)) throw new Xato("Sana noto'g'ri.");
  return d.toISOString();
}
function vazifa_(id, men) {
  const v = top_('Vazifalar', id);
  if (!v || !korinadi_(v, men)) throw new Xato('Vazifa topilmadi.');
  return v;
}
function vazifaMaydon_(b, men, eski, izoh) {
  const nom = kes_(b.nom, 300);
  if (!nom) throw new Xato('Vazifa nomini yozing.');
  const faol = {};
  oqi_('Xodimlar').forEach((x) => { if (x.faol === 'ha') faol[x.id] = 1; });
  const m = (Array.isArray(b.masullar) ? b.masullar : []).filter((x, i, a) => faol[x] && a.indexOf(x) === i);
  if (!m.length) throw new Xato("Kamida bitta mas'ul xodimni tanlang.");
  if (!men.admin && m.some((x) => x !== men.id && men.jamoa.indexOf(x) < 0 && eski.indexOf(x) < 0)) throw new Xato(men.jamoa.length ? "Faqat o'zingizga bo'ysunadigan xodimlarga vazifa bera olasiz." : "Faqat o'zingizga vazifa kirita olasiz.");
  const muddat = sana_(b.muddat), bosh = sana_(b.boshlanish) || hozir_();
  if (!muddat) throw new Xato('Muddatni belgilang.');
  if (muddat <= bosh) throw new Xato('Muddat boshlanishdan keyin bo\'lishi kerak.');
  if (!men.admin && m.indexOf(men.id) >= 0 && muddat <= hozir_()) throw new Xato('Muddat kelgusi vaqtda bo\'lishi kerak.');
  return { nom: nom, tavsif: kes_(b.tavsif, 8000), kategoriya: kes_(b.kategoriya, 60) || 'Umumiy',
    muhimlik: ['YUQORI', 'ORTA', 'PAST'].indexOf(b.muhimlik) >= 0 ? b.muhimlik : 'ORTA',
    masullar: m.join(','), boshlanish: bosh, muddat: muddat, rahbar_izohi: men.admin || men.jamoa.length ? kes_(b.rahbar_izohi, 4000) : kes_(izoh, 4000),
    yonalish: !men.admin ? men.yonalish : YONALISH.indexOf(b.yonalish) >= 0 ? b.yonalish : '' };
}
const tarix_ = (men, v, amal, t) => qosh_('Tarix', { kim: men.id, vazifa: v ? v.id : '', amal: amal, tafsilot: t || (v ? v.nom : ''), yaratilgan: hozir_() });
// Vazifa bo'yicha xabardor bo'ladigan rahbarlar: bosh rahbar, vazifani bergan va xodimni nazorat qiladigan rahbar.
const rahbarlar_ = (v) => oqi_('Xodimlar').filter((x) => x.faol === 'ha').filter((x) => { const y = { admin: x.rol === 'ADMIN', id: x.id, yonalish: x.yonalish, jamoa: jamoa_(x.id) }; return boshqaradi_(v, y) || nazorat_(v, y); }).map((x) => x.id);

const YOZISH = {
  vazifaYarat: (b, men) => {
    const v = qosh_('Vazifalar', Object.assign(vazifaMaydon_(b, men, []), { holat: 'JARAYONDA', jarayon: '0', yaratgan: men.id, yaratilgan: hozir_() }));
    tarix_(men, v, 'Vazifa berildi');
    bildir_(masul_(v), men, v, 'yangi', 'Sizga yangi vazifa keldi', v.nom);
    if (!men.admin && masul_(v).indexOf(men.id) >= 0) bildir_(rahbarlar_(v), men, v, 'ozi', "Xodim o'ziga vazifa kiritdi", ism_(men) + ': ' + v.nom + '. Muddat: ' + sanaM_(v.muddat));
    return { id: v.id };
  },
  vazifaTahrir: (b, men) => {
    const v = vazifa_(b.id, men), eski = masul_(v), eskiMuddat = v.muddat, oziniki = !boshqaradi_(v, men);
    if (!tahrirlaydi_(v, men)) throw new Xato('Bu vazifani faqat uni bergan rahbar yoki bosh rahbar boshqaradi.');
    yangila_('Vazifalar', v, vazifaMaydon_(b, men, eski, v.rahbar_izohi));
    tarix_(men, v, 'Vazifa tahrirlandi');
    bildir_(masul_(v).filter((x) => eski.indexOf(x) < 0), men, v, 'yangi', 'Sizga yangi vazifa keldi', v.nom);
    if (eskiMuddat !== v.muddat) bildir_(masul_(v).filter((x) => eski.indexOf(x) >= 0), men, v, 'muddat', "Vazifa muddati o'zgardi", v.nom);
    if (oziniki && eskiMuddat !== v.muddat) bildir_(rahbarlar_(v), men, v, 'ozi', "Xodim vazifa muddatini o'zgartirdi", ism_(men) + ': ' + v.nom + '. ' + sanaM_(eskiMuddat) + ' → ' + sanaM_(v.muddat));
  },
  vazifaOchir: (b, men) => {
    const v = boshqar_(b.id, men);
    oqi_('Fayllar').filter((f) => f.vazifa === v.id).forEach((f) => { try { DriveApp.getFileById(f.drive_id).setTrashed(true); } catch (e) {} });
    ['Izohlar', 'Fayllar', 'Bildirishnomalar'].forEach((n) => ochir_(n, (x) => x.vazifa === v.id));
    ochir_('Vazifalar', (x) => x.id === v.id);
    tarix_(men, null, "Vazifa o'chirildi", v.nom);
  },
  jarayon: (b, men) => {
    const v = bajaradi_(b.id, men), n = Math.round(Number(b.jarayon));
    if (v.holat !== 'JARAYONDA') throw new Xato('Bu vazifa hozir jarayonda emas.');
    if (!(n >= 0 && n <= 100)) throw new Xato("Foiz noto'g'ri.");
    yangila_('Vazifalar', v, { jarayon: n });
  },
  topshir: (b, men) => {
    const v = bajaradi_(b.id, men), m = masul_(v), izoh = kes_(b.izoh, 4000), q = qism_(v);
    if (v.holat !== 'JARAYONDA') throw new Xato('Bu vazifa hozir jarayonda emas.');
    if (b.hamma && !boshqaradi_(v, men)) throw new Xato("Vazifani hamma uchun faqat rahbar topshiradi.");
    let qoldi = [];
    if (m.length > 1 && m.indexOf(men.id) >= 0 && !b.hamma) {
      const oldin = !!q[men.id];
      if (!oldin) q[men.id] = hozir_();
      yangila_('Vazifalar', v, { bajarganlar: qismMatn_(q) });
      qoldi = qolgan_(v);
      if (oldin && qoldi.length) throw new Xato("Siz o'z qismingizni belgilab bo'lgansiz.");
    }
    if (izoh) qosh_('Izohlar', { vazifa: v.id, muallif: men.id, matn: izoh, yaratilgan: hozir_() });
    if (qoldi.length) {
      const n = Object.keys(q).length, j = n + '/' + (n + qoldi.length);
      yangila_('Vazifalar', v, { jarayon: Math.max(Number(v.jarayon) || 0, Math.round(n / (n + qoldi.length) * 100)) });
      tarix_(men, v, "O'z qismini bajardi (" + j + ')');
      bildir_(m.concat(rahbarlar_(v)), men, v, 'qism', 'Qism bajarildi: ' + j, ism_(men) + ': ' + v.nom + '. Kutilmoqda: ' + nomlar_(qoldi));
      return;
    }
    yangila_('Vazifalar', v, { holat: 'TEKSHIRUVDA', jarayon: 100, topshirilgan: hozir_(), tasdiqlangan: '' });
    tarix_(men, v, 'Vazifa bajarildi');
    bildir_(rahbarlar_(v), men, v, 'bajarildi', 'Vazifa bajarildi', (m.length > 1 && !b.hamma ? nomlar_(m) : ism_(men)) + ': ' + v.nom);
  },
  qismBekor: (b, men) => {
    const v = vazifa_(b.id, men), q = qism_(v);
    if (v.holat !== 'JARAYONDA' || !q[men.id]) throw new Xato("Qaytarib olinadigan qism yo'q.");
    delete q[men.id];
    yangila_('Vazifalar', v, { bajarganlar: qismMatn_(q) });
    tarix_(men, v, "O'z qismini qayta ochdi");
  },
  tasdiqla: (b, men) => {
    const vs = (Array.isArray(b.ids) ? b.ids.slice(0, 50) : [b.id]).map((i) => boshqar_(i, men));
    if (!vs.length || vs.some((v) => v.holat !== 'TEKSHIRUVDA')) throw new Xato('Vazifa hali topshirilmagan yoki allaqachon tasdiqlangan.');
    vs.forEach((v) => {
      yangila_('Vazifalar', v, { holat: 'BAJARILDI', tasdiqlangan: hozir_() });
      tarix_(men, v, 'Vazifa tasdiqlandi');
      bildir_(masul_(v), men, v, 'tasdiq', 'Vazifa tasdiqlandi', v.nom);
    });
  },
  eslat: (b, men) => {
    const v = vazifa_(b.id, men), k = 'E_' + v.id;
    if (!boshqaradi_(v, men) && !nazorat_(v, men)) throw new Xato('Eslatmani faqat rahbar yuboradi.');
    if (v.holat !== 'JARAYONDA') throw new Xato('Bu vazifa hozir jarayonda emas.');
    if (kesh_().get(k)) throw new Xato("Bu vazifa bo'yicha yaqinda eslatilgan. Bir soatdan keyin yana yuborish mumkin.");
    kesh_().put(k, '1', 3600);
    tarix_(men, v, 'Eslatma yuborildi');
    bildir_(qolgan_(v), men, v, 'eslatma', v.muddat < hozir_() ? "Muddati o'tgan vazifa" : 'Vazifa haqida eslatma', v.nom);
  },
  muddat: (b, men) => {
    const v = boshqar_(b.id, men), m = sana_(b.muddat);
    if (v.holat !== 'JARAYONDA') throw new Xato('Bu vazifa hozir jarayonda emas.');
    if (!m || m <= hozir_() || m <= v.boshlanish) throw new Xato("Kelgusi sanani tanlang.");
    yangila_('Vazifalar', v, { muddat: m });
    tarix_(men, v, "Muddat o'zgartirildi");
    bildir_(masul_(v), men, v, 'muddat', "Vazifa muddati o'zgardi", v.nom);
  },
  qaytar: (b, men) => {
    const v = boshqar_(b.id, men), s = kes_(b.sabab, 4000);
    if (['TEKSHIRUVDA', 'BAJARILDI', 'BEKOR'].indexOf(v.holat) < 0) throw new Xato('Vazifa allaqachon jarayonda.');
    if (!s) throw new Xato('Sababini yozing.');
    // Bir necha kishilik vazifada faqat tanlanganlarning qismi qaytadi, qolganlarniki bajarilgan bo'lib turadi.
    const m = masul_(v), kim = Array.isArray(b.kimlar) ? m.filter((x) => b.kimlar.indexOf(x) >= 0) : m, eskiQ = qism_(v), q = {};
    if (!kim.length) throw new Xato('Kimga qaytarishni tanlang.');
    if (m.length > 1 && v.holat !== 'BEKOR') m.filter((x) => kim.indexOf(x) < 0).forEach((x) => { q[x] = eskiQ[x] || v.topshirilgan || hozir_(); });
    yangila_('Vazifalar', v, { holat: 'JARAYONDA', jarayon: Math.round(Object.keys(q).length / m.length * 100), qaytarish_sababi: s, topshirilgan: '', tasdiqlangan: '', bajarganlar: qismMatn_(q) });
    tarix_(men, v, 'Qayta ishlashga qaytarildi');
    bildir_(kim, men, v, 'qaytdi', 'Vazifa qayta ishlashga qaytdi', v.nom + ': ' + s);
  },
  bekor: (b, men) => {
    const v = boshqar_(b.id, men);
    yangila_('Vazifalar', v, { holat: 'BEKOR' });
    tarix_(men, v, 'Vazifa bekor qilindi');
    bildir_(masul_(v), men, v, 'bekor', 'Vazifa bekor qilindi', v.nom);
  },
  izoh: (b, men) => {
    const v = vazifa_(b.id, men), m = kes_(b.matn, 4000), k = 'K_' + men.id + '_' + kes_(b.kalit, 40);
    if (!m) throw new Xato('Xabar yozing.');
    if (b.kalit && kesh_().get(k)) return; // aloqa uzilib qayta yuborilgan, xabar allaqachon saqlangan
    const j = b.javob ? top_('Izohlar', b.javob) : null, kimga = j && j.vazifa === v.id ? j.muallif : '';
    qosh_('Izohlar', { vazifa: v.id, muallif: men.id, matn: m, yaratilgan: hozir_(), javob: kimga ? j.id : '' });
    if (b.kalit) kesh_().put(k, '1', 3600);
    const hamma = masul_(v).concat(rahbarlar_(v)), matn = izohMatn_(men, m);
    bildir_(hamma.filter((x) => x === kimga), men, v, 'izoh', 'Sizga javob: ' + v.nom, matn);
    bildir_(hamma.filter((x) => x !== kimga), men, v, 'izoh', 'Muhokama: ' + v.nom, matn);
  },
  izohOchir: (b, men) => {
    const i = top_('Izohlar', b.id);
    if (!i) throw new Xato('Xabar topilmadi.');
    const v = vazifa_(i.vazifa, men), matn = izohMatn_(men, i.matn);
    if (i.muallif !== men.id) throw new Xato("Faqat o'zingiz yozgan xabarni o'chira olasiz.");
    ochir_('Izohlar', (x) => x.id === b.id);
    ochir_('Bildirishnomalar', (x) => x.vazifa === v.id && x.tur === 'izoh' && x.matn === matn);
    tarix_(men, v, "Muhokamadagi xabar o'chirildi");
  },
  faylYukla: (b, men) => {
    const v = vazifa_(b.id, men), nom = kes_(b.nom, 180).replace(/[\\/:*?"<>|\x00-\x1f]/g, ' ').trim() || 'fayl';
    const m = Utilities.base64Decode(String(b.b64 || ''));
    if (!m.length) throw new Xato("Fayl bo'sh.");
    if (m.length > FAYL_MB * 1048576) throw new Xato('Fayl ' + FAYL_MB + ' MB dan katta.');
    const ildiz = DriveApp.getFolderById(xossa_().getProperty('FAYLLAR'));
    const pn = (v.id + ' ' + v.nom).replace(/[\\/:*?"<>|\x00-\x1f]/g, ' ').slice(0, 120).trim();
    const bor = ildiz.searchFolders("title contains '" + v.id + " '");
    let papka = null;
    while (bor.hasNext()) { const f = bor.next(); if (f.getName().indexOf(v.id + ' ') === 0) { papka = f; break; } }
    if (!papka) papka = ildiz.createFolder(pn);
    const turi = /^[\w.+-]+\/[\w.+-]+$/.test(b.turi || '') ? b.turi : 'application/octet-stream';
    const f = papka.createFile(Utilities.newBlob(m, turi, nom));
    qosh_('Fayllar', { vazifa: v.id, yuklagan: men.id, nom: nom, hajm: m.length, turi: turi, drive_id: f.getId(), yaratilgan: hozir_() });
    tarix_(men, v, 'Fayl biriktirildi', nom);
    bildir_(masul_(v).concat(rahbarlar_(v)), men, v, 'fayl', 'Yangi fayl: ' + v.nom, ism_(men) + ': ' + nom);
  },
  faylOchir: (b, men) => {
    const f = top_('Fayllar', b.id);
    if (!f) throw new Xato('Fayl topilmadi.');
    if (!boshqaradi_(vazifa_(f.vazifa, men), men) && f.yuklagan !== men.id) throw new Xato("Faqat o'zingiz yuklagan faylni o'chira olasiz.");
    try { DriveApp.getFileById(f.drive_id).setTrashed(true); } catch (e) {}
    ochir_('Fayllar', (x) => x.id === f.id);
  },
  xodimSaqla: (b, men) => {
    adminmi_(men);
    const e = email_(b.email), x = b.id ? top_('Xodimlar', b.id) : null;
    if (b.id && (!x || x.faol === 'ochirilgan')) throw new Xato('Xodim topilmadi.');
    if (!kes_(b.ism, 80)) throw new Xato('Ismni yozing.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) throw new Xato("Email noto'g'ri yozilgan.");
    if (oqi_('Xodimlar').some((y) => y.email.toLowerCase() === e && y !== x)) throw new Xato('Bu email boshqa xodimda bor.');
    const y = { ism: kes_(b.ism, 80), familiya: kes_(b.familiya, 80), email: e, telefon: kes_(b.telefon, 40),
      lavozim: kes_(b.lavozim, 120), rol: b.rol === 'ADMIN' ? 'ADMIN' : 'XODIM', faol: b.faol === false ? 'yoq' : 'ha' };
    // Eski ilova bu ikki maydonni yubormaydi, unda avvalgisi qoladi.
    y.yonalish = b.yonalish === undefined ? (x ? x.yonalish : '') : YONALISH.indexOf(b.yonalish) >= 0 ? b.yonalish : '';
    y.rahbar = y.rol === 'ADMIN' ? '' : b.rahbar === undefined ? (x ? x.rahbar : '') : kes_(b.rahbar, 20);
    if (y.rahbar && (!x || y.rahbar !== x.rahbar)) {
      const q = top_('Xodimlar', y.rahbar);
      if (!q || q === x || q.faol !== 'ha' || q.rol === 'ADMIN' || q.rahbar) throw new Xato("Bu odamni rahbar qilib bo'lmaydi.");
      if (x && oqi_('Xodimlar').some((z) => z.rahbar === x.id)) throw new Xato("Bu xodimning o'ziga bo'ysunadigan xodimlar bor.");
    }
    if (x && x.id === men.id && (y.rol !== 'ADMIN' || y.faol !== 'ha')) throw new Xato("O'z rahbar huquqingizni o'chira olmaysiz.");
    if (x) {
      if (y.faol !== 'ha' || y.email !== x.email) sessiyalarniYop_(x.id);
      yangila_('Xodimlar', x, y);
    } else qosh_('Xodimlar', Object.assign(y, { yaratilgan: hozir_() }));
    kesh_().remove('XODIMLAR');
    tarix_(men, null, x ? "Xodim ma'lumoti yangilandi" : "Xodim qo'shildi", ism_(y));
  },
  // Ishdan ketgan xodim: kirishi yopiladi, emaili va telefoni o'chadi, ismi bajargan ishlarida qoladi.
  xodimOchir: (b, men) => {
    adminmi_(men);
    const x = top_('Xodimlar', b.id), k = b.kimga ? top_('Xodimlar', b.kimga) : null;
    if (!x || x.faol === 'ochirilgan') throw new Xato('Xodim topilmadi.');
    if (x.id === men.id) throw new Xato("O'zingizni o'chira olmaysiz.");
    if (b.kimga && (!k || k.faol !== 'ha' || k === x)) throw new Xato("Vazifalarni bu xodimga o'tkazib bo'lmaydi.");
    const ochiq = oqi_('Vazifalar').filter((v) => v.holat === 'JARAYONDA' && masul_(v).indexOf(x.id) >= 0);
    const yolgiz = ochiq.filter((v) => masul_(v).length === 1).length;
    if (yolgiz && !k) throw new Xato(yolgiz + " ta ochiq vazifa faqat shu xodimda. Ularni kimga o'tkazishni tanlang.");
    ochiq.forEach((v) => {
      const eski = masul_(v), yangi = eski.filter((i) => i !== x.id);
      if (k && yangi.indexOf(k.id) < 0) yangi.push(k.id);
      yangila_('Vazifalar', v, { masullar: yangi.join(',') });
      if (k && eski.indexOf(k.id) < 0) { tarix_(men, v, "Vazifa boshqa xodimga o'tkazildi", v.nom + ': ' + ism_(x) + ' → ' + ism_(k)); bildir_([k.id], men, v, 'yangi', 'Sizga yangi vazifa keldi', v.nom); }
    });
    oqi_('Xodimlar').filter((y) => y.rahbar === x.id).forEach((y) => yangila_('Xodimlar', y, { rahbar: '' }));
    sessiyalarniYop_(x.id);
    xossa_().deleteProperty('F_' + x.id);
    yangila_('Xodimlar', x, { faol: 'ochirilgan', email: '', telefon: '', rahbar: '' });
    kesh_().remove('XODIMLAR');
    tarix_(men, null, "Xodim o'chirildi", ism_(x));
  },
  sudSaqla: (b, men) => {
    sudmi_(men);
    const s = b.id ? sudIsh_(b.id) : null, f = { nom: kes_(b.nom, 300), raqam: kes_(b.raqam, 80), sud: kes_(b.sud, 200), sudya: kes_(b.sudya, 120), davogar: kes_(b.davogar, 300), javobgar: kes_(b.javobgar, 300),
      taraf: ['DAVOGAR', 'JAVOBGAR', 'UCHINCHI'].indexOf(b.taraf) >= 0 ? b.taraf : 'DAVOGAR', tur: ['IPK', 'SODDA', 'BOSHQA'].indexOf(b.tur) >= 0 ? b.tur : 'IPK', kim: kes_(b.kim, 120), izoh: kes_(b.izoh, 4000) };
    if (!f.nom) throw new Xato('Ish nomini yozing.');
    if (s) { yangila_('Sudlar', s, f); tarix_(men, s, 'Sud ishi tahrirlandi'); return { id: s.id }; }
    const vaqt = sana_(b.vaqt), y = qosh_('Sudlar', Object.assign(f, { holat: 'OCHIQ', yaratgan: men.id, yaratilgan: hozir_() }));
    tarix_(men, y, 'Sud ishi kiritildi');
    if (vaqt) majlisQosh_(men, y, vaqt, b.xona);
    bildir_(sudchilar_(), men, y, 'sud', 'Yangi sud ishi', y.nom + (vaqt ? '. Majlis: ' + sanaM_(vaqt) : ''));
    return { id: y.id };
  },
  sudSana: (b, men) => {
    sudmi_(men);
    const s = sudIsh_(b.id), m = String(b.maydon), k = String(b.sana || ''), nom = SUD_SANA[m];
    if (!Object.prototype.hasOwnProperty.call(SUD_SANA, m)) throw new Xato("Noma'lum bosqich.");
    if (k && (!/^\d{4}-\d\d-\d\d$/.test(k) || isNaN(Date.parse(k)))) throw new Xato("Sana noto'g'ri.");
    if (k > kunga_(hozir_())) throw new Xato('Bu sana hali kelmagan. Bosqich amalda boshlangan sanani yozing.');
    const oldin = { tayyor: 'ariza', qaror: 'tayyor', kuch: 'qaror', apel: 'qaror', apelq: 'apel', kass: 'qaror', kassq: 'kass', taft: 'qaror', taftq: 'taft', ijro: 'qaror' }[m];
    if (k && oldin && s[oldin] && k < s[oldin]) throw new Xato(nom + ' sanasi "' + SUD_SANA[oldin] + '" sanasidan oldin bo\'lishi mumkin emas.');
    yangila_('Sudlar', s, { [m]: k });
    tarix_(men, s, 'Sud bosqichi yangilandi', s.nom + ': ' + nom + ' ' + (k ? kunM_(k) : "o'chirildi"));
    if (k) bildir_(sudchilar_(), men, s, 'sud', nom, s.nom + '. Sana: ' + kunM_(k));
  },
  sudHolat: (b, men) => {
    sudmi_(men);
    const s = sudIsh_(b.id), y = b.holat === 'YOPIQ' ? 'YOPIQ' : 'OCHIQ';
    yangila_('Sudlar', s, { holat: y });
    tarix_(men, s, y === 'YOPIQ' ? 'Sud ishi yopildi' : 'Sud ishi qayta ochildi');
  },
  sudOchir: (b, men) => {
    sudmi_(men);
    const s = sudIsh_(b.id);
    if (!men.admin && s.yaratgan !== men.id) throw new Xato("Sud ishini uni kiritgan odam yoki bosh rahbar o'chiradi.");
    ochir_('Majlislar', (x) => x.ish === s.id);
    ochir_('Bildirishnomalar', (x) => x.vazifa === s.id);
    ochir_('Sudlar', (x) => x.id === s.id);
    tarix_(men, null, "Sud ishi o'chirildi", s.nom);
  },
  majlisSaqla: (b, men) => {
    sudmi_(men);
    const m = b.id ? majlis_(b.id) : null, s = sudIsh_(m ? m.ish : b.ish), vaqt = sana_(b.vaqt);
    if (!vaqt) throw new Xato('Majlis sanasi va vaqtini yozing.');
    if (m && m.natija) throw new Xato('Natijasi yozilgan majlisni o\'zgartirib bo\'lmaydi.');
    if (m) yangila_('Majlislar', m, { vaqt: vaqt, xona: kes_(b.xona, 120), eslatma: majlisBelgi_(vaqt) }); else majlisQosh_(men, s, vaqt, b.xona);
    tarix_(men, s, m ? "Majlis vaqti o'zgartirildi" : 'Majlis belgilandi', s.nom + ': ' + sanaM_(vaqt));
    bildir_(sudchilar_(), men, s, 'sud', m ? "Sud majlisi vaqti o'zgardi" : 'Sud majlisi belgilandi', majlisMatn_(s, { vaqt: vaqt, xona: kes_(b.xona, 120) }));
  },
  majlisNatija: (b, men) => {
    sudmi_(men);
    const m = majlis_(b.id), s = sudIsh_(m.ish), izoh = kes_(b.izoh, 4000), sabab = kes_(b.sabab, 200), kun = kunga_(m.vaqt);
    if (m.natija) throw new Xato('Bu majlis natijasi yozilgan.');
    if (kun > kunga_(hozir_()) && b.natija !== 'QOLDIRILDI') throw new Xato('Majlis hali o\'tmagan.');
    if (b.natija === 'QOLDIRILDI') {
      const y = sana_(b.keyingi);
      if (!y || y <= m.vaqt) throw new Xato('Yangi sana avvalgi majlisdan keyin bo\'lishi kerak.');
      yangila_('Majlislar', m, { natija: 'QOLDIRILDI', sabab: sabab, keyingi: y, izoh: izoh, yozgan: men.id });
      majlisQosh_(men, s, y, b.xona || m.xona);
      tarix_(men, s, 'Sud keyinga qoldirildi', s.nom + ': ' + sanaM_(y));
      bildir_(sudchilar_(), men, s, 'sud', 'Sud ' + sanaM_(y) + ' ga qoldirildi', s.nom + (sabab ? '. Sababi: ' + sabab : '') + (izoh ? '. ' + izoh : ''));
    } else if (b.natija === 'QAROR') {
      const maydon = { BIRINCHI: 'qaror', APEL: 'apelq', KASS: 'kassq', TAFT: 'taftq' }[m.instansiya] || 'qaror';
      yangila_('Majlislar', m, { natija: 'QAROR', izoh: izoh, yozgan: men.id });
      yangila_('Sudlar', s, { [maydon]: kun });
      tarix_(men, s, SUD_SANA[maydon], s.nom);
      bildir_(sudchilar_(), men, s, 'sud', SUD_SANA[maydon], s.nom + (izoh ? '. ' + izoh : ''));
    } else if (b.natija === 'KUTILMOQDA') {
      yangila_('Majlislar', m, { natija: 'KUTILMOQDA', izoh: izoh, yozgan: men.id });
      tarix_(men, s, 'Majlis natijasi yozildi', s.nom);
      bildir_(sudchilar_(), men, s, 'sud', "Majlis o'tdi, keyingi sana hali yo'q", s.nom + (izoh ? '. ' + izoh : ''));
    } else throw new Xato('Natijani tanlang.');
  },
  majlisOchir: (b, men) => {
    sudmi_(men);
    const m = majlis_(b.id), s = sudIsh_(m.ish);
    ochir_('Majlislar', (x) => x.id === m.id);
    tarix_(men, s, "Majlis o'chirildi", s.nom + ': ' + sanaM_(m.vaqt));
  },
  oqildi: (b, men) => {
    const ids = Array.isArray(b.ids) ? b.ids : null, t = hozir_();
    oqi_('Bildirishnomalar').filter((x) => x.kimga === men.id && !x.oqilgan && (!ids || ids.indexOf(x.id) >= 0))
      .forEach((x) => yangila_('Bildirishnomalar', x, { oqilgan: t }));
  },
  obuna: (b, men) => {
    const e = String(b.endpoint || '');
    if (e.length > 1500 || !PUSH_MANZIL.test(e)) throw new Xato("Bu brauzer bildirishnomasi qo'llanmaydi.");
    xossa_().setProperty('P_' + xesh_(e), JSON.stringify({ x: men.id, e: e, s: men.sessiya }));
  },
  sinov: (b, men) => { NAVBAT_.push({ kimga: men.id, sarlavha: 'Sinov xabari', matn: 'Bildirishnomalar ishlayapti.', faqatPush: true });
    qosh_('Bildirishnomalar', { kimga: men.id, vazifa: '', tur: 'sinov', sarlavha: 'Sinov xabari', matn: 'Bildirishnomalar ishlayapti.', yaratilgan: hozir_(), oqilgan: '' }); },
  chiqish: (b, men) => {
    const p = xossa_(), h = p.getProperties();
    p.deleteProperty('S_' + men.sessiya); kesh_().remove('S_' + men.sessiya);
    Object.keys(h).forEach((k) => { if (k.indexOf('P_') === 0 && JSON.parse(h[k]).s === men.sessiya) p.deleteProperty(k); });
  },
};

/* ---------- Bildirishnomalar ---------- */
const NAVBAT_ = [];
function bildir_(kimga, men, v, tur, sarlavha, matn) {
  kimga.filter((x, i, a) => x !== men.id && a.indexOf(x) === i).forEach((x) => {
    qosh_('Bildirishnomalar', { kimga: x, vazifa: v.id, tur: tur, sarlavha: sarlavha, matn: matn, yaratilgan: hozir_(), oqilgan: '' });
    NAVBAT_.push({ kimga: x, sarlavha: sarlavha, matn: matn, email: tur !== 'fayl' && tur !== 'qism', siyrak: tur === 'izoh' ? 'M_' + x + '_' + v.id : '' });
  });
}
// Qurilmasi ulangan xodimga push, ulanmaganiga email ketadi.
function xabarTarqat_() {
  if (!NAVBAT_.length) return;
  const p = xossa_(), h = p.getProperties(), sorov = [], kalit = [], bor = {};
  const kerak = {};
  NAVBAT_.forEach((n) => { kerak[n.kimga] = 1; });
  Object.keys(h).forEach((k) => {
    if (k.indexOf('P_') !== 0) return;
    const o = JSON.parse(h[k]);
    if (!kerak[o.x]) return;
    sorov.push({ url: o.e, method: 'post', muteHttpExceptions: true, contentType: 'application/octet-stream', payload: '',
      headers: { TTL: '86400', Urgency: 'high', Authorization: 'vapid t=' + vapidToken_(o.e, h) + ', k=' + h.VAPID_PUB } });
    kalit.push([k, o.x]);
  });
  if (sorov.length) {
    UrlFetchApp.fetchAll(sorov).forEach((r, i) => {
      const c = r.getResponseCode();
      if (c === 404 || c === 410) p.deleteProperty(kalit[i][0]);
      else if (c >= 200 && c < 300) bor[kalit[i][1]] = 1;
      else console.warn('push ' + c + ' ' + r.getContentText().slice(0, 200));
    });
  }
  const x = oqi_('Xodimlar');
  Object.keys(kerak).forEach((id) => {
    const n = NAVBAT_.filter((y) => y.kimga === id && y.email && !(y.siyrak && kesh_().get(y.siyrak)));
    if (bor[id] || !n.length || MailApp.getRemainingDailyQuota() < 25) return; // 25 ta xat kirish kodlariga qoladi
    const k = x.find((y) => y.id === id);
    // Muhokama bo'yicha bitta vazifadan 3 soatda bitta xat: har xabarga xat ketmaydi.
    n.forEach((y) => { if (y.siyrak) kesh_().put(y.siyrak, '1', 10800); });
    if (k && k.faol === 'ha') MailApp.sendEmail({ to: k.email, name: 'JAMOA', subject: n.length > 1 ? n.length + ' ta yangi xabar' : n[0].sarlavha,
      body: n.map((y) => (n.length > 1 ? y.sarlavha + ': ' : '') + y.matn).join('\n') + '\n\nOchish: ' + SAYT });
  });
}

/* ---------- Sud ishlari ----------
   Muddatlar: O'zbekiston Respublikasi Iqtisodiy protsessual kodeksi (IPK), lex.uz/docs/-3523891, 25.12.2026 holatiga tekshirilgan.
   Kun va oylar voqea kunining ertasidan sanaladi (119-modda). Oxirgi kun dam olish kuniga tushsa, keyingi ish kuniga o'tadi (120-modda):
   panel ehtiyot uchun surilmagan, ya'ni eng erta sanani ko'rsatadi. */
const SUD_SANA = { ariza: 'Ariza sudga berildi', tayyor: 'Ish muhokamaga tayyorlash bosqichida', qaror: 'Hal qiluv qarori qabul qilindi', kuch: 'Qaror qonuniy kuchga kirdi', apel: 'Apellyatsiya shikoyati qabul qilindi', apelq: 'Apellyatsiya sudi qarori chiqdi',
  kass: 'Kassatsiya shikoyati qabul qilindi', kassq: 'Kassatsiya sudi qarori chiqdi', taft: 'Taftish shikoyati qabul qilindi', taftq: 'Taftish sudi qarori chiqdi', ijro: 'Ish ijroga qaratildi' };
const sudchi_ = (men) => men.admin || (men.yonalish === 'IQTISOD' && men.jamoa.length > 0);
const sudmi_ = (men) => { if (!sudchi_(men)) throw new Xato("Sud ishlari bo'limi faqat bosh rahbar va iqtisodiy yo'nalish rahbari uchun."); };
const sudchilar_ = () => oqi_('Xodimlar').filter((x) => x.faol === 'ha' && sudchi_({ admin: x.rol === 'ADMIN', yonalish: x.yonalish, jamoa: jamoa_(x.id) })).map((x) => x.id);
const sudIsh_ = (id) => { const s = top_('Sudlar', id); if (!s) throw new Xato('Sud ishi topilmadi.'); return s; };
const majlis_ = (id) => { const m = top_('Majlislar', id); if (!m) throw new Xato('Majlis topilmadi.'); return m; };
const kunga_ = (s) => Utilities.formatDate(new Date(s), 'Asia/Tashkent', 'yyyy-MM-dd');
const kunM_ = (k) => k.slice(8) + '.' + k.slice(5, 7) + '.' + k.slice(0, 4);
const kunQosh_ = (k, n) => new Date(Date.parse(k + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);
const kunOra_ = (a, b) => Math.round((Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / 864e5);
// Tegishli kuni yo'q oyda muddat oyning oxirgi kunida tugaydi (120-modda).
function oyQosh_(k, n) {
  const t = Number(k.slice(0, 4)) * 12 + Number(k.slice(5, 7)) - 1 + n, y = Math.floor(t / 12), m = t % 12;
  const kun = Math.min(Number(k.slice(8)), new Date(Date.UTC(y, m + 1, 0)).getUTCDate());
  return y + '-' + ('0' + (m + 1)).slice(-2) + '-' + ('0' + kun).slice(-2);
}
const instansiya_ = (s) => (s.taft ? 'TAFT' : s.kass ? 'KASS' : s.apel ? 'APEL' : 'BIRINCHI');
function sudBosqich_(s, ml) {
  if (s.holat === 'YOPIQ') return 'YOPIQ';
  if (s.ijro) return 'IJRO';
  if (s.taft) return 'TAFTISH';
  if (s.kass) return 'KASSATSIYA';
  if (s.apel) return 'APELLYATSIYA';
  if (s.qaror) return 'QAROR';
  if (ml.some((m) => m.natija)) return 'MUHOKAMA';
  return s.tayyor || ml.length ? 'TAYYORLASH' : 'ARIZA';
}
// Ishning hozirgi holatidan kelib chiqadigan protsessual muddatlar. biz: harakatni biz qilamiz, eslatma shularga yuboriladi.
function sudMuddat_(s, ml) {
  if (s.tur === 'BOSHQA' || s.holat === 'YOPIQ') return [];
  const r = [], bugun = kunga_(hozir_()), sodda = s.tur === 'SODDA', q = (kod, nom, sana, modda, biz) => r.push({ kod: kod, nom: nom, sana: sana, modda: modda, biz: !!biz });
  if (s.ariza && !s.tayyor && !s.qaror && !ml.length) q('QABUL', 'Sud arizani qabul qilish masalasini hal qiladi', kunQosh_(s.ariza, 5), '152');
  if (s.tayyor && !s.qaror) {
    if (sodda) {
      if (s.taraf === 'JAVOBGAR') q('FIKR0', "Da'vo arizasi yuzasidan yozma fikr berish", kunQosh_(s.tayyor, 15), '203-4', true);
      q('KORISH0', "Sud ishni ko'rib chiqadi (uzaytirilmaydi)", kunQosh_(s.tayyor, 20), '203-4');
    } else {
      if (!ml.some((m) => m.natija)) q('BIRINCHI', "Birinchi sud majlisi o'tkazilishi kerak", kunQosh_(s.tayyor, 20), '165');
      q('MUHOKAMA', 'Sud muhokamasi tugashi kerak (yana 1 oygacha uzaytirilishi mumkin)', oyQosh_(s.tayyor, 1), '164');
    }
  }
  if (!s.qaror) return r;
  const apelMuddat = sodda ? kunQosh_(s.qaror, 10) : oyQosh_(s.qaror, 1), kuch = s.kuch || s.apelq || apelMuddat, kuchda = kuch < bugun || !!s.kuch || !!s.apelq;
  if (!s.apel && !s.kass && !s.taft) {
    if (kunOra_(s.qaror, bugun) <= 10) q('MATN', "Qarorning to'liq matni yuboriladi", kunQosh_(s.qaror, 5), '186, 188');
    if (apelMuddat >= bugun && !s.kuch) q('APEL', 'Apellyatsiya shikoyati berish', apelMuddat, '262', true);
    else {
      if (oyQosh_(s.qaror, 2) >= bugun) q('TIKLASH', "O'tgan apellyatsiya muddatini tiklashni so'rash (uzrli sabab bilan)", oyQosh_(s.qaror, 2), '262', true);
      q('KASS', 'Kassatsiya shikoyati berish', oyQosh_(kuch, 6), '285', true);
    }
  }
  const ish = (bosh, tugash, kod, nom, fikr, korish) => {
    if (!s[bosh] || s[tugash]) return;
    q('FIKR' + kod, nom + ' shikoyati yuzasidan yozma fikr yuborish', kunQosh_(s[bosh], 20), fikr, true);
    if (!(sodda && kod === '1')) q('KORISH' + kod, 'Sud ' + nom.toLowerCase() + " shikoyatini ko'radi (yana 1 oygacha uzaytirilishi mumkin)", oyQosh_(s[bosh], 1), korish);
  };
  ish('apel', 'apelq', '1', 'Apellyatsiya', '270', '277');
  ish('kass', 'kassq', '2', 'Kassatsiya', '293', '300');
  ish('taft', 'taftq', '3', 'Taftish', '322', '324-3');
  if ((s.apelq || s.kassq) && !s.taft) {
    let t = oyQosh_(kuch, 12);
    if (s.kassq && t < s.kassq) t = oyQosh_(s.kassq, 3);
    q('TAFT', 'Taftish tartibida shikoyat berish', t, '310', true);
  }
  if (s.ijro || (kuchda && !(s.apel && !s.apelq) && s.taraf === 'DAVOGAR')) {
    if (kunOra_(kuch, bugun) <= 10) q('VARAQA', 'Sud ijro varaqasini beradi', kunQosh_(kuch, 5), '336');
    q('IJRO', 'Ijro varaqasini ijroga taqdim etish', oyQosh_(kuch, 36), '338', true);
  }
  return r.sort((a, b) => (a.sana < b.sana ? -1 : 1));
}
function sudlar_() {
  const ml = oqi_('Majlislar');
  return { ishlar: oqi_('Sudlar').map((s) => { const m = ml.filter((x) => x.ish === s.id), i = instansiya_(s);
    return Object.assign(toza_(s), { eslatma: '', bosqich: sudBosqich_(s, m), instansiya: i, qoldirish: m.filter((x) => x.natija === 'QOLDIRILDI' && x.instansiya === i).length, muddatlar: sudMuddat_(s, m) }); }), majlislar: ml.map(toza_) };
}
const majlisMatn_ = (s, m) => s.nom + '. ' + sanaM_(m.vaqt) + (s.sud ? ', ' + s.sud : '') + (m.xona ? ', ' + m.xona : '');
// 3 kun, 1 kun va 3 soat qolganda, keyin natija yozilmasa. Shanba kuni dushanbadagi majlis ham eslatiladi.
const majlisBosqich_ = (vaqt) => { const q = new Date(vaqt).getTime() - Date.now(); return q > 3 * 864e5 ? 0 : q > 864e5 * (hafta_() === 6 ? 2 : 1) ? 1 : q > 3 * 36e5 ? 2 : q > -2 * 36e5 ? 3 : 4; };
const majlisBelgi_ = (vaqt) => vaqt + '|' + Math.min(majlisBosqich_(vaqt), 2);
const majlisQosh_ = (men, s, vaqt, xona) => qosh_('Majlislar', { ish: s.id, vaqt: vaqt, xona: kes_(xona, 120), instansiya: instansiya_(s), natija: '', yaratgan: men.id, yaratilgan: hozir_(), eslatma: majlisBelgi_(vaqt) });
const qachon_ = (k) => { const n = kunOra_(kunga_(hozir_()), k); return n === 0 ? 'Bugun' : n === 1 ? 'Ertaga' : n + ' kundan keyin'; };
function sudEslat_() {
  const ml = oqi_('Majlislar'), kim = sudchilar_();
  oqi_('Sudlar').filter((s) => s.holat !== 'YOPIQ').forEach((s) => {
    const m = ml.filter((x) => x.ish === s.id);
    m.filter((x) => !x.natija).forEach((x) => {
      const b = majlisBosqich_(x.vaqt), e = String(x.eslatma || '').split('|');
      if (b <= (e[0] === x.vaqt ? Number(e[1]) : 0)) return;
      yangila_('Majlislar', x, { eslatma: x.vaqt + '|' + b });
      bildir_(kim, TIZIM, s, 'sud', b === 4 ? 'Sud natijasini yozing' : b === 3 ? 'Sud majlisi vaqti yaqin' : qachon_(kunga_(x.vaqt)) + ' sud majlisi', majlisMatn_(s, x));
    });
    let y = {};
    try { y = JSON.parse(s.eslatma || '{}'); } catch (e) {}
    let bor = false;
    sudMuddat_(s, m).filter((d) => d.biz).forEach((d) => {
      const n = kunOra_(kunga_(hozir_()), d.sana), b = n > 7 ? 0 : n > 3 ? 1 : n > 1 ? 2 : n >= 0 ? 3 : 4, e = String(y[d.kod] || '').split('|');
      if (n < -3 || b <= (e[0] === d.sana ? Number(e[1]) : 0)) return;
      y[d.kod] = d.sana + '|' + b; bor = true;
      bildir_(kim, TIZIM, s, 'sud', n > 0 ? 'Protsessual muddatga ' + n + ' kun qoldi' : n === 0 ? 'Protsessual muddat bugun tugaydi' : "Protsessual muddat o'tdi", s.nom + ': ' + d.nom + '. ' + kunM_(d.sana) + ' (IPK ' + d.modda + '-modda)');
    });
    if (bor) yangila_('Sudlar', s, { eslatma: JSON.stringify(y) });
  });
}
// Ertalabki xulosaga sud qatorlari.
function sudXulosa_() {
  const bugun = kunga_(hozir_()), keyin = kunQosh_(bugun, hafta_() === 6 ? 2 : 1), ish = {};
  oqi_('Sudlar').forEach((s) => { if (s.holat !== 'YOPIQ') ish[s.id] = s; });
  const m = oqi_('Majlislar').filter((x) => ish[x.ish] && !x.natija).sort((a, b) => (a.vaqt < b.vaqt ? -1 : 1)), q = (nom, l) => (l.length ? nom + ': ' + l.map((x) => sanaM_(x.vaqt).slice(11) + ' ' + ish[x.ish].nom.slice(0, 70)).join('; ') : '');
  const kut = m.filter((x) => kunga_(x.vaqt) < bugun).length;
  return [q('Bugun sud', m.filter((x) => kunga_(x.vaqt) === bugun)), q(hafta_() === 6 ? 'Dushanbagacha sud' : 'Ertaga sud', m.filter((x) => kunga_(x.vaqt) > bugun && kunga_(x.vaqt) <= keyin)), kut ? 'Natijasi yozilmagan majlis: ' + kut + ' ta' : ''];
}

/* ---------- Avtomatik eslatmalar ---------- */
const TIZIM = { id: '' };
const hafta_ = () => Number(Utilities.formatDate(new Date(), 'Asia/Tashkent', 'u')); // 1 dushanba, 7 yakshanba
// Har soatda: muddat yaqinlashsa, o'tsa va 3 kundan ko'p kechiksa. Har bosqich bir marta. Yakshanba va kechasi jim.
function soatlik() {
  const soat = Number(Utilities.formatDate(new Date(), 'Asia/Tashkent', 'H')), kun = hafta_();
  if (soat < 8 || soat >= 20 || kun === 7) return;
  NAVBAT_.length = 0;
  qulfda_(() => {
    const h = Date.now();
    oqi_('Vazifalar').filter((v) => v.holat === 'JARAYONDA' && v.muddat).forEach((v) => {
      const q = new Date(v.muddat).getTime() - h, b = q > 864e5 * (kun === 6 ? 2 : 1) ? 0 : q > 0 ? 1 : q > -3 * 864e5 ? 2 : 3;
      const e = String(v.eslatma || '').split('|');
      if (b <= (e[0] === v.muddat ? Number(e[1]) : 0) || (b === 1 && h - new Date(v.yaratilgan).getTime() < 3 * 36e5)) return;
      const kim = qolgan_(v), m = v.nom + '. Muddat: ' + sanaM_(v.muddat);
      yangila_('Vazifalar', v, { eslatma: v.muddat + '|' + b });
      if (b === 1) bildir_(kim, TIZIM, v, 'eslatma', 'Vazifa muddati yaqin', m);
      if (b === 2) bildir_(kim, TIZIM, v, 'eslatma', "Vazifa muddati o'tdi", m);
      if (b === 3) {
        const k = Math.floor(-q / 864e5) + ' kun kechikdi';
        bildir_(kim, TIZIM, v, 'eslatma', 'Vazifangiz ' + k, m);
        bildir_(rahbarlar_(v).filter((x) => kim.indexOf(x) < 0), TIZIM, v, 'eslatma', 'Vazifa ' + k, nomlar_(kim) + ': ' + m);
      }
    });
    sudEslat_();
    if (NAVBAT_.length) versiya_(true);
  });
  xabarTarqat_();
}
// Dushanbadan shanbagacha, taxminan 08:30 da: har kimga bugungi holat bitta xabarda. Aytadigan gap bo'lmasa, yuborilmaydi.
function ertalab() {
  if (hafta_() === 7) return;
  NAVBAT_.length = 0;
  qulfda_(() => {
    const sudX = sudXulosa_(), kunS = (d) => Utilities.formatDate(d, 'Asia/Tashkent', 'yyyy-MM-dd'), h = hozir_(), bugun = kunS(new Date()), vz = oqi_('Vazifalar');
    const qator = (nom, l) => (l.length ? nom + ': ' + l.length + ' ta (' + l.slice(0, 3).map((v) => v.nom.slice(0, 70)).join('; ') + (l.length > 3 ? ' va yana ' + (l.length - 3) + ' ta' : '') + ')' : '');
    const kech = (v) => v.muddat < h, bug = (v) => !kech(v) && kunS(new Date(v.muddat)) === bugun, tartib = (a, b) => (a.muddat < b.muddat ? -1 : 1);
    oqi_('Xodimlar').filter((x) => x.faol === 'ha').forEach((x) => {
      const men = { id: x.id, admin: x.rol === 'ADMIN', yonalish: x.yonalish, jamoa: jamoa_(x.id) }, j = vz.filter((v) => v.holat === 'JARAYONDA').sort(tartib);
      const oz = j.filter((v) => qolgan_(v).indexOf(x.id) >= 0), jm = men.admin || men.jamoa.length ? j.filter((v) => (men.admin || nazorat_(v, men)) && oz.indexOf(v) < 0) : [];
      const t = men.admin || men.jamoa.length ? vz.filter((v) => v.holat === 'TEKSHIRUVDA' && boshqaradi_(v, men)).length : 0, r = !!(men.admin || men.jamoa.length);
      const m = (sudchi_(men) ? sudX : []).concat([t ? 'Tasdiqlashingiz kerak: ' + t + ' ta' : '', qator('Jamoada kechikkan', jm.filter(kech)), qator('Jamoada bugun muddati', jm.filter(bug)),
        qator(r ? "O'zingizda kechikkan" : 'Kechikkan', oz.filter(kech)), qator(r ? "O'zingizda bugun muddati" : 'Bugun muddati', oz.filter(bug))]).filter(Boolean).join('\n');
      if (m) bildir_([x.id], TIZIM, TIZIM, 'xulosa', r ? 'Jamoaning bugungi holati' : 'Bugungi ishlaringiz', m);
    });
    if (NAVBAT_.length) versiya_(true);
  });
  xabarTarqat_();
}

/* ---------- Web Push imzosi (VAPID, ES256) ---------- */
const EC = (() => {
  const B0 = BigInt(0), B1 = BigInt(1), B2 = BigInt(2), B3 = BigInt(3), B4 = BigInt(4), B8 = BigInt(8);
  const P = BigInt('0xffffffff00000001000000000000000000000000ffffffffffffffffffffffff'), N = BigInt('0xffffffff00000000ffffffffffffffffbce6faada7179e84f3b9cac2fc632551');
  const G = [BigInt('0x6b17d1f2e12c4247f8bce6e563a440f277037d812deb33a0f4a13945d898c296'), BigInt('0x4fe342e2fe1a7f9b8ee7eb4a7c0f9e162bce33576b315ececbb6406837bf51f5'), B1];
  const m = (a, p) => { const r = a % p; return r < B0 ? r + p : r; };
  const teskari = (a, p) => { let [x, y, u, v] = [m(a, p), p, B1, B0]; while (x > B1) { const q = y / x; [x, y] = [y - q * x, x]; [u, v] = [v - q * u, u]; } return m(u, p); };
  const ikki = ([X, Y, Z]) => {
    if (!Y) return [B0, B1, B0];
    const d = m(Z * Z, P), g = m(Y * Y, P), b = m(X * g, P), a = m(B3 * (X - d) * (X + d), P), x = m(a * a - B8 * b, P);
    return [x, m(a * (B4 * b - x) - B8 * g * g, P), m((Y + Z) * (Y + Z) - g - d, P)];
  };
  const qosh = (A, B) => {
    if (!A[2]) return B; if (!B[2]) return A;
    const z1 = m(A[2] * A[2], P), z2 = m(B[2] * B[2], P), u1 = m(A[0] * z2, P), u2 = m(B[0] * z1, P), s1 = m(A[1] * B[2] * z2, P), s2 = m(B[1] * A[2] * z1, P);
    if (u1 === u2) return s1 === s2 ? ikki(A) : [B0, B1, B0];
    const h = m(u2 - u1, P), r = m(s2 - s1, P), h2 = m(h * h, P), h3 = m(h * h2, P), v = m(u1 * h2, P), x = m(r * r - h3 - B2 * v, P);
    return [x, m(r * (v - x) - s1 * h3, P), m(h * A[2] * B[2], P)];
  };
  const kop = (k) => { let R = [B0, B1, B0], Q = G; while (k) { if (k & B1) R = qosh(R, Q); Q = ikki(Q); k = k >> B1; } const z = teskari(R[2], P), z2 = m(z * z, P); return [m(R[0] * z2, P), m(R[1] * z2 * z, P)]; };
  return { N: N, kop: kop, m: m, teskari: teskari };
})();
const hex64_ = (n) => ('0'.repeat(64) + n.toString(16)).slice(-64);
const baytlar_ = (h) => h.match(/../g).map((x) => { const n = parseInt(x, 16); return n > 127 ? n - 256 : n; });
const b64u_ = (x) => Utilities.base64EncodeWebSafe(x).replace(/=+$/, '');
const son_ = () => EC.m(BigInt('0x' + tasodif_() + tasodif_()), EC.N - BigInt(1)) + BigInt(1);
function vapidKalit_() {
  const d = son_(), q = EC.kop(d);
  return { d: hex64_(d), pub: b64u_(baytlar_('04' + hex64_(q[0]) + hex64_(q[1]))) };
}
function imzo_(matn, dHex) {
  const z = BigInt('0x' + xesh_(matn)), d = BigInt('0x' + dHex);
  for (;;) {
    const k = son_(), r = EC.m(EC.kop(k)[0], EC.N), s = EC.m(EC.teskari(k, EC.N) * (z + r * d), EC.N);
    if (r && s) return b64u_(baytlar_(hex64_(r) + hex64_(s)));
  }
}
function vapidToken_(endpoint, h) {
  const aud = /^https:\/\/[^/]+/.exec(endpoint)[0], k = 'VT_' + xesh_(aud + h.VAPID_PUB).slice(0, 20), bor = kesh_().get(k);
  if (bor) return bor;
  const bosh = b64u_('{"typ":"JWT","alg":"ES256"}'), tana = b64u_(JSON.stringify({ aud: aud, exp: Math.floor(Date.now() / 1000) + 43200, sub: 'mailto:' + h.VAPID_EMAIL }));
  const t = bosh + '.' + tana + '.' + imzo_(bosh + '.' + tana, h.VAPID_D);
  kesh_().put(k, t, 21600);
  return t;
}
