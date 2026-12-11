/*
 * Fitur tambahan: pengaturan, suara pembaca soal, riwayat nilai,
 * koleksi taman, lencana, rekap untuk guru, dan menu Tentang.
 */
'use strict';

/* ---------- penyimpanan di perangkat ---------- */
const KUNCI_SIMPAN = 'misiTaman.v1';
function bacaDB() {
  try { const d = JSON.parse(localStorage.getItem(KUNCI_SIMPAN)); if (d && Array.isArray(d.riwayat)) return d; } catch (e) {}
  return { riwayat: [], set: {} };
}
const DB = bacaDB();
function simpanDB() { try { localStorage.setItem(KUNCI_SIMPAN, JSON.stringify(DB)); } catch (e) {} }
const SET = Object.assign({ musik: true, efek: true, baca: true }, DB.set);
function simpanSet() { DB.set = SET; simpanDB(); }

/* ---------- teks soal untuk dibacakan ---------- */
const TEKS_SOAL = {
  U1: 'Misi satu, Taman Masjid. Pengurus masjid akan menanam bunga di petak berbentuk persegi dengan sisi 5 meter. Berapa luas petak bunga itu?',
  U2: 'Misi dua, Halaman Masjid. Pengurus masjid memasang karpet rumput di halaman berbentuk persegi panjang. Panjangnya 12 meter dan lebarnya 7 meter. Berapa luas karpet itu?',
  U3: 'Misi tiga, Sudut Halaman Masjid. Di sudut halaman masjid ada lahan berbentuk segitiga yang akan ditanami rumput. Alasnya 14 meter dan tingginya 9 meter. Berapa luas lahan itu?',
  U4: 'Misi empat, Parkir Jamaah. Tempat parkir mobil jamaah masjid berbentuk jajargenjang. Alasnya 10 meter dan tingginya 6 meter. Berapa luas tempat parkir itu?',
  U5: 'Misi lima, Taman Bunga Masjid. Petak bunga di halaman masjid berbentuk trapesium. Sisi atasnya 8 meter, sisi bawahnya 12 meter, dan tingginya 5 meter. Berapa luas petak bunga itu?',
  M1: 'Latihan mudah satu. Pengurus mushala menanam bunga di petak berbentuk persegi di depan mushala dengan sisi 6 meter. Berapa luas petak bunga itu?',
  M2: 'Latihan mudah dua. Lantai mushala sekolah berbentuk persegi panjang akan dipasang karpet sajadah. Panjangnya 8 meter dan lebarnya 5 meter. Berapa luas karpet sajadah yang dibutuhkan?',
  M3: 'Latihan mudah tiga. Petugas memotong rumput di lapangan samping masjid yang berbentuk persegi dengan sisi 9 meter. Berapa luas rumput yang dipotong?',
  M4: 'Latihan mudah empat. Petugas menyapu jalan masuk dari gerbang ke masjid yang berbentuk persegi panjang. Panjangnya 10 meter dan lebarnya 3 meter. Berapa luas jalan yang disapu?',
  M5: 'Latihan mudah lima. Tempat parkir sepeda di samping masjid sekolah berbentuk persegi panjang. Panjangnya 7 meter dan lebarnya 6 meter. Berapa luas tempat parkir itu?',
  S1: 'Latihan sedang satu. Mualimah Aisyah menanam bunga di petak halaman madrasah yang berbentuk segitiga. Alasnya 10 meter dan tingginya 6 meter. Berapa luas petak bunga itu?',
  S2: 'Latihan sedang dua. Tempat parkir sepeda motor di samping masjid berbentuk jajargenjang. Alasnya 12 meter dan tingginya 5 meter. Berapa luas tempat parkir itu?',
  S3: 'Latihan sedang tiga. Petak rumput hias di tengah taman masjid berbentuk belah ketupat. Panjang diagonalnya 8 meter dan 6 meter. Berapa luas petak rumput itu?',
  S4: 'Latihan sedang empat. Mualim Ahmad menanam jagung di lahan ujung kebun wakaf masjid yang berbentuk segitiga. Alasnya 16 meter dan tingginya 7 meter. Berapa luas lahan jagung itu?',
  S5: 'Latihan sedang lima. Lahan di belakang masjid berbentuk jajargenjang akan ditanami rumput. Alasnya 11 meter dan tingginya 6 meter. Berapa luas lahan itu?',
  H1: 'Latihan sulit satu. Atap teras masjid bagian depan berbentuk trapesium dan akan dipasang genteng baru. Sisi atasnya 6 meter, sisi bawahnya 10 meter, dan tingginya 4 meter. Berapa luas atap yang dipasang genteng?',
  H2: 'Latihan sulit dua. Taman bunga di depan gerbang masjid berbentuk belah ketupat. Panjang diagonalnya 12 meter dan 9 meter. Berapa luas taman bunga itu?',
  H3: 'Latihan sulit tiga. Taman di depan masjid sekolah berbentuk trapesium. Sisi atasnya 9 meter, sisi bawahnya 15 meter, dan tingginya 6 meter. Berapa luas taman itu?',
  H4: 'Latihan sulit empat. Dinding depan mushala sekolah akan dicat. Bagian bawahnya persegi panjang, panjangnya 8 meter dan lebarnya 5 meter. Bagian atasnya segitiga, alasnya 8 meter dan tingginya 3 meter. Berapa luas seluruh dinding itu?',
  H5: 'Latihan sulit lima. Kebun madrasah berbentuk huruf L. Kebun itu terdiri dari persegi dengan sisi 6 meter dan persegi panjang dengan panjang 6 meter dan lebar 4 meter. Berapa luas seluruh kebun itu?',
};
const BENTUK = { U1: 'persegi', U2: 'persegi', U3: 'segitiga', U4: 'jajar', U5: 'trapesium',
  M1: 'persegi', M2: 'persegi', M3: 'persegi', M4: 'persegi', M5: 'persegi',
  S1: 'segitiga', S2: 'jajar', S3: 'ketupat', S4: 'segitiga', S5: 'jajar',
  H1: 'trapesium', H2: 'ketupat', H3: 'trapesium', H4: 'gabungan', H5: 'gabungan' };

