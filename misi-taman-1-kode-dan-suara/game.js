/*
 * Misi Membangun Taman
 * Sistem Rekomendasi Soal Luas Bangun Datar Adaptif dengan Metode Rules-Based
 *
 * Aturan rekomendasi (lihat fungsi tentukanLevel):
 *   skor tes awal < 70        -> level mudah  (soal M1–M5)
 *   70 <= skor < 85           -> level sedang (soal S1–S5)
 *   skor >= 85                -> level sulit  (soal H1–H5)
 */
'use strict';
const D = window.DATA;
const NS = 'http://www.w3.org/2000/svg';

/* ---------- variabel permainan ---------- */
const V = { nama: '', indeks: 0, skor: 0, level: '', tahap: 'utama', prefiks: 'U', offset: 0,
  musik: 'menu', nilai: 0, nilai_level: 0, isian: '', siap: 1 };
const kunci = D.kunci;          // 20 kunci jawaban: U1–U5, M1–M5, S1–S5, H1–H5
/* langkah penyelesaian yang ditunjukkan kelinci saat jawaban salah */
const LANGKAH = {
  U1: '5 × 5 = 25', U2: '12 × 7 = 84', U3: '½ × 14 × 9 = 63', U4: '10 × 6 = 60', U5: '½ × (8 + 12) × 5 = 50',
  M1: '6 × 6 = 36', M2: '8 × 5 = 40', M3: '9 × 9 = 81', M4: '10 × 3 = 30', M5: '7 × 6 = 42',
  S1: '½ × 10 × 6 = 30', S2: '12 × 5 = 60', S3: '½ × 8 × 6 = 24', S4: '½ × 16 × 7 = 56', S5: '11 × 6 = 66',
  H1: '½ × (6 + 10) × 4 = 32', H2: '½ × 12 × 9 = 54', H3: '½ × (9 + 15) × 6 = 72',
  H4: '(8 × 5) + (½ × 8 × 3) = 40 + 12 = 52', H5: '(6 × 6) + (6 × 4) = 36 + 24 = 60' };
/* langkah hitung bertahap untuk soal yang memakai ½ atau bangun gabungan (ditampilkan saat jawaban salah) */
const LANGKAH_RINCI = {
  U3: ['½ × 14 = 7', '7 × 9 = 63'], U5: ['8 + 12 = 20', '½ × 20 = 10', '10 × 5 = 50'],
  S1: ['½ × 10 = 5', '5 × 6 = 30'], S3: ['½ × 8 = 4', '4 × 6 = 24'], S4: ['½ × 16 = 8', '8 × 7 = 56'],
  H1: ['6 + 10 = 16', '½ × 16 = 8', '8 × 4 = 32'], H2: ['½ × 12 = 6', '6 × 9 = 54'],
  H3: ['9 + 15 = 24', '½ × 24 = 12', '12 × 6 = 72'],
  H4: ['8 × 5 = 40', '½ × 8 = 4, lalu 4 × 3 = 12', '40 + 12 = 52'],
  H5: ['6 × 6 = 36', '6 × 4 = 24', '36 + 24 = 60'] };
async function tunjukkanLangkah() {
  const lk = !SA.bebas && LANGKAH_RINCI[SA.kode];
  if (!lk) return;
  /* di layar tegak panggung kecil, jadi langkah juga ditulis besar di kartu soal bawah */
  const pad = document.getElementById('padLuar');
  const kartu = pad && pad.dataset.layar === 'tegak' ? pad.querySelector('.soalLuar:not(.kosong)') : null;
  let simpan = null;
  if (kartu) {
    const h = kartu.querySelector('h4'), p = kartu.querySelector('p');
    simpan = [h.textContent, p.textContent, p.style.fontSize];
    h.textContent = 'Caranya:'; p.textContent = ''; p.style.fontSize = '18px';
  }
  try {
    for (let j = 0; j < lk.length; j++) {
      K.katakan(`Langkah ${j + 1}: ${lk[j]}`); mainkan('tombolAngka.klik', 0.4);
      if (kartu) { const p = kartu.querySelector('p'); if (j) p.appendChild(document.createElement('br')); p.appendChild(document.createTextNode(`Langkah ${j + 1}: ${lk[j]}`)); }
      await tunggu(1.9);
    }
  } finally {
    K.katakan('');
    if (kartu && simpan) { kartu.querySelector('h4').textContent = simpan[0]; const p = kartu.querySelector('p'); p.textContent = simpan[1]; p.style.fontSize = simpan[2]; }
  }
}
let hasilSoal = [];             // benar/salah tiap soal pada tahap yang sedang berjalan
let jawabanSoal = [];           // jawaban yang diketik siswa

/* ---------- penjadwal (jeda yang bisa dibatalkan saat main ulang) ---------- */
let gen = 0;
class Batal extends Error {}
const sleep = ms => { const g = gen; return new Promise((ok, no) => setTimeout(() => g === gen ? ok() : no(new Batal()), ms)); };
const frame = () => sleep(1000 / 30);
const tunggu = s => sleep(s * 1000);
async function tungguSampai(cond) { while (!cond()) await frame(); }
const jalan = fn => fn().catch(e => { if (!(e instanceof Batal)) console.error(e); });
function tungguKetukAtau(ms) {
  const g = gen;
  return new Promise((ok, no) => {
    let t;
    const f = () => { clearTimeout(t); removeEventListener('pointerdown', f); g === gen ? ok() : no(new Batal()); };
    t = setTimeout(f, ms);
    setTimeout(() => addEventListener('pointerdown', f), 300);
  });
}
const acak = (a, b) => a + Math.random() * (b - a);

/* ---------- panggung ---------- */
const stage = document.getElementById('stage');
const fx = document.getElementById('fx');
const ctx = fx.getContext('2d');
let skala = 1;
/* Tiga susunan layar:
   normal : panggung 4:3 di tengah (tablet mendatar, atau di luar layar soal)
   lebar  : layar lebih lebar dari 4:3 -> saat soal, panggung ke kiri, papan angka besar di kanan
   tegak  : layar tegak -> saat soal, panggung di atas, teks soal + rumus + papan angka di bawah */
let padAktif = false, modeLayar = 'normal', padKotak = null;
function aturSkala() {
  const W = innerWidth, H = innerHeight, tegak = H > W * 1.05;
  let sk = Math.min(W / 480, H / 360), kiri = (W - 480 * sk) / 2, atas = (H - 360 * sk) / 2;
  modeLayar = 'normal'; padKotak = null;
  if (padAktif && tegak) {
    modeLayar = 'tegak';
    // layar pendek (mis. iPhone dengan bilah Safari): sisakan ±400 px untuk teks soal, rumus, dan papan angka
    sk = Math.min(W / 480, (H * 0.56) / 360, Math.max(H - 400, H * 0.33) / 360);
    kiri = (W - 480 * sk) / 2; atas = 0;
    padKotak = { x: 0, y: 360 * sk, w: W, h: H - 360 * sk };
  } else if (padAktif && W / H >= 1.5) {
    modeLayar = 'lebar';
    // panel angka minimal 190 px agar tombol tetap >= 44 px; panggung sedikit mengecil bila perlu
    const P = Math.max(190, Math.min(W - 480 * sk, Math.max(360, W * 0.25)));
    sk = Math.min(sk, (W - P) / 480);
    kiri = (W - 480 * sk - P) / 2; atas = (H - 360 * sk) / 2;
    padKotak = { x: kiri + 480 * sk, y: 0, w: P, h: H };
  } else if (tegak) {
    modeLayar = 'tegakBiasa';   // layar menu/hasil di HP tegak: panggung agak ke atas, tombol besar di bawahnya
    atas = Math.max(0, (H - 360 * sk) * 0.3);
  }
  skala = sk;
  document.body.dataset.layar = modeLayar;
  stage.style.transform = `scale(${skala})`;
  document.documentElement.style.setProperty('--ks', skala);
  stage.style.left = kiri + 'px';
  stage.style.top = atas + 'px';
  if (window.aturPadLuar) aturPadLuar();
  if (window.pasKartu) document.querySelectorAll('.kartuSoalBebas').forEach(k => pasKartu(k));
  const k = skala * Math.min(devicePixelRatio || 1, 2);
  fx.width = Math.round(480 * k); fx.height = Math.round(360 * k);
  ctx.setTransform(k, 0, 0, k, 0, 0);
}
addEventListener('resize', aturSkala);
addEventListener('orientationchange', () => { aturSkala(); setTimeout(aturSkala, 300); setTimeout(aturSkala, 800); });
if (window.visualViewport) visualViewport.addEventListener('resize', aturSkala);
aturSkala(); setTimeout(aturSkala, 200); setTimeout(aturSkala, 1000);
addEventListener('load', aturSkala);
stage.addEventListener('scroll', () => { stage.scrollLeft = 0; stage.scrollTop = 0; });
const bg = document.getElementById('backdrop');
let latarSekarang = '';
const latarLuar = document.getElementById('latarLuar');
function latar(n) { latarSekarang = n; document.body.dataset.latar = n; bg.src = 'assets/img/' + D.latar[n]; latarLuar.src = bg.src; suasana(n); }

/* ---------- suara ---------- */
const aktif = new Set();
const cacheAudio = {};
function audio(k) {
  const f = D.sounds[k];
  if (!cacheAudio[f]) { cacheAudio[f] = new Audio('assets/snd/' + f); cacheAudio[f].preload = 'auto'; }
  return cacheAudio[f];
}
function mainkan(k, vol = 1) {
  if (!SET.efek) return Promise.resolve();
  const a = audio(k).cloneNode(); a.volume = vol;
  aktif.add(a);
  const selesai = new Promise(r => { const f = () => { aktif.delete(a); r(); }; a.onended = f; a.onpause = f; });
  a.play().catch(() => { aktif.delete(a); });
  return selesai;
}
function hentikanSuara() { for (const a of [...aktif]) a.pause(); aktif.clear(); }
let musikAktif = null;
/* Volume musik diatur lewat Web Audio (GainNode), karena iPhone/iPad mengabaikan audio.volume:
   tanpa ini musik di iPhone selalu keras, termasuk saat kelinci membacakan soal. */
const MUSIK_NORMAL = 0.2, MUSIK_REDAM = 0.03;
let ctxAudio = null, gainMusik = null;
function siapkanAudio() {
  if (ctxAudio) { if (ctxAudio.state === 'suspended') ctxAudio.resume().catch(() => {}); return; }
  const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
  try { ctxAudio = new C(); gainMusik = ctxAudio.createGain(); gainMusik.gain.value = sedangBaca ? MUSIK_REDAM : MUSIK_NORMAL; gainMusik.connect(ctxAudio.destination); if (ctxAudio.state === 'suspended') ctxAudio.resume().catch(() => {}); }
  catch (e) { ctxAudio = null; gainMusik = null; }
}
for (const ev of ['pointerdown', 'touchend', 'click', 'keydown']) addEventListener(ev, siapkanAudio, { capture: true, passive: true });
function mainkanMusik(k) {
  const a = audio(k).cloneNode(); a.volume = sedangBaca ? MUSIK_REDAM : MUSIK_NORMAL;
  /* index.html dibuka langsung (file://): browser membisukan audio yang dialirkan ke Web Audio karena aturan keamanan,
     jadi musik diputar biasa tanpa GainNode. Di Netlify (https) tetap lewat GainNode. */
  if (ctxAudio && gainMusik && ctxAudio.state === 'running' && location.protocol !== 'file:') {
    try { ctxAudio.createMediaElementSource(a).connect(gainMusik); a.volume = 1; a._lewatGain = true; } catch (e) {}
  }
  musikAktif = a; aktif.add(a);
  return new Promise(r => {
    const f = () => { aktif.delete(a); if (musikAktif === a) musikAktif = null; r(); };
    a.onended = f; a.onpause = f;
    a.play().catch(() => { aktif.delete(a); setTimeout(r, 600); });
  });
}
function hentikanMusik() { if (musikAktif) musikAktif.pause(); }
function aturVolumeMusik(v) {
  if (gainMusik) { try { gainMusik.gain.setTargetAtTime(v, ctxAudio.currentTime, 0.08); } catch (e) { gainMusik.gain.value = v; } }
  if (musikAktif && !musikAktif._lewatGain) musikAktif.volume = v;
}
async function putarMusik() {
  for (;;) {
    if (SET.musik && V.musik === 'menu') await mainkanMusik('kelinci.musik_menu');
    else if (SET.musik && V.musik === 'soal') await mainkanMusik('kelinci.musik_soal');
    else await new Promise(r => setTimeout(r, 150));
    await new Promise(r => setTimeout(r, 30));
  }
}
const getar = ms => { try { navigator.vibrate && navigator.vibrate(ms); } catch (e) {} };

