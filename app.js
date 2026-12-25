'use strict';
{
const $ = (s, t = document) => t.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const ilova = $('#ilova'), oyna = $('#oyna');
const H = { d: null, sahifa: 'panel', qidir: '', tab: 'OCHIQ', xodim: '', muhim: '', yon: '', kor: 'royxat', tanla: new Set(), kut: [], qor: {}, javob: '', oy: null, kirishEmail: '', orn: null, band: false };

/* ---------- Yordamchi ---------- */
const IKON = {
  panel: '<path d="M4 4h7v7H4zM13 4h7v4h-7zM13 11h7v9h-7zM4 14h7v6H4z"/>', vazifalar: '<path d="M4 6l2 2 3-3M4 14l2 2 3-3M12 7h8M12 15h8"/>',
  xodimlar: '<circle cx="9" cy="8" r="3.5"/><path d="M3 20c0-3.5 2.7-6 6-6s6 2.5 6 6M16 5a3.5 3.5 0 010 6.5M18 14.500c2 .8 3 2.800 3 5.500"/>',
  tuzilma: '<rect x="9" y="3" width="6" height="5" rx="1"/><rect x="3" y="16" width="6" height="5" rx="1"/><rect x="15" y="16" width="6" height="5" rx="1"/><path d="M12 8v4M6 16v-4h12v4"/>',
  sud: '<path d="M12 4v16M7 20h10M5 7h14M5 7l-3 7h6zM19 7l-3 7h6z"/>',
  kalendar: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8 3v4M16 3v4"/>', hisobot: '<path d="M5 20V10M12 20V4M19 20v-7"/>',
  tarix: '<path d="M4 12a8 8 0 108-8 8 8 0 00-6 2.700L4 9M4 4v5h5M12 8v4l3 2"/>', sozlama: '<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.600 5.600l2.100 2.100M16.300 16.300l2.100 2.100M18.400 5.600l-2.100 2.100M7.700 16.300l-2.100 2.100"/>',
  chiqish: '<path d="M10 4H5v16h5M14 8l4 4-4 4M18 12H9"/>', qong: '<path d="M6 16V11a6 6 0 0112 0v5l2 2H4zM10 21h4"/>', menyu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
};
const ikon = (n) => `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.800" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IKON[n]}</svg>`;
const p2 = (n) => String(n).padStart(2, '0');
const kun = (s) => { const d = new Date(s); return `${p2(d.getDate())}.${p2(d.getMonth() + 1)}.${d.getFullYear()}`; };
const vaqt = (s) => { const d = new Date(s); return `${kun(s)} ${p2(d.getHours())}:${p2(d.getMinutes())}`; };
const maydon = (s) => { const d = new Date(s); return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}T${p2(d.getHours())}:${p2(d.getMinutes())}`; };
const kk = (d) => { d = new Date(d); return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`; };
const odam = (id) => H.d.xodimlar.find((x) => x.id === id);
const ism = (id) => { const x = odam(id); return x ? `${x.ism} ${x.familiya}`.trim() : "Noma'lum"; };
const av = (id) => { const x = odam(id); return `<span class="av" title="${esc(ism(id))}">${esc(((x?.ism || '?')[0] + (x?.familiya || '')[0]).toUpperCase().replace('UNDEFINED', ''))}</span>`; };
const masul = (v) => v.masullar.split(',').filter(Boolean);
const men = () => H.d.men;
try { H.kor = localStorage.kor || 'royxat'; } catch {}
const oxirgi = (u) => u?.oxirgi && (kk(u.oxirgi) === kk(new Date()) ? 'bugun ' + vaqt(u.oxirgi).slice(11) : vaqt(u.oxirgi));
function ulan(x, qisqa) {
  const u = H.d.ulanish?.[x.id]; if (!u) return '';
  if (qisqa) return `<div class="kich"><i class="nuqta ${u.qurilma ? 'bor' : ''}"></i>${u.qurilma ? 'Ulangan' : u.oxirgi ? 'Chiqib ketgan' : 'Hali kirmagan'}</div>`;
  const o = oxirgi(u);
  return `<p class="kich ulan"><i class="nuqta ${u.qurilma ? 'bor' : ''}"></i>${u.qurilma ? `Ulangan${o ? `, oxirgi marta ${o}` : ''}` : u.oxirgi ? `Chiqib ketgan, oxirgi marta ${o}` : 'Hali kirmagan'}${u.qurilma ? `<br>${u.push ? `Bildirishnoma yoqilgan${u.push > 1 ? ` (${u.push} qurilma)` : ''}` : 'Bildirishnoma yoqilmagan, muhim xabar emailga boradi'}` : ''}</p>`;
}
const jamoam = () => men().jamoa || [], rahbar = () => men().admin || jamoam().length > 0;
const YON = { ISLOM: 'Islom moliyasi', IQTISOD: 'Iqtisodiy ishlar' };
const yonN = (v) => (YON[v.yonalish] ? `<span class="nish ${v.yonalish === 'ISLOM' ? 'islom' : 'iqtisod'}">${YON[v.yonalish]}</span>` : '');
// Bosh rahbar hammaning, yo'nalish rahbari o'zi va o'z xodimlarining natijasini ko'radi.
const bor = (x) => x.faol !== 'ochirilgan';
const kuzat = () => H.d.xodimlar.filter((x) => bor(x) && (men().admin ? x.rol !== 'ADMIN' : jamoam().includes(x.id) || x.id === men().id));
const lavozim = (x) => (x.rol === 'ADMIN' ? 'Bosh rahbar' : H.d.xodimlar.some((y) => y.rahbar === x.id && y.faol === 'ha') ? 'Yo\'nalish rahbari' : 'Xodim');
const kech = (v) => v.holat === 'JARAYONDA' && new Date(v.muddat) < new Date();
const HOLAT = { JARAYONDA: ['Bajarilmoqda', ''], TEKSHIRUVDA: ['Tekshiruvda', 'sariq'], BAJARILDI: ['Bajarildi', 'yashil'], BEKOR: ['Bekor qilingan', 'kul'], KECH: ['Kechikkan', 'qizil'] };
const hol = (v) => (kech(v) ? 'KECH' : v.holat);
const nish = (v) => `<span class="nish ${HOLAT[hol(v)][1]}">${HOLAT[hol(v)][0]}</span>`;
const MUHIM = { YUQORI: 'Yuqori', ORTA: "O'rta", PAST: 'Past' };
function qoldi(v) {
  if (v.holat === 'BAJARILDI') return v.tasdiqlangan ? `Tasdiqlangan ${kun(v.tasdiqlangan)}` : 'Tasdiqlangan';
  if (v.holat === 'TEKSHIRUVDA') return 'Rahbar tasdig\'i kutilmoqda';
  if (v.holat === 'BEKOR') return 'Bekor qilingan';
  let s = Math.abs(new Date(v.muddat) - Date.now()) / 6e4 | 0;
  const k = s / 1440 | 0, o = (s % 1440) / 60 | 0;
  return (k ? `${k} kun ${o} soat` : o ? `${o} soat` : `${s} daqiqa`) + (kech(v) ? ' kechikdi' : ' qoldi');
}
// Muddatida bajarilgan = 1, kechikib bajarilgan = 0.5, muddati o'tib bajarilmagan = 0.
// Bir necha kishilik vazifa: kim o'z qismini qachon bajargan.
const qism = (v) => Object.fromEntries(String(v.bajarganlar || '').split(',').map((x) => [x.slice(0, x.indexOf('=')), x.slice(x.indexOf('=') + 1)]).filter(([k]) => k && masul(v).includes(k)));
const guruh = (v) => masul(v).length > 1;
const kutilgan = (v) => { const q = qism(v); return masul(v).filter((x) => !q[x] && odam(x)?.faol === 'ha'); };
const ozimBajardim = (v) => v.holat === 'JARAYONDA' && !!qism(v)[men().id] && kutilgan(v).length > 0;
const oziKiritgan = (v) => v.masullar === v.yaratgan && odam(v.yaratgan)?.rol !== 'ADMIN';
function natija(id) {
  const m = H.d.vazifalar.filter((v) => masul(v).includes(id) && v.holat !== 'BEKOR');
  const t = (v) => qism(v)[id] || v.topshirilgan;
  const b = m.filter((v) => ['BAJARILDI', 'TEKSHIRUVDA'].includes(v.holat) || qism(v)[id]), k = m.filter((v) => kech(v) && !qism(v)[id]);
  const vaqtida = b.filter((v) => !t(v) || t(v) <= v.muddat).length;
  const asos = b.length + k.length;
  return { jami: m.length, faol: m.length - b.length - k.length, bajarildi: b.length, vaqtida, kech: k.length, foiz: asos ? Math.round((vaqtida + (b.length - vaqtida) / 2) / asos * 100) : null };
}
let xt;
function xabar(m, xato) { const d = document.createElement('div'); d.textContent = m; if (xato) d.className = 'x'; const q = $('#xabar'); q.replaceChildren(d); q.hidePopover(); q.showPopover(); clearTimeout(xt); xt = setTimeout(() => q.hidePopover(), xato ? 7000 : 3500); }

/* ---------- Server ---------- */
async function yukla() {
  try {
    H.d = await sorov('hammasi');
    ombor.qoy('korildi', H.d.xabarlar[0]?.yaratilgan || new Date().toISOString());
    chiz();
  } catch (e) {
    if (e.kirish) return kirishga();
    if (!H.d) { ilova.innerHTML = `<div class="kut"><p>Serverga ulanib bo'lmadi. Internetni tekshiring.</p><br><button class="tug asos" data-a="qayta">Qayta urinish</button></div>`; } else xabar(e.message, true);
  }
}
async function amal(tugma, nom, b, gap, keyin) {
  if (H.band) return false;
  H.band = true; if (tugma) tugma.disabled = true;
  try {
    const r = await sorov(nom, b);
    H.d = r._d || await sorov('hammasi');
    H.tanla.clear();
    if (keyin) keyin(r);
    chiz();
    if (gap) xabar(gap);
    return r;
  } catch (e) {
    if (e.kirish) kirishga(); else xabar(e.message === 'Failed to fetch' ? "Internet aloqasi yo'q. O'zgarish saqlanmadi." : e.message, true);
    return false;
  } finally { H.band = false; if (tugma) tugma.disabled = false; }
}
async function tekshir() {
  if (!H.d || H.band || H.tek || document.hidden || H.kut.some((x) => !x.xato)) return;
  H.tek = true;
  try {
    const { ver } = await sorov('yangimi');
    if (ver === H.d.ver || H.band) return;
    const eski = new Set(H.d.xabarlar.map((x) => x.id)), d = await sorov('hammasi');
    if (H.band) return;
    H.d = d;
    ombor.qoy('korildi', d.xabarlar[0]?.yaratilgan || '');
    const yangi = d.xabarlar.filter((x) => !x.oqilgan && !eski.has(x.id) && !(chatda(x.vazifa) && CHAT_TUR.includes(x.tur)));
    H.jonli = Date.now();
    if (yangi.length) xabar(yangi.length > 1 ? `${yangi.length} ta yangi bildirishnoma` : `${yangi[0].sarlavha}: ${yangi[0].matn}`);
    chiz(true);
  } catch (e) { if (e.kirish) kirishga(); } finally { H.tek = false; }
}

/* ---------- Kirish ---------- */
function kirishga() { H.d = null; ombor.och('token'); if (oyna.open) oyna.close(); kirishChiz(false); }
function kirishChiz(kod) {
  ilova.innerHTML = `<div class="kirish"><div class="chap"><div class="brend"><img src="icon-192.png" alt="">JAMOA</div>
  <div><h1>Jamoa ishi bir joyda, muddati nazoratda.</h1><p>Vazifa berilganda va bajarilganda bildirishnoma keladi. Har kim o'z emaili bilan kiradi.</p></div><p class="kich">ADL LEX</p></div>
  <form id="${kod ? 'f-kod' : 'f-email'}"><h1>${kod ? 'Kodni kiriting' : 'Tizimga kirish'}</h1>
  <p class="xira">${kod ? `6 xonali kod ${esc(H.kirishEmail)} manziliga yuborildi. Kelmasa, "Spam" papkasini ham qarang.` : 'Emailingizni yozing, kirish kodini yuboramiz. Parol kerak emas.'}</p>
  ${kod ? '<label>Kirish kodi<input id="kod" inputmode="numeric" autocomplete="one-time-code" maxlength="7" required></label>' : `<label>Email<input id="email" type="email" autocomplete="email" required value="${esc(H.kirishEmail)}"></label>`}
  <p class="xatolik" role="alert"></p><button class="tug asos" style="width:100%">${kod ? 'Kirish' : 'Kod olish'}</button>
  ${kod ? '<button type="button" class="tug" style="width:100%;margin-top:10px" data-a="boshqa-email">Boshqa email yoki yangi kod</button>' : ''}</form></div>`;
  $('form input').focus();
}

/* ---------- Qobiq ---------- */
const SAHIFA = () => [['panel', 'Boshqaruv paneli'], ['vazifalar', 'Vazifalar'], ['tuzilma', 'Tuzilma'], ...(men().admin ? [['xodimlar', 'Xodimlar']] : []), ['kalendar', 'Kalendar'], ...(H.d.sud ? [['sud', 'Sud ishlari']] : []),
  ...(rahbar() ? [['hisobot', 'Hisobotlar'], ['tarix', 'Faoliyat tarixi']] : []), ['sozlama', 'Sozlamalar']];