/* ---------- pembaca soal (suara) ---------- */
const bisaBicara = 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';
let suaraID = null, sedangBaca = false;
function pilihSuara() {
  if (!bisaBicara) return;
  const v = speechSynthesis.getVoices();
  suaraID = v.find(x => /^id|^in/i.test(x.lang) && /female|wanita|google/i.test(x.name)) || v.find(x => /^id|^in/i.test(x.lang)) || null;
}
if (bisaBicara) { pilihSuara(); speechSynthesis.onvoiceschanged = pilihSuara; }
/* iPhone/iPad: suara browser baru boleh berbunyi setelah sekali diputar di dalam sentuhan.
   Sentuhan pertama (mis. "Ketuk layar untuk mulai") memutar ucapan kosong tanpa bunyi untuk membuka kuncinya. */
let suaraTerbuka = false;
function bukaKunciSuara() {
  if (suaraTerbuka || !bisaBicara) return; suaraTerbuka = true;
  try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; u.lang = 'id-ID'; speechSynthesis.speak(u); } catch (e) {}
}
for (const ev of ['click', 'touchend', 'keydown']) addEventListener(ev, bukaKunciSuara, { capture: true, passive: true });
const tombolSpeaker = document.createElement('button');
tombolSpeaker.id = 'speaker'; tombolSpeaker.className = 'hidden'; tombolSpeaker.setAttribute('aria-label', 'Bacakan soal');
tombolSpeaker.innerHTML = '<svg viewBox="0 0 24 24"><path d="M4 9h3l5-4v14l-5-4H4z" fill="#fff"/><path class="gel1" d="M15 9.5a3.5 3.5 0 010 5" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/><path class="gel2" d="M17.5 7a7 7 0 010 10" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/></svg>';
let kodeDibaca = '';
let ucapanAktif = null, galatSuara = '';   // ucapan disimpan agar tidak dibuang browser sebelum selesai
function bacakan(teks, paksa = false) {
  if (!bisaBicara || (!SET.baca && !paksa) || !teks) return;
  speechSynthesis.cancel();
  if (!suaraID) pilihSuara();
  const u = new SpeechSynthesisUtterance(teks); ucapanAktif = u;
  u.lang = 'id-ID'; if (suaraID) u.voice = suaraID;
  u.rate = 0.92; u.pitch = 1.15;
  u.onstart = () => { sedangBaca = true; tombolSpeaker.classList.add('bicara'); document.getElementById('kelinci')?.classList.add('bicara'); aturVolumeMusik(MUSIK_REDAM); };
  u.onend = u.onerror = (e) => {
    sedangBaca = false; tombolSpeaker.classList.remove('bicara'); document.getElementById('kelinci')?.classList.remove('bicara'); aturVolumeMusik(MUSIK_NORMAL);
    if (e && e.type === 'error' && e.error && e.error !== 'interrupted' && e.error !== 'canceled') galatSuara = e.error;
  };
  if (paksa) { speechSynthesis.resume(); speechSynthesis.speak(u); return; }   // dari sentuhan: langsung (syarat iPhone/iPad)
  // Chrome kadang membuang ucapan yang dikirim tepat setelah cancel(): beri jeda singkat, lalu pastikan mesin suara tidak tertahan
  setTimeout(() => { if (ucapanAktif !== u) return; speechSynthesis.resume(); speechSynthesis.speak(u);
    setTimeout(() => { if (ucapanAktif === u && !sedangBaca && !speechSynthesis.speaking) { speechSynthesis.cancel(); speechSynthesis.speak(u); } }, 1500);
  }, 80);
}
function keteranganSuara() {
  if (!bisaBicara) return 'Tidak didukung di browser ini';
  if (!suaraID) pilihSuara();
  if (galatSuara) return 'Suara gagal diputar (' + galatSuara + '). Coba browser Chrome atau Edge.';
  if (suaraID) return 'Suara: ' + suaraID.name;
  const ada = speechSynthesis.getVoices().length;
  return ada ? 'Belum ada suara Bahasa Indonesia di browser ini. Coba Chrome atau Edge.' : 'Daftar suara browser masih kosong. Coba tekan tombol speaker.';
}
/* Rekaman suara soal (bila ada): assets/snd/soal/<kode>.mp3, misalnya U1.mp3.
   Rekaman dipakai lebih dulu; bila file tidak ada atau gagal diputar, kembali ke suara bawaan browser. */
let rekaman = null; const rekamanTidakAda = new Set();
function hentikanRekaman() { if (rekaman) { rekaman.onended = rekaman.onerror = null; rekaman.pause(); rekaman = null; } }
function selesaiBicara() { sedangBaca = false; tombolSpeaker.classList.remove('bicara'); document.getElementById('kelinci')?.classList.remove('bicara'); aturVolumeMusik(MUSIK_NORMAL); }
/* mulut Kelinci mengikuti suara rekaman: terbuka-tutup hanya pada bagian yang bersuara (MULUT_SOAL) */
function sinkronMulut(a, kode) {
  const seg = (window.MULUT_SOAL || {})[kode]; if (!seg) return;
  const kl = document.getElementById('kelinci');
  const langkah = () => {
    if (rekaman !== a || a.paused || a.ended) return;
    const t = a.currentTime;
    kl?.classList.toggle('bicara', seg.some(([s, e]) => t >= s && t <= e));
    requestAnimationFrame(langkah);
  };
  requestAnimationFrame(langkah);
}
function putarSoal(kode, paksa = false) {
  if (!SET.baca && !paksa) return;
  const teks = teksSoalAktif(kode);
  if (!TEKS_SOAL[kode] || rekamanTidakAda.has(kode)) { bacakan(teks, paksa); return; }
  if (bisaBicara) speechSynthesis.cancel(); hentikanRekaman();
  const a = new Audio('assets/snd/soal/' + kode + '.mp3'); rekaman = a;
  a.onplay = () => { sedangBaca = true; tombolSpeaker.classList.add('bicara'); document.getElementById('kelinci')?.classList.add('bicara'); aturVolumeMusik(MUSIK_REDAM); sinkronMulut(a, kode); };
  a.onended = () => { if (rekaman === a) rekaman = null; selesaiBicara(); };
  a.onerror = () => { rekamanTidakAda.add(kode); if (rekaman === a) { rekaman = null; selesaiBicara(); bacakan(teks, paksa); } };
  const p = a.play(); if (p && p.catch) p.catch(err => { if (err && err.name === 'NotAllowedError' && rekaman === a) { rekaman = null; selesaiBicara(); } });
}
function bacaSoal(kode) { kodeDibaca = kode; tombolSpeaker.classList.remove('hidden'); setTimeout(() => { if (kodeDibaca === kode) putarSoal(kode); }, 450); }
function teksSoalAktif(kode) { return TEKS_SOAL[kode] || (typeof SA !== 'undefined' && SA && SA.bebas ? SA.baca : ''); }
function hentikanBaca() { kodeDibaca = ''; hentikanRekaman(); if (sedangBaca) selesaiBicara(); if (bisaBicara) speechSynthesis.cancel(); }
function sembunyikanSpeaker() { tombolSpeaker.classList.add('hidden'); hentikanBaca(); }
tombolSpeaker.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); });
tombolSpeaker.addEventListener('click', e => {
  e.preventDefault(); e.stopPropagation();
  const kode = V.prefiks + V.indeks;
  if (sedangBaca) hentikanBaca(); else { kodeDibaca = kode; putarSoal(kode, true); }
});