/* ---------- animasi elemen (Web Animations) ---------- */
function bersih(el) { el.getAnimations().forEach(a => a.cancel()); }
function animasi(el, kf, opsi) { const a = el.animate(kf, opsi); return a.finished.catch(() => {}); }
const PEGAS = 'cubic-bezier(.34,1.56,.64,1)';

/* ---------- maskot kelinci: kostum lama dipetakan ke pose ---------- */
const POSE = { 'Rabbit-a': 'langkah1', 'Rabbit-b': 'jongkok', 'Rabbit-c': 'lompat', 'Rabbit-d': 'sedih', 'Rabbit-e': 'berdiri' };

/* ---------- sprite ---------- */
let zDepan = 1000;
class Sprite {
  constructor(nama, opsi = {}) {
    const m = D.sprites[nama];
    this.nama = nama; this.cos = m.costumes; this.ci = 0;
    this.x = m.x; this.y = m.y; this.size = m.size; this.dir = 90; this.gaya = 'all around';
    this.svg = !!opsi.svg; this.berkas = opsi.berkas || (c => c.file);
    this.el = document.createElement('div'); this.el.className = 'spr';
    if (opsi.id) this.el.id = opsi.id;
    this.isi = document.createElement(this.svg ? 'div' : 'img');
    this.isi.className = 'isi';
    if (!this.svg) { this.isi.draggable = false; this.isi.alt = ''; }
    this.el.appendChild(this.isi);
    this.el.style.zIndex = opsi.z ?? m.layer;
    this.terlihat = false; this.el.style.display = 'none';
    stage.appendChild(this.el);
    this.gambar();
  }
  kostum(c) {
    let i = this.cos.findIndex(k => k.name === String(c));
    if (typeof c === 'number' || i < 0) { const n = this.cos.length; i = ((Math.round(Number(c)) - 1) % n + n) % n; }
    this.ci = i; this.gambar();
  }
  get namaKostum() { return this.cos[this.ci].name; }
  pergi(x, y) { this.x = x; this.y = y; this.gambar(); }
  ubahX(d) { this.x += d; this.gambar(); }
  ubahY(d) { this.y += d; this.gambar(); }
  arah(d) { this.dir = d; this.gambar(); }
  putarKanan(d) { this.dir += d; this.gambar(); }
  ukuran(s) { this.size = s; this.gambar(); }
  tampil() { this.terlihat = true; this.el.style.display = 'block'; this.gambar(); }
  sembunyi() { this.terlihat = false; this.el.style.display = 'none'; if (this.bubble) this.katakan(''); if (this.bayangan) this.bayangan.style.display = 'none'; }
  depan() { this.el.style.zIndex = ++zDepan; }
  gambar() {
    const c = this.cos[this.ci], s = this.size / 100 / c.res;
    const w = c.w * s, h = c.h * s, ox = c.cx * s, oy = c.cy * s;
    const st = this.el.style;
    if (this.svg) {
      if (!this.rig) { this.isi.innerHTML = MASKOT_SVG + MASKOT_SAMPING_SVG; this.rig = this.isi.firstElementChild; this.rigSamping = this.isi.lastElementChild; }
      this.rig.dataset.pose = POSE[c.name] || 'berdiri';
      this.rigSamping.dataset.pose = c.name === 'Rabbit-b' ? 'lari2' : 'lari1';
    }
    else { const src = 'assets/img/' + this.berkas(c); if (this._src !== src) { this.isi.src = src; this._src = src; } }
    st.width = w + 'px'; st.height = h + 'px';
    st.left = (240 + this.x - ox) + 'px'; st.top = (180 - this.y - oy) + 'px';
    st.transformOrigin = `${ox}px ${oy}px`;
    if (this.gaya === 'left-right') st.transform = this.dir < 0 ? 'scaleX(-1)' : 'none';
    else st.transform = this.dir === 90 ? 'none' : `rotate(${this.dir - 90}deg)`;
    if (this.bubble && this.bubble.style.display !== 'none' && !this.bekuBubble) this.posisiBubble();
    if (this.bayangan) this.gambarBayangan(w, h, oy);
  }
  gambarBayangan(w, h, oy) {
    if (!this.melayang) this.tanahY = this.y;
    const naik = Math.max(0, this.y - this.tanahY), k = Math.max(0.45, 1 - naik / 90);
    const st = this.bayangan.style, lebar = w * 0.72 * k;
    st.display = this.terlihat ? 'block' : 'none';
    st.width = lebar + 'px'; st.left = (240 + this.x - lebar / 2) + 'px';
    st.top = (180 - this.tanahY - oy + h - 3) + 'px'; st.opacity = k;
  }
  batas() {
    const c = this.cos[this.ci], s = this.size / 100 / c.res;
    const l = 240 + this.x - c.cx * s, t = 180 - this.y - c.cy * s;
    return { l, t, r: l + c.w * s, b: t + c.h * s, cx: l + c.w * s / 2, cy: t + c.h * s / 2 };
  }
  efek(kelas, ms) { this.el.classList.remove(kelas); void this.el.offsetWidth; this.el.classList.add(kelas); setTimeout(() => this.el.classList.remove(kelas), ms); }
  katakan(teks, cps = 48) {
    if (!this.bubble) { this.bubble = document.createElement('div'); this.bubble.className = 'bubble'; stage.appendChild(this.bubble); }
    clearInterval(this._ketik);
    this.tokenBubble = (this.tokenBubble || 0) + 1;
    const b = this.bubble;
    this.el.classList.remove('ketik');
    if (!teks) { b.style.display = 'none'; return this.tokenBubble; }
    if (this.svg) this.el.classList.add('ketik');
    b.innerHTML = '<span class="bb"></span><span class="bk"></span>';
    b.firstChild.textContent = teks;
    const bk = b.lastChild;
    b.style.display = 'grid'; this.posisiBubble();
    b.classList.remove('muncul'); void b.offsetWidth; b.classList.add('muncul');
    let i = 0;
    this._ketik = setInterval(() => { i = Math.min(teks.length, i + 1); bk.textContent = teks.slice(0, i); if (i >= teks.length) { clearInterval(this._ketik); this.el.classList.remove('ketik'); } }, 1000 / cps);
    return this.tokenBubble;
  }
  async katakanSelama(teks, detik) {
    const t = this.katakan(teks, Math.max(48, teks.length / (detik * 0.45)));
    await tunggu(detik);
    if (this.tokenBubble === t) this.katakan('');
  }
  bubbleSempit(ya) { if (!this.bubble) this.katakan(''); this.bubble.classList.toggle('sempit', ya); }
  posisiBubble() {
    const b = this.batas(), el = this.bubble;
    const w = el.offsetWidth, h = el.offsetHeight;
    let left = b.r - 8, flip = false;
    if (left + w > 476) { left = b.l - w + 8; flip = true; }
    left = Math.max(4, Math.min(476 - w, left));
    el.style.left = left + 'px'; el.style.top = Math.max(4, b.t - h - 6 + (this.geserBubbleY || 0) * (modeLayar === 'tegakBiasa' ? 1.7 : 1)) + 'px';
    el.classList.toggle('flip', flip);
  }
}

/* ---------- membuat semua sprite ---------- */
const S = {};
for (const n of ['judul', 'tombolMulai', 'bangun', 'soal', 'rumus', 'umpanBalik',
  'penanda1', 'penanda2', 'penanda3', 'penanda4', 'penanda5', 'level', 'bintang',
  'tombollanjut', 'tombolulangi', 'petunjuk', 'kotakJawaban']) S[n] = new Sprite(n);
S.judul.ukuran(66); S.judul.el.classList.add('apung');
S.kelinci = new Sprite('kelinci', { svg: true, id: 'kelinci' });
const K = S.kelinci;
K.bayangan = document.createElement('div'); K.bayangan.className = 'bayangan'; K.bayangan.style.display = 'none';
stage.insertBefore(K.bayangan, K.el);
function ekspresi(e) { K.rig.dataset.ekspresi = e; }
let tAksi = 0;
function aksi(nama, ms) {
  clearTimeout(tAksi); K.rig.dataset.aksi = nama;
  if (ms) tAksi = setTimeout(() => { if (K.rig.dataset.aksi === nama) delete K.rig.dataset.aksi; }, ms);
}
function selesaiAksi() { clearTimeout(tAksi); delete K.rig.dataset.aksi; }
const T = new Sprite('bangun', { berkas: c => 'taman_' + c.name + '.webp', z: 4 });   // bangun yang sudah jadi taman
stage.insertBefore(T.el, S.soal.el);
const penanda = [1, 2, 3, 4, 5].map(i => S['penanda' + i]);
for (const n of ['tombolMulai', 'tombollanjut', 'tombolulangi']) S[n].el.classList.add('tombol');
S.rumus.el.classList.add('rumusGambar');

/* ---------- keadaan kelinci: diam / berpikir ---------- */
function kelinciDiam(ya) { K.el.classList.toggle('diam', ya); if (ya) K.el.classList.remove('mikir'); }
function kelinciMikir(ya) {
  const sudah = K.el.classList.contains('mikir');
  if (ya === sudah) return;
  K.el.classList.toggle('mikir', ya);
  if (ya) { K.el.classList.remove('diam'); ekspresi('mikir'); } else ekspresi('normal');
}
const kostumAsli = K.kostum.bind(K);
K.kostum = c => { kostumAsli(c); kelinciDiam(K.namaKostum === 'Rabbit-e' || K.namaKostum === 'Rabbit-d'); };

/* ---------- tombol angka ---------- */
const tombolAngka = [];
/* petunjuk tombol Hapus di atas papan angka panggung (saran pakar) */
const tipHapus = document.createElement('div'); tipHapus.id = 'tipHapus'; tipHapus.innerHTML = 'Salah ketik? Tekan <b>Hapus</b>'; stage.appendChild(tipHapus);
function buatTombolAngka() {
  if (tombolAngka.length) return;
  tipHapus.classList.add('aktif');
  padAktif = true; aturSkala();
  for (let n = 1; n <= 12; n++) {
    const t = new Sprite('tombolAngka');
    t.kostum(n);
    t.pergi(30 + 37 * ((n - 1) % 6), n > 6 ? -155 : -120);
    t.depan(); t.tampil(); t.el.classList.add('click', 'tombol', 'tbAngka');
    t.el.addEventListener('pointerdown', e => { e.preventDefault(); klikAngka(t); });
    tombolAngka.push(t);
    animasi(t.isi, [{ transform: 'translateY(30px) scale(.4)', opacity: 0 }, { transform: 'none', opacity: 1 }],
      { duration: 380, delay: 25 * n, easing: PEGAS, fill: 'backwards' });
  }
}
function hapusTombolAngka() { tipHapus.classList.remove('aktif'); for (const t of tombolAngka) t.el.remove(); tombolAngka.length = 0; if (padAktif) { padAktif = false; aturSkala(); } }