function chiz(fon) {
  if (!H.d) return;
  const f = document.activeElement, fid = f?.id, poz = f?.selectionStart, y = scrollY, menyu = $('aside')?.classList.contains('ochiq');
  const oqilmagan = H.d.xabarlar.filter((x) => !x.oqilgan).length, k = H.d.vazifalar.filter((v) => (kech(v) && !ozimBajardim(v)) || (v.boshqara && v.holat === 'TEKSHIRUVDA')).length;
  document.title = (oqilmagan ? `(${oqilmagan}) ` : '') + 'JAMOA';
  if (navigator.setAppBadge) (oqilmagan ? navigator.setAppBadge(oqilmagan) : navigator.clearAppBadge()).catch(() => {});
  ilova.innerHTML = `<div class="tuz"><aside class="${menyu ? 'ochiq' : ''}"><div class="brend"><img src="icon-192.png" alt="">JAMOA</div>
  ${SAHIFA().map(([a, n]) => [a, a === 'panel' && !rahbar() ? 'Mening ishlarim' : n]).map(([a, n]) => `<button data-s="${a}" ${H.sahifa === a ? 'aria-current="page"' : ''}>${ikon(a)}${n}${a === 'sud' && sudDiqqat() ? `<b class="son" title="Natijasi yozilmagan majlis">${sudDiqqat()}</b>` : ''}${a === 'vazifalar' && k ? `<b class="son" title="E'tibor talab qiladi: kechikkan yoki tasdiq kutmoqda">${k}</b>` : ''}</button>`).join('')}
  <div class="kim"><strong>${esc(ism(men().id))}</strong><div class="kich">${lavozim(odam(men().id))}</div></div><button data-a="chiqish">${ikon('chiqish')}Chiqish</button></aside>
  <div><div class="yuq"><button class="tug menyu" data-a="menyu" aria-label="Menyu">${ikon('menyu')}</button><div class="bosh"><input id="qidir" type="search" placeholder="Vazifa qidirish" aria-label="Vazifa qidirish" value="${esc(H.qidir)}"></div>
  <button class="tug qong" data-a="xabarlar" aria-label="Bildirishnomalar, ${oqilmagan} ta o'qilmagan">${ikon('qong')}${oqilmagan ? `<b>${oqilmagan > 99 ? '99+' : oqilmagan}</b>` : ''}</button></div>
  <main>${H.banner || ''}${KOR[H.sahifa]()}</main></div></div>`;
  if (fid && $('#' + CSS.escape(fid), ilova)) { const e = $('#' + CSS.escape(fid), ilova); e.focus(); try { e.setSelectionRange(poz, poz); } catch {} }
  scrollTo(0, y);
  if (oyna.open && oyna.dataset.v && !(fon && document.activeElement?.id === 'jar')) { if (vz(oyna.dataset.v)) vazifaOyna(oyna.dataset.v); else if (sudI(oyna.dataset.v)) sudOyna(oyna.dataset.v); else oyna.close(); }
}
const vz = (id) => H.d.vazifalar.find((v) => v.id === id);
const sarl = (n, t, o = '') => `<div class="sarl"><div><h1>${n}</h1><p class="xira">${t}</p></div>${o}</div>`;
const yangiT = () => `<button class="tug asos" data-a="yangi">${rahbar() ? 'Yangi vazifa' : "O'zimga vazifa kiritish"}</button>`;
const tugma = (t, a, id, m) => `<button class="tug kichik ${t}" ${a} data-id="${id}">${m}</button>`;
const kunBoshi = (d) => { d = new Date(d); d.setHours(0, 0, 0, 0); return d; };
const kunFarq = (s) => Math.round((kunBoshi(s) - kunBoshi(new Date())) / 864e5);
// Muddat ustuni: rahbar bir qarashda nima bo'layotganini ko'rsin.
function muddatU(v) {
  const s = vaqt(v.muddat).slice(11);
  if (v.holat === 'TEKSHIRUVDA') return ['Topshirgan ' + kun(v.topshirilgan), v.topshirilgan > v.muddat ? 'muddatidan kech' : 'muddatida', v.topshirilgan > v.muddat ? 'sariqm' : 'yashilm'];
  if (v.holat === 'BAJARILDI') return ['Bajarilgan ' + kun(v.topshirilgan || v.tasdiqlangan || v.muddat), v.topshirilgan > v.muddat ? 'muddatidan kech' : 'muddatida', ''];
  if (v.holat === 'BEKOR') return ['Bekor qilingan', '', ''];
  const f = kunFarq(v.muddat);
  if (kech(v)) return [f ? `${-f} kun kechikdi` : 'Bugun kechikdi', vaqt(v.muddat), 'qizilm'];
  return [f === 0 ? 'Bugun ' + s : f === 1 ? 'Ertaga ' + s : f + ' kun qoldi', vaqt(v.muddat), f <= 1 ? 'sariqm' : ''];
}
function amallar(v) {
  const m = masul(v).includes(men().id), b = [];
  if (v.holat === 'TEKSHIRUVDA' && v.boshqara) b.push(tugma('ok', 'data-q="tasdiqla"', v.id, 'Tasdiqlash'), tugma('', 'data-a="qaytar"', v.id, 'Qaytarish'));
  if (v.holat === 'JARAYONDA') {
    if (m && !ozimBajardim(v)) b.push(tugma('ok', 'data-a="topshir"', v.id, guruh(v) ? 'Qismim bajarildi' : 'Bajarildi'));
    if (rahbar() && kutilgan(v).some((x) => x !== men().id)) b.push(tugma('', 'data-q="eslat"', v.id, 'Eslatish'));
    if (v.boshqara) b.push(tugma('', 'data-a="muddat"', v.id, 'Muddat'));
  }
  return b.join('');
}
// Bitta vazifa qatori. t: tanlash katakchasi, x: mas'ullar ustuni.
function qator(v, { t = false, x = true } = {}) {
  const [a, b, r] = muddatU(v), iz = H.d.izohlar.filter((i) => i.vazifa === v.id).length, fl = H.d.fayllar.filter((f) => f.vazifa === v.id).length;
  const qb = Object.keys(qism(v)).length, q = [oziKiritgan(v) && (v.yaratgan === men().id ? "O'zim kiritganman" : "O'zi kiritgan"), v.holat === 'JARAYONDA' && guruh(v) && qb && `${qb}/${masul(v).length} kishi bajardi`, YON[v.yonalish], v.kategoriya !== 'Umumiy' && v.kategoriya, iz && iz + ' xabar', fl && fl + ' fayl', v.holat === 'JARAYONDA' && !(guruh(v) && qb) && Number(v.jarayon) > 0 && v.jarayon + '% bajarilgan'].filter(Boolean).map(esc).join(' · ');
  return `<div class="qv ${hol(v)} ${x ? '' : 'xsiz'}">${t ? `<label class="kat"><input type="checkbox" data-t="${v.id}" ${H.tanla.has(v.id) ? 'checked' : ''} aria-label="Tanlash: ${esc(v.nom)}"></label>` : ''}
  <button class="vz" data-v="${v.id}"><strong>${esc(v.nom)}</strong><span class="kich xira">${oqilmagan(v.id).length ? `<b class="nish yangi-x">${oqilmagan(v.id).length} yangi xabar</b> ` : ''}${v.muhimlik === 'YUQORI' ? '<b class="qizilm">Muhim</b> ' : ''}${v.holat === 'JARAYONDA' && v.qaytarish_sababi ? `<b class="sariqm">Qaytarilgan: ${esc(v.qaytarish_sababi.slice(0, 80))}</b> ` : ''}${q}</span></button>
  ${x ? `<span class="qm">${masul(v).slice(0, 3).map(av).join('')}<span class="kich">${masul(v).length === 1 ? esc(ism(masul(v)[0])) : masul(v).map((y) => esc(odam(y)?.ism || '')).join(', ')}</span></span>` : ''}
  <span class="qd"><strong class="${r}">${a}</strong><span class="kich xira">${b}</span></span><span class="qa">${amallar(v)}</span></div>`;
}
const TAB = { OCHIQ: ['Ochiq', (v) => ['JARAYONDA', 'TEKSHIRUVDA'].includes(v.holat)], KECH: ['Kechikkan', kech], TEKSHIRUVDA: ['Tasdiq kutmoqda', (v) => v.holat === 'TEKSHIRUVDA'], JARAYONDA: ['Bajarilmoqda', (v) => hol(v) === 'JARAYONDA'], BAJARILDI: ['Bajarilgan', (v) => v.holat === 'BAJARILDI'], BEKOR: ['Bekor qilingan', (v) => v.holat === 'BEKOR'], HAMMASI: ['Hammasi', () => true] };
const TART = { KECH: 0, JARAYONDA: 1, TEKSHIRUVDA: 2, BAJARILDI: 3, BEKOR: 4 };
const tartib = (a, b) => TART[hol(a)] - TART[hol(b)] || (TART[hol(a)] < 2 ? a.muddat.localeCompare(b.muddat) : String(b.topshirilgan).localeCompare(String(a.topshirilgan)));
// Tab'dan tashqari hamma filtr (tab yonidagi sonlar shu ro'yxatdan hisoblanadi).
function filtrlangan() {
  const q = H.qidir.trim().toLowerCase();
  return H.d.vazifalar.filter((v) => (!q || (v.nom + ' ' + v.tavsif + ' ' + v.kategoriya + ' ' + masul(v).map(ism).join(' ')).toLowerCase().includes(q)) && (!H.xodim || masul(v).includes(H.xodim)) && (!H.muhim || v.muhimlik === H.muhim) && (!H.yon || (v.yonalish || 'UMUMIY') === H.yon)).sort(tartib);
}
function yuklama(id) {
  const m = H.d.vazifalar.filter((v) => masul(v).includes(id) && !(v.holat === 'JARAYONDA' && qism(v)[id])), n = (f) => m.filter(f).length;
  return { ochiq: n((v) => hol(v) === 'JARAYONDA'), kech: n(kech), tek: n((v) => v.holat === 'TEKSHIRUVDA') };
}
const blok = (n, soni, izoh, ichi, tab, rang = '') => `<section class="karta blok"><header><h2>${n} <span class="soni ${rang}">${soni}</span></h2>${izoh ? `<span class="kich xira">${izoh}</span>` : ''}${tab ? `<button class="tug kichik" data-h="${tab}">Hammasi</button>` : ''}</header>${ichi}</section>`;
const opt = (r, t) => r.map(([a, n]) => `<option value="${esc(a)}" ${a === t ? 'selected' : ''}>${esc(n)}</option>`).join('');