/* ---------- riwayat, koleksi & lencana ---------- */
let catatanAktif = null, lencanaBaru = [];
const samaNama = (a, b) => (a || '').trim().toLowerCase() === (b || '').trim().toLowerCase();
function riwayatNama(nama) { return nama ? DB.riwayat.filter(r => samaNama(r.nama, nama)) : DB.riwayat; }
function petakTerkumpul(nama) {
  const s = new Set();
  for (const r of riwayatNama(nama)) for (const t of [r.tesAwal, r.latihan]) if (t) t.benar.forEach((b, i) => { if (b) s.add(t.soal + (i + 1)); });
  return s;
}
const LENCANA = [
  { id: 'pemula', nama: 'Bismillah, Mulai!', syarat: 'Selesaikan misi utama' },
  { id: 'sempurna', nama: 'Mumtaz', syarat: 'Dapat nilai 100 (sempurna)' },
  { id: 'persegi', nama: 'Ahli Persegi', syarat: 'Benar 3 soal persegi & persegi panjang' },
  { id: 'segitiga', nama: 'Ahli Segitiga', syarat: 'Benar 2 soal segitiga' },
  { id: 'jajar', nama: 'Ahli Jajargenjang', syarat: 'Benar 2 soal jajargenjang' },
  { id: 'trapesium', nama: 'Ahli Trapesium', syarat: 'Benar 2 soal trapesium' },
  { id: 'ketupat', nama: 'Ahli Belah Ketupat', syarat: 'Benar 1 soal belah ketupat' },
  { id: 'arsitek', nama: 'Arsitek Taman Masjid', syarat: 'Benar 1 soal bangun gabungan' },
  { id: 'gigih', nama: 'Istiqamah', syarat: 'Bermain 3 kali (tidak mudah menyerah)' },
  { id: 'lengkap', nama: 'Taman Masjid Lengkap', syarat: 'Kumpulkan 20 bagian taman' },
];
function hitungLencana(nama) {
  const rw = riwayatNama(nama), petak = petakTerkumpul(nama);
  const per = b => [...petak].filter(k => BENTUK[k] === b).length;
  const sempurna = rw.some(r => r.tesAwal?.nilai === 100 || r.latihan?.nilai === 100);
  const syarat = { pemula: rw.length > 0, sempurna, persegi: per('persegi') >= 3, segitiga: per('segitiga') >= 2, jajar: per('jajar') >= 2,
    trapesium: per('trapesium') >= 2, ketupat: per('ketupat') >= 1, arsitek: per('gabungan') >= 1, gigih: rw.length >= 3, lengkap: petak.size >= 20 };
  return LENCANA.map(l => Object.assign({ dapat: !!syarat[l.id] }, l));
}
function catatTahap(tahap, soal, jawaban, benar, nilai) {
  const sebelum = new Set(hitungLencana(V.nama).filter(l => l.dapat).map(l => l.id));
  const data = { soal, nilai, jawaban: [...jawaban], benar: [...benar] };
  if (tahap === 'utama') {
    catatanAktif = { id: Date.now(), nama: V.nama, waktu: new Date().toISOString(), tesAwal: data, level: V.level, latihan: null };
    DB.riwayat.push(catatanAktif);
  } else if (catatanAktif) catatanAktif.latihan = data;
  simpanDB();
  lencanaBaru = hitungLencana(V.nama).filter(l => l.dapat && !sebelum.has(l.id));
}

