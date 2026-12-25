'use strict';
{
const $ = (s, t = document) => t.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const ilova = $('#ilova'), oyna = $('#oyna');
const H = { d: null, sahifa: 'panel', qidir: '', holat: '', xodim: '', muhim: '', yon: '', kanban: false, oy: null, kirishEmail: '', orn: null, band: false };

/* ---------- Yordamchi ---------- */
const IKON = {
  panel: '<path d="M4 4h7v7H4zM13 4h7v4h-7zM13 11h7v9h-7zM4 14h7v6H4z"/>', vazifalar: '<path d="M4 6l2 2 3-3M4 14l2 2 3-3M12 7h8M12 15h8"/>',
  xodimlar: '<circle cx="9" cy="8" r="3.5"/><path d="M3 20c0-3.5 2.7-6 6-6s6 2.5 6 6M16 5a3.5 3.5 0 010 6.5M18 14.500c2 .8 3 2.800 3 5.500"/>',
  tuzilma: '<rect x="9" y="3" width="6" height="5" rx="1"/><rect x="3" y="16" width="6" height="5" rx="1"/><rect x="15" y="16" width="6" height="5" rx="1"/><path d="M12 8v4M6 16v-4h12v4"/>',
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
function ulan(x, qisqa) {
  const u = H.d.ulanish?.[x.id]; if (!u) return '';
  if (qisqa) return `<div class="kich"><i class="nuqta ${u.qurilma ? 'bor' : ''}"></i>${u.qurilma ? 'Ulangan' : u.oxirgi ? 'Chiqib ketgan' : 'Hali kirmagan'}</div>`;
  const o = u.oxirgi && (kk(u.oxirgi) === kk(new Date()) ? 'bugun ' + vaqt(u.oxirgi).slice(11) : vaqt(u.oxirgi));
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
function natija(id) {
  const m = H.d.vazifalar.filter((v) => masul(v).includes(id) && v.holat !== 'BEKOR');
  const b = m.filter((v) => ['BAJARILDI', 'TEKSHIRUVDA'].includes(v.holat)), k = m.filter(kech);
  const vaqtida = b.filter((v) => !v.topshirilgan || v.topshirilgan <= v.muddat).length;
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
    H.d = await sorov('hammasi');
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
  if (!H.d || H.band || document.hidden) return;
  try {
    const { ver } = await sorov('yangimi');
    if (ver === H.d.ver || H.band) return;
    const eski = new Set(H.d.xabarlar.map((x) => x.id)), d = await sorov('hammasi');
    if (H.band) return;
    H.d = d;
    ombor.qoy('korildi', d.xabarlar[0]?.yaratilgan || '');
    const yangi = d.xabarlar.filter((x) => !x.oqilgan && !eski.has(x.id));
    if (yangi.length) xabar(yangi.length > 1 ? `${yangi.length} ta yangi bildirishnoma` : `${yangi[0].sarlavha}: ${yangi[0].matn}`);
    chiz(true);
  } catch (e) { if (e.kirish) kirishga(); }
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
const SAHIFA = () => [['panel', 'Boshqaruv paneli'], ['vazifalar', 'Vazifalar'], ['tuzilma', 'Tuzilma'], ...(men().admin ? [['xodimlar', 'Xodimlar']] : []), ['kalendar', 'Kalendar'],
  ...(rahbar() ? [['hisobot', 'Hisobotlar'], ['tarix', 'Faoliyat tarixi']] : []), ['sozlama', 'Sozlamalar']];
function chiz(fon) {
  if (!H.d) return;
  const f = document.activeElement, fid = f?.id, poz = f?.selectionStart, y = scrollY, menyu = $('aside')?.classList.contains('ochiq');
  const oqilmagan = H.d.xabarlar.filter((x) => !x.oqilgan).length, k = H.d.vazifalar.filter((v) => kech(v) || (v.boshqara && v.holat === 'TEKSHIRUVDA')).length;
  document.title = (oqilmagan ? `(${oqilmagan}) ` : '') + 'JAMOA';
  if (navigator.setAppBadge) (oqilmagan ? navigator.setAppBadge(oqilmagan) : navigator.clearAppBadge()).catch(() => {});
  ilova.innerHTML = `<div class="tuz"><aside class="${menyu ? 'ochiq' : ''}"><div class="brend"><img src="icon-192.png" alt="">JAMOA</div>
  ${SAHIFA().map(([a, n]) => `<button data-s="${a}" ${H.sahifa === a ? 'aria-current="page"' : ''}>${ikon(a)}${n}${a === 'vazifalar' && k ? `<b class="son" title="Kechikkan yoki tekshiruvda">${k}</b>` : ''}</button>`).join('')}
  <div class="kim"><strong>${esc(ism(men().id))}</strong><div class="kich">${lavozim(odam(men().id))}</div></div><button data-a="chiqish">${ikon('chiqish')}Chiqish</button></aside>
  <div><div class="yuq"><button class="tug menyu" data-a="menyu" aria-label="Menyu">${ikon('menyu')}</button><div class="bosh"><input id="qidir" type="search" placeholder="Vazifa qidirish" aria-label="Vazifa qidirish" value="${esc(H.qidir)}"></div>
  <button class="tug qong" data-a="xabarlar" aria-label="Bildirishnomalar, ${oqilmagan} ta o'qilmagan">${ikon('qong')}${oqilmagan ? `<b>${oqilmagan > 99 ? '99+' : oqilmagan}</b>` : ''}</button></div>
  <main>${H.banner || ''}${KOR[H.sahifa]()}</main></div></div>`;
  if (fid && $('#' + CSS.escape(fid), ilova)) { const e = $('#' + CSS.escape(fid), ilova); e.focus(); try { e.setSelectionRange(poz, poz); } catch {} }
  scrollTo(0, y);
  if (oyna.open && oyna.dataset.v && !(fon && $('textarea,input', oyna)?.value)) { if (vz(oyna.dataset.v)) vazifaOyna(oyna.dataset.v); else oyna.close(); }
}
const vz = (id) => H.d.vazifalar.find((v) => v.id === id);
const sarl = (n, t, o = '') => `<div class="sarl"><div><h1>${n}</h1><p class="xira">${t}</p></div>${o}</div>`;
const yangiT = () => (rahbar() ? '<button class="tug asos" data-a="yangi">Yangi vazifa</button>' : '');
const karta = (v) => `<button class="karta vz" data-v="${v.id}"><span>${nish(v)} ${v.muhimlik === 'YUQORI' ? '<span class="nish qizil">Yuqori</span>' : ''} ${yonN(v)} <span class="kich xira">${esc(v.kategoriya)}</span></span>
  <h3>${esc(v.nom)}</h3>${v.tavsif && v.tavsif !== v.nom ? `<span class="tv">${esc(v.tavsif)}</span>` : ''}
  <span class="kich ${kech(v) ? 'xatolik' : 'xira'}">Muddat: ${vaqt(v.muddat)}<br>${qoldi(v)}</span>
  ${v.holat === 'JARAYONDA' ? `<span class="yol"><i style="width:${Number(v.jarayon) || 0}%"></i></span>` : ''}
  <span class="past"><span>${masul(v).slice(0, 4).map(av).join('')}</span>${masul(v).length === 1 ? esc(ism(masul(v)[0])) : masul(v).length + ' xodim'}<span style="margin-left:auto">${H.d.izohlar.filter((i) => i.vazifa === v.id).length} izoh</span></span></button>`;
function saralangan() {
  const q = H.qidir.trim().toLowerCase(), t = { KECH: 0, TEKSHIRUVDA: 1, JARAYONDA: 2, BAJARILDI: 3, BEKOR: 4 };
  return H.d.vazifalar.filter((v) => (!q || (v.nom + ' ' + v.tavsif + ' ' + v.kategoriya).toLowerCase().includes(q)) && (!H.holat || hol(v) === H.holat) && (!H.xodim || masul(v).includes(H.xodim)) && (!H.muhim || v.muhimlik === H.muhim) && (!H.yon || (v.yonalish || 'UMUMIY') === H.yon))
    .sort((a, b) => t[hol(a)] - t[hol(b)] || (t[hol(a)] < 3 ? a.muddat.localeCompare(b.muddat) : b.yaratilgan.localeCompare(a.yaratilgan)));
}
const opt = (r, t) => r.map(([a, n]) => `<option value="${esc(a)}" ${a === t ? 'selected' : ''}>${esc(n)}</option>`).join('');

const KOR = {
  panel() {
    const v = H.d.vazifalar, s = (f) => v.filter(f).length, kunlar = [...Array(7)].map((_, i) => { const d = new Date(); d.setDate(d.getDate() - 6 + i); return kk(d); });
    const son = kunlar.map((k) => [k, s((x) => kk(x.yaratilgan) === k), s((x) => x.topshirilgan && kk(x.topshirilgan) === k)]), eng = Math.max(1, ...son.flatMap((x) => [x[1], x[2]]));
    const ust = v.filter((x) => ['KECH', 'JARAYONDA'].includes(hol(x)) || (x.boshqara && x.holat === 'TEKSHIRUVDA')).sort((a, b) => a.muddat.localeCompare(b.muddat)).slice(0, 6);
    const reyt = rahbar() ? kuzat().filter((x) => x.faol === 'ha').map((x) => [x, natija(x.id)]).sort((a, b) => (b[1].foiz ?? -1) - (a[1].foiz ?? -1)) : [];
    const n = natija(men().id);
    return sarl(rahbar() ? 'Jamoa holati' : 'Mening ishlarim', kun(new Date()), yangiT()) + `<div class="son4">
    ${[['', 'Jami vazifa', v.length], ['JARAYONDA', 'Bajarilmoqda', s((x) => hol(x) === 'JARAYONDA')], ['TEKSHIRUVDA', 'Tekshiruvda', s((x) => x.holat === 'TEKSHIRUVDA')], ['KECH', 'Kechikkan', s(kech)]].map(([a, m, k]) => `<button class="karta" data-h="${a}"><span class="xira">${m}</span><strong ${a === 'KECH' && k ? 'style="color:var(--qizil)"' : ''}>${k}</strong></button>`).join('')}</div>
    <div class="ikki"><div class="karta"><h2>E'tibor talab qiladi</h2>${ust.map((x) => `<button class="bx" data-v="${x.id}">${nish(x)} <strong>${esc(x.nom)}</strong><div class="kich xira">${esc(masul(x).map(ism).join(', '))} · ${qoldi(x)}</div></button>`).join('') || '<p class="xira">Ochiq vazifa yo\'q.</p>'}</div>
    <div class="karta">${rahbar() ? `<h2>Xodimlar natijasi</h2>${reyt.map(([x, r]) => `<div class="qator">${av(x.id)}<div class="bosh"><strong>${esc(ism(x.id))}</strong><div class="kich xira">${esc(x.lavozim)}</div></div><strong>${r.foiz === null ? '-' : r.foiz + '%'}</strong></div>`).join('')}` : `<h2>Natijam</h2><p style="font-size:32px;font-weight:600">${n.foiz === null ? '-' : n.foiz + '%'}</p><p class="xira">${n.bajarildi} ta bajarilgan, shundan ${n.vaqtida} tasi muddatida. ${n.kech} ta kechikkan.</p>`}</div></div>
    <div class="karta"><h2>So'nggi 7 kun <span class="kich xira"><i class="belgi b"></i>Bajarildi<i class="belgi"></i>Berildi</span></h2><div class="ust">${son.map(([k, a, b]) => `<div><div class="juft"><i class="b" style="height:${b / eng * 100}%" title="Bajarildi: ${b}"></i><i style="height:${a / eng * 100}%" title="Berildi: ${a}"></i></div><span class="kich xira">${k.slice(8)}.${k.slice(5, 7)}<br>${b} / ${a}</span></div>`).join('')}</div></div>`;
  },
  vazifalar() {
    const r = saralangan();
    const f = `<div class="filtr"><select id="f-holat" aria-label="Holat">${opt([['', 'Barcha holatlar'], ...Object.entries(HOLAT).map(([a, n]) => [a, n[0]])], H.holat)}</select>
    <select id="f-muhim" aria-label="Muhimlik">${opt([['', 'Barcha darajalar'], ...Object.entries(MUHIM)], H.muhim)}</select>
    <select id="f-xodim" aria-label="Xodim">${opt([['', 'Barcha xodimlar'], ...H.d.xodimlar.filter((x) => (men().admin && x.rol !== 'ADMIN' && bor(x)) || H.d.vazifalar.some((v) => masul(v).includes(x.id))).map((x) => [x.id, ism(x.id)])], H.xodim)}</select>
    <select id="f-yon" aria-label="Yo'nalish">${opt([['', "Barcha yo'nalishlar"], ...Object.entries(YON), ['UMUMIY', 'Umumiy']], H.yon)}</select>
    <button class="tug" data-a="tozala">Filtrni tozalash</button><button class="tug" data-a="kanban">${H.kanban ? "Ro'yxat" : 'Kanban'}</button></div>`;
    return sarl('Vazifalar', r.length + ' ta vazifa', yangiT()) + f + (H.kanban
      ? `<div class="kanban">${['KECH', 'JARAYONDA', 'TEKSHIRUVDA', 'BAJARILDI'].map((h) => { const g = r.filter((v) => hol(v) === h); return `<section><strong>${HOLAT[h][0]} (${g.length})</strong>${g.map(karta).join('')}</section>`; }).join('')}</div>`
      : `<div class="royx">${r.map(karta).join('')}</div>${r.length ? '' : '<p class="kut">Bunday vazifa topilmadi.</p>'}`);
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
    return sarl('Xodimlar', (() => { const u = Object.values(H.d.ulanish || {}); return `${u.length} ta faol hisob, ${u.filter((y) => y.qurilma).length} tasi ulangan, ${u.filter((y) => y.push).length} tasida bildirishnoma yoqilgan`; })(), '<button class="tug asos" data-a="xodim-yangi">Xodim qo\'shish</button>') + `<div class="royx">${H.d.xodimlar.filter(bor).map((x) => { const n = natija(x.id); return `<div class="karta"><div class="qator" style="padding-top:0">${av(x.id)}<div class="bosh"><strong>${esc(ism(x.id))}</strong><div class="kich xira">${esc(x.lavozim)}</div></div>${x.faol === 'ha' ? '' : '<span class="nish kul">Nofaol</span>'}</div>
    <p class="kich" style="margin-bottom:8px"><strong>${lavozim(x)}</strong> ${yonN(x)}${odam(x.rahbar) ? `<br>Rahbari: ${esc(ism(x.rahbar))}` : ''}</p>${ulan(x)}<p class="kich uzun">${esc(x.email)}${x.telefon ? '<br>' + esc(x.telefon) : ''}</p><p class="kich xira" style="margin:10px 0">Faol ${n.faol} · Bajarildi ${n.bajarildi} · Kechikkan ${n.kech} · Natija ${n.foiz === null ? '-' : n.foiz + '%'}</p>
    <button class="tug" data-x="${x.id}">Tahrirlash</button> <button class="tug" data-xv="${x.id}">Vazifalari</button></div>`; }).join('')}</div>`;
  },
  kalendar() {
    const o = H.oy || new Date(new Date().getFullYear(), new Date().getMonth(), 1), y = o.getFullYear(), m = o.getMonth(), bosh = (new Date(y, m, 1).getDay() + 6) % 7, soni = new Date(y, m + 1, 0).getDate();
    const OY = ['Yanvar', 'Fevral', 'Mart', 'Aprel', 'May', 'Iyun', 'Iyul', 'Avgust', 'Sentabr', 'Oktabr', 'Noyabr', 'Dekabr'], b = kk(new Date());
    return sarl(`${OY[m]} ${y}`, 'Vazifalar muddati bo\'yicha', '<div><button class="tug" data-oy="-1">Oldingi</button> <button class="tug" data-oy="0">Bugun</button> <button class="tug" data-oy="1">Keyingi</button></div>') + `<div class="oy">${['Du', 'Se', 'Cho', 'Pa', 'Ju', 'Sha', 'Ya'].map((x) => `<div class="hk">${x}</div>`).join('')}${'<div class="bosq"></div>'.repeat(bosh)}${[...Array(soni)].map((_, i) => { const k = `${y}-${p2(m + 1)}-${p2(i + 1)}`; return `<div class="${k === b ? 'bugun' : ''}"><span class="kich">${i + 1}</span>${H.d.vazifalar.filter((v) => v.holat !== 'BEKOR' && kk(v.muddat) === k).map((v) => `<button class="${HOLAT[hol(v)][1]}" data-v="${v.id}" title="${esc(v.nom)}">${esc(v.nom)}</button>`).join('')}</div>`; }).join('')}${'<div class="bosq"></div>'.repeat((7 - (bosh + soni) % 7) % 7)}</div>`;
  },
  hisobot() {
    const x = kuzat();
    return sarl('Hisobotlar', "Xodimlar bo'yicha umumiy natija", '<button class="tug" data-a="csv">Excel uchun yuklash (CSV)</button>') + `<div class="karta ox"><table><thead><tr><th>Xodim</th><th class="r">Jami</th><th class="r">Faol</th><th class="r">Bajarildi</th><th class="r">Muddatida</th><th class="r">Kechikkan</th><th class="r">Natija</th></tr></thead><tbody>${x.map((e) => { const n = natija(e.id); return `<tr><td>${esc(ism(e.id))}<div class="kich xira">${esc(e.lavozim)}</div></td><td class="r">${n.jami}</td><td class="r">${n.faol}</td><td class="r">${n.bajarildi}</td><td class="r">${n.vaqtida}</td><td class="r">${n.kech}</td><td class="r"><strong>${n.foiz === null ? '-' : n.foiz + '%'}</strong></td></tr>`; }).join('')}</tbody></table></div><p class="kich xira" style="margin-top:12px">Natija: muddatida bajarilgan vazifa 1 ball, kechikib bajarilgani 0,5 ball, muddati o'tib bajarilmagani 0 ball. Muddati kelmagan vazifalar hisobga olinmaydi.${men().admin ? '' : " Foiz faqat sizga ko'rinadigan vazifalar bo'yicha hisoblangan."}</p>`;
  },
  tarix() { return sarl('Faoliyat tarixi', "So'nggi 300 ta amal") + `<div class="karta">${H.d.tarix.map((t) => `<div class="qator">${av(t.kim)}<div class="bosh"><strong>${esc(t.amal)}</strong><div class="uzun">${esc(t.tafsilot)}</div><div class="kich xira">${esc(ism(t.kim))}</div></div><span class="kich xira">${vaqt(t.yaratilgan)}</span></div>`).join('') || '<p class="xira">Hali amal yo\'q.</p>'}</div>`; },
  sozlama() {
    const p = pushHolat(), x = odam(men().id);
    return sarl('Sozlamalar', esc(men().email)) + `<div class="royx"><div class="karta"><h2>Kompyuterga ilova sifatida o'rnatish</h2>${ornatilgan() ? '<p>Ilova o\'rnatilgan.</p>' : H.orn ? '<button class="tug asos" data-a="ornat">Ilovani o\'rnatish</button>' : '<p class="xira">Chrome yoki Edge manzil satridagi o\'rnatish belgisini bosing. iPhone\'da: Safari, Ulashish, "Bosh ekranga qo\'shish".</p>'}</div>
    <div class="karta"><h2>Bildirishnomalar</h2><p class="xira" style="margin-bottom:12px">${{ yoq: "Bu brauzer push-xabarni qo'llamaydi. Muhim xabarlar emailga keladi.", taqiq: "Brauzer sozlamasida taqiqlangan. Sayt ruxsatlaridan bildirishnomani yoqing.", ochiq: 'Bu qurilmada yoqilgan.', yop: "Bu qurilmada yoqilmagan. Hozircha muhim xabarlar emailga keladi." }[p]}</p>${p === 'yop' ? '<button class="tug asos" data-a="push">Bildirishnomalarni yoqish</button>' : p === 'ochiq' ? '<button class="tug" data-a="sinov">Sinov xabari yuborish</button>' : ''}</div>
    ${men().admin ? `<div class="karta"><h2>Profil</h2><p>${esc(ism(x.id))}</p><p class="xira" style="margin-bottom:12px">${esc(x.lavozim)}</p><button class="tug" data-x="${x.id}">Tahrirlash</button></div><div class="karta"><h2>Baza</h2><p class="xira">Ma'lumotlar va fayllar ADL LEX Google Drive'idagi "JAMOA" papkasida saqlanadi. Har kuni baza nusxasi olinadi.</p></div>` : ''}</div>`;
  },
};

/* ---------- Oynalar ---------- */
function och(html, v = '') { oyna.dataset.v = v; const t = $('.oy-tana', oyna)?.scrollTop, bir = oyna.open && v; oyna.innerHTML = `<div class="oy-ich">${html}</div>`; if (!oyna.open) oyna.showModal(); if (bir) $('.oy-tana', oyna).scrollTop = t; }
const yop = '<button class="tug" data-a="yop" aria-label="Yopish">Yopish</button>';
function vazifaOyna(id) {
  const v = vz(id); if (!v) return xabar('Vazifa topilmadi.', true);
  const iz = H.d.izohlar.filter((i) => i.vazifa === id), fl = H.d.fayllar.filter((f) => f.vazifa === id), a = v.boshqara, meniki = masul(v).includes(men().id), qoralama = $('#izoh', oyna)?.value || '';
  och(`<div class="oy-bosh"><div class="bosh"><p>${nish(v)} <span class="nish kul">${MUHIM[v.muhimlik] || ''}</span> ${yonN(v)} <span class="kich xira">${esc(v.kategoriya)}</span></p><h1>${esc(v.nom)}</h1><p class="kich xira">Berildi: ${vaqt(v.yaratilgan)}, ${esc(ism(v.yaratgan))}</p></div>${yop}</div>
  <div class="oy-tana">${v.qaytarish_sababi && v.holat !== 'BAJARILDI' ? `<div class="eslat"><strong>Qayta ishlash sababi</strong><div class="uzun">${esc(v.qaytarish_sababi)}</div></div>` : ''}${v.topshirilgan ? `<div class="eslat yashil"><strong>Bajarildi: ${vaqt(v.topshirilgan)}</strong><div>${qoldi(v)}</div></div>` : ''}
  <section><p class="uzun">${esc(v.tavsif) || '<span class="xira">Tavsif yozilmagan.</span>'}</p></section>
  <section class="tortta"><div><span class="kich">Boshlanish</span><br><strong>${vaqt(v.boshlanish)}</strong></div><div class="${kech(v) ? 'qizil' : ''}"><span class="kich">Muddat</span><br><strong>${vaqt(v.muddat)}</strong><div class="kich">${v.topshirilgan ? '' : qoldi(v)}</div></div>
  <div><span class="kich">Mas'ullar</span><br>${masul(v).map((x) => `<strong>${esc(ism(x))}</strong>`).join('<br>')}</div><div><label class="kich" style="margin:0">Jarayon: <span id="jf">${Number(v.jarayon) || 0}</span>%${v.holat === 'JARAYONDA' && (meniki || a) ? `<input type="range" id="jar" data-id="${id}" min="0" max="100" step="5" value="${Number(v.jarayon) || 0}" style="width:100%">` : ''}</label></div></section>
  ${v.rahbar_izohi ? `<section><h2>Rahbar izohi</h2><p class="uzun">${esc(v.rahbar_izohi)}</p></section>` : ''}
  <section><h2>Fayllar (${fl.length})</h2>${fl.map((f) => `<div class="qator"><div class="bosh"><strong class="uzun">${esc(f.nom)}</strong><div class="kich xira">${esc(ism(f.yuklagan))}, ${vaqt(f.yaratilgan)}, ${Math.max(1, Math.round(f.hajm / 1024))} KB</div></div><button class="tug" data-f="${f.id}">Yuklab olish</button>${a || f.yuklagan === men().id ? `<button class="tug xavf" data-fo="${f.id}">O'chirish</button>` : ''}</div>`).join('')}<label class="kich" style="margin-top:12px">Fayl biriktirish (10 MB gacha)<input type="file" id="fayl" data-id="${id}"></label></section>
  <section><h2>Izohlar (${iz.length})</h2>${iz.map((i) => `<div class="izoh">${av(i.muallif)}<div><span class="kich xira">${esc(ism(i.muallif))}, ${vaqt(i.yaratilgan)}</span><div class="uzun">${esc(i.matn)}</div></div></div>`).join('')}<label>Yangi izoh<textarea id="izoh">${esc(qoralama)}</textarea></label><button class="tug" data-izoh="${id}">Izohni yuborish</button></section></div>
  <div class="oy-past">${v.holat === 'JARAYONDA' && (meniki || a) ? `<button class="tug ok" data-q="topshir" data-id="${id}">Bajarildi</button>` : ''}${a ? `${v.holat === 'TEKSHIRUVDA' ? `<button class="tug ok" data-q="tasdiqla" data-id="${id}">Tasdiqlash</button>` : ''}${v.holat !== 'JARAYONDA' ? `<button class="tug" data-a="qaytar" data-id="${id}">Qayta ishlash</button>` : ''}<button class="tug" data-a="tahrir" data-id="${id}">Tahrirlash</button>${v.holat === 'JARAYONDA' ? `<button class="tug" data-a="sora" data-q2="bekor" data-id="${id}">Bekor qilish</button>` : ''}<button class="tug xavf" data-a="sora" data-q2="vazifaOchir" data-id="${id}">O'chirish</button>` : ''}</div>`, id);
}
function vazifaForma(v) {
  const m = v ? masul(v) : [], s = new Date(); s.setDate(s.getDate() + 3); s.setHours(18, 0, 0, 0);
  const kat = [...new Set(['Umumiy', 'Sud', 'Shartnoma', ...H.d.vazifalar.map((x) => x.kategoriya)])];
  och(`<form id="f-vazifa" data-id="${v?.id || ''}" class="oy-ich"><div class="oy-bosh"><h1 class="bosh">${v ? 'Vazifani tahrirlash' : 'Yangi vazifa'}</h1>${yop.replace('<button', '<button type="button"')}</div><div class="oy-tana">
  <label>Nomi<input id="v-nom" required maxlength="300" value="${esc(v?.nom)}"></label><label>Tavsif<textarea id="v-tavsif">${esc(v?.tavsif)}</textarea></label>
  <fieldset><legend>Mas'ul xodimlar</legend><div class="tanla">${H.d.xodimlar.filter((x) => x.faol === 'ha' && (men().admin || jamoam().includes(x.id) || m.includes(x.id))).map((x) => `<label><input type="checkbox" name="masul" value="${x.id}" ${m.includes(x.id) ? 'checked' : ''}>${esc(ism(x.id))}</label>`).join('')}</div></fieldset>
  <div class="jam"><label>Boshlanish<input type="datetime-local" id="v-bosh" required value="${maydon(v?.boshlanish || new Date())}"></label><label>Muddat<input type="datetime-local" id="v-muddat" required value="${maydon(v?.muddat || s)}"></label>
  <label>Muhimlik<select id="v-muhim">${opt(Object.entries(MUHIM), v?.muhimlik || 'ORTA')}</select></label><label>Kategoriya<input id="v-kat" list="kat" maxlength="60" value="${esc(v?.kategoriya || 'Umumiy')}"><datalist id="kat">${kat.map((k) => `<option value="${esc(k)}">`).join('')}</datalist></label></div>
  ${men().admin ? `<label>Yo'nalish<select id="v-yon">${opt([['', 'Umumiy'], ...Object.entries(YON)], v?.yonalish || '')}</select></label>` : `<p style="margin-bottom:14px">Yo'nalish: ${yonN(men()) || 'Umumiy'}</p>`}
  <label>Rahbar izohi<textarea id="v-izoh">${esc(v?.rahbar_izohi)}</textarea></label><p class="xatolik" role="alert"></p></div><div class="oy-past"><button class="tug asos">${v ? 'Saqlash' : 'Vazifani berish'}</button></div></form>`);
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
  yangi: () => vazifaForma(), 'xodim-yangi': () => xodimForma(), 'xodim-och': (t) => xodimOchirForma(odam(t.dataset.id)), xabarlar: xabarlarOyna, tahrir: (t) => vazifaForma(vz(t.dataset.id)),
  kanban: () => { H.kanban = !H.kanban; chiz(); }, tozala: () => { H.holat = H.xodim = H.muhim = H.yon = H.qidir = ''; chiz(); },
  oqildi: async (t) => { if (await amal(t, 'oqildi', {})) xabarlarOyna(); },
  chiqish: async (t) => { t.disabled = true; try { await OBUNA?.unsubscribe(); } catch {} OBUNA = null; try { await sorov('chiqish'); } catch {} navigator.clearAppBadge?.().catch(() => {}); kirishga(); },
  ornat: async () => { const o = H.orn; H.orn = null; await o.prompt(); chiz(); },
  push: (t) => { t.disabled = true; pushYoq().catch((e) => { t.disabled = false; xabar('Yoqib bo\'lmadi: ' + e.message, true); }); },
  sinov: (t) => amal(t, 'sinov', {}, 'Sinov xabari yuborildi.'),
  'banner-yop': () => { try { localStorage.bannerYop = '1'; } catch {} bannerla(); chiz(); },
  qaytar: (t) => och(`<form id="f-qaytar" data-id="${t.dataset.id}" class="oy-ich"><div class="oy-bosh"><h1 class="bosh">Qayta ishlashga qaytarish</h1>${yop.replace('<button', '<button type="button"')}</div><div class="oy-tana"><label>Sababi<textarea id="q-sabab" required></textarea></label><p class="xatolik" role="alert"></p></div><div class="oy-past"><button class="tug asos">Qaytarish</button></div></form>`),
  sora: (t) => { const [a, b, c] = SORA[t.dataset.q2]; och(`<div class="oy-bosh"><h1 class="bosh">${a}</h1></div><div class="oy-tana"><p><strong>${esc(vz(t.dataset.id).nom)}</strong></p><p>${b}</p></div><div class="oy-past"><button class="tug xavf" data-q="${t.dataset.q2}" data-id="${t.dataset.id}" data-yop="1">${c}</button><button class="tug" data-v="${t.dataset.id}">Orqaga</button></div>`); },
  csv: () => {
    const q = (s) => { s = String(s); if (/^[=+\-@]/.test(s)) s = "'" + s; return `"${s.replace(/"/g, '""')}"`; };
    const r = [['Vazifa', "Yo'nalish", "Mas'ullar", 'Holat', 'Muhimlik', 'Kategoriya', 'Berilgan', 'Muddat', 'Bajarilgan', 'Tasdiqlangan'], ...H.d.vazifalar.map((v) => [v.nom, YON[v.yonalish] || 'Umumiy', masul(v).map(ism).join(', '), HOLAT[hol(v)][0], MUHIM[v.muhimlik], v.kategoriya, vaqt(v.yaratilgan), vaqt(v.muddat), v.topshirilgan && vaqt(v.topshirilgan), v.tasdiqlangan && vaqt(v.tasdiqlangan)])];
    saqla(new Blob(['\ufeff' + r.map((x) => x.map(q).join(';')).join('\r\n')], { type: 'text/csv' }), `JAMOA hisobot ${kk(new Date())}.csv`);
  },
};
function saqla(blob, nom) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nom; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); }
const GAP = { topshir: 'Vazifa topshirildi, rahbarga xabar ketdi.', tasdiqla: 'Vazifa tasdiqlandi.', bekor: 'Vazifa bekor qilindi.', vazifaOchir: "Vazifa o'chirildi." };
document.addEventListener('click', async (e) => {
  if (e.target === oyna) return oyna.close();
  const t = e.target.closest('button'); if (!t) { if ($('aside.ochiq') && !e.target.closest('aside')) $('aside').classList.remove('ochiq'); return; }
  const d = t.dataset;
  if (d.a) return AMAL[d.a](t);
  if (d.s) return yurit(d.s);
  if (d.h !== undefined) { H.holat = d.h; return yurit('vazifalar'); }
  if (d.xv) { H.xodim = d.xv; H.holat = ''; return yurit('vazifalar'); }
  if (d.oy !== undefined) { const o = H.oy || new Date(); H.oy = d.oy === '0' ? null : new Date(o.getFullYear(), o.getMonth() + Number(d.oy), 1); return chiz(); }
  if (d.x) return xodimForma(odam(d.x));
  if (d.v) return vazifaOyna(d.v);
  if (d.b) { const b = H.d.xabarlar.find((x) => x.id === d.b); if (d.bv && vz(d.bv)) vazifaOyna(d.bv); if (b && !b.oqilgan) { const r = await amal(null, 'oqildi', { ids: [d.b] }); if (r && !d.bv) xabarlarOyna(); } return; }
  if (d.q) { if (d.yop) oyna.dataset.v = ''; if (await amal(t, d.q, { id: d.id }, GAP[d.q]) && d.yop) oyna.close(); return; }
  if (d.izoh) { const m = $('#izoh').value.trim(); if (!m) return xabar('Izoh yozing.', true); return amal(t, 'izoh', { id: d.izoh, matn: m }, 'Izoh yuborildi.', () => { $('#izoh').value = ''; }); }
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
    await amal(t, id ? 'vazifaTahrir' : 'vazifaYarat', { id, nom: q('v-nom'), tavsif: q('v-tavsif'), masullar: m, boshlanish: new Date(q('v-bosh')).toISOString(), muddat: new Date(q('v-muddat')).toISOString(), muhimlik: q('v-muhim'), kategoriya: q('v-kat'), yonalish: $('#v-yon')?.value, rahbar_izohi: q('v-izoh') }, id ? "O'zgarish saqlandi." : 'Vazifa berildi, xodimga xabar ketdi.', yopil);
  } else if (f.id === 'f-xodim') await amal(t, 'xodimSaqla', { id, ism: q('x-ism'), familiya: q('x-fam'), email: q('x-email'), telefon: q('x-tel'), lavozim: q('x-lav'), rol: q('x-rol'), yonalish: q('x-yon'), rahbar: q('x-rah'), faol: $('#x-faol') ? $('#x-faol').checked : true }, 'Saqlandi.', yopil);
  else if (f.id === 'f-xodim-och') await amal(t, 'xodimOchir', { id, kimga: $('#xo-kimga')?.value || '' }, "Xodim o'chirildi.", yopil);
  else if (f.id === 'f-qaytar') await amal(t, 'qaytar', { id, sabab: q('q-sabab') }, 'Vazifa xodimga qaytarildi.', yopil);
});
document.addEventListener('input', (e) => {
  const t = e.target;
  if (t.id === 'qidir') { H.qidir = t.value; if (H.sahifa !== 'vazifalar') H.sahifa = 'vazifalar'; chiz(); }
  if (t.id === 'jar') $('#jf').textContent = t.value;
});
document.addEventListener('change', async (e) => {
  const t = e.target, k = { 'f-holat': 'holat', 'f-muhim': 'muhim', 'f-xodim': 'xodim', 'f-yon': 'yon' }[t.id];
  if (k) { H[k] = t.value; return chiz(); }
  if (t.name === 'masul' && $('#v-yon') && !$('#v-yon').value) { const y = [...new Set([...document.querySelectorAll('[name=masul]:checked')].map((c) => odam(c.value).yonalish))]; if (y.length === 1) $('#v-yon').value = y[0] || ''; return; }
  if (t.id === 'jar') return amal(null, 'jarayon', { id: t.dataset.id, jarayon: Number(t.value) });
  if (t.id === 'fayl' && t.files[0]) {
    const f = t.files[0]; if (f.size > 10485760) { t.value = ''; return xabar('Fayl 10 MB dan katta.', true); }
    xabar('Fayl yuklanmoqda...');
    const b = await new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result.split(',')[1] || ''); r.onerror = () => no(r.error); r.readAsDataURL(f); });
    t.disabled = true; await amal(null, 'faylYukla', { id: t.dataset.id, nom: f.name, turi: f.type, b64: b }, 'Fayl biriktirildi.'); t.disabled = false;
  }
});
const hashdan = () => { const m = /^#v-(V\d+)$/.exec(location.hash); if (m && H.d) { history.replaceState(null, '', location.pathname); vazifaOyna(m[1]); } };
addEventListener('hashchange', hashdan);
document.addEventListener('visibilitychange', tekshir);
setInterval(tekshir, 45000);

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
    navigator.serviceWorker.addEventListener('message', async (e) => { await tekshir(); if (e.data?.och && H.d) vazifaOyna(e.data.och); });
    try { OBUNA = await (await navigator.serviceWorker.getRegistration())?.pushManager?.getSubscription() || null; } catch {}
  }
  if (!await ombor.ol('token')) return kirishChiz(false);
  await yukla();
  if (!H.d) return;
  if (OBUNA && Notification.permission === 'granted') sorov('obuna', { endpoint: OBUNA.endpoint }).catch(() => {});
  bannerla(); chiz(); hashdan();
})();
}