const KOR = {
  panel() {
    const v = [...H.d.vazifalar].sort(tartib), yaqin = (x) => hol(x) === 'JARAYONDA' && kunFarq(x.muddat) <= 7, meniki = v.filter((x) => masul(x).includes(men().id));
    if (!rahbar()) return KOR.ishlarim(meniki);
    const T = v.filter((x) => x.holat === 'TEKSHIRUVDA' && x.boshqara).sort((a, b) => a.topshirilgan.localeCompare(b.topshirilgan)), K = v.filter((x) => kech(x) && (!masul(x).includes(men().id) || masul(x).length > 1)), Y = v.filter((x) => yaqin(x) && (!masul(x).includes(men().id) || masul(x).length > 1));
    const oz = men().admin ? meniki.filter((x) => x.holat === 'JARAYONDA' && !ozimBajardim(x)) : meniki.filter((x) => ['JARAYONDA', 'TEKSHIRUVDA'].includes(x.holat));
    const x = kuzat().filter((e) => e.faol === 'ha' && e.id !== men().id).map((e) => [e, yuklama(e.id)]).sort((a, b) => b[1].kech - a[1].kech || b[1].ochiq - a[1].ochiq), eng = Math.max(1, ...x.map(([, y]) => y.ochiq + y.kech + y.tek));
    const bir = [['KECH', 'Kechikkan', v.filter(kech).length, 'qizilm'], ['TEKSHIRUVDA', 'Tasdiq kutmoqda', v.filter((y) => y.holat === 'TEKSHIRUVDA').length, 'sariqm'], ['JARAYONDA', 'Bajarilmoqda', v.filter((y) => hol(y) === 'JARAYONDA').length, ''], ['BAJARILDI', 'Bajarilgan', v.filter((y) => y.holat === 'BAJARILDI').length, 'yashilm']];
    const s5 = (r) => r.slice(0, 5);
    return sarl('Boshqaruv paneli', kun(new Date()), yangiT()) + `<div class="son4">${bir.map(([a, m, n, c]) => `<button class="karta" data-h="${a}"><strong class="${n ? c : 'xira'}">${n}</strong><span>${m}</span></button>`).join('')}</div>
    <div class="panel"><div>
    ${blok('Tasdiqlashingiz kerak', T.length, T.length > 1 ? 'Eng oldin topshirilgani birinchi' : '', T.length ? s5(T).map((y) => qator(y)).join('') + (T.length > 5 ? `<button class="yana" data-h="TEKSHIRUVDA">Yana ${T.length - 5} ta, birdaniga tasdiqlash ham mumkin</button>` : '') : '<p class="bosh-q">Tasdiqlanadigan vazifa yo\'q.</p>', T.length ? 'TEKSHIRUVDA' : '', T.length ? 'sariq' : '')}
    ${blok('Kechikkan vazifalar', K.length, '', K.length ? s5(K).map((y) => qator(y)).join('') + (K.length > 5 ? `<button class="yana" data-h="KECH">Yana ${K.length - 5} ta</button>` : '') : '<p class="bosh-q">Kechikkan vazifa yo\'q.</p>', K.length ? 'KECH' : '', K.length ? 'qizil' : '')}
    ${blok('Yaqin 7 kunda muddati keladi', Y.length, '', Y.length ? s5(Y).map((y) => qator(y)).join('') : '<p class="bosh-q">Yaqin kunlarda muddat yo\'q.</p>', Y.length > 5 ? 'JARAYONDA' : '')}
    ${oz.length ? blok("O'zimning vazifalarim", oz.length, '', s5(oz).map((y) => qator(y, { x: false })).join(''), '') : ''}
    </div><div>${blok('Xodimlar', x.length, '', x.map(([e, y]) => `<div class="xq"><button class="xq-b" data-xv="${e.id}"><i class="nuqta ${H.d.ulanish?.[e.id]?.qurilma ? 'bor' : ''}" title="${H.d.ulanish?.[e.id]?.qurilma ? 'Ulangan' : 'Ulanmagan'}"></i><strong>${esc(ism(e.id))}</strong><span class="kich">${[y.kech && `<b class="qizilm">${y.kech} kechikkan</b>`, y.ochiq && `${y.ochiq} jarayonda`, y.tek && `${y.tek} tekshiruvda`].filter(Boolean).join(', ') || '<span class="xira">Ochiq vazifasi yo\'q</span>'}</span>
      <span class="kich xira">${H.d.ulanish?.[e.id]?.oxirgi ? `Oxirgi marta kirgan: ${oxirgi(H.d.ulanish[e.id])}` : 'Ilovaga hali kirmagan'}</span>
      <span class="yuk" aria-hidden="true"><i class="qizilf" style="width:${y.kech / eng * 100}%"></i><i class="kof" style="width:${y.ochiq / eng * 100}%"></i><i class="sariqf" style="width:${y.tek / eng * 100}%"></i></span></button>${men().admin || jamoam().includes(e.id) ? `<button class="tug kichik" data-a="yangi" data-kimga="${e.id}" aria-label="${esc(ism(e.id))}ga vazifa berish">+ Vazifa</button>` : ''}</div>`).join(''))}</div></div>`;
  },
  // Xodimning ish stoli: nimani birinchi qilish kerakligi tepada.
  ishlarim(m) {
    const kt = m.filter(ozimBajardim), f = (g) => m.filter((x) => g(x) && !ozimBajardim(x)), K = f(kech), B = f((x) => hol(x) === 'JARAYONDA' && kunFarq(x.muddat) <= 1), Q = f((x) => hol(x) === 'JARAYONDA' && kunFarq(x.muddat) > 1), T = f((x) => x.holat === 'TEKSHIRUVDA'), D = f((x) => x.holat === 'BAJARILDI').slice(0, 5), n = natija(men().id);
    const b = (nom, r, izoh, rang) => (r.length ? blok(nom, r.length, izoh, r.map((x) => qator(x, { x: false })).join(''), '', rang) : '');
    return sarl('Mening ishlarim', `${kun(new Date())}${n.foiz === null ? '' : ` · Natijam ${n.foiz}%`}`, yangiT()) + `<div class="tor">${K.length + B.length + Q.length ? '' : '<section class="karta"><p class="bosh-q">Hozir bajariladigan vazifa yo\'q. Yangi vazifa kelsa, shu yerda chiqadi.</p></section>'}
    ${b('Kechikkan, birinchi shuni bajaring', K, '', 'qizil')}${b('Bugun va ertaga', B, '', 'sariq')}${b('Keyingi vazifalar', Q, '')}${b('Hamkasblaringiz kutilmoqda', kt, "O'z qismingizni bajargansiz")}${b('Rahbar tekshirmoqda', T, 'Sizdan hozircha ish talab qilinmaydi')}${b("So'nggi bajarilganlar", D, '')}</div>`;
  },
  vazifalar() {
    const r = filtrlangan(), l = r.filter(TAB[H.tab][1]), tn = H.tab === 'TEKSHIRUVDA' ? l.filter((v) => v.boshqara) : [], fl = H.xodim || H.muhim || H.yon || H.qidir;
    const tabs = Object.entries(TAB).filter(([k, t]) => k !== 'BEKOR' || r.some(t[1]) || H.tab === 'BEKOR').map(([k, t]) => `<button data-tab="${k}" ${H.tab === k ? 'aria-current="true"' : ''}>${t[0]} <b class="${k === 'KECH' && r.some(kech) ? 'qizilm' : ''}">${r.filter(t[1]).length}</b></button>`).join('');
    const f = `<div class="tabs">${tabs}</div><div class="filtr">
    ${rahbar() ? `<select id="f-xodim" aria-label="Xodim">${opt([['', 'Barcha xodimlar'], ...H.d.xodimlar.filter((x) => (men().admin && x.rol !== 'ADMIN' && bor(x)) || H.d.vazifalar.some((v) => masul(v).includes(x.id))).map((x) => [x.id, ism(x.id)])], H.xodim)}</select>
    <select id="f-yon" aria-label="Yo'nalish">${opt([['', "Barcha yo'nalishlar"], ...Object.entries(YON), ['UMUMIY', 'Umumiy']], H.yon)}</select>` : ''}
    <select id="f-muhim" aria-label="Muhimlik">${opt([['', 'Barcha darajalar'], ...Object.entries(MUHIM)], H.muhim)}</select>${fl ? '<button class="tug" data-a="tozala">Filtrni tozalash</button>' : ''}
    <div class="korin" role="group" aria-label="Ko'rinish">${[['royxat', "Ro'yxat"], ...(rahbar() ? [['xodim', "Xodimlar bo'yicha"]] : []), ['kanban', 'Ustunlar']].map(([k, n]) => `<button data-kor="${k}" aria-pressed="${H.kor === k}">${n}</button>`).join('')}</div></div>`;
    const tanla = tn.length > 1 ? `<div class="tanla-p"><label><input type="checkbox" id="t-hamma" ${tn.every((v) => H.tanla.has(v.id)) ? 'checked' : ''}>Hammasini tanlash</label><button class="tug kichik ok" data-a="birdan" ${H.tanla.size ? '' : 'hidden'}>Tanlanganlarni tasdiqlash (${H.tanla.size})</button></div>` : '';
    const bosh = '<p class="kut">Bu yerda vazifa yo\'q.</p>';
    let ich;
    if (H.kor === 'kanban') ich = `<div class="kanban">${['KECH', 'JARAYONDA', 'TEKSHIRUVDA', 'BAJARILDI'].map((h) => { const g = r.filter((v) => hol(v) === h); return `<section><h2>${TAB[h][0]} <span class="soni">${g.length}</span></h2>${g.slice(0, 40).map((v) => `<div class="karta kk">${qator(v)}</div>`).join('')}</section>`; }).join('')}</div>`;
    else if (H.kor === 'xodim' && rahbar()) {
      const e = [...new Set(l.flatMap(masul))].filter((i) => !H.xodim || i === H.xodim).map((i) => [i, l.filter((v) => masul(v).includes(i))]).sort((a, b) => b[1].filter(kech).length - a[1].filter(kech).length || b[1].length - a[1].length);
      ich = e.map(([i, g]) => blok(esc(ism(i)), g.length, g.filter(kech).length ? `<b class="qizilm">${g.filter(kech).length} kechikkan</b>` : '', g.map((v) => qator(v, { x: false })).join(''))).join('') || bosh;
    } else ich = `<section class="karta blok">${tanla}${l.map((v) => qator(v, { t: tn.length > 1 && v.boshqara })).join('') || bosh}</section>`;
    return sarl('Vazifalar', `${H.kor === 'kanban' ? r.length : l.length} ta vazifa`, yangiT()) + f + ich;
  },
  tuzilma() {
    const f = H.d.xodimlar.filter((x) => x.faol === 'ha'), bosh = f.filter((x) => x.rol === 'ADMIN'), boshliq = (x) => f.some((y) => y.rahbar === x.id);
    const yonR = f.filter((x) => x.rol !== 'ADMIN' && boshliq(x)), alohida = f.filter((x) => x.rol !== 'ADMIN' && !boshliq(x) && !f.some((y) => y.id === x.rahbar));
    const quti = (x, t = '') => `<div class="quti ${t} ${x.id === men().id ? 'men' : ''}">${av(x.id)}<div><strong>${esc(ism(x.id))}</strong><div class="kich">${esc(x.lavozim)}</div>${x.id === men().id ? '' : ulan(x, true)}</div>${men().admin ? `<button class="tug" data-x="${x.id}">Tahrirlash</button>` : ''}</div>`;
    return sarl('Tuzilma', "Kim kimga vazifa beradi va kimni nazorat qiladi", men().admin ? '<button class="tug asos" data-a="xodim-yangi">Xodim qo\'shish</button>' : '') + `<div class="sxema"><div class="tepa">${bosh.map((x) => quti(x, 'bosh-r')).join('')}<p class="kich xira">Bosh rahbar: hamma yo'nalish, hamma xodimga vazifa beradi va nazorat qiladi</p></div>
    <div class="shox">${yonR.map((x) => `<section class="karta"><h2>${YON[x.yonalish] ? yonN(x) : "Yo'nalish belgilanmagan"}</h2>${quti(x, 'yon-r')}<p class="kich xira">Quyidagi xodimlarga vazifa beradi va nazorat qiladi:</p><div class="past-x">${f.filter((y) => y.rahbar === x.id).map((y) => quti(y)).join('')}</div></section>`).join('')}
    ${alohida.length ? `<section class="karta"><h2><span class="nish kul">Bosh rahbarga bevosita</span></h2><div class="past-x tekis">${alohida.map((y) => quti(y)).join('')}</div></section>` : ''}</div></div>`;
  },
  xodimlar() {
    const u = Object.values(H.d.ulanish || {});
    return sarl('Xodimlar', `${u.length} ta faol hisob, ${u.filter((y) => y.qurilma).length} tasi ulangan, ${u.filter((y) => y.push).length} tasida bildirishnoma yoqilgan`, '<button class="tug asos" data-a="xodim-yangi">Xodim qo\'shish</button>') + `<section class="karta blok">${H.d.xodimlar.filter(bor).map((x) => { const y = yuklama(x.id), n = natija(x.id); return `<div class="xr">${av(x.id)}
    <div class="xr-k"><strong>${esc(ism(x.id))}</strong>${x.faol === 'ha' ? '' : ' <span class="nish kul">Nofaol</span>'}<div class="kich xira">${esc(x.lavozim)}</div><div class="kich uzun">${esc(x.email)}${x.telefon ? '<br>' + esc(x.telefon) : ''}</div></div>
    <div class="kich"><strong>${lavozim(x)}</strong> ${yonN(x)}${odam(x.rahbar) ? `<br>Rahbari: ${esc(ism(x.rahbar))}` : ''}${ulan(x)}</div>
    <button class="xr-s" data-xv="${x.id}" aria-label="${esc(ism(x.id))} vazifalari"><span><b class="${y.kech ? 'qizilm' : ''}">${y.kech}</b>kechikkan</span><span><b>${y.ochiq}</b>jarayonda</span><span><b>${y.tek}</b>tekshiruvda</span><span><b>${n.foiz === null ? '-' : n.foiz + '%'}</b>natija</span></button>
    <span class="qa">${x.faol === 'ha' ? `<button class="tug kichik asos" data-a="yangi" data-kimga="${x.id}">+ Vazifa</button>` : ''}<button class="tug kichik" data-x="${x.id}">Tahrirlash</button></span></div>`; }).join('')}</section>`;
  },
  kalendar() {
    const o = H.oy || new Date(new Date().getFullYear(), new Date().getMonth(), 1), y = o.getFullYear(), m = o.getMonth(), bosh = (new Date(y, m, 1).getDay() + 6) % 7, soni = new Date(y, m + 1, 0).getDate();
    const OY = ['Yanvar', 'Fevral', 'Mart', 'Aprel', 'May', 'Iyun', 'Iyul', 'Avgust', 'Sentabr', 'Oktabr', 'Noyabr', 'Dekabr'], b = kk(new Date());
    return sarl(`${OY[m]} ${y}`, 'Vazifalar muddati bo\'yicha', '<div><button class="tug" data-oy="-1">Oldingi</button> <button class="tug" data-oy="0">Bugun</button> <button class="tug" data-oy="1">Keyingi</button></div>') + `<div class="oy">${['Du', 'Se', 'Cho', 'Pa', 'Ju', 'Sha', 'Ya'].map((x) => `<div class="hk">${x}</div>`).join('')}${'<div class="bosq"></div>'.repeat(bosh)}${[...Array(soni)].map((_, i) => { const k = `${y}-${p2(m + 1)}-${p2(i + 1)}`; return `<div class="${k === b ? 'bugun' : ''}"><span class="kich">${i + 1}</span>${H.d.vazifalar.filter((v) => v.holat !== 'BEKOR' && kk(v.muddat) === k).map((v) => `<button class="${HOLAT[hol(v)][1]}" data-v="${v.id}" title="${esc(v.nom)}">${esc(v.nom)}</button>`).join('')}</div>`; }).join('')}${'<div class="bosq"></div>'.repeat((7 - (bosh + soni) % 7) % 7)}</div>`;
  },
  sud() {
    if (!H.d.sud) return '';
    const { ishlar, majlislar } = H.d.sud, ochiq = ishlar.filter((s) => s.bosqich !== 'YOPIQ'), hz = new Date().toISOString(), ml = majlislar.filter((m) => sudI(m.ish)).sort((a, b) => a.vaqt.localeCompare(b.vaqt));
    const kutgan = ml.filter((m) => sudKutgan(m)), yaqin = ml.filter((m) => !m.natija && m.vaqt > hz && sudI(m.ish).bosqich !== 'YOPIQ'), md = ochiq.flatMap((s) => s.muddatlar.filter((d) => d.biz && kunFarq(d.sana) <= 45).map((d) => [s, d])).sort((a, b) => a[1].sana.localeCompare(b[1].sana));
    const o = H.sudOy || new Date(new Date().getFullYear(), new Date().getMonth(), 1), y = o.getFullYear(), m = o.getMonth(), bosh = (new Date(y, m, 1).getDay() + 6) % 7, soni = new Date(y, m + 1, 0).getDate(), b = kk(new Date());
    const kunIchi = (k) => ml.filter((x) => kk(x.vaqt) === k).map((x) => `<button class="${sudKutgan(x) ? 'qizil' : x.natija === 'QOLDIRILDI' ? 'kul' : x.natija ? 'yashil' : ''}" data-sv="${x.ish}" title="${esc(vaqt(x.vaqt).slice(11) + ' ' + sudI(x.ish).nom)}">${vaqt(x.vaqt).slice(11)} ${esc(sudI(x.ish).nom)}</button>`).join('')
      + ochiq.flatMap((s) => s.muddatlar.filter((d) => d.biz && d.sana === k).map((d) => `<button class="sariq" data-sv="${s.id}" title="${esc(`${d.nom}: ${s.nom} (IPK ${d.modda}-modda)`)}">Muddat: ${esc(s.nom)}</button>`)).join('');
    const mq = (x) => { const s = sudI(x.ish), f = kunFarq(x.vaqt); return `<div class="sq"><button class="vz" data-sv="${s.id}"><strong class="${sudKutgan(x) ? 'qizilm' : f <= 1 ? 'sariqm' : ''}">${sudKutgan(x) ? vaqt(x.vaqt) : (f === 0 ? 'Bugun ' : f === 1 ? 'Ertaga ' : f + ' kundan keyin, ' + kun(x.vaqt) + ' ') + vaqt(x.vaqt).slice(11)}</strong><span>${esc(s.nom)}</span>${[s.sud, x.xona, s.kim].some(Boolean) ? `<span class="kich xira">${esc([s.sud, x.xona, s.kim && 'Boradi: ' + s.kim].filter(Boolean).join(' · '))}</span>` : ''}</button>${x.vaqt <= hz || f === 0 ? `<button class="tug kichik ok" data-mn="${x.id}">Natijani yozish</button>` : ''}</div>`; };
    return sarl('Sud ishlari', `${ochiq.length} ta ochiq ish, ${yaqin.length} ta belgilangan majlis`, '<div class="tez" style="margin:0"><button class="tug" data-a="kodeks">Sud bosqichlari</button><button class="tug asos" data-a="sud-yangi">Yangi sud ishi</button></div>') + `<div class="panel"><div>
    <section class="karta blok"><header><h2>${OYLAR[m]} ${y}</h2><span class="tez" style="margin:0 0 0 auto"><button class="tug kichik" data-soy="-1">Oldingi</button><button class="tug kichik" data-soy="0">Bugun</button><button class="tug kichik" data-soy="1">Keyingi</button></span></header><div class="ox"><div class="oy sud-oy">${['Du', 'Se', 'Cho', 'Pa', 'Ju', 'Sha', 'Ya'].map((x) => `<div class="hk">${x}</div>`).join('')}${'<div class="bosq"></div>'.repeat(bosh)}${[...Array(soni)].map((_, i) => { const k = `${y}-${p2(m + 1)}-${p2(i + 1)}`; return `<div class="${k === b ? 'bugun' : ''}"><span class="kich">${i + 1}</span>${kunIchi(k)}</div>`; }).join('')}${'<div class="bosq"></div>'.repeat((7 - (bosh + soni) % 7) % 7)}</div></div>
    <p class="kich xira" style="padding:10px 18px"><i class="belgi b"></i>Majlis <i class="belgi sariqf"></i>Bizning protsessual muddat <i class="belgi qizilf"></i>Natijasi yozilmagan</p></section>
    ${blok('Ishlar', ochiq.length, '', ochiq.map((s) => { const n = yaqin.find((x) => x.ish === s.id), d = s.muddatlar.find((x) => x.biz && kunFarq(x.sana) >= 0); return `<button class="sr" data-sv="${s.id}"><span><strong>${esc(s.nom)}</strong><span class="kich xira">${esc([s.raqam && 'Ish ' + s.raqam, s.sud, TARAF[s.taraf]].filter(Boolean).join(' · '))}</span></span><span><span class="nish iqtisod">${SUD_B[s.bosqich][0]}</span></span><span class="kich">${n ? `<strong>Majlis: ${vaqt(n.vaqt)}</strong>` : '<span class="xira">Majlis belgilanmagan</span>'}${d ? `<br>${esc(d.nom)}: <strong class="${kunFarq(d.sana) <= 7 ? 'qizilm' : ''}">${kun(d.sana)}</strong>` : ''}</span></button>`; }).join('') || '<p class="bosh-q">Hali sud ishi kiritilmagan. "Yangi sud ishi"ni bosing.</p>', '')}
    ${ishlar.length > ochiq.length ? blok('Yopilgan ishlar', ishlar.length - ochiq.length, '', ishlar.filter((s) => s.bosqich === 'YOPIQ').map((s) => `<button class="sr" data-sv="${s.id}"><span><strong>${esc(s.nom)}</strong><span class="kich xira">${esc(s.sud)}</span></span></button>`).join(''), '') : ''}
    </div><div>${kutgan.length ? blok('Natijasini yozing', kutgan.length, '', kutgan.map(mq).join(''), '', 'qizil') : ''}${blok('Yaqin majlislar', yaqin.length, '', yaqin.slice(0, 8).map(mq).join('') || '<p class="bosh-q">Belgilangan majlis yo\'q.</p>', '')}
    ${blok('Bizning muddatlar', md.length, 'Yaqin 45 kun', md.map(([s, d]) => `<div class="sq"><button class="vz" data-sv="${s.id}">${muddatS(d)}<span>${esc(d.nom)}</span><span class="kich xira">${esc(s.nom)} · IPK ${d.modda}-modda</span></button></div>`).join('') || '<p class="bosh-q">Yaqin muddat yo\'q.</p>', '')}</div></div>`;
  },
  hisobot() {
    const v7 = H.d.vazifalar, son = [...Array(7)].map((_, i) => { const d = new Date(); d.setDate(d.getDate() - 6 + i); const k = kk(d); return [k, v7.filter((y) => kk(y.yaratilgan) === k).length, v7.filter((y) => y.topshirilgan && kk(y.topshirilgan) === k).length]; }), eng = Math.max(1, ...son.flatMap((y) => [y[1], y[2]]));
    const x = kuzat();
    return sarl('Hisobotlar', "Xodimlar bo'yicha umumiy natija", '<button class="tug" data-a="csv">Excel uchun yuklash (CSV)</button>') + `<div class="karta ox"><table><thead><tr><th>Xodim</th><th class="r">Jami</th><th class="r">Faol</th><th class="r">Bajarildi</th><th class="r">Muddatida</th><th class="r">Kechikkan</th><th class="r">Natija</th></tr></thead><tbody>${x.map((e) => { const n = natija(e.id); return `<tr><td>${esc(ism(e.id))}<div class="kich xira">${esc(e.lavozim)}</div></td><td class="r">${n.jami}</td><td class="r">${n.faol}</td><td class="r">${n.bajarildi}</td><td class="r">${n.vaqtida}</td><td class="r">${n.kech}</td><td class="r"><strong>${n.foiz === null ? '-' : n.foiz + '%'}</strong></td></tr>`; }).join('')}</tbody></table></div><p class="kich xira" style="margin-top:12px">Natija: muddatida bajarilgan vazifa 1 ball, kechikib bajarilgani 0,5 ball, muddati o'tib bajarilmagani 0 ball. Muddati kelmagan vazifalar hisobga olinmaydi.${men().admin ? '' : " Foiz faqat sizga ko'rinadigan vazifalar bo'yicha hisoblangan."}</p>
    <div class="karta" style="margin-top:16px"><h2>So'nggi 7 kun <span class="kich xira"><i class="belgi b"></i>Bajarildi<i class="belgi"></i>Berildi</span></h2><div class="ust">${son.map(([k, a, b]) => `<div><div class="juft"><i class="b" style="height:${b / eng * 100}%"></i><i style="height:${a / eng * 100}%"></i></div><span class="kich xira">${k.slice(8)}.${k.slice(5, 7)}<br>${b} / ${a}</span></div>`).join('')}</div></div>`;
  },
  tarix() { return sarl('Faoliyat tarixi', "So'nggi 300 ta amal") + `<div class="karta">${H.d.tarix.map((t) => `<div class="qator">${av(t.kim)}<div class="bosh"><strong>${esc(t.amal)}</strong><div class="uzun">${esc(t.tafsilot)}</div><div class="kich xira">${esc(ism(t.kim))}</div></div><span class="kich xira">${vaqt(t.yaratilgan)}</span></div>`).join('') || '<p class="xira">Hali amal yo\'q.</p>'}</div>`; },
  sozlama() {
    const p = pushHolat(), x = odam(men().id);
    return sarl('Sozlamalar', esc(men().email)) + `<div class="royx"><div class="karta"><h2>Kompyuterga ilova sifatida o'rnatish</h2>${ornatilgan() ? '<p>Ilova o\'rnatilgan.</p>' : H.orn ? '<button class="tug asos" data-a="ornat">Ilovani o\'rnatish</button>' : '<p class="xira">Chrome yoki Edge manzil satridagi o\'rnatish belgisini bosing. iPhone\'da: Safari, Ulashish, "Bosh ekranga qo\'shish".</p>'}</div>
    <div class="karta"><h2>Bildirishnomalar</h2><p class="xira" style="margin-bottom:12px">${{ yoq: "Bu brauzer push-xabarni qo'llamaydi. Muhim xabarlar emailga keladi.", taqiq: "Brauzer sozlamasida taqiqlangan. Sayt ruxsatlaridan bildirishnomani yoqing.", ochiq: 'Bu qurilmada yoqilgan.', yop: "Bu qurilmada yoqilmagan. Hozircha muhim xabarlar emailga keladi." }[p]}</p>${p === 'yop' ? '<button class="tug asos" data-a="push">Bildirishnomalarni yoqish</button>' : p === 'ochiq' ? '<button class="tug" data-a="sinov">Sinov xabari yuborish</button>' : ''}<p class="kich xira" style="margin-top:12px">Dushanbadan shanbagacha ertalab 08:30 atrofida bugungi holat, muddat yaqinlashganda va o'tganda eslatma o'zi keladi.</p></div>
    ${men().admin ? `<div class="karta"><h2>Profil</h2><p>${esc(ism(x.id))}</p><p class="xira" style="margin-bottom:12px">${esc(x.lavozim)}</p><button class="tug" data-x="${x.id}">Tahrirlash</button></div><div class="karta"><h2>Baza</h2><p class="xira">Ma'lumotlar va fayllar ADL LEX Google Drive'idagi "JAMOA" papkasida saqlanadi. Har kuni baza nusxasi olinadi.</p></div>` : ''}</div>`;
  },
};