/* aksesori kelinci: terbuka dari lencana, dipilih per siswa */
const AKSESORI = [
  { id: 'peci', nama: 'Peci hitam', lencana: '' },
  { id: 'peciputih', nama: 'Peci putih', lencana: 'pemula' },
  { id: 'sorban', nama: 'Sorban hijau', lencana: 'persegi' },
  { id: 'kacamata', nama: 'Kacamata santri', lencana: 'segitiga' },
  { id: 'helm', nama: 'Helm pembangun masjid', lencana: 'arsitek' },
  { id: 'selendang', nama: 'Selendang hijau', lencana: 'sempurna' },
];
const kunciNama = n => (n || '').trim().toLowerCase();
function aksesoriTerbuka(nama) {
  const dapat = new Set(hitungLencana(nama).filter(l => l.dapat).map(l => l.id));
  return new Set(AKSESORI.filter(a => !a.lencana || (nama && dapat.has(a.lencana))).map(a => a.id));
}
function aksesoriDipakai(nama) {
  /* bawaan: Kelinci memakai peci, kecuali siswa memilih aksesori lain atau "Tanpa aksesori" di Lemari */
  if (!nama || !DB.aksesori || !(kunciNama(nama) in DB.aksesori)) return 'peci';
  const id = DB.aksesori[kunciNama(nama)];
  return id && aksesoriTerbuka(nama).has(id) ? id : '';
}
function terapkanAks() {
  const el = document.querySelector('#kelinci svg.maskot'); if (!el) return;
  const id = aksesoriDipakai(V.nama);
  if (id) el.dataset.aks = id; else delete el.dataset.aks;
}
function layarLemari() {
  const nama = V.nama, terbuka = aksesoriTerbuka(nama), pakai = aksesoriDipakai(nama);
  const namaLencana = id => (LENCANA.find(l => l.id === id) || {}).nama;
  let html = `<div class="lemari"><div class="cermin">${MASKOT_SVG.replace('data-pose="berdiri"', `data-pose="berdiri"${pakai ? ` data-aks="${pakai}"` : ''}`)}</div><div class="rak">`;
  html += nama ? `<p class="ringkas"><b>${terbuka.size}</b>/${AKSESORI.length} aksesori milik <i></i></p>` : '<p class="ringkas">Isi namamu dulu di layar awal supaya aksesorimu tersimpan.</p>';
  html += `<button class="aksBtn ${!pakai ? 'pilih' : ''}" data-aks="" ${nama ? '' : 'disabled'}><b>Tanpa aksesori</b></button>`;
  for (const a of AKSESORI) {
    const buka = terbuka.has(a.id);
    html += `<button class="aksBtn ${buka ? '' : 'kunci'} ${pakai === a.id ? 'pilih' : ''}" data-aks="${a.id}" ${buka ? '' : 'disabled'}><b>${a.nama}</b><small>${buka ? 'Ketuk untuk memakai' : 'Buka dengan lencana ' + namaLencana(a.lencana)}</small></button>`;
  }
  bukaPanel('Lemari Kelinci', html + '</div></div>');
  const i = badanPanel.querySelector('.ringkas i'); if (i) i.textContent = nama;
  badanPanel.querySelectorAll('.aksBtn:not([disabled])').forEach(b => b.addEventListener('click', () => {
    DB.aksesori = DB.aksesori || {}; DB.aksesori[kunciNama(nama)] = b.dataset.aks; simpanDB();
    mainkan('bintang.ting', 0.6); terapkanAks(); layarLemari();
    const c = badanPanel.querySelector('.cermin svg'); if (c) c.animate([{ transform: 'scale(.85) translateY(6px)' }, { transform: 'scale(1.06)', offset: .6 }, { transform: 'none' }], { duration: 420, easing: 'ease-out' });
  }));
}

/* gambar lencana */
const GLIF = {
  pemula: '<path d="M20 27v-8" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/><path d="M20 20c-6 0-8-4-8-7 4 0 8 2 8 7zM20 18c0-5 3-7 8-7 0 4-3 7-8 7z" fill="#fff"/>',
  sempurna: '<path d="M20 9l3.1 6.4 7 .9-5.1 4.8 1.3 6.9L20 24.6 13.7 28l1.3-6.9-5.1-4.8 7-.9z" fill="#fff"/>',
  persegi: '<rect x="12.5" y="11.5" width="15" height="15" rx="1.5" fill="#fff"/>',
  segitiga: '<path d="M20 10.5l9 16H11z" fill="#fff" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/>',
  jajar: '<path d="M15 12h15l-5 14H10z" fill="#fff"/>',
  trapesium: '<path d="M15 12h10l5 14H10z" fill="#fff"/>',
  ketupat: '<path d="M20 9l9 10-9 10-9-10z" fill="#fff"/>',
  arsitek: '<path d="M11 19l9-8 9 8v9H11z" fill="#fff"/><rect x="17.5" y="21" width="5" height="7" fill="rgba(0,0,0,.18)"/>',
  gigih: '<path d="M20 28s-9-5.5-9-11.2A4.8 4.8 0 0120 14a4.8 4.8 0 019 2.8C29 22.5 20 28 20 28z" fill="#fff"/>',
  lengkap: '<g fill="#fff"><circle cx="20" cy="13" r="3.6"/><circle cx="25.4" cy="17" r="3.6"/><circle cx="23.4" cy="23.2" r="3.6"/><circle cx="16.6" cy="23.2" r="3.6"/><circle cx="14.6" cy="17" r="3.6"/></g><circle cx="20" cy="19" r="2.6" fill="#ffd54a"/>',
};
const WARNA_LENCANA = { pemula: '#66bb6a', sempurna: '#ffb300', persegi: '#42a5f5', segitiga: '#ef6c57', jajar: '#ffa726', trapesium: '#ab7a4f', ketupat: '#ec6fa0', arsitek: '#26a69a', gigih: '#e57373', lengkap: '#9575cd' };
function gambarLencana(id, dapat) {
  const w = dapat ? WARNA_LENCANA[id] : '#b8c4c2';
  return `<svg viewBox="0 0 40 46"><path d="M12 30l-4 14 6-3 4 5 3-14z" fill="${dapat ? '#e53950' : '#c9d1cf'}"/><path d="M28 30l4 14-6-3-4 5-3-14z" fill="${dapat ? '#c62a40' : '#bcc5c3'}"/>
    <circle cx="20" cy="19" r="15.5" fill="${dapat ? '#ffd54a' : '#d7dedd'}"/><circle cx="20" cy="19" r="12.5" fill="${w}"/>
    <g opacity="${dapat ? 1 : .7}">${GLIF[id]}</g>${dapat ? '<path d="M10 12a12 12 0 0 1 8-6" stroke="#fff" stroke-width="1.6" fill="none" opacity=".6" stroke-linecap="round"/>' : ''}</svg>`;
}
function tampilLencanaBaru() {
  const daftar = lencanaBaru; lencanaBaru = [];
  daftar.forEach((l, i) => setTimeout(() => {
    const t = document.createElement('div'); t.className = 'toastLencana';
    const hadiah = AKSESORI.find(a => a.lencana === l.id);
    t.innerHTML = `${gambarLencana(l.id, true)}<div><small>Lencana baru!</small><b></b>${hadiah ? `<em>Hadiah: ${hadiah.nama}</em>` : ''}</div>`;
    t.querySelector('b').textContent = l.nama;
    stage.appendChild(t);
    mainkan('bintang.ting'); konfeti(240, 40, 24, 0.7);
    setTimeout(() => t.classList.add('pergi'), 2600);
    setTimeout(() => t.remove(), 3100);
  }, i * 3200));
}