let digit = [];
const satuan = document.createElement('div'); satuan.id = 'satuan'; satuan.textContent = 'm²'; satuan.className = 'hidden'; stage.appendChild(satuan);
const kursor = document.createElement('div'); kursor.id = 'kursor'; kursor.className = 'hidden'; stage.appendChild(kursor);
/* kotak jawaban bergeser ke tengah bawah saat papan angka besar dipakai (lihat style.css .geserJawab) */
S.kotakJawaban.el.classList.add('geserJawab'); satuan.classList.add('geserJawab'); kursor.classList.add('geserJawab');
function tampilIsian() {
  kursor.classList.toggle('hidden', V.isian !== '' || satuan.classList.contains('hidden'));
  const tOk = tombolAngka.find(t => t.namaKostum === 'ok'); if (tOk) tOk.el.classList.toggle('ajak', V.isian !== '');
  const lama = digit.length;
  for (const d of digit) d.el.remove();
  digit = [];
  const s = V.isian;
  for (let p = 1; p <= s.length; p++) {
    const d = new Sprite('angka');
    d.kostum(s[p - 1]);
    d.pergi(-80 - 7.5 * (s.length - 1) + 15 * (p - 1), -145);
    d.depan(); d.tampil(); d.el.classList.add('geserJawab'); digit.push(d);
    if (p === s.length && s.length > lama) animasi(d.isi, [{ transform: 'scale(.2) translateY(6px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 260, easing: PEGAS });
  }
}
function ketikAngka(a) { if (V.isian.length < 4) { V.isian += a; tampilIsian(); } }
async function tekanTombol(t) {
  t.el.classList.add('tekan'); getar(12);
  await new Promise(r => setTimeout(r, 120));
  t.el.classList.remove('tekan');
}
function klikAngka(t) {
  if (V.siap !== 0) return;
  mainkan('tombolAngka.klik');
  tekanTombol(t);
  const k = t.namaKostum;
  if (k === 'hapus') { V.isian = ''; tampilIsian(); }
  else if (k === 'ok') {
    if (V.isian === '') { jalan(() => K.katakanSelama('Isi jawabannya dulu ya!', 1.5)); S.kotakJawaban.efek('getar', 500); }
    else V.siap = 1;
  } else ketikAngka(k);
}
addEventListener('keydown', e => {
  if (document.activeElement === inputTanya || panelBuka) return;
  if (V.siap !== 0 || !tombolAngka.length) return;
  const cari = n => tombolAngka.find(t => t.namaKostum === n);
  if (/^[0-9]$/.test(e.key)) { const t = cari(e.key); if (t) tekanTombol(t); ketikAngka(e.key); }
  else if (e.key === 'Backspace' || e.key === 'Delete') { V.isian = ''; tampilIsian(); }
  else if (e.key === 'Enter') { const t = cari('ok'); if (t) klikAngka(t); }
});

function klik(spr, fn) {
  spr.el.classList.add('click');
  spr.el.addEventListener('pointerdown', e => {
    e.preventDefault();
    if (!spr.terlihat) return;
    spr.el.classList.add('tekan'); getar(15);
    setTimeout(() => { spr.el.classList.remove('tekan'); fn(); }, 130);
  });
}
let mouseDitekan = false, jumlahKetuk = 0;
addEventListener('pointerdown', () => { mouseDitekan = true; jumlahKetuk++; });
addEventListener('pointerup', () => { mouseDitekan = false; });
addEventListener('pointercancel', () => { mouseDitekan = false; });

/* ---------- monitor nilai ---------- */
const monSkor = document.getElementById('monSkor');
const monNama = document.getElementById('monNama');
const monNilai = document.getElementById('monNilai');
const tampilMon = (el, ya) => el.classList.toggle('hidden', !ya);
function hitungNaik(el, dari, ke, ms = 600) {
  const t0 = performance.now();
  return new Promise(r => {
    const f = now => {
      const t = Math.min(1, (now - t0) / ms), e = 1 - Math.pow(1 - t, 3);
      el.textContent = Math.round(dari + (ke - dari) * e);
      t < 1 ? requestAnimationFrame(f) : r();
    };
    requestAnimationFrame(f);
  });
}
function naikSkor(dari, ke) {
  const b = monSkor.querySelector('b');
  hitungNaik(b, dari, ke, 500);
  monSkor.classList.remove('denyut'); void monSkor.offsetWidth; monSkor.classList.add('denyut');
  const p = document.createElement('div'); p.className = 'plus'; p.textContent = '+' + (ke - dari);
  p.style.left = '128px'; p.style.top = '30px'; stage.appendChild(p);
  setTimeout(() => p.remove(), 1000);
}
function isiMonHasil() {
  monNama.textContent = V.nama;
  if (V.tahap === 'latihan') {
    monNilai.classList.add('dua');
    monNilai.innerHTML = `<div><small>Tes awal</small><b>${V.nilai}</b></div><div><small>Latihan level</small><b class="naik">0</b></div>`;
  } else { monNilai.classList.remove('dua'); monNilai.innerHTML = '<b class="naik">0</b>'; }
}

/* ---------- tanya & tunggu ---------- */
const kotakTanya = document.getElementById('ask');
const inputTanya = document.getElementById('askInput');
let jawaban = '';
function tanya(q) {
  const g = gen;
  document.getElementById('askQ').textContent = q;
  inputTanya.value = ''; tampilMon(kotakTanya, true);
  setTimeout(() => inputTanya.focus(), 60);
  return new Promise((ok, no) => {
    const form = document.getElementById('askForm');
    form.onsubmit = e => { e.preventDefault(); jawaban = inputTanya.value.trim(); tampilMon(kotakTanya, false); inputTanya.blur(); form.onsubmit = null; g === gen ? ok(jawaban) : no(new Batal()); };
  });
}

/* =================================================================
 *  EFEK PARTIKEL (konfeti, kilau, kembang api)
 * ================================================================= */
let partikel = [], fxJalan = false;
const WARNA = ['#ff6b8b', '#ffd54a', '#4fc3f7', '#81c784', '#ba68c8', '#ffb74d', '#ffffff'];
function mulaiFx() {
  if (fxJalan) return; fxJalan = true;
  let t0 = performance.now();
  const f = now => {
    const dt = Math.min(0.05, (now - t0) / 1000); t0 = now;
    ctx.clearRect(0, 0, 480, 360);
    partikel = partikel.filter(p => (p.umur += dt) < p.batas);
    for (const p of partikel) {
      p.vy += p.g * dt; p.vx *= p.gesek; p.vy *= p.gesek;
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      const sisa = 1 - p.umur / p.batas;
      ctx.save(); ctx.globalAlpha = Math.min(1, sisa * 2.2); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.warna;
      if (p.jenis === 'konfeti') { ctx.scale(1, Math.cos(p.umur * 9 + p.fase)); ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); }
      else if (p.jenis === 'kilau') { bintangKecil(ctx, p.r * (0.4 + sisa * 0.6)); }
      else if (p.jenis === 'api') { ctx.beginPath(); ctx.arc(0, 0, p.r * sisa + 0.3, 0, 7); ctx.fill(); }
      else if (p.jenis === 'kelopak') { ctx.beginPath(); ctx.ellipse(0, 0, p.r, p.r * 0.55, 0, 0, 7); ctx.fill(); }
      else if (p.jenis === 'debu') { ctx.globalAlpha = sisa * 0.6; ctx.beginPath(); ctx.arc(0, 0, p.r * (1.5 - sisa * 0.5), 0, 7); ctx.fill(); }
      ctx.restore();
    }
    if (partikel.length) requestAnimationFrame(f); else { fxJalan = false; ctx.clearRect(0, 0, 480, 360); }
  };
  requestAnimationFrame(f);
}
function bintangKecil(c, r) {
  c.beginPath();
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, rr = i % 2 ? r * 0.32 : r; c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
  c.closePath(); c.fill();
}
function tambah(p) { partikel.push(Object.assign({ umur: 0, rot: 0, vr: 0, g: 0, gesek: 1, fase: Math.random() * 6 }, p)); mulaiFx(); }
function konfeti(x, y, n = 40, kuat = 1) {
  for (let i = 0; i < n; i++) {
    const a = acak(-Math.PI * 0.95, -Math.PI * 0.05), v = acak(120, 260) * kuat;
    tambah({ jenis: 'konfeti', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 380, gesek: 0.985, r: acak(2, 3.6), vr: acak(-8, 8), warna: WARNA[i % 6], batas: acak(1.2, 2) });
  }
}
function hujanKonfeti(n = 70) {
  for (let i = 0; i < n; i++) tambah({ jenis: 'konfeti', x: acak(0, 480), y: acak(-60, -5), vx: acak(-20, 20), vy: acak(40, 90), g: 60, gesek: 0.995, r: acak(2, 3.6), vr: acak(-6, 6), warna: WARNA[i % 6], batas: acak(3.5, 5) });
}
function kilau(x, y, n = 10, warna = '#fff6b0', sebar = 70) {
  for (let i = 0; i < n; i++) {
    const a = acak(0, Math.PI * 2), v = acak(sebar * 0.4, sebar);
    tambah({ jenis: 'kilau', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, gesek: 0.93, r: acak(2.5, 5), vr: acak(-3, 3), warna: i % 3 ? warna : '#ffffff', batas: acak(0.5, 0.9) });
  }
}
function kelopak(x, y, n = 14) {
  for (let i = 0; i < n; i++) {
    const a = acak(-Math.PI, 0), v = acak(40, 110);
    tambah({ jenis: 'kelopak', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 120, gesek: 0.97, r: acak(2, 3.2), vr: acak(-5, 5), warna: ['#f48fb1', '#fff', '#ffd54a', '#ce93d8'][i % 4], batas: acak(1, 1.6) });
  }
}
function debu(x, y, n = 10) {
  for (let i = 0; i < n; i++) {
    const a = acak(-Math.PI, 0), v = acak(20, 60);
    tambah({ jenis: 'debu', x: x + acak(-20, 20), y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.4, gesek: 0.94, r: acak(3, 6), warna: '#e8dcc0', batas: acak(0.5, 0.9) });
  }
}
function kembangApi(x, y) {
  const w = WARNA[Math.floor(Math.random() * 6)];
  for (let i = 0; i < 46; i++) {
    const a = i / 46 * Math.PI * 2, v = acak(90, 130);
    tambah({ jenis: 'api', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 70, gesek: 0.965, r: acak(1.4, 2.2), warna: i % 4 ? w : '#fff', batas: acak(1, 1.5) });
  }
}
function hapusFx() { partikel = []; }

/* bintang kecil yang terbang ke lingkaran penanda */
const BINTANG_SVG = '<svg viewBox="0 0 24 24"><path d="M12 1.8l3 6.6 7.2.8-5.4 4.9 1.5 7.1L12 17.6 5.7 21.2l1.5-7.1L1.8 9.2 9 8.4z" fill="#ffd54a" stroke="#f9a825" stroke-width="1.4" stroke-linejoin="round"/></svg>';
function bintangTerbang(x0, y0, x1, y1, ms = 750) {
  const el = document.createElement('div'); el.className = 'terbang'; el.innerHTML = BINTANG_SVG;
  stage.appendChild(el);
  const kf = [], cx = (x0 + x1) / 2 + 40, cy = Math.min(y0, y1) - 70;
  for (let i = 0; i <= 14; i++) {
    const t = i / 14, u = 1 - t;
    const x = u * u * x0 + 2 * u * t * cx + t * t * x1, y = u * u * y0 + 2 * u * t * cy + t * t * y1;
    kf.push({ transform: `translate(${x}px,${y}px) rotate(${t * 540}deg) scale(${1 + Math.sin(t * Math.PI) * 0.6})` });
  }
  const tick = setInterval(() => { const m = new DOMMatrix(getComputedStyle(el).transform); kilau(m.e, m.f, 1, '#ffe082', 15); }, 60);
  return animasi(el, kf, { duration: ms, easing: 'ease-in-out' }).then(() => { clearInterval(tick); el.remove(); });
}

/* =================================================================
 *  SUASANA LATAR (awan, burung, matahari, bunga, kupu-kupu, kolam)
 * ================================================================= */
const amb = document.getElementById('ambient');
let kupu = [];
const AWAN = w => `<svg width="${w}" height="${w * 0.5}" viewBox="0 0 100 50"><g fill="#fff"><ellipse cx="50" cy="34" rx="44" ry="14"/><circle cx="34" cy="26" r="15"/><circle cx="55" cy="20" r="19"/><circle cx="73" cy="29" r="12"/></g><ellipse cx="50" cy="42" rx="38" ry="5" fill="#e3f1fa"/></svg>`;
const BURUNG = '<svg width="16" height="10" viewBox="0 0 16 10"><path class="sayap" d="M1 2 Q4.5 0 8 5" fill="none" stroke="#3c4a5a" stroke-width="1.5" stroke-linecap="round"/><path class="sayap" d="M15 2 Q11.5 0 8 5" fill="none" stroke="#3c4a5a" stroke-width="1.5" stroke-linecap="round"/></svg>';
const BUNGA = (w, warna) => `<svg width="${w}" height="${w * 1.6}" viewBox="0 0 20 32"><path d="M10 31 Q9 22 10 13" stroke="#4e9a3c" stroke-width="1.8" fill="none"/><path d="M10 24 Q4 21 3 17 Q8 18 10 22" fill="#66bb4a"/><g fill="${warna}"><circle cx="10" cy="5" r="3.6"/><circle cx="14.6" cy="8.6" r="3.6"/><circle cx="12.8" cy="13.8" r="3.6"/><circle cx="7.2" cy="13.8" r="3.6"/><circle cx="5.4" cy="8.6" r="3.6"/></g><circle cx="10" cy="10" r="2.8" fill="#ffd54a"/></svg>`;
const KUPU = w => { const c = ['#ffb74d', '#f48fb1', '#81d4fa', '#ce93d8'][Math.floor(Math.random() * 4)];
  return `<svg width="${w}" height="${w * 0.8}" viewBox="0 0 20 16"><g class="sayapKiri"><path d="M10 8 C4 0 0 2 1.5 7 C0 12 5 14 10 9z" fill="${c}" stroke="#5d4037" stroke-width=".6"/></g><g class="sayapKanan"><path d="M10 8 C16 0 20 2 18.5 7 C20 12 15 14 10 9z" fill="${c}" stroke="#5d4037" stroke-width=".6"/></g><rect x="9.3" y="5" width="1.4" height="7" rx=".7" fill="#4e342e"/></svg>`; };
function taruh(html, x, y, kelas, gaya = '') {
  const d = document.createElement('div'); d.className = kelas; d.innerHTML = html;
  d.style.cssText = `left:${x}px;top:${y}px;${gaya}`; amb.appendChild(d); return d;
}
function tambahKupu(x0, x1, y0, y1) {
  const d = taruh(KUPU(acak(11, 14)), 0, 0, 'kupu');
  kupu.push({ d, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, ax: (x1 - x0) / 2, ay: (y1 - y0) / 2, f1: acak(0.12, 0.22), f2: acak(0.25, 0.4), p: acak(0, 6), px: 0 });
}
(function terbangkanKupu() {
  const t = performance.now() / 1000;
  for (const k of kupu) {
    const x = k.cx + k.ax * Math.sin(t * k.f1 * 2 * Math.PI + k.p) * Math.cos(t * 0.11 + k.p);
    const y = k.cy + k.ay * Math.sin(t * k.f2 * 2 * Math.PI + k.p * 2) + Math.sin(t * 7 + k.p) * 2;
    const arah = x < k.px ? -1 : 1; k.px = x;
    k.d.style.transform = `translate(${x}px,${y}px) scaleX(${arah}) rotate(${Math.sin(t * 3 + k.p) * 12}deg)`;
  }
  requestAnimationFrame(terbangkanKupu);
})();
function suasana(jenis) {
  amb.innerHTML = ''; kupu = [];
  const warnaBunga = ['#f06292', '#ffffff', '#ba68c8', '#ffb74d', '#ef5350', '#fff176'];
  if (jenis === 'menu' || jenis === 'kosong') {
    taruh('', 20, 20, 'cahaya', 'width:100px;height:100px');
    taruh('', 30, 30, 'sinar', 'width:80px;height:80px');
    [[20, 62, 58], [44, 48, 84], [64, 70, 70], [90, 40, 96]].forEach(([y, w, dur], i) =>
      taruh(AWAN(w), 0, y, 'awan', `animation-duration:${dur}s;animation-delay:-${i * 23 + 8}s`));
    [[54, 30], [64, 30.8], [48, 31.5]].forEach(([y, dur], i) => taruh(BURUNG, 0, y, 'burung', `animation-duration:${dur}s;animation-delay:-${i * 0.9 + 4}s`));
    [[15, 235], [190, 236], [450, 258], [300, 299], [130, 343], [330, 344], [470, 300], [8, 290]].forEach(([x, y], i) =>
      taruh(BUNGA(10, warnaBunga[i % 6]), x - 5, y - 15, 'bunga', `animation-duration:${acak(1.6, 2.6)}s;animation-delay:-${acak(0, 2)}s`));
    if (jenis === 'menu') {
      [[80, 298, 30], [118, 306, 24], [62, 309, 18]].forEach(([x, y, w], i) => taruh('', x - w / 2, y - w * 0.18, 'riak', `width:${w}px;height:${w * 0.36}px;animation-delay:${i * 1}s`));
      [[70, 292], [120, 300], [98, 312]].forEach(([x, y], i) => taruh('', x, y, 'kilap', `width:12px;animation-delay:${i * 0.8}s`));
    }
    tambahKupu(20, 170, 200, 270); tambahKupu(310, 460, 220, 300);
  } else {
    [[40, 300], [70, 330], [25, 336], [440, 302], [412, 334], [457, 336], [12, 312], [470, 318]].forEach(([x, y], i) =>
      taruh(BUNGA(9, warnaBunga[i % 6]), x - 4.5, y - 13, 'bunga', `animation-duration:${acak(1.6, 2.6)}s;animation-delay:-${acak(0, 2)}s`));
    tambahKupu(0, 40, 180, 300); tambahKupu(440, 478, 170, 300);
  }
}

/* =================================================================
 *  TIRAI DAUN (transisi antar layar)
 * ================================================================= */
const tirai = document.getElementById('tirai');
(function buatTirai() {
  const daun = sisi => {
    let s = `<svg viewBox="0 0 270 380" preserveAspectRatio="none"><defs><linearGradient id="g${sisi}" x1="0" x2="1"><stop offset="0" stop-color="#2e8b57"/><stop offset="1" stop-color="#43a865"/></linearGradient></defs>`;
    const tepi = sisi === 'kiri' ? 230 : 40;
    s += sisi === 'kiri' ? `<rect x="0" y="0" width="232" height="380" fill="url(#g${sisi})"/>` : `<rect x="38" y="0" width="232" height="380" fill="url(#g${sisi})"/>`;
    for (let y = -10; y < 390; y += 26) {
      const arah = sisi === 'kiri' ? 1 : -1, r = (y * 37) % 3;
      const warna = ['#3fa362', '#52b874', '#358f55'][r];
      s += `<path d="M${tepi} ${y} q${arah * 34} ${-4} ${arah * 40} 14 q${-arah * 10} 18 ${-arah * 40} 14 q${arah * 2} -14 0 -28z" fill="${warna}"/>`;
      s += `<path d="M${tepi} ${y + 14} q${arah * 18} -2 ${arah * 34} 0" stroke="#2b7a4b" stroke-width="1.4" fill="none"/>`;
    }
    for (let i = 0; i < 18; i++) {
      const x = (sisi === 'kiri' ? 20 : 70) + (i * 53) % 170, y = (i * 97) % 370;
      s += `<ellipse cx="${x}" cy="${y}" rx="16" ry="7" transform="rotate(${(i * 47) % 180 - 90} ${x} ${y})" fill="#ffffff" opacity=".06"/>`;
    }
    return s + '</svg>';
  };
  tirai.querySelector('.kiri').innerHTML = daun('kiri');
  tirai.querySelector('.kanan').innerHTML = daun('kanan');
  tirai.querySelector('.lencana').innerHTML = '<svg viewBox="0 0 40 40"><g transform="translate(20 21)"><g fill="#f06292"><circle cx="0" cy="-9" r="6.5"/><circle cx="8.6" cy="-2.8" r="6.5"/><circle cx="5.3" cy="7.3" r="6.5"/><circle cx="-5.3" cy="7.3" r="6.5"/><circle cx="-8.6" cy="-2.8" r="6.5"/></g><circle r="5.5" fill="#ffd54a"/></g></svg>';
})();
async function tutupTirai() { tirai.classList.add('tutup'); await sleep(560); }
async function bukaTirai() { tirai.classList.remove('tutup'); await sleep(380); }

/* =================================================================
 *  SKRIP PERMAINAN
 * ================================================================= */
async function lompatKecil() {
  K.bekuBubble = true; K.melayang = true;
  K.kostum('Rabbit-b'); await tunggu(0.05); mainkan('stage.efek_hop'); K.kostum('Rabbit-c');
  for (const [n, d] of [[2, 5], [2, 2], [2, -2], [2, -5]]) for (let i = 0; i < n; i++) { K.ubahY(d); await frame(); }
  K.melayang = false; K.kostum('Rabbit-b'); K.bekuBubble = false; await tunggu(0.05);
}
async function lompatTinggi(putar = false) {
  K.bekuBubble = true; K.melayang = true;
  K.kostum('Rabbit-b'); await tunggu(0.1); mainkan(putar ? 'stage.efek_putar' : 'stage.efek_lompat'); K.kostum('Rabbit-c');
  const langkah = putar ? [15, 10, 5, -5, -10, -15] : [12, 8, 4, -4, -8, -12];
  for (const d of langkah) for (let i = 0; i < 3; i++) { K.ubahY(d); if (putar) K.putarKanan(20); await frame(); }
  K.melayang = false; K.kostum('Rabbit-b'); mainkan('stage.efek_mendarat'); debu(K.batas().cx, K.batas().b - 2, 6);
  K.bekuBubble = false; await tunggu(0.1); K.kostum('Rabbit-e');
}

function kosongkanPanggung() { if (typeof K !== 'undefined') K.geserBubbleY = 0;
  K.ukuran(60);
  sembunyikanSpeaker();
  if (K.bubble) K.bubbleSempit(false);
  tampilMon(kotakTanya, false);
  for (const n of ['soal', 'bangun', 'rumus', 'level', 'bintang', 'tombollanjut', 'tombolulangi', 'kotakJawaban', 'petunjuk', 'umpanBalik', 'judul', 'tombolMulai']) S[n].sembunyi();
  T.sembunyi();
  penanda.forEach(p => p.sembunyi());
  hapusTombolAngka(); V.isian = ''; tampilIsian(); satuan.classList.add('hidden'); kursor.classList.add('hidden');
  hapusBantu(); elRumus.classList.add('hidden'); hapusKartuBebas();
  tampilMon(monSkor, false); tampilMon(monNama, false); tampilMon(monNilai, false);
  hapusAdeganTaman();
  for (const n of ['tombolMulai', 'tombollanjut', 'tombolulangi']) S[n].el.classList.remove('ajak');
}

/* --- menu --- */
function tampilMenu() {
  S.judul.pergi(0, 136); S.judul.tampil();
  animasi(S.judul.isi, [{ transform: 'translateY(-90px) scale(.8)' }, { transform: 'none' }], { duration: 800, easing: PEGAS });
  S.tombolMulai.pergi(0, -100);
  return jalan(async () => {
    K.gaya = 'left-right'; K.arah(-95); K.melayang = false; K.pergi(260, -95); K.melayang = true;
    K.el.classList.add('lari'); K.kostum('Rabbit-a'); K.tampil(); ekspresi('normal'); selesaiAksi();
    const rig = K.el.querySelector('.maskotSamping'); rig.classList.add('berlari');
    const dari = 260, ke = -195, lama = 2.4, siklus = 0.46, t0 = performance.now();
    let lompatan = -1;
    for (;;) {
      const t = (performance.now() - t0) / 1000, u = Math.min(1, t / lama);
      // laju tetap, lalu melambat di 15% terakhir
      const e = u < 0.85 ? u / 0.85 * 0.92 : 0.92 + (1 - Math.pow(1 - (u - 0.85) / 0.15, 2)) * 0.08;
      K.pergi(dari + (ke - dari) * e, -95);
      const n = Math.floor((t + siklus * 0.2) / siklus);
      if (n !== lompatan) { lompatan = n; if (n > 0) { mainkan('stage.efek_langkah', 0.6); debu(K.batas().cx + 16, K.batas().b - 3, 3); } }
      if (u >= 1) break;
      await sleep(16);
    }
    rig.classList.remove('berlari');
    K.melayang = false; K.pergi(ke, -95); await lompatKecil();
    K.el.classList.remove('lari');
    K.kostum('Rabbit-e'); K.arah(90); K.gaya = 'all around';
    animasi(K.isi, [{ transform: 'scaleX(.15)' }, { transform: 'scaleX(1.08)', offset: .7 }, { transform: 'none' }], { duration: 260, easing: 'ease-out' });
    K.katakan('Assalamualaikum! Aku Kelinci. Siapa namamu?');
    aksi('lambai', 2600);
  });
}

let pertamaKali = true;
async function ulang() {
  const g = ++gen;
  const dariPermainan = !pertamaKali; pertamaKali = false;
  if (dariPermainan) { tirai.classList.add('tutup'); await new Promise(r => setTimeout(r, 560)); }
  V.siap = 1; V.isian = '';
  hentikanBaca(); hapusFx(); kosongkanPanggung(); tampilMon(kotakTanya, false);
  K.katakan(''); K.el.classList.remove('lari'); K.melayang = false; K.pergi(-195, -95); K.arah(90); ekspresi('normal'); selesaiAksi();
  Object.assign(V, { nama: '', skor: 0, nilai: 0, nilai_level: 0, level: '', tahap: 'utama', prefiks: 'U', indeks: 0 }); terapkanAks();
  latar('menu'); hentikanSuara(); V.musik = 'menu';
  const masuk = tampilMenu();
  if (dariPermainan) await bukaTirai();
  await masuk;
  if (g !== gen) throw new Batal();
  await tunggu(0.5);
  await validasiNama();
  V.nama = jawaban; terapkanAks();
  tampilTombolAwal();
  kilau(240, 280, 12);
  const sudahPunya = petakTerkumpul(V.nama).size;
  K.katakan(sudahPunya ? `Selamat datang lagi, ${V.nama}! Taman besarmu sudah punya ${sudahPunya} bagian. Tekan Mulai ya!` : `Salam kenal, ${V.nama}! Yuk bangun taman masjid sambil belajar luas bangun datar. Tekan Mulai ya!`);
  ekspresi('kagum'); await lompatKecil(); await lompatKecil();
  K.kostum('Rabbit-e'); K.arah(90); ekspresi('normal');
  aksi('tunjuk', 2500);
}

async function validasiNama() {
  await tanya('Siapa namamu?');
  for (;;) {
    const a = jawaban, huruf = 'abcdefghijklmnopqrstuvwxyz';
    let cek = a !== '';
    for (const ch of a.toLowerCase()) if (!(huruf + ' ').includes(ch)) cek = false;
    if (a.length > 12) cek = false;
    if (!a[0] || !huruf.includes(a[0].toLowerCase())) cek = false;
    if (cek) return;
    await tanya('Tulis nama panggilanmu dengan huruf saja ya, paling banyak 12 huruf. Siapa namamu?');
  }
}

/* --- Mulai -> Cara Bermain -> soal --- */
klik(S.tombolMulai, () => {
  document.body.classList.add('sedangMain');   // sembunyikan pesan 'Putar HP' selama bermain
  mainkan('tombolMulai.klik'); tampilTombolAwal(false);
  jalan(async () => {
    K.katakan(''); const caraSelesai = tungguCaraMulai(); tampilCaraMulai();
    await caraSelesai;
    await sembunyiCaraMulai();
    await mulaiSoal();
  });
});

async function tampilSoal() {
  S.judul.sembunyi(); S.tombolMulai.sembunyi(); S.level.sembunyi(); S.bintang.sembunyi();
  S.tombollanjut.sembunyi(); S.tombolulangi.sembunyi();
  S.soal.pergi(102, 25); S.bangun.pergi(-110, 25); T.pergi(-110, 25);
  penanda.forEach((p, i) => { p.kostum('kosong'); p.tampil(); animasi(p.isi, [{ transform: 'scale(0)' }, { transform: 'none' }], { duration: 400, delay: 80 * i, easing: PEGAS, fill: 'backwards' }); });
  buatTombolAngka();
  K.pergi(-199, -95); ekspresi('normal'); aksi('tunjuk', 2000);
  if (V.tahap === 'utama') { await K.katakanSelama('Sebelum mulai, yuk baca Bismillah dulu!', 2.5); await K.katakanSelama(`Ayo kerjakan soal ini, ${V.nama}!`, 2); }
  else await K.katakanSelama(`Latihan sesuai levelmu. Semangat ${V.nama}!`, 2);
}

function siapkanRumus() { const R = S.rumus; R.ukuran(60); R.pergi(0, -75); R.depan(); R.kostum(V.offset + V.indeks); }

async function soalBaru() {
  const kartu = [S.soal, S.bangun, S.rumus, T].filter(s => s.terlihat);
  if (kartu.length) {
    await Promise.all(kartu.map(s => { bersih(s.isi); return animasi(s.isi, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-10px) scale(.96)' }], { duration: 220, easing: 'ease-in', fill: 'forwards' }); }));
  }
  if (!elRumus.classList.contains('hidden')) await animasi(elRumus, [{ opacity: 1 }, { opacity: 0 }], { duration: 150 });
  T.sembunyi(); hapusBantu();
  await pudarkanKartuBebas();
  [S.soal, S.bangun, S.rumus, S.kotakJawaban].forEach(s => bersih(s.isi));
  siapkanSA();
  if (!SA.bebas) { const k = V.prefiks + V.indeks; await tungguGambar(['bangun_' + k + '.webp', 'latar_' + k + '.webp', 'taman_' + k + '.webp', 'rumus_R' + (V.offset + V.indeks) + '.webp']); }
  if (SA.bebas) { S.bangun.sembunyi(); S.soal.sembunyi(); S.rumus.sembunyi(); tampilKartuBebas(SA); }
  else {
    S.bangun.kostum(V.prefiks + V.indeks); S.bangun.tampil();
    T.kostum(V.prefiks + V.indeks);
    S.soal.sembunyi(); { const tt = teksTampil(V.prefiks + V.indeks); tampilKartuTeks(tt.judul, tt.isi); }
    S.rumus.kostum(V.offset + V.indeks); S.rumus.tampil();
    animasi(S.bangun.isi, [{ clipPath: 'inset(0 100% 0 0)', transform: 'scale(.92)' }, { clipPath: 'inset(0 0% 0 0)', transform: 'none' }], { duration: 650, easing: 'cubic-bezier(.4,0,.2,1)' });
  }
  tulisRumus();
  animasi(elRumus, [{ transform: 'translateY(8px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 400, delay: 220, easing: 'ease-out', fill: 'backwards' });
  S.kotakJawaban.kostum(V.indeks); S.kotakJawaban.pergi(-80, -138); S.kotakJawaban.tampil(); satuan.classList.remove('hidden');
  animasi(S.rumus.isi, [{ transform: 'translateY(10px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 400, delay: 220, easing: 'ease-out', fill: 'backwards' });
  animasi(S.kotakJawaban.isi, [{ transform: 'scale(.85)' }, { transform: 'none' }], { duration: 380, easing: PEGAS });
  await sleep(300);
}

/* --- bangun berubah menjadi bagian taman --- */
function jadikanTaman() {
  T.tampil(); bersih(T.isi);
  const b = S.bangun.batas();
  animasi(T.isi, [{ clipPath: 'circle(0% at 50% 50%)', filter: 'brightness(1.5)' }, { clipPath: 'circle(75% at 50% 50%)', filter: 'brightness(1)' }], { duration: 900, easing: 'cubic-bezier(.2,.7,.3,1)' });
  animasi(S.bangun.isi, [{ transform: 'scale(1)' }, { transform: 'scale(1.06)' }, { transform: 'none' }], { duration: 500, easing: 'ease-out' });
  for (let i = 0; i < 6; i++) setTimeout(() => kilau(acak(b.l + 20, b.r - 20), acak(b.t + 15, b.b - 15), 6, '#fff9c4', 40), 120 * i);
  const tema = D.tema[V.prefiks + V.indeks] || '';
  if (/Bunga|Taman/.test(tema)) setTimeout(() => kelopak(b.cx, b.cy, 16), 300);
}

const PUJIAN = ['Masya Allah, jawabanmu benar!', 'Subhanallah, hitunganmu tepat!', 'Masya Allah, kamu pintar!',
  'Alhamdulillah, jawabanmu benar!', 'Barakallah, luasnya tepat!', 'Barakallah, jawabanmu benar!'];
let beruntun = 0;
function lencanaBeruntun(n) {
  const el = document.createElement('div'); el.className = 'beruntun';
  el.innerHTML = `<b>${n}×</b><span>benar beruntun!</span>`;
  stage.appendChild(el); hujanKonfeti(30); mainkan('bintang.ting', 0.7); kilau(240, 70, 14, '#ffe082', 60);
  setTimeout(() => el.remove(), 2300);
}
async function benar() {
  const i = V.indeks - 1;
  const U = S.umpanBalik;
  await Promise.all([
    (async () => {
      U.depan(); U.kostum('benar'); U.tampil(); mainkan('umpanBalik.benar'); getar(30);
      animasi(U.isi, [{ transform: 'scale(0) rotate(-30deg)' }, { transform: 'scale(1.15) rotate(6deg)', offset: .6 }, { transform: 'none' }], { duration: 520, easing: 'ease-out' });
      const ub = U.batas(); konfeti(ub.cx, ub.cy, 46);
      await sleep(250);
      const p = penanda[i].batas();
      await bintangTerbang(ub.cx, ub.cy, p.cx, p.cy, 700);
      penanda[i].kostum('benar'); kilau(p.cx, p.cy, 12, '#c8f7c5', 35);
      animasi(penanda[i].isi, [{ transform: 'scale(1.8)' }, { transform: 'none' }], { duration: 380, easing: PEGAS });
      await sleep(350);
      await animasi(U.isi, [{ transform: 'none', opacity: 1 }, { transform: 'scale(.6)', opacity: 0 }], { duration: 200, easing: 'ease-in' });
      U.sembunyi();
    })(),
    (async () => { await sleep(150); if (SA.bebas) kilauKartuBebas(); else jadikanTaman(); })(),
    isiRumus(true, true),
    (async () => {
      selesaiAksi(); ekspresi('kagum');
      K.katakan(beruntun >= 3 ? `Masya Allah, luar biasa, ${V.nama}! ${beruntun} kali benar berturut-turut!` : PUJIAN[Math.floor(Math.random() * PUJIAN.length)]);
      if (beruntun >= 3) setTimeout(() => lencanaBeruntun(beruntun), 1500);
      await lompatTinggi();
      aksi('tepuk', 1300);
      await tunggu(1.7); K.katakan(''); ekspresi('normal'); await tunggu(0.5);
    })(),
  ]);
}
async function salah() {
  const i = V.indeks - 1;
  const U = S.umpanBalik;
  await Promise.all([
    (async () => {
      U.depan(); U.kostum('salah'); mainkan('umpanBalik.salah'); U.tampil(); getar([40, 60, 40]);
      animasi(U.isi, [{ transform: 'scale(0)' }, { transform: 'scale(1.1)', offset: .5 }, { transform: 'rotate(-8deg)', offset: .7 }, { transform: 'rotate(6deg)', offset: .85 }, { transform: 'none' }], { duration: 650, easing: 'ease-out' });
      S.kotakJawaban.efek('getar', 500); S.kotakJawaban.efek('merah', 900);
      digit.forEach(d => d.efek('getar', 500));
      penanda[i].kostum('salah');
      animasi(penanda[i].isi, [{ transform: 'scale(1.6)' }, { transform: 'none' }], { duration: 350, easing: PEGAS });
      elRumus.classList.add('sorot');
      await tunggu(2);
      await animasi(U.isi, [{ opacity: 1 }, { opacity: 0, transform: 'scale(.7)' }], { duration: 180 });
      U.sembunyi();
    })(),
    (async () => {
      selesaiAksi(); K.kostum('Rabbit-d'); ekspresi('sedih');
      K.katakan('Tidak apa-apa, insya Allah kamu bisa!');
      mainkan('stage.efek_geleng');
      K.bekuBubble = true;
      for (const [n, d] of [[2, 3], [4, -3], [2, 3], [2, 2], [4, -2], [2, 2]]) for (let j = 0; j < n; j++) { K.ubahX(d); await frame(); }
      K.bekuBubble = false;
      await tunggu(1.2); K.katakan(`Jawabannya ${SA.jawaban} m². Yuk lihat caranya!`); await tunggu(1.6); K.katakan(''); K.kostum('Rabbit-e'); ekspresi('normal'); aksi('tunjuk', 2600);
      await Promise.all([isiRumus(false, false), gambarBantu()]);
      await tunjukkanLangkah();
      elRumus.classList.remove('sorot');
      ekspresi('kagum'); aksi('tepuk', 1200); await tunggu(1.9); ekspresi('normal');
    })(),
  ]);
}

async function kerjakanLimaSoal() {
  V.indeks = 1; hasilSoal = []; jawabanSoal = []; beruntun = 0;
  for (let i = 0; i < 5; i++) {
    await soalBaru();
    V.isian = ''; tampilIsian();
    if (i === 0 && V.tahap === 'utama') await tutorialJikaPerlu();
    V.siap = 0;
    bacaSoal(V.prefiks + V.indeks);
    const mulai = performance.now();
    await tungguSampai(() => { kelinciMikir(V.siap === 0 && performance.now() - mulai > 7000); return V.siap === 1; });
    kelinciMikir(false); kelinciDiam(true); hentikanBaca();
    jawabanSoal.push(V.isian);
    const ok = Number(V.isian) === Number(SA.jawaban);
    hasilSoal.push(ok);
    if (ok) { beruntun++; V.skor += 20; naikSkor(V.skor - 20, V.skor); await benar(); }
    else { beruntun = 0; await salah(); }
    V.indeks++;
  }
}

/* --- ATURAN REKOMENDASI (rules-based) --- */
function tentukanLevel(skor) {
  if (skor < 70) return { level: 'mudah', prefiks: 'M', offset: 5 };
  if (skor < 85) return { level: 'sedang', prefiks: 'S', offset: 10 };
  return { level: 'sulit', prefiks: 'H', offset: 15 };
}

async function masukSoal() {
  await tutupTirai();
  kosongkanPanggung();
  siapkanRumus();
  latar('soal'); monSkor.querySelector('b').textContent = 0; tampilMon(monSkor, true);
  K.pergi(-199, -95); K.katakan('');
  await bukaTirai();
  await tampilSoal();
}

async function mulaiSoal() {
  hentikanSuara(); V.musik = 'soal';
  Object.assign(V, { tahap: 'utama', prefiks: 'U', offset: 0, skor: 0 });
  await masukSoal();
  await kerjakanLimaSoal();
  V.nilai = V.skor;
  const awal = V.prefiks;
  Object.assign(V, tentukanLevel(V.skor));
  catatTahap('utama', awal, jawabanSoal, hasilSoal, V.nilai);
  await adeganTaman(awal);
  await tampilkanHasil();
}

async function mulaiLatihan() {
  hentikanSuara(); V.musik = 'soal';
  V.tahap = 'latihan'; V.skor = 0;
  await masukSoal();
  await kerjakanLimaSoal();
  V.nilai_level = V.skor;
  catatTahap('latihan', V.prefiks, jawabanSoal, hasilSoal, V.nilai_level);
  await adeganTaman(V.prefiks);
  await tampilkanHasil();
}


/* =================================================================
 *  RUMUS HIDUP & GAMBAR BANTU (petak satuan, setengah persegi panjang)
 * ================================================================= */
const RUMUS_SOAL = {
  U1: [['sisi', 5], '×', ['sisi', 5]], U2: [['panjang', 12], '×', ['lebar', 7]], U3: ['½', '×', ['alas', 14], '×', ['tinggi', 9]],
  U4: [['alas', 10], '×', ['tinggi', 6]], U5: ['½', '×', '(', ['a', 8], '+', ['b', 12], ')', '×', ['tinggi', 5]],
  M1: [['sisi', 6], '×', ['sisi', 6]], M2: [['panjang', 8], '×', ['lebar', 5]], M3: [['sisi', 9], '×', ['sisi', 9]],
  M4: [['panjang', 10], '×', ['lebar', 3]], M5: [['panjang', 7], '×', ['lebar', 6]],
  S1: ['½', '×', ['alas', 10], '×', ['tinggi', 6]], S2: [['alas', 12], '×', ['tinggi', 5]], S3: ['½', '×', ['diagonal 1', 8], '×', ['diagonal 2', 6]],
  S4: ['½', '×', ['alas', 16], '×', ['tinggi', 7]], S5: [['alas', 11], '×', ['tinggi', 6]],
  H1: ['½', '×', '(', ['a', 6], '+', ['b', 10], ')', '×', ['tinggi', 4]], H2: ['½', '×', ['diagonal 1', 12], '×', ['diagonal 2', 9]],
  H3: ['½', '×', '(', ['a', 9], '+', ['b', 15], ')', '×', ['tinggi', 6]],
  H4: ['(', ['panjang', 8], '×', ['lebar', 5], ')', '+', '(', '½', '×', ['alas', 8], '×', ['tinggi', 3], ')'],
  H5: ['(', ['sisi', 6], '×', ['sisi', 6], ')', '+', '(', ['panjang', 6], '×', ['lebar', 4], ')'],
};
const CATATAN_RUMUS = { U5: '(a = sisi atas, b = sisi bawah)', H1: '(a = sisi atas, b = sisi bawah)', H3: '(a = sisi atas, b = sisi bawah)' };
const elRumus = document.createElement('div'); elRumus.id = 'rumusTeks'; elRumus.className = 'hidden'; stage.appendChild(elRumus);
function pasPanjangRumus() {
  let f = elRumus.parentElement === stage ? 13 : 17; elRumus.style.fontSize = f + 'px';
  while (elRumus.scrollWidth > elRumus.clientWidth + 1 && f > 7.5) { f -= 0.5; elRumus.style.fontSize = f + 'px'; }
}
let SA = null;   // soal aktif
function siapkanSA() {
  const kode = V.prefiks + V.indeks;
  SA = { kode, bebas: false, jawaban: kunci[V.offset + V.indeks - 1], rumus: RUMUS_SOAL[kode], catatan: CATATAN_RUMUS[kode], geo: GEO_SOAL[kode] };
  bg.src = 'assets/img/latar_' + kode + '.webp'; latarLuar.src = bg.src;
}
function tulisRumus() {
  elRumus.innerHTML = ''; elRumus.classList.remove('hidden', 'selesai', 'sorot');
  const span = (kelas, teks) => { const e = document.createElement('span'); e.className = kelas; e.textContent = teks; elRumus.appendChild(e); return e; };
  span('pref', 'Rumus:'); span('op', 'Luas'); span('op', '=');
  for (const t of SA.rumus || []) { if (Array.isArray(t)) span('var', t[0]).dataset.nilai = t[1]; else span('op', t); }
  if (SA.catatan) span('cat', SA.catatan);
  pasPanjangRumus();
}
async function isiRumus(cepat, benarkah) {
  const cat = elRumus.querySelector('.cat'); if (cat) cat.remove();
  for (const v of elRumus.querySelectorAll('.var')) {
    v.textContent = v.dataset.nilai; v.classList.add('angka'); pasPanjangRumus();
    animasi(v, [{ transform: 'translateY(-10px) scale(.2)', opacity: 0 }, { transform: 'scale(1.3)', opacity: 1, offset: .6 }, { transform: 'none' }], { duration: 340, easing: 'ease-out' });
    if (!cepat) mainkan('tombolAngka.klik', 0.45);
    await sleep(cepat ? 90 : 420);
  }
  const span = (kelas, teks) => { const e = document.createElement('span'); e.className = kelas; e.textContent = teks; elRumus.appendChild(e); return e; };
  span('op', '=');
  const h = span('hasilR' + (benarkah ? ' ok' : ''), SA.jawaban + ' m²');
  pasPanjangRumus(); elRumus.classList.add('selesai');
  const r = h.getBoundingClientRect(), st = stage.getBoundingClientRect();
  kilau((r.left + r.width / 2 - st.left) / skala, (r.top + r.height / 2 - st.top) / skala, 10, benarkah ? '#c8f7c5' : '#ffe082', 40);
  await animasi(h, [{ transform: 'scale(0)', opacity: 0 }, { transform: 'scale(1.35)', opacity: 1, offset: .6 }, { transform: 'none' }], { duration: 460, easing: 'ease-out' });
}

/* letak bentuk di dalam gambar bangun (pecahan lebar/tinggi gambar) */
const KOTAK_BANGUN = { U1: [0.2271, 0.1441, 0.6896, 0.7971], M1: [0.023, 0.0256, 0.7533, 0.8388], M3: [0.2271, 0.1441, 0.6896, 0.7971],
  U2: [0.0917, 0.1735, 0.825, 0.7676], M2: [0.0917, 0.1529, 0.825, 0.7912], M4: [0.0917, 0.3235, 0.825, 0.6176], M5: [0.1875, 0.1441, 0.7292, 0.7971],
  U3: [0.1458, 0.1588, 0.8542, 0.7971], S1: [0.1458, 0.1765, 0.8562, 0.7765], S4: [0.1479, 0.2588, 0.8521, 0.6912] };
const UKURAN_PETAK = { U1: [5, 5], U2: [12, 7], M1: [6, 6], M2: [8, 5], M3: [9, 9], M4: [10, 3], M5: [7, 6] };
const UKURAN_SEGITIGA = { U3: [14, 9], S1: [10, 6], S4: [16, 7] };
let elBantu = null;
function hapusBantu() { if (elBantu) { elBantu.remove(); elBantu = null; } }
function kotakBentuk(kode) {
  const f = KOTAK_BANGUN[kode], b = S.bangun.batas(), W = b.r - b.l, H = b.b - b.t;
  return { x: b.l + f[0] * W, y: b.t + f[1] * H, w: (f[2] - f[0]) * W, h: (f[3] - f[1]) * H };
}
async function gambarBantu() {
  hapusBantu();
  const kode = SA.kode;
  if (SA.bebas || !KOTAK_BANGUN[kode]) { if (SA.geo) await papanPeraga(SA.geo); return; }
  const k = kotakBentuk(kode);
  elBantu = document.createElement('div'); elBantu.className = 'bantu'; stage.appendChild(elBantu);
  const papan = document.createElement('div'); papan.className = 'papanBantu';
  papan.style.left = (k.x + k.w / 2) + 'px'; papan.style.top = (k.y - 3) + 'px';
  if (UKURAN_PETAK[kode]) {
    const [c, r] = UKURAN_PETAK[kode];
    const g = document.createElement('div'); g.className = 'kisiPetak1';
    g.style.cssText = `left:${k.x}px;top:${k.y}px;width:${k.w}px;height:${k.h}px;grid-template-columns:repeat(${c},1fr);grid-template-rows:repeat(${r},1fr)`;
    for (let i = 0; i < c * r; i++) g.appendChild(document.createElement('i'));
    elBantu.append(g, papan);
    papan.textContent = 'Hitung petak 1 m²';
    const sel = g.children, jeda = Math.max(130, Math.min(380, 2300 / r));
    for (let y = 0; y < r; y++) {
      for (let x = 0; x < c; x++) { const d = sel[y * c + x]; d.style.transitionDelay = Math.round(x * Math.min(35, jeda / c)) + 'ms'; d.classList.add('on'); }
      papan.textContent = `${(y + 1) * c} petak`;
      animasi(papan, [{ transform: 'translate(-50%,-100%) scale(1.2)' }, { transform: 'translate(-50%,-100%)' }], { duration: 200 });
      await sleep(jeda);
    }
    papan.textContent = `${c} × ${r} = ${c * r} petak = ${c * r} m²`; papan.classList.add('selesai');
    kilau(k.x + k.w / 2, k.y + k.h / 2, 12, '#fff59d', 50);
  } else if (UKURAN_SEGITIGA[kode]) {
    const [a, t] = UKURAN_SEGITIGA[kode];
    const sv = document.createElementNS(NS, 'svg'); sv.setAttribute('class', 'bantuSegitiga'); sv.setAttribute('viewBox', '0 0 100 100'); sv.setAttribute('preserveAspectRatio', 'none');
    sv.style.cssText = `left:${k.x}px;top:${k.y}px;width:${k.w}px;height:${k.h}px`;
    sv.innerHTML = '<path class="luar" fill-rule="evenodd" d="M0 0H100V100H0Z M0 100L49.6 0L100 100Z"/><rect class="kotak" x="0" y="0" width="100" height="100" pathLength="100"/>';
    elBantu.append(sv, papan);
    papan.textContent = `Persegi panjang ${a} × ${t}`;
    animasi(papan, [{ opacity: 0 }, { opacity: 1 }], { duration: 300 });
    await sleep(1100);
    sv.classList.add('isi');
    papan.textContent = `Segitiga = ½ dari ${a} × ${t}`; papan.classList.add('selesai');
    animasi(papan, [{ transform: 'translate(-50%,-100%) scale(1.2)' }, { transform: 'translate(-50%,-100%)' }], { duration: 260 });
    await sleep(1000);
  }
}

/* =================================================================
 *  ADEGAN "TAMANMU": bangun yang dijawab benar menjadi taman
 * ================================================================= */
const SLOT = [{ x: 74, y: 246, w: 84, h: 46 }, { x: 112, y: 318, w: 100, h: 52 }, { x: 340, y: 254, w: 64, h: 44 },
  { x: 428, y: 268, w: 76, h: 50 }, { x: 378, y: 326, w: 96, h: 50 }];
let elTaman = [];
function hapusAdeganTaman() { elTaman.forEach(e => e.remove()); elTaman = []; }
async function adeganTaman(prefiks) {
  await tutupTirai();
  kosongkanPanggung();
  V.musik = 'menu'; hentikanSuara();
  latar('kosong');
  K.gaya = 'all around'; K.arah(90); K.melayang = false; K.pergi(0, -66); K.kostum('Rabbit-e'); K.tampil(); K.katakan('');
  const sp = document.createElement('div'); sp.id = 'spanduk';
  sp.innerHTML = `<b></b><small>${V.tahap === 'utama' ? 'Misi utama' : 'Latihan level ' + V.level}</small>`;
  sp.querySelector('b').textContent = `Taman milik ${V.nama}`;
  stage.appendChild(sp); elTaman.push(sp);
  await bukaTirai();
  sp.classList.add('muncul');
  await sleep(500);
  for (let i = 0; i < 5; i++) {
    const n = prefiks + (i + 1), s = SLOT[i], [pw, ph] = D.petak[n];
    const k = Math.min(s.w / pw, s.h / ph);
    const w = pw * k, h = ph * k;
    const el = document.createElement('div'); el.className = 'petak' + (hasilSoal[i] ? '' : ' hantu');
    el.style.cssText = `left:${s.x - w / 2}px;top:${s.y - h / 2}px;width:${w}px;height:${h}px`;
    el.innerHTML = `<div class="alas"></div><img src="assets/img/petak_${n}.webp" alt="">`;
    stage.appendChild(el); elTaman.push(el);
    const papan = document.createElement('div'); papan.className = 'papan';
    papan.textContent = hasilSoal[i] ? D.tema[n] : 'Belum jadi';
    papan.style.left = (s.x - w * 0.18) + 'px'; papan.style.top = (s.y + h / 2 - h * 0.86 - 17) + 'px';
    stage.appendChild(papan); elTaman.push(papan);
    if (hasilSoal[i]) {
      mainkan('stage.pop'); mainkan('bintang.ting', 0.5);
      animasi(el, [{ transform: 'translateY(-70px) scale(.4)', opacity: 0 }, { transform: 'translateY(0) scale(1.08)', opacity: 1, offset: .65 }, { transform: 'none' }], { duration: 560, easing: 'ease-out' });
      setTimeout(() => { debu(s.x, s.y + h * 0.3, 10); kilau(s.x, s.y - 4, 10, '#fff59d', 50); }, 360);
      animasi(papan, [{ opacity: 0, transform: 'translate(-50%,6px) rotate(-3deg)' }, { opacity: 1, transform: 'translate(-50%,0) rotate(-3deg)' }], { duration: 300, delay: 420, fill: 'backwards' });
    } else {
      animasi(el, [{ opacity: 0 }, { opacity: 1 }], { duration: 400 });
      animasi(papan, [{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: 200, fill: 'backwards' });
    }
    await sleep(420);
  }
  const jml = hasilSoal.filter(Boolean).length;
  if (jml === 5) { hujanKonfeti(60); ekspresi('kagum'); await lompatTinggi(true); K.arah(90); aksi('tepuk', 2000); }
  else if (jml > 0) { ekspresi('kagum'); await lompatKecil(); aksi('tepuk', 1200); }
  else ekspresi('sedih');
  K.kostum('Rabbit-e');
  K.katakan(jml === 5 ? `Masya Allah, tamanmu lengkap, ${V.nama}!` : jml > 0 ? `Lihat, ${jml} bagian taman sudah kamu bangun!` : 'Tamannya belum jadi. Ayo kita coba lagi!');
  const tk = document.createElement('div'); tk.id = 'lanjutKetuk'; tk.textContent = 'Ketuk untuk lanjut ›';
  stage.appendChild(tk); elTaman.push(tk);
  if (jml === 0) setTimeout(() => { ekspresi('normal'); aksi('lambai', 1800); }, 1400);
  await tungguKetukAtau(6000);
  K.katakan(''); ekspresi('normal'); selesaiAksi();
}

/* =================================================================
 *  HASIL
 * ================================================================= */
const NAMA_BENTUK = { U1: 'Persegi', U2: 'Persegi panjang', U3: 'Segitiga', U4: 'Jajargenjang', U5: 'Trapesium',
  M1: 'Persegi', M2: 'Persegi panjang', M3: 'Persegi', M4: 'Persegi panjang', M5: 'Persegi panjang',
  S1: 'Segitiga', S2: 'Jajargenjang', S3: 'Belah ketupat', S4: 'Segitiga', S5: 'Jajargenjang',
  H1: 'Trapesium', H2: 'Belah ketupat', H3: 'Trapesium', H4: 'Bangun gabungan', H5: 'Bangun gabungan' };
const IKON_BENTUK = { 'Persegi': '<rect x="5" y="5" width="14" height="14" rx="1.2"/>', 'Persegi panjang': '<rect x="2.5" y="7" width="19" height="10" rx="1.2"/>',
  'Segitiga': '<path d="M12 4l9 16H3z"/>', 'Jajargenjang': '<path d="M8 6h13l-5 12H3z"/>', 'Trapesium': '<path d="M8 6h8l5 12H3z"/>',
  'Belah ketupat': '<path d="M12 3l8 9-8 9-8-9z"/>', 'Bangun gabungan': '<path d="M4 11l8-7 8 7v9H4z"/>' };
const gabungKata = a => a.length < 2 ? (a[0] || '') : a.slice(0, -1).join(', ') + ' dan ' + a[a.length - 1];
function bentukLemah() {
  const pre = V.tahap === 'utama' ? 'U' : V.prefiks;
  return [...new Set(hasilSoal.map((ok, i) => ok ? null : NAMA_BENTUK[pre + (i + 1)]).filter(Boolean))].map(x => x.toLowerCase());
}
function tampilRingkasBentuk() {
  const pre = V.tahap === 'utama' ? 'U' : V.prefiks;
  const rb = document.createElement('div'); rb.id = 'ringkasBentuk';
  rb.innerHTML = hasilSoal.map((ok, i) => { const n = NAMA_BENTUK[pre + (i + 1)];
    return `<div class="cb ${ok ? 'ok' : 'no'}" title="${n}: ${ok ? 'benar' : 'belum tepat'}"><svg viewBox="0 0 24 24">${IKON_BENTUK[n]}</svg><i>${ok ? '✓' : '✕'}</i></div>`; }).join('');
  stage.appendChild(rb); elTaman.push(rb);
  [...rb.children].forEach((c, i) => animasi(c, [{ transform: 'scale(0) rotate(-20deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420, delay: 500 + i * 120, easing: PEGAS, fill: 'backwards' }));
}
const POS_BINTANG = [0, 1, 2, 3, 4].map(k => ({ x: 223.6 + 39.2 * k, y: 232 }));
async function tampilkanHasil() {
  await tutupTirai();
  kosongkanPanggung();
  hentikanSuara(); V.musik = 'hening';
  latar('Hasil');
  isiMonHasil(); tampilMon(monNama, true); tampilMon(monNilai, true);
  S.level.kostum(V.level); S.level.ukuran(30); S.level.pergi(100, 18);
  K.melayang = false; K.ukuran(52); K.pergi(-199, -135); K.kostum('Rabbit-e'); K.tampil(); K.bubbleSempit(true);
  K.geserBubbleY = 24;   // gelembung kelinci tidak menutupi tulisan "Bintangmu" ekspresi('normal'); selesaiAksi();
  const B = S.bintang; B.pergi(62, -52); B.kostum('0'); B.tampil();
  tampilRingkasBentuk();
  await bukaTirai();

  animasi(monNama, [{ opacity: 0, transform: 'translateX(-12px)' }, { opacity: 1, transform: 'none' }], { duration: 400 });
  const naik = monNilai.querySelector('.naik');
  hitungNaik(naik, 0, V.tahap === 'latihan' ? V.nilai_level : V.nilai, 900);
  setTimeout(() => {
    S.level.tampil();
    animasi(S.level.isi, [{ transform: 'perspective(200px) rotateY(540deg) scale(.2)', opacity: 0 }, { transform: 'perspective(200px) rotateY(0) scale(1.25)', opacity: 1, offset: .75 }, { transform: 'none' }], { duration: 900, easing: 'ease-out' });
    const lb = S.level.batas(); setTimeout(() => kilau(lb.cx, lb.cy, 14, '#ffe082', 50), 650);
  }, 350);

  jalan(async () => {
    await tunggu(0.4);
    for (let i = 0; i < V.skor / 20; i++) {
      await tunggu(0.3); B.kostum(B.ci + 2); mainkan('bintang.ting');
      const p = POS_BINTANG[i]; kilau(p.x, p.y, 12, '#ffe082', 45);
      animasi(B.isi, [{ transform: 'scale(1.06)' }, { transform: 'none' }], { duration: 220 });
    }
    await tunggu(0.3);
    mainkan(V.skor < 70 ? 'bintang.1' : V.skor < 85 ? 'bintang.2' : 'bintang.3');
    if (V.skor === 100) { for (let j = 0; j < 5; j++) { kembangApi(acak(80, 400), acak(50, 140)); await tunggu(0.45); } }
    else if (V.skor >= 70) hujanKonfeti(50);
  });
  if (lencanaBaru.length) setTimeout(tampilLencanaBaru, 3400);
  jalan(async () => {
    await tunggu(2.5);
    if (V.skor < 70) { await lompatKecil(); await lompatKecil(); K.kostum('Rabbit-e'); aksi('lambai', 2000); }
    else if (V.skor < 85) { ekspresi('kagum'); await lompatTinggi(); aksi('tepuk', 1500); await tunggu(1.6); ekspresi('normal'); }
    else { ekspresi('kagum'); await lompatTinggi(true); K.arah(90); await lompatKecil(); await lompatKecil(); K.kostum('Rabbit-e'); aksi('tepuk', 2200); await tunggu(2.3); ekspresi('normal'); }
  });
  jalan(async () => {
    await tunggu(2.5); K.kostum('Rabbit-e');
    const n = V.nama;
    if (V.tahap === 'latihan') {
      await K.katakanSelama(`Nilai: ${V.nilai}`, 2.5);
      await K.katakanSelama(`Nilai level: ${V.nilai_level}`, 2.5);
      { const l = bentukLemah(); await K.katakanSelama(l.length ? `Yuk latih lagi: ${gabungKata(l)}.` : 'Semua bangun di latihan ini sudah kamu kuasai!', 3); }
      await K.katakanSelama('Alhamdulillah, misimu selesai!', 2.5);
      await K.katakanSelama(V.skor < 70 ? `Semangat, ${n}! Insya Allah bisa!` : V.skor < 85 ? `Alhamdulillah, bagus, ${n}!` : `Masya Allah, hebat, ${n}!`, 4);
    } else {
      await K.katakanSelama(`Kamu menjawab benar ${V.skor / 20} dari 5 soal!`, 3);
      { const l = bentukLemah(); await K.katakanSelama(l.length ? `Yuk latih lagi: ${gabungKata(l)}.` : 'Semua bangun sudah kamu kuasai!', 3); }
      await K.katakanSelama('Alhamdulillah, misimu selesai!', 2.5);
      await K.katakanSelama(V.skor > 99 ? `Masya Allah, sempurna, ${n}!` : V.skor > 69 ? `Alhamdulillah, bagus, ${n}!` : `Semangat, ${n}! Insya Allah bisa!`, 4);
    }
    const L = S.tombollanjut, Ul = S.tombolulangi;
    L.pergi(-30, -135); Ul.pergi(110, -135);
    if (V.tahap === 'utama') {
      L.tampil(); L.el.classList.add('ajak');
      animasi(L.isi, [{ transform: 'translateY(50px) scale(.5)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 450, easing: PEGAS });
    }
    Ul.tampil(); tampilTombolSertifikat(Ul);
    animasi(Ul.isi, [{ transform: 'translateY(50px) scale(.5)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 450, delay: 120, easing: PEGAS, fill: 'backwards' });
    if (V.tahap !== 'utama') Ul.el.classList.add('ajak');
    aksi('tunjuk', 2800);
    if (V.tahap === 'utama') await K.katakanSelama(`Tekan Lanjut untuk latihan level ${V.level}.`, 3);
    else await K.katakanSelama('Tekan Ulangi untuk bermain lagi ya!', 3);
  });
}

klik(S.tombollanjut, () => { mainkan('tombollanjut.klik'); S.tombollanjut.sembunyi(); jalan(mulaiLatihan); });
klik(S.tombolulangi, () => { mainkan('tombolulangi.klik'); jalan(ulang); });

/* =================================================================
 *  MEMUAT ASET, LAYAR PEMBUKA, LAYAR PENUH, MODE OFFLINE
 * ================================================================= */
pasangPanel();
const muat = document.getElementById('muat');
muat.querySelector('.f1').innerHTML = MASKOT_SAMPING_SVG.replace('class="maskotSamping"', 'class="maskotSamping berlari"');
function daftarGambar() {
  const s = new Set(Object.values(D.latar));
  for (const sp of Object.values(D.sprites)) for (const c of sp.costumes) if (c.file.includes('.')) s.add(c.file);
  for (const n of Object.keys(D.petak)) { s.add('taman_' + n + '.webp'); s.add('petak_' + n + '.webp'); }
  for (const n of ['U1','U2','U3','U4','U5','M1','M2','M3','M4','M5','S1','S2','S3','S4','S5','H1','H2','H3','H4','H5']) s.add('latar_' + n + '.webp');
  return [...s];
}
/* Pembukaan lebih cepat: hanya gambar layar pembuka yang ditunggu; gambar soal & taman dimuat di belakang layar. */
function gambarPembuka() {
  const s = new Set(Object.values(D.latar));
  for (const n of ['judul', 'tombolMulai']) for (const c of D.sprites[n].costumes) if (c.file.includes('.')) s.add(c.file);
  return [...s];
}
/* urutan muat di belakang layar: gambar umum & soal misi utama (U1–U5) lebih dulu, baru level Mudah/Sedang/Sulit */
function urutanMuat(f) {
  const m = f.match(/_([UMSH])(\d)\.webp$/) || f.match(/^rumus_R(\d+)\.webp$/);
  if (!m) return 0;
  if (m.length === 2) { const r = +m[1]; return r <= 5 ? 1 + r : 20 + r; }   // rumus R1–R5 dipakai misi utama
  return m[1] === 'U' ? 1 + +m[2] : 20 + 'MSH'.indexOf(m[1]) * 6 + +m[2];
}
/* menunggu gambar sebuah soal selesai dimuat (paling lama 6 detik) agar bangun & rumus tidak muncul kosong */
function tungguGambar(daftar, batas = 6000) {
  return Promise.race([Promise.all(daftar.map(f => new Promise(r => { const im = new Image(); im.onload = im.onerror = r; im.src = 'assets/img/' + f; }))), sleep(batas)]);
}
function muatBelakang(daftar) {   // satu per satu agar tidak berebut jaringan dengan layar pembuka
  daftar = daftar.slice().sort((a, b) => urutanMuat(a) - urutanMuat(b));
  let i = 0; const lanjut = () => { if (i >= daftar.length) return; const im = new Image(); im.onload = im.onerror = lanjut; im.src = 'assets/img/' + daftar[i++]; };
  for (let k = 0; k < 4; k++) lanjut();
}
async function muatSemua() {
  const pembuka = gambarPembuka(), sisa = daftarGambar().filter(f => !pembuka.includes(f));
  const gambar = pembuka, suara = [...new Set(Object.keys(D.sounds))];
  const total = gambar.length; let selesai = 0;
  const isi = muat.querySelector('.isiJalur'), pelari = muat.querySelector('.pelari'), teks = muat.querySelector('.teks');
  const maju = () => { selesai++; const p = Math.round(selesai / total * 100); isi.style.width = p + '%'; pelari.style.left = p + '%'; teks.textContent = `Menyiapkan taman… ${p}%`; };
  const janji = gambar.map(f => new Promise(r => { const im = new Image(); im.onload = im.onerror = () => { maju(); r(); }; im.src = 'assets/img/' + f; }));
  await Promise.all(janji);
  teks.textContent = 'Siap!';
  muatBelakang(sisa);
  // suara dimuat di belakang layar: tidak menahan layar pembuka
  suara.forEach(k => { const a = audio(k); a.load(); });
  await new Promise(r => setTimeout(r, 350));
}

const splash = document.getElementById('splash');
function layarPenuh() {
  const el = document.documentElement;
  const req = el.requestFullscreen || el.webkitRequestFullscreen;
  if (req && !document.fullscreenElement) {
    Promise.resolve(req.call(el)).then(() => screen.orientation?.lock?.('landscape').catch(() => {})).catch(() => {});
  }
}


(async () => {
  await muatSemua();
  latar('menu');
  muat.classList.add('selesai'); setTimeout(() => muat.remove(), 600);
  await new Promise(r => setTimeout(r, 380));
  S.judul.pergi(0, 136); S.judul.tampil();
  animasi(S.judul.isi, [{ transform: 'translateY(-110px) scale(.7)', opacity: 0 }, { transform: 'translateY(4px) scale(1.04)', opacity: 1, offset: .7 }, { transform: 'none' }], { duration: 900, easing: 'ease-out' });
  setTimeout(() => kilau(240, 44, 16, '#fff6b0', 90), 650);
  splash.classList.remove('hidden');
  splash.addEventListener('pointerdown', e => {
    e.preventDefault(); e.stopPropagation();
    splash.remove();
    if (matchMedia('(pointer: coarse)').matches) layarPenuh();
    tombolMenu.classList.remove('hidden');
    putarMusik();
    jalan(ulang);
  }, { once: true });
})();

if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}