/* ---------- Oynalar ---------- */
function och(html, v = '') { oyna.dataset.v = v; oyna.dataset.t = ''; const t = $('.oy-tana', oyna)?.scrollTop, bir = oyna.open && v; oyna.innerHTML = `<div class="oy-ich">${html}</div>`; if (!oyna.open) oyna.showModal(); if (bir) $('.oy-tana', oyna).scrollTop = t; }
const yop = '<button class="tug" data-a="yop" aria-label="Yopish">Yopish</button>';
// Vazifa oynasi ikki bo'limdan iborat: vazifaning o'zi va shu vazifa muhokamasi.
function vazifaOyna(id, t) {
  const v = vz(id); if (!v) return xabar('Vazifa topilmadi.', true);
  const ochiq = oyna.open && oyna.dataset.v === id, avval = ochiq ? oyna.dataset.t : '';
  t ||= avval || (oqilmagan(id).length ? 'muhokama' : 'vazifa');
  const fl = H.d.fayllar.filter((f) => f.vazifa === id), a = v.boshqara, meniki = masul(v).includes(men().id);
  const bosh = `<div class="oy-bosh"><div class="bosh"><p>${nish(v)} <span class="nish kul">${MUHIM[v.muhimlik] || ''}</span> ${yonN(v)} <span class="kich xira">${esc(v.kategoriya)}</span></p><h1>${esc(v.nom)}</h1><p class="kich xira">${oziKiritgan(v) ? "O'zi kiritgan" : 'Berildi'}: ${vaqt(v.yaratilgan)}, ${esc(ism(v.yaratgan))}</p></div>${yop}</div>
  <div class="tabs oy-tabs">${[['vazifa', 'Vazifa', ''], ['muhokama', 'Muhokama', suhbat(id).length]].map(([k, n, x]) => `<button data-mt="${k}" data-id="${id}" ${t === k ? 'aria-current="true"' : ''}>${n}${x ? ` <b>${x}</b>` : ''}${k === 'muhokama' && t !== k && oqilmagan(id).length ? ` <b class="nish yangi-x">${oqilmagan(id).length} yangi</b>` : ''}</button>`).join('')}</div>`;
  if (t === 'muhokama') return chatOyna(v, bosh, avval === t);
  och(`${bosh}<div class="oy-tana">${v.qaytarish_sababi && v.holat !== 'BAJARILDI' ? `<div class="eslat"><strong>Qayta ishlash sababi</strong><div class="uzun">${esc(v.qaytarish_sababi)}</div></div>` : ''}${v.topshirilgan ? `<div class="eslat yashil"><strong>Bajarildi: ${vaqt(v.topshirilgan)}</strong><div>${qoldi(v)}</div></div>` : ''}
  <section><p class="uzun">${esc(v.tavsif) || '<span class="xira">Tavsif yozilmagan.</span>'}</p></section>
  <section class="tortta"><div><span class="kich">Boshlanish</span><br><strong>${vaqt(v.boshlanish)}</strong></div><div class="${kech(v) ? 'qizil' : ''}"><span class="kich">Muddat</span><br><strong>${vaqt(v.muddat)}</strong><div class="kich">${v.topshirilgan ? '' : qoldi(v)}</div></div>
  <div><span class="kich">Mas'ullar</span><br>${masul(v).map((x) => { const t = qism(v)[x]; return `<strong>${esc(ism(x))}</strong>${guruh(v) && v.holat === 'JARAYONDA' ? ` <span class="kich ${t ? 'yashilm' : 'xira'}">${t ? 'bajardi, ' + vaqt(t) : 'bajarmoqda'}</span>` : ''}`; }).join('<br>')}</div><div><label class="kich" style="margin:0">Jarayon: <span id="jf">${Number(v.jarayon) || 0}</span>%${v.holat === 'JARAYONDA' && (meniki || a) ? `<input type="range" id="jar" data-id="${id}" min="0" max="100" step="5" value="${Number(v.jarayon) || 0}" style="width:100%">` : ''}</label></div></section>
  ${v.rahbar_izohi ? `<section><h2>Rahbar izohi</h2><p class="uzun">${esc(v.rahbar_izohi)}</p></section>` : ''}
  <section><h2>Fayllar (${fl.length})</h2>${fl.map((f) => `<div class="qator"><div class="bosh"><strong class="uzun">${esc(f.nom)}</strong><div class="kich xira">${esc(ism(f.yuklagan))}, ${vaqt(f.yaratilgan)}, ${Math.max(1, Math.round(f.hajm / 1024))} KB</div></div><button class="tug" data-f="${f.id}">Yuklab olish</button>${a || f.yuklagan === men().id ? `<button class="tug xavf" data-fo="${f.id}">O'chirish</button>` : ''}</div>`).join('')}<label class="kich" style="margin-top:12px">Fayl biriktirish (10 MB gacha)<input type="file" id="fayl" data-id="${id}"></label></section></div>
  <div class="oy-past">${v.holat === 'JARAYONDA' && meniki && !ozimBajardim(v) ? `<button class="tug ok" data-a="topshir" data-id="${id}">${guruh(v) ? 'Qismim bajarildi' : 'Bajarildi'}</button>` : ''}${ozimBajardim(v) ? `<button class="tug" data-q="qismBekor" data-id="${id}">Qismimni qayta ochish</button>` : ''}${v.holat === 'JARAYONDA' && a && (guruh(v) || !meniki) ? `<button class="tug ${meniki ? '' : 'ok'}" data-a="topshir" data-hamma="1" data-id="${id}">${guruh(v) ? 'Hammasi uchun bajarildi' : 'Bajarildi'}</button>` : ''}${v.holat === 'JARAYONDA' && rahbar() && kutilgan(v).some((x) => x !== men().id) ? `<button class="tug" data-q="eslat" data-id="${id}">Eslatish</button>` : ''}${a ? `${v.holat === 'TEKSHIRUVDA' ? `<button class="tug ok" data-q="tasdiqla" data-id="${id}">Tasdiqlash</button>` : ''}${v.holat !== 'JARAYONDA' ? `<button class="tug" data-a="qaytar" data-id="${id}">Qayta ishlash</button>` : ''}` : ''}${v.tahrir ? `<button class="tug" data-a="tahrir" data-id="${id}">Tahrirlash</button>` : ''}${a ? `${v.holat === 'JARAYONDA' ? `<button class="tug" data-a="sora" data-q2="bekor" data-id="${id}">Bekor qilish</button>` : ''}<button class="tug xavf" data-a="sora" data-q2="vazifaOchir" data-id="${id}">O'chirish</button>` : ''}</div>`, id);
  oyna.dataset.t = t;
  if (avval !== t) $('.oy-tana', oyna).scrollTop = 0;
}

/* ---------- Sud ishlari ---------- */
const OYLAR = ['Yanvar', 'Fevral', 'Mart', 'Aprel', 'May', 'Iyun', 'Iyul', 'Avgust', 'Sentabr', 'Oktabr', 'Noyabr', 'Dekabr'];
const TARAF = { DAVOGAR: "Biz da'vogar tomonda", JAVOBGAR: 'Biz javobgar tomonda', UCHINCHI: 'Biz uchinchi shaxs tomonda' };
const SUD_TUR = { IPK: 'Iqtisodiy, umumiy tartib', SODDA: 'Iqtisodiy, soddalashtirilgan tartib', BOSHQA: "Boshqa (fuqarolik, jinoiy, ma'muriy)" };
// Nomi, IPK moddalari, qoidasi, shu bosqich sanalari. Manba: lex.uz/docs/-3523891, 25.12.2026 holatiga.
const SUD_B = {
  ARIZA: ["Da'vo arizasi", '149-155', "Sud ariza tushganidan 5 kun ichida uni qabul qiladi, rad etadi yoki qaytaradi (152).", [['ariza', 'Ariza sudga berilgan sana']]],
  TAYYORLASH: ['Muhokamaga tayyorlash', '162-163, 165', "Sudya ajrimda majlis vaqti va joyini ko'rsatadi (162). Birinchi majlis shu ajrimdan keyin 20 kun ichida o'tadi (165).", [['tayyor', 'Tayyorlash (yoki qabul qilish) ajrimi sanasi']]],
  MUHOKAMA: ['Sud muhokamasi', '164-171', "Muhokama 1 oyda tugaydi, sud raisi yana 1 oygacha uzaytirishi mumkin (164). Sud ko'pi bilan 10 kunga va 3 martagacha qoldiriladi (171).", []],
  QAROR: ['Hal qiluv qarori', '176-194', "To'liq matn 5 kunda tuziladi (186). Shikoyat bo'lmasa, qaror 1 oydan keyin (192), soddalashtirilgan tartibda 10 kundan keyin (203-5) qonuniy kuchga kiradi.", [['qaror', 'Qaror qabul qilingan sana'], ['kuch', 'Qonuniy kuchga kirgan sana (aniq bilsangiz)']]],
  APELLYATSIYA: ['Apellyatsiya', '259-281', "Shikoyat qaror qabul qilinganidan 1 oy ichida, soddalashtirilgan tartibda 10 kun ichida beriladi (262). Yozma fikr 20 kun ichida yuboriladi (270), ish 1 oyda ko'riladi (277).", [['apel', 'Shikoyat qabul qilingan ajrim sanasi'], ['apelq', 'Apellyatsiya qarori sanasi']]],
  KASSATSIYA: ['Kassatsiya', '282-306', "Faqat apellyatsiyada ko'rilmagan qaror ustidan beriladi (282), qonuniy kuchga kirganidan 6 oy ichida (285). Yozma fikr 20 kunda (293), ish 1 oyda ko'riladi (300).", [['kass', 'Shikoyat qabul qilingan ajrim sanasi'], ['kassq', 'Kassatsiya qarori sanasi']]],
  TAFTISH: ['Taftish', '307-324-12', "Apellyatsiya yoki kassatsiyada ko'rilgan ish bo'yicha (307), qaror qonuniy kuchga kirganidan 1 yil ichida beriladi (310). Yozma fikr 20 kunda (322), ish 1 oyda ko'riladi (324-3).", [['taft', 'Shikoyat qabul qilingan ajrim sanasi'], ['taftq', 'Taftish qarori sanasi']]],
  IJRO: ['Ijro', '334-347', "Ijro varaqasi qonuniy kuchga kirganidan keyin 5 kunda beriladi (336). Uni 3 yil ichida ijroga taqdim etish mumkin (338).", [['ijro', 'Ijroga qaratilgan sana']]],
  YOPIQ: ['Yopilgan', '', '', []],
};
// Keyinga qoldirish asoslari, 171-modda.
const SUD_SABAB = ["Kelishuv uchun taraf iltimosnomasi", 'Ishtirokchi uzrli sabab bilan kela olmadi', 'Vakil uzrli sabab bilan kela olmadi', "Ishtirokchi kelmadi, usiz ko'rib bo'lmaydi", "Qo'shimcha dalil taqdim etish yoki talab qilish", "Videokonferensaloqa o'rnatilmadi", "Xabardor qilinganiga dalil yo'q", 'Javobgarni almashtirish', 'Huquqiy vorisni kiritish', 'Ikkinchi javobgar yoki uchinchi tarafni jalb etish', 'Boshqa sabab'];
const NATIJA = { QOLDIRILDI: 'Keyinga qoldirildi', QAROR: 'Sud qarori chiqdi', KUTILMOQDA: "Majlis o'tdi, keyingi sana hali yo'q" };
const sudI = (id) => H.d?.sud?.ishlar.find((s) => s.id === id);
const sudKutgan = (m) => !m.natija && m.vaqt < new Date().toISOString() && sudI(m.ish)?.bosqich !== 'YOPIQ';
const sudDiqqat = () => (H.d.sud ? H.d.sud.majlislar.filter(sudKutgan).length : 0);
const muddatS = (d) => { const f = kunFarq(d.sana), h = new Date(d.sana).getDay(); return `<strong class="${f < 0 ? 'qizilm' : f <= 7 ? 'sariqm' : ''}">${kun(d.sana)}, ${f < 0 ? `${-f} kun o'tdi` : f === 0 ? 'bugun tugaydi' : f + ' kun qoldi'}</strong>${h % 6 ? '' : '<span class="kich xira">Dam olish kuni: keyingi ish kuniga o\'tadi (120-modda)</span>'}`; };
const forma = (fid, id, bosh, ichi, tug) => och(`<form id="${fid}" data-id="${id}" class="oy-ich"><div class="oy-bosh"><h1 class="bosh">${bosh}</h1>${yop.replace('<button', '<button type="button"')}</div><div class="oy-tana">${ichi}<p class="xatolik" role="alert"></p></div><div class="oy-past"><button class="tug asos">${tug}</button></div></form>`);
function sudForma(s) {
  const t = (id, n, k, a = '') => `<label>${n}<input id="${id}" value="${esc(s?.[k])}" maxlength="300" ${a}></label>`;
  forma('f-sud', s?.id || '', s ? 'Sud ishini tahrirlash' : 'Yangi sud ishi', `${t('su-nom', 'Ish nomi', 'nom', 'required placeholder="Masalan: ABC MCHJ, qarz undirish"')}
  <div class="jam">${t('su-raqam', 'Ish raqami', 'raqam')}${t('su-sud', 'Sud', 'sud', 'placeholder="Toshkent tumanlararo iqtisodiy sudi"')}${t('su-dav', "Da'vogar", 'davogar')}${t('su-jav', 'Javobgar', 'javobgar')}
  <label>Biz kim tomondamiz<select id="su-taraf">${opt(Object.entries(TARAF), s?.taraf || 'DAVOGAR')}</select></label><label>Ish turi<select id="su-tur">${opt(Object.entries(SUD_TUR), s?.tur || 'IPK')}</select></label>${t('su-sudya', 'Sudya', 'sudya')}
  <label>Sudga kim boradi<input id="su-kim" list="su-kl" maxlength="120" value="${esc(s?.kim)}"><datalist id="su-kl">${H.d.xodimlar.filter((x) => x.faol === 'ha').map((x) => `<option value="${esc(ism(x.id))}">`).join('')}</datalist></label>
  ${s ? '' : '<label>Eng yaqin majlis (belgilangan bo\'lsa)<input type="datetime-local" id="su-vaqt"></label><label>Xona, zal<input id="su-xona" maxlength="120"></label>'}</div>
  <label>Izoh<textarea id="su-izoh">${esc(s?.izoh)}</textarea></label><p class="kich xira">"Boshqa" turini tanlasangiz, majlislar va eslatmalar ishlaydi, lekin kodeks muddatlari hisoblanmaydi: ular faqat Iqtisodiy protsessual kodeks bo'yicha kiritilgan.</p>`, s ? 'Saqlash' : 'Kiritish');
}
const majlisForma = (ish, m) => forma('f-majlis', m?.id || '', m ? "Majlis vaqtini o'zgartirish" : "Majlis qo'shish", `<input type="hidden" id="mj-ish" value="${ish}"><p style="margin-bottom:14px"><strong>${esc(sudI(ish).nom)}</strong></p><label>Sana va vaqt<input type="datetime-local" id="mj-vaqt" required value="${m ? maydon(m.vaqt) : ''}"></label><label>Xona, zal<input id="mj-xona" maxlength="120" value="${esc(m?.xona)}"></label>`, 'Saqlash');
function natijaForma(id) {
  const m = H.d.sud.majlislar.find((x) => x.id === id), s = sudI(m.ish), kel = kk(m.vaqt) > kk(new Date());
  forma('f-natija', id, 'Sudda nima bo\'ldi?', `<p style="margin-bottom:14px"><strong>${esc(s.nom)}</strong><br><span class="xira">Majlis: ${vaqt(m.vaqt)}</span></p>
  <fieldset><legend>Natija</legend><div class="tanla bir">${Object.entries(NATIJA).filter(([k]) => !kel || k === 'QOLDIRILDI').map(([k, n]) => `<label><input type="radio" name="natija" value="${k}" ${k === 'QOLDIRILDI' ? 'checked' : ''}>${n}</label>`).join('')}</div></fieldset>
  <div id="nt-q"><label>Qaysi kunga qoldirildi<input type="datetime-local" id="nt-keyin"></label><p class="eslat" id="nt-ogoh" hidden></p><label>Sababi<select id="nt-sabab">${opt([['', 'Tanlang'], ...SUD_SABAB.map((x) => [x, x])], '')}</select></label></div>
  <label>Izoh: nima muhokama qilindi, nima tayyorlash kerak<textarea id="nt-izoh"></textarea></label>`, 'Saqlash');
}
// Kodeksdagi cheklovlar: saqlashga to'sqinlik qilmaydi, faqat ogohlantiradi.
function natijaTekshir() {
  const f = $('#f-natija'); if (!f) return;
  const q = $('[name=natija]:checked', f).value === 'QOLDIRILDI', m = H.d.sud.majlislar.find((x) => x.id === f.dataset.id), s = sudI(m.ish), e = $('#nt-keyin').value, o = [];
  $('#nt-q').hidden = !q; $('#nt-keyin').required = q;
  if (q && s.tur === 'IPK' && m.instansiya === 'BIRINCHI') {
    const n = e ? Math.round((kunBoshi(e) - kunBoshi(m.vaqt)) / 864e5) : 0, t = s.muddatlar.find((d) => d.kod === 'MUHOKAMA');
    if (n > 10) o.push(`Sud ${n} kunga qoldirilyapti. IPK 171-moddasida ko'pi bilan 10 kun belgilangan.`);
    if (s.qoldirish >= 3) o.push(`Bu ${s.qoldirish + 1}-qoldirish. IPK 171-moddasi bo'yicha 3 martadan oshmasligi kerak.`);
    if (e && t && kk(e) > t.sana) o.push(`Muhokama muddati ${kun(t.sana)} da tugaydi (164-modda), uzaytirilganini tekshiring.`);
  }
  $('#nt-ogoh').hidden = !o.length; $('#nt-ogoh').innerHTML = o.map(esc).join('<br>');
}
const sanaForma = (id, k) => { const n = Object.values(SUD_B).flatMap((b) => b[3]).find((x) => x[0] === k)[1]; forma('f-sana', id, n, `<input type="hidden" id="ss-m" value="${k}"><p style="margin-bottom:14px"><strong>${esc(sudI(id).nom)}</strong></p><label>Sana<input type="date" id="ss-sana" max="${kk(new Date())}" value="${sudI(id)[k] || kk(new Date())}"></label><p class="kich xira">Bosqich va protsessual muddatlar shu sanadan qayta hisoblanadi. Yanglish kiritilgan bo'lsa, sanani bo'shatib saqlang.</p>`, 'Saqlash'); };
const sudMnb = '<p class="kich xira" style="margin-top:14px">Muddatlar <a href="https://lex.uz/docs/-3523891" target="_blank" rel="noopener noreferrer">Iqtisodiy protsessual kodeks</a>ning 25.12.2026 dagi tahriri bo\'yicha hisoblangan. Kodeks o\'zgarsa yoki muhim muddat bo\'lsa, sud hujjatidagi sana bilan solishtiring.</p>';
const kodeksOyna = () => och(`<div class="oy-bosh"><h1 class="bosh">Iqtisodiy sud bosqichlari</h1>${yop}</div><div class="oy-tana"><ol class="bq">${Object.entries(SUD_B).filter(([k]) => k !== 'YOPIQ').map(([, b]) => `<li><strong>${b[0]}</strong> <span class="kich xira">IPK ${b[1]}-moddalar</span><p>${b[2]}</p></li>`).join('')}</ol>${sudMnb}</div>`);
function sudOyna(id) {
  const s = sudI(id), ml = H.d.sud.majlislar.filter((m) => m.ish === id).sort((a, b) => b.vaqt.localeCompare(a.vaqt)), kal = Object.keys(SUD_B).filter((k) => k !== 'YOPIQ'), ipk = s.tur !== 'BOSHQA', hz = kal.indexOf(s.bosqich);
  const u = [['Ish raqami', s.raqam], ['Sud', s.sud], ['Sudya', s.sudya], ["Da'vogar", s.davogar], ['Javobgar', s.javobgar], ['Sudga boradi', s.kim]].filter((x) => x[1]);
  och(`<div class="oy-bosh"><div><span class="nish iqtisod">${SUD_B[s.bosqich][0]}</span> <span class="kich xira">${SUD_TUR[s.tur]} · ${TARAF[s.taraf]}</span><h1 class="bosh">${esc(s.nom)}</h1></div>${yop}</div><div class="oy-tana">
  ${s.izoh ? `<p class="uzun" style="margin-bottom:16px">${esc(s.izoh)}</p>` : ''}${u.length ? `<dl class="sud-m">${u.map(([a, b]) => `<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>` : ''}
  <section><h2>Majlislar${s.qoldirish ? ` <span class="kich ${ipk && s.qoldirish >= 3 ? 'qizilm' : 'xira'}">${s.qoldirish} marta qoldirilgan${ipk && s.instansiya === 'BIRINCHI' ? " (ko'pi bilan 3, IPK 171)" : ''}</span>` : ''}</h2>${ml.map((m) => `<div class="mj ${sudKutgan(m) ? 'kut-m' : ''}"><div><strong>${vaqt(m.vaqt)}</strong>${m.xona ? ` <span class="kich xira">${esc(m.xona)}</span>` : ''}<div class="kich">${m.natija ? `${NATIJA[m.natija]}${m.keyingi ? `: ${vaqt(m.keyingi)}` : ''}${m.sabab ? `. ${esc(m.sabab)}` : ''}` : sudKutgan(m) ? '<b class="qizilm">Natijasi yozilmagan</b>' : `<b class="sariqm">${kunFarq(m.vaqt) ? kunFarq(m.vaqt) + ' kun qoldi' : 'Bugun'}</b>`}</div>${m.izoh ? `<div class="kich uzun">${esc(m.izoh)}</div>` : ''}</div><span class="qa">${m.natija ? '' : `<button class="tug kichik ${kk(m.vaqt) <= kk(new Date()) ? 'ok' : ''}" data-mn="${m.id}">${kk(m.vaqt) <= kk(new Date()) ? 'Natijani yozish' : 'Qoldirildi'}</button><button class="tug kichik" data-mt2="${m.id}">Vaqtini o'zgartirish</button>`}<button class="tug kichik xavf-m" data-mo="${m.id}">O'chirish</button></span></div>`).join('') || '<p class="xira">Majlis kiritilmagan.</p>'}<button class="tug" style="margin-top:12px" data-mq="${id}">Majlis qo'shish</button></section>
  ${s.muddatlar.length ? `<section><h2>Protsessual muddatlar</h2>${s.muddatlar.map((d) => `<div class="mj"><div>${d.biz ? muddatS(d) : `<strong>${kun(d.sana)}</strong>`}<div>${esc(d.nom)}</div><div class="kich xira">IPK ${d.modda}-modda${d.biz ? ', eslatma yuboriladi' : ''}</div></div></div>`).join('')}</section>` : ''}
  <section><h2>Bosqichlar</h2><ol class="bq">${kal.map((k, i) => `<li class="${s.bosqich === k ? 'hozir' : i < hz ? 'otgan' : ''}"><strong>${SUD_B[k][0]}</strong>${ipk ? ` <span class="kich xira">IPK ${SUD_B[k][1]}-moddalar</span>` : ''}${ipk ? `<p>${SUD_B[k][2]}</p>` : ''}${SUD_B[k][3].map(([f, n]) => `<button class="tug kichik" data-ss="${f}" data-id="${id}">${n}: ${s[f] ? `<b>${kun(s[f])}</b>` : 'kiritish'}</button>`).join('')}</li>`).join('')}</ol>${ipk ? sudMnb : ''}</section></div>
  <div class="oy-past"><button class="tug" data-a="sud-tahrir" data-id="${id}">Tahrirlash</button><button class="tug" data-a="sud-holat" data-id="${id}">${s.bosqich === 'YOPIQ' ? 'Qayta ochish' : 'Ishni yopish'}</button>${men().admin || s.yaratgan === men().id ? `<button class="tug xavf-m" data-so="${id}">O'chirish</button>` : ''}</div>`, id);
}

/* ---------- Muhokama ---------- */
const CHAT_TUR = ['izoh', 'fayl'];
const oqilmagan = (id) => H.d.xabarlar.filter((x) => x.vazifa === id && !x.oqilgan && CHAT_TUR.includes(x.tur));
const chatda = (id) => oyna.open && oyna.dataset.t === 'muhokama' && (!id || oyna.dataset.v === id);
const suhbat = (id) => [...H.d.izohlar.filter((x) => x.vazifa === id), ...H.d.fayllar.filter((x) => x.vazifa === id).map((x) => ({ ...x, fayl: true, muallif: x.yuklagan })), ...H.kut.filter((x) => x.vazifa === id)].sort((a, b) => a.yaratilgan.localeCompare(b.yaratilgan));
// Muhokamani ko'radiganlar: mas'ullar, bosh rahbar va shu vazifani nazorat qiladigan yo'nalish rahbari (serverdagi qoida bilan bir xil).
function qatnashchi(v) {
  const f = H.d.xodimlar.filter((x) => x.faol === 'ha'), m = masul(v);
  return f.filter((x) => { const j = f.filter((y) => y.rahbar === x.id).map((y) => y.id); return x.rol === 'ADMIN' || m.includes(x.id) || (j.length && (v.yaratgan === x.id || ((!v.yonalish || !x.yonalish || v.yonalish === x.yonalish) && m.some((y) => j.includes(y))))); });
}
const havola = (m) => m.split(/(https?:\/\/[^\s<>"']+)/).map((x, i) => (i % 2 ? `<a href="${esc(x)}" target="_blank" rel="noopener noreferrer">${esc(x)}</a>` : esc(x))).join('');
function chatIchi(id) {
  const l = suhbat(id), kunN = (s) => ({ 0: 'Bugun', '-1': 'Kecha' }[kunFarq(s)] || kun(s)), chegara = H.yangiId && l.find((x) => x.id === H.yangiId);
  return l.map((x, i) => {
    const o = l[i - 1], men_ = x.muallif === men().id, yk = !o || kk(o.yaratilgan) !== kk(x.yaratilgan), bir = !yk && x !== chegara && o.muallif === x.muallif && new Date(x.yaratilgan) - new Date(o.yaratilgan) < 300000, j = x.javob && H.d.izohlar.find((y) => y.id === x.javob);
    return `${yk ? `<p class="ch-kun">${kunN(x.yaratilgan)}</p>` : ''}${x === chegara ? '<p class="ch-kun yangi">Yangi xabarlar</p>' : ''}<div class="ch ${men_ ? 'men' : ''} ${bir ? 'bir' : ''}">${men_ ? '' : bir ? '<i class="ch-bosh"></i>' : av(x.muallif)}<div class="ch-x">${men_ || bir ? '' : `<strong class="kich">${esc(ism(x.muallif))}</strong>`}
    ${x.javob ? `<div class="ch-j">${j ? `<strong>${esc(ism(j.muallif))}</strong> ${esc(j.matn.slice(0, 140))}` : "O'chirilgan xabar"}</div>` : ''}
    ${x.fayl ? `<div class="ch-f"><span class="uzun">${esc(x.nom)}</span><button class="tug kichik" data-f="${x.id}">Yuklab olish</button></div>` : `<div class="uzun">${havola(x.matn)}</div>`}
    <div class="ch-p">${x.xato ? `<b class="qizilm">Yuborilmadi: ${esc(x.xato)}</b> <button data-qy="${x.id}">Qayta yuborish</button><button data-qo="${x.id}">Bekor qilish</button>` : x.kalit ? 'Yuborilmoqda...' : `${vaqt(x.yaratilgan).slice(11)}${x.fayl ? '' : `<span class="ch-a"><button data-jv="${x.id}">Javob berish</button>${men_ ? `<button data-io="${x.id}">O'chirish</button>` : ''}</span>`}`}</div></div></div>`;
  }).join('') || '<p class="kut">Hali xabar yo\'q. Shu vazifa bo\'yicha savol yoki fikringizni yozing, qatnashchilarga bildirishnoma boradi.</p>';
}
function javobChiz() {
  const j = H.javob && H.d.izohlar.find((x) => x.id === H.javob), e = $('#javob-q'); if (!e) return;
  if (!j) H.javob = '';
  e.innerHTML = j ? `<div class="ch-j"><strong>${esc(ism(j.muallif))}</strong> ${esc(j.matn.slice(0, 140))}</div><button class="tug kichik" data-jv="">Bekor</button>` : ''; e.hidden = !j;
}
function chatOyna(v, bosh, davom) {
  const id = v.id, yangi = oqilmagan(id), q = qatnashchi(v);
  if (davom && $('#chat')) {
    // Yozayotgan odamga xalaqit bermaslik uchun faqat xabarlar yangilanadi.
    const c = $('#chat'), past = c.scrollHeight - c.scrollTop - c.clientHeight < 80, y = c.scrollTop;
    $('.oy-ich', oyna).querySelectorAll('.oy-bosh,.oy-tabs').forEach((e) => e.remove()); $('.oy-ich', oyna).insertAdjacentHTML('afterbegin', bosh);
    c.innerHTML = chatIchi(id); c.scrollTop = past ? c.scrollHeight : y; javobChiz();
  } else {
    const begona = suhbat(id).filter((x) => x.muallif !== men().id);
    H.yangiId = yangi.length ? begona[Math.max(0, begona.length - yangi.length)]?.id : ''; H.javob = ''; H.jonli = Date.now();
    och(`${bosh}<div class="ch-q kich"><span>${q.map((x) => av(x.id)).join('')}</span><span><span class="xira">Muhokamani ko'radi:</span> ${q.map((x) => esc(x.ism)).join(', ')}</span></div><div class="oy-tana chat" id="chat" tabindex="0" aria-label="Muhokama xabarlari">${chatIchi(id)}</div>
    <div class="ch-yoz"><div id="javob-q" hidden></div><div class="ch-m"><label class="tug" title="Fayl biriktirish, 10 MB gacha">Fayl<input type="file" id="fayl" data-id="${id}" class="yashir"></label><textarea id="izoh" rows="2" maxlength="4000" aria-label="Xabar" placeholder="Xabar yozing">${esc(H.qor[id])}</textarea><button class="tug asos" data-a="chat-yubor">Yuborish</button></div></div>`, id);
    oyna.dataset.t = 'muhokama';
    const c = $('#chat'), y = $('.ch-kun.yangi', c); c.scrollTop = y ? y.offsetTop - c.offsetTop - 12 : c.scrollHeight;
    if (matchMedia('(pointer:fine)').matches) $('#izoh').focus();
  }
  // Ko'rilgan xabarlar o'qilgan bo'ladi.
  if (yangi.length && !document.hidden) { const t = new Date().toISOString(); yangi.forEach((x) => { x.oqilgan = t; }); sorov('oqildi', { ids: yangi.map((x) => x.id) }).catch(() => {}); chiz(); }
}
let NAVB = Promise.resolve();
function chatNavbat(x) {
  delete x.xato;
  NAVB = NAVB.then(async () => {
    try { const r = await sorov('izoh', { id: x.vazifa, matn: x.matn, javob: x.javob, kalit: x.kalit }); H.d = r._d || await sorov('hammasi'); H.kut = H.kut.filter((y) => y !== x); H.jonli = Date.now(); } catch (e) { if (e.kirish) return kirishga(); x.xato = e.message === 'Failed to fetch' ? "internet aloqasi yo'q" : e.message; }
    chiz();
  });
}
function chatYubor() {
  const id = oyna.dataset.v, e = $('#izoh'), matn = e.value.trim(); if (!matn) return e.focus();
  const x = { id: '~' + Date.now(), kalit: crypto.randomUUID(), vazifa: id, muallif: men().id, matn, javob: H.javob, yaratilgan: new Date().toISOString() };
  e.value = ''; H.qor[id] = ''; H.javob = ''; H.yangiId = ''; H.kut.push(x); chatNavbat(x); vazifaOyna(id); const c = $('#chat'); c.scrollTop = c.scrollHeight; e.focus();
}
function vazifaForma(v, kimga) {
  const R = rahbar(); if (!R) kimga = men().id;
  const m = v ? masul(v) : kimga ? [kimga] : [], s = new Date(); s.setDate(s.getDate() + 3); s.setHours(18, 0, 0, 0);
  const kat = [...new Set(['Umumiy', 'Sud', 'Shartnoma', ...H.d.vazifalar.map((x) => x.kategoriya)])];
  och(`<form id="f-vazifa" data-id="${v?.id || ''}" class="oy-ich"><div class="oy-bosh"><h1 class="bosh">${v ? 'Vazifani tahrirlash' : R ? 'Yangi vazifa' : "O'zimga vazifa kiritish"}</h1>${yop.replace('<button', '<button type="button"')}</div><div class="oy-tana">
  <label>Nomi<input id="v-nom" required maxlength="300" value="${esc(v?.nom)}"></label><label>Tavsif<textarea id="v-tavsif" ${R ? '' : 'placeholder="Rahbar aytgan topshiriq, kerakli natija"'}>${esc(v?.tavsif)}</textarea></label>
  ${R ? `<fieldset><legend>Mas'ul xodimlar</legend><div class="tanla">${H.d.xodimlar.filter((x) => x.faol === 'ha' && (men().admin || x.id === men().id || jamoam().includes(x.id) || m.includes(x.id))).map((x) => `<label><input type="checkbox" name="masul" value="${x.id}" ${m.includes(x.id) ? 'checked' : ''}>${esc(ism(x.id))}${x.id === men().id ? " (o'zim)" : ''}</label>`).join('')}</div></fieldset>` : `<input type="checkbox" name="masul" value="${men().id}" checked hidden><p class="eslat">Vazifa sizning nomingizga yoziladi. Rahbaringizga darhol xabar boradi.</p>`}
  <div class="jam"><label>Boshlanish<input type="datetime-local" id="v-bosh" required value="${maydon(v?.boshlanish || new Date())}"></label><label>Muddat<input type="datetime-local" id="v-muddat" required value="${maydon(v?.muddat || s)}"></label>
  <label>Muhimlik<select id="v-muhim">${opt(Object.entries(MUHIM), v?.muhimlik || 'ORTA')}</select></label><label>Kategoriya<input id="v-kat" list="kat" maxlength="60" value="${esc(v?.kategoriya || 'Umumiy')}"><datalist id="kat">${kat.map((k) => `<option value="${esc(k)}">`).join('')}</datalist></label></div>
  ${men().admin ? `<label>Yo'nalish<select id="v-yon">${opt([['', 'Umumiy'], ...Object.entries(YON)], v ? v.yonalish : odam(kimga)?.yonalish || '')}</select></label>` : `<p style="margin-bottom:14px">Yo'nalish: ${yonN(men()) || 'Umumiy'}</p>`}
  ${R ? `<label>Rahbar izohi<textarea id="v-izoh">${esc(v?.rahbar_izohi)}</textarea></label>` : ''}<p class="xatolik" role="alert"></p></div><div class="oy-past"><button class="tug asos">${v ? 'Saqlash' : R ? 'Vazifani berish' : 'Kiritish'}</button></div></form>`);
}
function xodimForma(x) {
  och(`<form id="f-xodim" data-id="${x?.id || ''}" class="oy-ich"><div class="oy-bosh"><h1 class="bosh">${x ? 'Xodimni tahrirlash' : "Xodim qo'shish"}</h1>${yop.replace('<button', '<button type="button"')}</div><div class="oy-tana"><div class="jam">
  <label>Ism<input id="x-ism" required value="${esc(x?.ism)}"></label><label>Familiya<input id="x-fam" value="${esc(x?.familiya)}"></label><label>Email<input id="x-email" type="email" required value="${esc(x?.email)}"></label><label>Telefon<input id="x-tel" type="tel" value="${esc(x?.telefon)}"></label>
  <label>Lavozim<input id="x-lav" value="${esc(x?.lavozim)}"></label><label>Huquqi<select id="x-rol">${opt([['XODIM', 'Xodim'], ['ADMIN', 'Bosh rahbar']], x?.rol || 'XODIM')}</select></label>
  <label>Yo'nalishi<select id="x-yon">${opt([['', 'Belgilanmagan'], ...Object.entries(YON)], x?.yonalish || '')}</select></label><label>Kimga bo'ysunadi<select id="x-rah">${opt([['', 'Bosh rahbarga bevosita'], ...H.d.xodimlar.filter((y) => y.rol !== 'ADMIN' && y.faol === 'ha' && !y.rahbar && y.id !== x?.id).map((y) => [y.id, ism(y.id)])], x?.rahbar || '')}</select></label></div>
  <p class="kich xira" style="margin-bottom:14px">Kimgadir kamida bitta xodim bo'ysunsa, u avtomatik yo'nalish rahbari bo'ladi.</p>
  ${x ? `<label style="display:flex;gap:10px;align-items:center"><input type="checkbox" id="x-faol" ${x.faol === 'ha' ? 'checked' : ''} style="width:18px;height:18px;margin:0">Hisob faol (belgini olsangiz, vaqtincha kira olmaydi)</label>` : '<p class="xira">Xodim shu email bilan kiradi, kirish kodi o\'sha emailga boradi.</p>'}<p class="xatolik" role="alert"></p></div><div class="oy-past"><button class="tug asos">Saqlash</button>${x && x.id !== men().id ? `<button type="button" class="tug xavf" data-a="xodim-och" data-id="${x.id}">Xodimni o'chirish</button>` : ''}</div></form>`);
}
function xodimOchirForma(x) {
  const o = H.d.vazifalar.filter((v) => v.holat === 'JARAYONDA' && masul(v).includes(x.id)), y = o.filter((v) => masul(v).length === 1).length, q = H.d.xodimlar.filter((z) => z.rahbar === x.id && z.faol === 'ha');
  och(`<form id="f-xodim-och" data-id="${x.id}" class="oy-ich"><div class="oy-bosh"><h1 class="bosh">${esc(ism(x.id))} o'chirilsinmi?</h1>${yop.replace('<button', '<button type="button"')}</div><div class="oy-tana">
  <p style="margin-bottom:14px">U tizimga boshqa kira olmaydi va ro'yxatlardan yo'qoladi. Emaili va telefoni o'chadi. Bajargan vazifalari, izohlari va fayllari ismi bilan qoladi.</p>
  ${q.length ? `<div class="eslat">Unga bo'ysunadigan xodimlar bosh rahbarga bevosita o'tadi: ${esc(q.map((z) => ism(z.id)).join(', '))}. Keyin "Tahrirlash"da yangi rahbarini tanlang.</div>` : ''}
  ${o.length ? `<label>${o.length} ta ochiq vazifasini kimga o'tkazamiz?<select id="xo-kimga" ${y ? 'required' : ''}>${opt([['', y ? 'Xodimni tanlang' : "Hech kimga, qolgan mas'ullar davom ettiradi"], ...H.d.xodimlar.filter((z) => z.faol === 'ha' && z.id !== x.id).map((z) => [z.id, ism(z.id)])], '')}</select></label>
  <ul class="xira" style="margin:0;padding-left:20px">${o.map((v) => `<li>${esc(v.nom)}</li>`).join('')}</ul>` : '<p class="xira">Ochiq vazifasi yo\'q.</p>'}
  <p class="xatolik" role="alert"></p></div><div class="oy-past"><button class="tug xavf">O'chirish</button><button type="button" class="tug" data-x="${x.id}">Orqaga</button></div></form>`);
}
function xabarlarOyna() {
  const x = H.d.xabarlar;
  och(`<div class="oy-bosh"><div class="bosh"><h1>Bildirishnomalar</h1></div>${x.some((b) => !b.oqilgan) ? '<button class="tug" data-a="oqildi">Hammasini o\'qilgan qilish</button>' : ''}${yop}</div><div class="oy-tana">${x.map((b) => `<button class="bx ${b.oqilgan ? '' : 'yangi'}" data-b="${b.id}" data-bv="${b.vazifa}"><strong>${esc(b.sarlavha)}</strong><div class="uzun">${esc(b.matn)}</div><span class="kich xira">${vaqt(b.yaratilgan)}</span></button>`).join('') || '<p class="xira">Bildirishnoma yo\'q.</p>'}</div>`);
}
const SORA = { bekor: ['Vazifani bekor qilasizmi?', "Vazifa ro'yxatda qoladi, keyin qayta ochish mumkin.", 'Bekor qilish'], vazifaOchir: ["Vazifani o'chirasizmi?", "Izohlari ham o'chadi, fayllari Drive savatiga o'tadi. Buni ilovadan qaytarib bo'lmaydi.", "O'chirish"] };

/* ---------- O'rnatish va push ---------- */
const ornatilgan = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
let OBUNA = null;
function pushHolat() { if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) return 'yoq'; if (Notification.permission === 'denied') return 'taqiq'; return OBUNA && Notification.permission === 'granted' ? 'ochiq' : 'yop'; }
const b64 = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
async function pushYoq() {
  if (await Notification.requestPermission() !== 'granted') { chiz(); return xabar('Ruxsat berilmadi.', true); }
  const r = await navigator.serviceWorker.ready;
  let o = await r.pushManager.getSubscription();
  const k = o?.options?.applicationServerKey, yangi = b64(H.d.vapid);
  if (o && k && String(new Uint8Array(k)) !== String(yangi)) { await o.unsubscribe(); o = null; }
  o ||= await r.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: yangi });
  await sorov('obuna', { endpoint: o.endpoint });
  OBUNA = o; bannerla(); chiz(); xabar('Bildirishnomalar yoqildi.');
}
function bannerla() {
  let yopilgan = false; try { yopilgan = localStorage.bannerYop === '1'; } catch {}
  H.banner = H.d && pushHolat() === 'yop' && !yopilgan ? '<div class="banner"><p><strong>Yangi vazifadan darhol xabardor bo\'ling.</strong> Bu qurilmada bildirishnoma hali yoqilmagan.</p><button class="tug asos" data-a="push">Bildirishnomalarni yoqish</button><button class="tug" data-a="banner-yop">Keyinroq</button></div>' : '';
}
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); H.orn = e; if (H.sahifa === 'sozlama') chiz(); });
addEventListener('appinstalled', () => { H.orn = null; xabar("Ilova o'rnatildi."); chiz(); });

/* ---------- Hodisalar ---------- */
function yurit(s) { H.sahifa = s; $('aside')?.classList.remove('ochiq'); chiz(); scrollTo(0, 0); }
const AMAL = {
  qayta: () => location.reload(), 'boshqa-email': () => kirishChiz(false), menyu: () => $('aside').classList.toggle('ochiq'), yop: () => oyna.close(),
  yangi: (t) => vazifaForma(null, t.dataset.kimga), 'xodim-yangi': () => xodimForma(), 'xodim-och': (t) => xodimOchirForma(odam(t.dataset.id)), xabarlar: xabarlarOyna, tahrir: (t) => vazifaForma(vz(t.dataset.id)),
  'chat-yubor': chatYubor,
  kodeks: kodeksOyna, 'sud-yangi': () => sudForma(), 'sud-tahrir': (t) => sudForma(sudI(t.dataset.id)), 'sud-holat': (t) => amal(t, 'sudHolat', { id: t.dataset.id, holat: sudI(t.dataset.id).bosqich === 'YOPIQ' ? 'OCHIQ' : 'YOPIQ' }, 'Saqlandi.'),
  tozala: () => { H.xodim = H.muhim = H.yon = H.qidir = ''; chiz(); },
  oqildi: async (t) => { if (await amal(t, 'oqildi', {})) xabarlarOyna(); },
  chiqish: async (t) => { t.disabled = true; try { await OBUNA?.unsubscribe(); } catch {} OBUNA = null; try { await sorov('chiqish'); } catch {} navigator.clearAppBadge?.().catch(() => {}); kirishga(); },
  ornat: async () => { const o = H.orn; H.orn = null; await o.prompt(); chiz(); },
  push: (t) => { t.disabled = true; pushYoq().catch((e) => { t.disabled = false; xabar('Yoqib bo\'lmadi: ' + e.message, true); }); },
  sinov: (t) => amal(t, 'sinov', {}, 'Sinov xabari yuborildi.'),
  'banner-yop': () => { try { localStorage.bannerYop = '1'; } catch {} bannerla(); chiz(); },
  topshir: (t) => { const v = vz(t.dataset.id), hm = t.dataset.hamma, qs = guruh(v) && !hm, k = kutilgan(v).filter((x) => x !== men().id).map((x) => esc(ism(x))).join(', ');
    och(`<form id="f-topshir" data-id="${v.id}" data-hamma="${hm || ''}" class="oy-ich"><div class="oy-bosh"><h1 class="bosh">${qs ? "O'z qismingiz bajarildimi?" : 'Vazifa bajarildimi?'}</h1>${yop.replace('<button', '<button type="button"')}</div><div class="oy-tana"><p style="margin-bottom:16px"><strong>${esc(v.nom)}</strong></p><label>Natija haqida qisqacha (ixtiyoriy)<textarea id="tp-izoh"></textarea></label><p class="xira">${qs && k ? `Vazifa hamma o'z qismini belgilagandan keyin rahbarga boradi. Hali kutilmoqda: ${k}.` : hm && guruh(v) ? "Vazifa hamma mas'ullar uchun bajarilgan bo'ladi." : 'Rahbarga xabar boradi, u tekshirib tasdiqlaydi.'}${v.qaytarish_sababi ? ` Avval shu sabab bilan qaytarilgan: ${esc(v.qaytarish_sababi)}` : ''}</p><p class="xatolik" role="alert"></p></div><div class="oy-past"><button class="tug ok">${qs ? 'Ha, bajardim' : 'Ha, topshirish'}</button></div></form>`); },
  muddat: (t) => { const v = vz(t.dataset.id); och(`<form id="f-muddat" data-id="${v.id}" class="oy-ich"><div class="oy-bosh"><h1 class="bosh">Muddatni o'zgartirish</h1>${yop.replace('<button', '<button type="button"')}</div><div class="oy-tana"><p style="margin-bottom:6px"><strong>${esc(v.nom)}</strong></p><p class="xira" style="margin-bottom:16px">Hozirgi muddat: ${vaqt(v.muddat)}</p><div class="tez">${[[1, 'Ertaga'], [3, '3 kun'], [7, '1 hafta'], [14, '2 hafta']].map(([k, n]) => `<button type="button" class="tug" data-kun="${k}">${n}</button>`).join('')}</div><label>Yangi muddat<input type="datetime-local" id="m-muddat" required value="${maydon(kunKeyin(3))}"></label><p class="xatolik" role="alert"></p></div><div class="oy-past"><button class="tug asos">Saqlash</button></div></form>`); },
  birdan: (t) => amal(t, 'tasdiqla', { ids: [...H.tanla] }, `${H.tanla.size} ta vazifa tasdiqlandi.`),
  qaytar: (t) => och(`<form id="f-qaytar" data-id="${t.dataset.id}" class="oy-ich"><div class="oy-bosh"><h1 class="bosh">Qayta ishlashga qaytarish</h1>${yop.replace('<button', '<button type="button"')}</div><div class="oy-tana">${guruh(vz(t.dataset.id)) ? `<fieldset><legend>Kimga qaytariladi</legend><div class="tanla">${masul(vz(t.dataset.id)).map((x) => `<label><input type="checkbox" name="qkim" value="${x}" checked>${esc(ism(x))}</label>`).join('')}</div></fieldset>` : ''}<label>Sababi<textarea id="q-sabab" required></textarea></label><p class="xatolik" role="alert"></p></div><div class="oy-past"><button class="tug asos">Qaytarish</button></div></form>`),
  sora: (t) => { const [a, b, c] = SORA[t.dataset.q2]; och(`<div class="oy-bosh"><h1 class="bosh">${a}</h1></div><div class="oy-tana"><p><strong>${esc(vz(t.dataset.id).nom)}</strong></p><p>${b}</p></div><div class="oy-past"><button class="tug xavf" data-q="${t.dataset.q2}" data-id="${t.dataset.id}" data-yop="1">${c}</button><button class="tug" data-v="${t.dataset.id}">Orqaga</button></div>`); },
  csv: () => {
    const q = (s) => { s = String(s); if (/^[=+\-@]/.test(s)) s = "'" + s; return `"${s.replace(/"/g, '""')}"`; };
    const r = [['Vazifa', "Yo'nalish", "Mas'ullar", 'Holat', 'Muhimlik', 'Kategoriya', 'Berilgan', 'Muddat', 'Bajarilgan', 'Tasdiqlangan'], ...H.d.vazifalar.map((v) => [v.nom, YON[v.yonalish] || 'Umumiy', masul(v).map(ism).join(', '), HOLAT[hol(v)][0], MUHIM[v.muhimlik], v.kategoriya, vaqt(v.yaratilgan), vaqt(v.muddat), v.topshirilgan && vaqt(v.topshirilgan), v.tasdiqlangan && vaqt(v.tasdiqlangan)])];
    saqla(new Blob(['\ufeff' + r.map((x) => x.map(q).join(';')).join('\r\n')], { type: 'text/csv' }), `JAMOA hisobot ${kk(new Date())}.csv`);
  },
};
const kunKeyin = (n) => { const d = new Date(); d.setDate(d.getDate() + n); d.setHours(18, 0, 0, 0); return d; };
function saqla(blob, nom) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nom; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); }
const yuklamaBor = (id) => { const y = yuklama(id); return y.ochiq + y.kech + y.tek > 0; };
const GAP = { qismBekor: 'Qismingiz qayta ochildi.', eslat: 'Xodimga eslatma yuborildi.', tasdiqla: 'Vazifa tasdiqlandi.', bekor: 'Vazifa bekor qilindi.', vazifaOchir: "Vazifa o'chirildi." };
document.addEventListener('click', async (e) => {
  if (e.target === oyna) return oyna.close();
  const t = e.target.closest('button'); if (!t) { if ($('aside.ochiq') && !e.target.closest('aside')) $('aside').classList.remove('ochiq'); return; }
  const d = t.dataset;
  if (d.a) return AMAL[d.a](t);
  if (d.s) return yurit(d.s);
  if (d.h !== undefined) { H.tab = d.h; H.xodim = H.yon = H.muhim = H.qidir = ''; if (H.kor === 'kanban') H.kor = 'royxat'; return yurit('vazifalar'); }
  if (d.xv) { H.xodim = d.xv; H.tab = yuklamaBor(d.xv) ? 'OCHIQ' : 'HAMMASI'; H.yon = H.muhim = H.qidir = ''; if (H.kor === 'xodim') H.kor = 'royxat'; return yurit('vazifalar'); }
  if (d.tab) { H.tab = d.tab; H.tanla.clear(); if (H.kor === 'kanban') H.kor = 'royxat'; return chiz(); }
  if (d.kor) { H.kor = d.kor; try { localStorage.kor = d.kor; } catch {} return chiz(); }
  if (d.kun) { $('#m-muddat').value = maydon(kunKeyin(Number(d.kun))); return; }
  if (d.soy !== undefined) { const o = H.sudOy || new Date(); H.sudOy = d.soy === '0' ? null : new Date(o.getFullYear(), o.getMonth() + Number(d.soy), 1); return chiz(); }
  if (d.sv) return sudOyna(d.sv);
  if (d.mn) { natijaForma(d.mn); return natijaTekshir(); }
  if (d.mq) return majlisForma(d.mq);
  if (d.mt2) { const m = H.d.sud.majlislar.find((x) => x.id === d.mt2); return majlisForma(m.ish, m); }
  if (d.ss) return sanaForma(d.id, d.ss);
  if (d.mo || d.so) { if (!d.aniq) { d.aniq = '1'; t.textContent = "Aniq o'chirilsinmi?"; return; } return amal(t, d.mo ? 'majlisOchir' : 'sudOchir', { id: d.mo || d.so }, "O'chirildi."); }
  if (d.oy !== undefined) { const o = H.oy || new Date(); H.oy = d.oy === '0' ? null : new Date(o.getFullYear(), o.getMonth() + Number(d.oy), 1); return chiz(); }
  if (d.x) return xodimForma(odam(d.x));
  if (d.v) return vazifaOyna(d.v);
  if (d.b) { const b = H.d.xabarlar.find((x) => x.id === d.b); if (d.bv && sudI(d.bv)) { yurit('sud'); sudOyna(d.bv); } else if (d.bv && vz(d.bv)) vazifaOyna(d.bv, CHAT_TUR.includes(b?.tur) ? 'muhokama' : 'vazifa'); if (b && !b.oqilgan) { const r = await amal(null, 'oqildi', { ids: [d.b] }); if (r && !d.bv) xabarlarOyna(); } return; }
  if (d.q) { if (d.yop) oyna.dataset.v = ''; if (await amal(t, d.q, { id: d.id }, GAP[d.q]) && d.yop) oyna.close(); return; }
  if (d.mt) return vazifaOyna(d.id, d.mt);
  if (d.jv !== undefined) { H.javob = d.jv; javobChiz(); return $('#izoh').focus(); }
  if (d.io) { if (!d.aniq) { d.aniq = '1'; t.textContent = "Aniq o'chirilsinmi?"; return; } return amal(t, 'izohOchir', { id: d.io }, "Xabar o'chirildi."); }
  if (d.qy || d.qo) { const x = H.kut.find((y) => y.id === (d.qy || d.qo)); if (d.qy) chatNavbat(x); else H.kut = H.kut.filter((y) => y !== x); return vazifaOyna(x.vazifa); }
  if (d.f) { t.disabled = true; try { const f = await sorov('faylOl', { id: d.f }); saqla(new Blob([Uint8Array.from(atob(f.b64), (c) => c.charCodeAt(0))], { type: 'application/octet-stream' }), f.nom); } catch (x) { xabar(x.message, true); } t.disabled = false; return; }
  if (d.fo) return amal(t, 'faylOchir', { id: d.fo }, "Fayl o'chirildi.");
});
document.addEventListener('submit', async (e) => {
  e.preventDefault();
  const f = e.target, t = $('button:not([type=button])', f), x = $('.xatolik', f), q = (i) => $('#' + i).value;
  if (f.id === 'f-email' || f.id === 'f-kod') {
    t.disabled = true; x.textContent = '';
    try {
      if (f.id === 'f-email') { H.kirishEmail = q('email').trim(); await sorov('kod', { email: H.kirishEmail }); kirishChiz(true); }
      else { const r = await sorov('kir', { email: H.kirishEmail, kod: q('kod') }); await ombor.qoy('token', r.token); ilova.innerHTML = '<p class="kut">Yuklanmoqda...</p>'; await yukla(); bannerla(); chiz(); }
    } catch (y) { x.textContent = y.message; t.disabled = false; }
    return;
  }
  const id = f.dataset.id, yopil = () => { oyna.dataset.v = ''; oyna.close(); };
  if (f.id === 'f-vazifa') {
    const m = [...f.querySelectorAll('[name=masul]:checked')].map((c) => c.value);
    if (!m.length) { x.textContent = "Kamida bitta mas'ul xodimni tanlang."; return; }
    if (new Date(q('v-muddat')) <= new Date(q('v-bosh'))) { x.textContent = "Muddat boshlanishdan keyin bo'lishi kerak."; return; }
    await amal(t, id ? 'vazifaTahrir' : 'vazifaYarat', { id, nom: q('v-nom'), tavsif: q('v-tavsif'), masullar: m, boshlanish: new Date(q('v-bosh')).toISOString(), muddat: new Date(q('v-muddat')).toISOString(), muhimlik: q('v-muhim'), kategoriya: q('v-kat'), yonalish: $('#v-yon')?.value, rahbar_izohi: $('#v-izoh')?.value }, id ? "O'zgarish saqlandi." : m.length === 1 && m[0] === men().id ? (men().admin ? 'Vazifa kiritildi.' : 'Vazifa kiritildi, rahbarga xabar ketdi.') : 'Vazifa berildi, xodimga xabar ketdi.', yopil);
  } else if (f.id === 'f-xodim') await amal(t, 'xodimSaqla', { id, ism: q('x-ism'), familiya: q('x-fam'), email: q('x-email'), telefon: q('x-tel'), lavozim: q('x-lav'), rol: q('x-rol'), yonalish: q('x-yon'), rahbar: q('x-rah'), faol: $('#x-faol') ? $('#x-faol').checked : true }, 'Saqlandi.', yopil);
  else if (f.id === 'f-xodim-och') await amal(t, 'xodimOchir', { id, kimga: $('#xo-kimga')?.value || '' }, "Xodim o'chirildi.", yopil);
  else if (f.id === 'f-topshir') { const hm = f.dataset.hamma, oxirgi = hm || kutilgan(vz(id)).every((y) => y === men().id); await amal(t, 'topshir', { id, izoh: q('tp-izoh'), hamma: !!hm }, oxirgi ? 'Vazifa topshirildi, rahbarga xabar ketdi.' : 'Qismingiz belgilandi.', yopil); }
  else if (f.id === 'f-sud') { const v = $('#su-vaqt')?.value; const y = await amal(t, 'sudSaqla', { id, nom: q('su-nom'), raqam: q('su-raqam'), sud: q('su-sud'), sudya: q('su-sudya'), davogar: q('su-dav'), javobgar: q('su-jav'), taraf: q('su-taraf'), tur: q('su-tur'), kim: q('su-kim'), izoh: q('su-izoh'), vaqt: v ? new Date(v).toISOString() : '', xona: $('#su-xona')?.value }, 'Saqlandi.'); if (y) sudOyna(y.id); }
  else if (f.id === 'f-majlis') { const s = q('mj-ish'); if (await amal(t, 'majlisSaqla', { id, ish: s, vaqt: new Date(q('mj-vaqt')).toISOString(), xona: q('mj-xona') }, 'Majlis saqlandi, eslatma o\'zi keladi.')) sudOyna(s); }
  else if (f.id === 'f-natija') { const s = H.d.sud.majlislar.find((m) => m.id === id).ish, n = $('[name=natija]:checked', f).value; if (await amal(t, 'majlisNatija', { id, natija: n, keyingi: n === 'QOLDIRILDI' ? new Date(q('nt-keyin')).toISOString() : '', sabab: n === 'QOLDIRILDI' ? q('nt-sabab') : '', izoh: q('nt-izoh') }, n === 'QOLDIRILDI' ? 'Yangi sana kalendarga yozildi.' : 'Natija yozildi.')) sudOyna(s); }
  else if (f.id === 'f-sana') { if (await amal(t, 'sudSana', { id, maydon: q('ss-m'), sana: q('ss-sana') }, 'Bosqich yangilandi.')) sudOyna(id); }
  else if (f.id === 'f-muddat') await amal(t, 'muddat', { id, muddat: new Date(q('m-muddat')).toISOString() }, "Muddat o'zgardi, xodimga xabar ketdi.", yopil);
  else if (f.id === 'f-qaytar') await amal(t, 'qaytar', { id, sabab: q('q-sabab'), kimlar: f.querySelector('[name=qkim]') ? [...f.querySelectorAll('[name=qkim]:checked')].map((c) => c.value) : undefined }, 'Vazifa xodimga qaytarildi.', yopil);
});
document.addEventListener('input', (e) => {
  const t = e.target;
  if (t.id === 'qidir') { H.qidir = t.value; H.tab = 'HAMMASI'; if (H.sahifa !== 'vazifalar') H.sahifa = 'vazifalar'; chiz(); }
  if (t.id === 'jar') $('#jf').textContent = t.value;
  if (t.closest('#f-natija')) natijaTekshir();
  if (t.id === 'izoh') { H.qor[oyna.dataset.v] = t.value; H.jonli = Date.now(); }
});
// Kompyuterda Enter yuboradi, Shift + Enter yangi qator ochadi. Telefonda Enter yangi qator.
document.addEventListener('keydown', (e) => { if (e.target.id === 'izoh' && e.key === 'Enter' && !e.shiftKey && !e.isComposing && matchMedia('(pointer:fine)').matches) { e.preventDefault(); chatYubor(); } });
document.addEventListener('change', async (e) => {
  const t = e.target, k = { 'f-muhim': 'muhim', 'f-xodim': 'xodim', 'f-yon': 'yon' }[t.id];
  if (k) { H[k] = t.value; return chiz(); }
  if (t.name === 'masul' && $('#v-yon') && !$('#v-yon').value) { const y = [...new Set([...document.querySelectorAll('[name=masul]:checked')].map((c) => odam(c.value).yonalish))]; if (y.length === 1) $('#v-yon').value = y[0] || ''; return; }
  if (t.dataset.t) { t.checked ? H.tanla.add(t.dataset.t) : H.tanla.delete(t.dataset.t); return chiz(); }
  if (t.id === 't-hamma') { const l = filtrlangan().filter((v) => v.holat === 'TEKSHIRUVDA' && v.boshqara); H.tanla = new Set(t.checked ? l.map((v) => v.id) : []); return chiz(); }
  if (t.id === 'jar') return amal(null, 'jarayon', { id: t.dataset.id, jarayon: Number(t.value) });
  if (t.id === 'fayl' && t.files[0]) {
    const f = t.files[0]; if (f.size > 10485760) { t.value = ''; return xabar('Fayl 10 MB dan katta.', true); }
    xabar('Fayl yuklanmoqda...');
    const b = await new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result.split(',')[1] || ''); r.onerror = () => no(r.error); r.readAsDataURL(f); });
    t.disabled = true; await amal(null, 'faylYukla', { id: t.dataset.id, nom: f.name, turi: f.type, b64: b }, 'Fayl biriktirildi.'); t.disabled = false; t.value = '';
  }
});
const ochId = (id, m) => { if (id[0] !== 'S') return vazifaOyna(id, m ? 'muhokama' : 'vazifa'); if (sudI(id)) { yurit('sud'); sudOyna(id); } };
const hashdan = () => { const m = /^#([vms])-([VS]\d+)$/.exec(location.hash); if (m && H.d) { history.replaceState(null, '', location.pathname); ochId(m[2], m[1] === 'm'); } };
addEventListener('hashchange', hashdan);
document.addEventListener('visibilitychange', tekshir);
setInterval(tekshir, 45000);
// Muhokama ochiq va jonli bo'lsa, tez-tez tekshiriladi. 5 daqiqa jim tursa, oddiy tartibga qaytadi.
setInterval(() => { if (chatda() && Date.now() - (H.jonli || 0) < 300000) tekshir(); }, 6000);

(async () => {
  if ('serviceWorker' in navigator) {
    // Yangi versiya chiqsa, ilova o'zi yangilanadi. Oyna ochiq bo'lsa, yozilgani yo'qolmasligi uchun yopilishini kutadi.
    let oldin = !!navigator.serviceWorker.controller, tek = Date.now();
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!oldin) { oldin = true; return; }
      if (oyna.open) oyna.addEventListener('close', () => location.reload(), { once: true }); else location.reload();
    });
    const royxat = navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' });
    royxat.catch(() => {});
    const tekshirV = () => { if (!document.hidden && Date.now() - tek > 300000) { tek = Date.now(); royxat.then((r) => r.update()).catch(() => {}); } };
    document.addEventListener('visibilitychange', tekshirV); setInterval(tekshirV, 600000);
    navigator.serviceWorker.addEventListener('message', async (e) => { await tekshir(); if (e.data?.och && H.d) ochId(e.data.och, e.data.m); });
    try { OBUNA = await (await navigator.serviceWorker.getRegistration())?.pushManager?.getSubscription() || null; } catch {}
  }
  if (!await ombor.ol('token')) return kirishChiz(false);
  await yukla();
  if (!H.d) return;
  if (OBUNA && Notification.permission === 'granted') sorov('obuna', { endpoint: OBUNA.endpoint }).catch(() => {});
  bannerla(); chiz(); hashdan();
})();
}