/* =================================================================
 *  PANEL: menu, koleksi, rekap guru, tentang
 * ================================================================= */
const tombolMenu = document.createElement('button');
tombolMenu.id = 'tombolMenu'; tombolMenu.className = 'hidden'; tombolMenu.setAttribute('aria-label', 'Menu');
tombolMenu.innerHTML = '<svg viewBox="0 0 24 24"><g fill="#fff"><rect x="5" y="6.5" width="14" height="2.6" rx="1.3"/><rect x="5" y="10.7" width="14" height="2.6" rx="1.3"/><rect x="5" y="14.9" width="14" height="2.6" rx="1.3"/></g></svg>';
const panel = document.createElement('div'); panel.id = 'panel'; panel.className = 'hidden';
panel.innerHTML = '<div class="kartu"><div class="kepala"><button class="kembali" aria-label="Kembali">‹</button><b></b><button class="tutup" aria-label="Tutup">✕</button></div><div class="badan"></div></div>';
let panelBuka = false;
const tahan = e => e.stopPropagation();
['pointerdown', 'pointerup', 'keydown'].forEach(ev => { panel.addEventListener(ev, tahan); tombolMenu.addEventListener(ev, tahan); tombolSpeaker.addEventListener(ev, tahan); });
function pasangPanel() { stage.appendChild(tombolSpeaker); stage.appendChild(tombolMenu); stage.appendChild(panel); }
const judulPanel = panel.querySelector('.kepala b'), badanPanel = panel.querySelector('.badan');
const btnKembali = panel.querySelector('.kembali');
function bukaPanel(judul, html, adaKembali = true) {
  judulPanel.textContent = judul; badanPanel.innerHTML = html; badanPanel.scrollTop = 0;
  btnKembali.style.visibility = adaKembali ? 'visible' : 'hidden';
  if (!panelBuka) { panel.classList.remove('hidden'); panel.querySelector('.kartu').animate([{ transform: 'scale(.8)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 300, easing: 'cubic-bezier(.34,1.56,.64,1)' }); }
  panelBuka = true;
}
function tutupPanel() { panel.classList.add('hidden'); panelBuka = false; rekapTerbuka = false; }
panel.querySelector('.tutup').addEventListener('click', () => { mainkan('tombolMulai.klik'); tutupPanel(); });
btnKembali.addEventListener('click', () => { mainkan('tombolMulai.klik'); menuUtama(); });
tombolMenu.addEventListener('click', () => { mainkan('tombolMulai.klik'); panelBuka ? tutupPanel() : menuUtama(); });
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const IKON = {
  koleksi: '<svg viewBox="0 0 24 24"><path d="M12 22v-8" stroke="#43a047" stroke-width="2"/><path d="M12 18c-3 0-5-2-5-4 3 0 5 1.5 5 4z" fill="#66bb6a"/><g fill="#f06292"><circle cx="12" cy="6" r="3"/><circle cx="15.8" cy="8.8" r="3"/><circle cx="14.4" cy="13" r="3"/><circle cx="9.6" cy="13" r="3"/><circle cx="8.2" cy="8.8" r="3"/></g><circle cx="12" cy="10" r="2.4" fill="#ffd54a"/></svg>',
  lencana: '<svg viewBox="0 0 24 24"><path d="M7 14l-2 8 4-2 2 3 2-8zM17 14l2 8-4-2-2 3-2-8z" fill="#e53950"/><circle cx="12" cy="10" r="7.5" fill="#ffd54a"/><path d="M12 5.8l1.4 2.9 3.2.4-2.3 2.2.6 3.1-2.9-1.6-2.9 1.6.6-3.1-2.3-2.2 3.2-.4z" fill="#fff"/></svg>',
  rekap: '<svg viewBox="0 0 24 24"><rect x="4.5" y="4" width="15" height="18" rx="2" fill="#4fc3f7"/><rect x="8.5" y="2.5" width="7" height="4" rx="1.2" fill="#0288d1"/><g fill="#fff"><rect x="7.5" y="10" width="9" height="1.8" rx=".9"/><rect x="7.5" y="14" width="9" height="1.8" rx=".9"/><rect x="7.5" y="18" width="5.5" height="1.8" rx=".9"/></g></svg>',
  lemari: '<svg viewBox="0 0 24 24"><rect x="4" y="3" width="16" height="18" rx="2" fill="#a1887f"/><rect x="5.6" y="4.6" width="6" height="14.8" rx="1" fill="#d7b9a8"/><rect x="12.4" y="4.6" width="6" height="14.8" rx="1" fill="#d7b9a8"/><circle cx="10.4" cy="12" r=".9" fill="#6d4c41"/><circle cx="13.6" cy="12" r=".9" fill="#6d4c41"/></svg>',
  tentang: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.5" fill="#2f9e8f"/><rect x="10.8" y="10.5" width="2.4" height="7" rx="1.2" fill="#fff"/><circle cx="12" cy="7.5" r="1.5" fill="#fff"/></svg>',
};
function bisaPenuh() {
  const el = document.documentElement;
  return !!(el.requestFullscreen || el.webkitRequestFullscreen) && !matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches;
}
function sakelar(id, label, nyala, ket = '') {
  return `<label class="sakelar"><span><b>${label}</b>${ket ? `<small>${ket}</small>` : ''}</span><input type="checkbox" data-set="${id}" ${nyala ? 'checked' : ''}><i></i></label>`;
}
function menuUtama() {
  bukaPanel('Menu', `
    <div class="grupSakelar">
      ${sakelar('musik', 'Musik', SET.musik)}
      ${sakelar('efek', 'Efek suara', SET.efek)}
      ${sakelar('baca', 'Kelinci membacakan soal', SET.baca, keteranganSuara())}
    </div>
    <div class="kisi">
      <button data-ke="koleksi"><span class="ik">${IKON.koleksi}</span>Taman Besar</button>
      <button data-ke="lencana"><span class="ik">${IKON.lencana}</span>Lencana</button>
      <button data-ke="rekap"><span class="ik">${IKON.rekap}</span>Rekap Nilai (Mualim/Mualimah)</button>
      <button data-ke="lemari"><span class="ik">${IKON.lemari}</span>Lemari Kelinci</button>
      <button data-ke="tentang"><span class="ik">${IKON.tentang}</span>Tentang</button>
    </div>
    <div class="baris">
      ${bisaPenuh() ? `<button class="kedua" data-ke="penuh">${document.fullscreenElement ? 'Keluar layar penuh' : 'Layar penuh'}</button>` : ''}
      <button class="utama" data-ke="lanjut">Lanjutkan bermain</button>
      <button class="kedua" data-ke="awal">Kembali ke awal</button>
    </div>`, false);
  badanPanel.querySelectorAll('[data-set]').forEach(c => c.addEventListener('change', () => {
    SET[c.dataset.set] = c.checked; simpanSet();
    if (c.dataset.set === 'musik' && !c.checked) hentikanMusik();
    if (c.dataset.set === 'baca' && !c.checked) hentikanBaca();
    mainkan('tombolMulai.klik');
  }));
  badanPanel.querySelectorAll('[data-ke]').forEach(b => b.addEventListener('click', () => {
    mainkan('tombolMulai.klik');
    const ke = b.dataset.ke;
    if (ke === 'lanjut') tutupPanel();
    else if (ke === 'penuh') { document.fullscreenElement ? document.exitFullscreen?.() : layarPenuh(); tutupPanel(); }
    else if (ke === 'awal') { tutupPanel(); hentikanBaca(); jalan(ulang); }
    else ({ koleksi: layarKoleksi, lencana: layarLencana, rekap: layarRekap, tentang: layarTentang, lemari: layarLemari })[ke]();
  }));
}

/* posisi 20 bagian taman di Taman Besar: [x, y, lebar] dalam koordinat panggung 480×360 */
const SLOT_BESAR = [
  [36, 238, 34], [86, 238, 34], [140, 238, 34], [32, 272, 40], [92, 272, 40],
  [152, 272, 40], [44, 308, 46], [124, 308, 46], [46, 344, 52], [126, 344, 52],
  [444, 238, 34], [394, 238, 34], [340, 238, 34], [448, 272, 40], [388, 272, 40],
  [328, 272, 40], [436, 308, 46], [356, 308, 46], [434, 344, 52], [354, 344, 52]];
function layarKoleksi() {
  const nama = V.nama, petak = petakTerkumpul(nama);
  const kode = ['U', 'M', 'S', 'H'].flatMap(p => [1, 2, 3, 4, 5].map(i => p + i));
  const judulGrup = { U: 'Misi utama', M: 'Latihan mudah', S: 'Latihan sedang', H: 'Latihan sulit' };
  let html = `<div class="ringkas"><b>${petak.size}</b>/20 bagian taman ${nama ? 'milik <i></i>' : 'dari semua pemain'}</div>
    <div class="meter"><div style="width:${petak.size * 5}%"></div></div>`;
  for (const p of ['U', 'M', 'S', 'H']) {
    html += `<div class="grupKoleksi"><small>${judulGrup[p]}</small><div class="kisiPetak">`;
    for (const k of kode.filter(x => x[0] === p)) {
      const ada = petak.has(k);
      html += `<div class="kartuPetak ${ada ? '' : 'kunci'}"><img src="assets/img/petak_${k}.webp" alt=""><span>${ada ? esc(D.tema[k]) : '???'}</span></div>`;
    }
    html += '</div></div>';
  }
  let tb = '<div class="tamanBesar"><img class="latarTB" src="assets/img/stage_menu_kosong.webp" alt="">';
  kode.forEach((k, n) => {
    const [x, y, w] = SLOT_BESAR[n], [pw, ph] = D.petak[k], kk = Math.min(w / pw, w * 0.62 / ph), W = pw * kk, H = ph * kk, ada = petak.has(k);
    tb += `<div class="tb ${ada ? 'ada' : 'belum'}" style="left:${((x - W / 2) / 4.8).toFixed(2)}%;top:${((y - H / 2) / 3.6).toFixed(2)}%;width:${(W / 4.8).toFixed(2)}%;height:${(H / 3.6).toFixed(2)}%;animation-delay:${ada ? 120 + n * 45 : 0}ms"><img src="assets/img/petak_${k}.webp" alt="">${ada ? `<span>${esc(D.tema[k])}</span>` : ''}</div>`;
  });
  tb += `<div class="spandukTB"><b></b><small>${petak.size}/20 bagian</small></div></div>`;
  bukaPanel('Taman Besar', tb + html);
  const i = badanPanel.querySelector('.ringkas i'); if (i) i.textContent = nama;
  badanPanel.querySelector('.spandukTB b').textContent = nama ? `Taman Besar milik ${nama}` : 'Taman Besar semua pemain';
  badanPanel.querySelectorAll('.tb.ada').forEach(el => el.addEventListener('click', () => { badanPanel.querySelectorAll('.tb.tampilNama').forEach(x => x !== el && x.classList.remove('tampilNama')); el.classList.toggle('tampilNama'); mainkan('stage.pop', 0.5); }));
}
function layarLencana() {
  const daftar = hitungLencana(V.nama), dapat = daftar.filter(l => l.dapat).length;
  let html = `<div class="ringkas"><b>${dapat}</b>/${daftar.length} lencana ${V.nama ? 'milik <i></i>' : 'dari semua pemain'}</div><div class="kisiLencana">`;
  for (const l of daftar) html += `<div class="kartuLencana ${l.dapat ? 'dapat' : ''}">${gambarLencana(l.id, l.dapat)}<b>${l.nama}</b><small>${l.syarat}</small></div>`;
  bukaPanel('Lencana', html + '</div>');
  const i = badanPanel.querySelector('.ringkas i'); if (i) i.textContent = V.nama;
}

/* rekap nilai untuk guru */
const fmtTgl = iso => { const d = new Date(iso); return d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }); };
const fmtJam = iso => { const d = new Date(iso); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
let rekapTerbuka = false;
function layarRekap() {
  const pin = String((window.IDENTITAS || {}).pinGuru || '');
  if (!pin || rekapTerbuka) return layarRekapIsi();
  bukaPanel('Rekap Nilai (Mualim/Mualimah)', `<div class="pinGuru">
      <div class="gembok"><svg viewBox="0 0 24 24"><rect x="4.5" y="10" width="15" height="11" rx="2.5" fill="#2f9e8f"/><path d="M8 10V7.5a4 4 0 018 0V10" fill="none" stroke="#2f9e8f" stroke-width="2.4"/><circle cx="12" cy="15.5" r="1.8" fill="#fff"/></svg></div>
      <p>Menu ini khusus mualim dan mualimah. Masukkan PIN untuk membuka rekap nilai.</p>
      <form id="formPin" autocomplete="off"><input id="isiPin" type="password" inputmode="numeric" maxlength="8" placeholder="PIN" aria-label="PIN mualim"><button class="utama" type="submit">Buka</button></form>
      <small class="salahPin"></small></div>`);
  const f = document.getElementById('formPin'), inp = document.getElementById('isiPin'), msg = badanPanel.querySelector('.salahPin');
  setTimeout(() => inp.focus(), 80);
  f.addEventListener('submit', e => {
    e.preventDefault();
    if (inp.value === pin) { rekapTerbuka = true; mainkan('bintang.ting', 0.6); layarRekapIsi(); }
    else { msg.textContent = 'PIN salah, coba lagi.'; inp.value = ''; f.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-8px)' }, { transform: 'translateX(8px)' }, { transform: 'translateX(-5px)' }, { transform: 'none' }], { duration: 360 }); }
  });
}
/* ketuntasan per bangun dari seluruh data di perangkat */
const URUT_BENTUK = ['Persegi', 'Persegi panjang', 'Segitiga', 'Jajargenjang', 'Trapesium', 'Belah ketupat', 'Bangun gabungan'];
function grafikBentuk() {
  const st = {};
  for (const r of DB.riwayat) for (const t of [r.tesAwal, r.latihan]) if (t) t.benar.forEach((b, i) => {
    const n = NAMA_BENTUK[t.soal + (i + 1)]; if (!n) return;
    st[n] = st[n] || { b: 0, n: 0 }; st[n].n++; if (b) st[n].b++;
  });
  const ada = URUT_BENTUK.filter(n => st[n]);
  if (!ada.length) return '';
  let html = '<div class="grafikBentuk"><div class="judulGrafik"><b>Ketuntasan per bangun</b><small>persentase jawaban benar</small></div>';
  ada.forEach((n, i) => {
    const p = Math.round(st[n].b / st[n].n * 100), kls = p < 50 ? 'rendah' : p < 75 ? 'sedang' : 'tinggi';
    html += `<div class="gb"><span class="nm"><svg viewBox="0 0 24 24">${IKON_BENTUK[n]}</svg>${n}</span><div class="bar"><i class="${kls}" style="width:${p}%;animation-delay:${i * 70}ms"></i></div><span class="pct">${p}%<small>${st[n].b}/${st[n].n}</small></span></div>`;
  });
  const lemah = ada.filter(n => st[n].n >= 2).sort((a, b) => st[a].b / st[a].n - st[b].b / st[b].n)[0];
  if (lemah && st[lemah].b / st[lemah].n < 0.75) html += `<p class="saranGrafik">Paling perlu diulang di kelas: <b>${lemah.toLowerCase()}</b>.</p>`;
  return html + '</div>';
}

/* cadangan & pemulihan data */
function simpanCadangan() {
  const isi = JSON.stringify({ aplikasi: 'misi-membangun-taman', dibuat: new Date().toISOString(), data: DB }, null, 1);
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([isi], { type: 'application/json' }));
  a.download = `cadangan-misi-taman-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
function pulihkanCadangan(file) {
  const r = new FileReader();
  r.onload = () => {
    let baru = 0, sama = 0;
    try {
      const o = JSON.parse(r.result), d = o && o.data ? o.data : o;
      if (!d || !Array.isArray(d.riwayat)) throw new Error('bukan cadangan');
      const kunciR = x => x.id ? 'id' + x.id : (x.nama || '') + '|' + (x.waktu || '');
      const adaSet = new Set(DB.riwayat.map(kunciR));
      for (const x of d.riwayat) {
        if (!x || !x.tesAwal || !Array.isArray(x.tesAwal.benar)) continue;
        if (adaSet.has(kunciR(x))) { sama++; continue; }
        DB.riwayat.push(x); adaSet.add(kunciR(x)); baru++;
      }
      DB.riwayat.sort((a, b) => String(a.waktu).localeCompare(String(b.waktu)));
      DB.aksesori = Object.assign({}, d.aksesori || {}, DB.aksesori || {});
      DB.tutor = Object.assign({}, d.tutor || {}, DB.tutor || {});
      simpanDB();
      layarRekapIsi(`Pemulihan selesai: ${baru} data baru ditambahkan${sama ? `, ${sama} data sudah ada` : ''}.`, 'ok');
    } catch (e) { layarRekapIsi('File ini bukan file cadangan Misi Membangun Taman.', 'gagal'); }
  };
  r.readAsText(file);
}

function layarRekapIsi(pesan = '', jenisPesan = '') {
  const rw = [...DB.riwayat].reverse();
  const nilaiRata = a => a.length ? Math.round(a.reduce((x, y) => x + y, 0) / a.length) : '–';
  const ta = rw.map(r => r.tesAwal.nilai), lt = rw.filter(r => r.latihan).map(r => r.latihan.nilai);
  const jumlahLevel = l => rw.filter(r => r.level === l).length;
  let html = `<div class="statistik">
      <div><b>${rw.length}</b><small>Kali bermain</small></div>
      <div><b>${nilaiRata(ta)}</b><small>Rata-rata tes awal</small></div>
      <div><b>${nilaiRata(lt)}</b><small>Rata-rata latihan</small></div>
      <div class="lvl"><span class="m">${jumlahLevel('mudah')}</span><span class="s">${jumlahLevel('sedang')}</span><span class="h">${jumlahLevel('sulit')}</span><small>Mudah · Sedang · Sulit</small></div>
    </div>`;
  if (pesan) html += `<p class="pesanRekap ${jenisPesan}">${esc(pesan)}</p>`;
  html += grafikBentuk();
  if (!rw.length) html += '<p class="kosong">Belum ada data. Nilai siswa tersimpan otomatis setiap selesai bermain.</p>';
  else {
    html += '<div class="tabelWrap"><table><thead><tr><th>Nama</th><th>Waktu</th><th>Tes awal</th><th>Level</th><th>Latihan</th></tr></thead><tbody>';
    for (const r of rw) html += `<tr><td>${esc(r.nama)}</td><td>${fmtTgl(r.waktu)}<br><small>${fmtJam(r.waktu)}</small></td><td class="n">${r.tesAwal.nilai}</td><td><span class="pil ${r.level}">${r.level}</span></td><td class="n">${r.latihan ? r.latihan.nilai : '–'}</td></tr>`;
    html += '</tbody></table></div>';
  }
  html += `<div class="baris"><button class="utama" id="unduhCSV" ${rw.length ? '' : 'disabled'}>Unduh untuk Excel (CSV)</button><button class="bahaya" id="hapusData" ${rw.length ? '' : 'disabled'}>Hapus semua data</button></div>
    <div class="baris"><button class="kedua" id="simpanCadangan" ${rw.length ? '' : 'disabled'}>Simpan cadangan</button><button class="kedua" id="pulihkan">Pulihkan dari cadangan</button><input type="file" id="fileCadangan" accept=".json,application/json" hidden></div>
    <p class="ket">Data tersimpan di perangkat ini saja. Simpan cadangan secara berkala; file cadangan bisa dipulihkan di perangkat lain dan datanya digabung (tidak menimpa). File CSV berisi jawaban tiap soal (1 = benar, 0 = salah) untuk analisis.</p>`;
  bukaPanel('Rekap Nilai Siswa', html);
  const bu = document.getElementById('unduhCSV'); if (bu) bu.addEventListener('click', unduhCSV);
  document.getElementById('simpanCadangan').addEventListener('click', simpanCadangan);
  const fc = document.getElementById('fileCadangan');
  document.getElementById('pulihkan').addEventListener('click', () => fc.click());
  fc.addEventListener('change', () => { if (fc.files[0]) pulihkanCadangan(fc.files[0]); });
  const bh = document.getElementById('hapusData');
  if (bh) {
    let yakin = false, t;
    bh.addEventListener('click', () => {
      if (!yakin) { yakin = true; bh.textContent = 'Ketuk lagi untuk menghapus'; bh.classList.add('yakin'); t = setTimeout(() => { yakin = false; bh.textContent = 'Hapus semua data'; bh.classList.remove('yakin'); }, 3000); return; }
      clearTimeout(t); DB.riwayat = []; catatanAktif = null; simpanDB(); layarRekapIsi();
    });
  }
}
function unduhCSV() {
  const kol = ['No', 'Nama', 'Tanggal', 'Jam', 'Nilai tes awal', 'Level rekomendasi', 'Nilai latihan'];
  for (let i = 1; i <= 5; i++) kol.push(`Tes awal soal ${i} jawaban`, `Tes awal soal ${i} benar`);
  kol.push('Kode soal latihan');
  for (let i = 1; i <= 5; i++) kol.push(`Latihan soal ${i} jawaban`, `Latihan soal ${i} benar`);
  const q = v => { const s = String(v ?? ''); return /[;"\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
  const baris = [kol.map(q).join(';')];
  DB.riwayat.forEach((r, n) => {
    const d = new Date(r.waktu);
    const isi = [n + 1, r.nama, d.toLocaleDateString('id-ID'), fmtJam(r.waktu), r.tesAwal.nilai, r.level, r.latihan ? r.latihan.nilai : ''];
    for (let i = 0; i < 5; i++) isi.push(r.tesAwal.jawaban[i] ?? '', r.tesAwal.benar[i] ? 1 : 0);
    isi.push(r.latihan ? r.latihan.soal : '');
    for (let i = 0; i < 5; i++) isi.push(r.latihan ? (r.latihan.jawaban[i] ?? '') : '', r.latihan ? (r.latihan.benar[i] ? 1 : 0) : '');
    baris.push(isi.map(q).join(';'));
  });
  const blob = new Blob(['﻿' + baris.join('\r\n')], { type: 'text/csv;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `rekap-nilai-misi-taman-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

function layarTentang() {
  const I = window.IDENTITAS || {};
  const baris = [['Pembuat', I.nama], ['NIM', I.nim], ['Program studi', I.prodi], ['Kampus', I.kampus], ['Tahun', I.tahun]].filter(([, v]) => v);
  bukaPanel('Tentang', `
    <div class="tentang">
      <img src="assets/img/judul_judul_misi_membangun_taman.webp" alt="Misi Membangun Taman">
      <p class="sub">Sistem Rekomendasi Soal Luas Bangun Datar Adaptif<br>Menggunakan Metode Rules-Based</p>
      ${baris.length ? `<dl>${baris.map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join('')}</dl>` : ''}
      ${I.catatan ? `<p class="ket">${esc(I.catatan)}</p>` : ''}
      <div class="aturan"><b>Aturan rekomendasi</b>
        <div><span class="pil mudah">mudah</span> skor tes awal &lt; 70</div>
        <div><span class="pil sedang">sedang</span> 70 ≤ skor &lt; 85</div>
        <div><span class="pil sulit">sulit</span> skor ≥ 85</div>
      </div>
    </div>`);
}
