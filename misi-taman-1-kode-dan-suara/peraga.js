/*
 * Papan peraga (gambar bantu untuk semua bangun) dan kartu teks soal.
 */
'use strict';

const NSV = 'http://www.w3.org/2000/svg';
function svgEl(tag, at = {}, induk) {
  const e = document.createElementNS(NSV, tag);
  for (const k in at) e.setAttribute(k, at[k]);
  if (induk) induk.appendChild(e);
  return e;
}

/* ukuran bangun pada setiap soal tetap (untuk papan peraga) */
const GEO_SOAL = {
  U1: { j: 'persegi', s: 5 }, M1: { j: 'persegi', s: 6 }, M3: { j: 'persegi', s: 9 },
  U2: { j: 'pp', p: 12, l: 7 }, M2: { j: 'pp', p: 8, l: 5 }, M4: { j: 'pp', p: 10, l: 3 }, M5: { j: 'pp', p: 7, l: 6 },
  U3: { j: 'segitiga', a: 14, t: 9 }, S1: { j: 'segitiga', a: 10, t: 6 }, S4: { j: 'segitiga', a: 16, t: 7 },
  U4: { j: 'jajar', a: 10, t: 6 }, S2: { j: 'jajar', a: 12, t: 5 }, S5: { j: 'jajar', a: 11, t: 6 },
  U5: { j: 'trapesium', a: 8, b: 12, t: 5 }, H1: { j: 'trapesium', a: 6, b: 10, t: 4 }, H3: { j: 'trapesium', a: 9, b: 15, t: 6 },
  S3: { j: 'ketupat', d1: 8, d2: 6 }, H2: { j: 'ketupat', d1: 12, d2: 9 },
  H4: { j: 'rumah', p: 8, l: 5, t: 3 }, H5: { j: 'L', s: 6, p: 6, l: 4 },
};
const NAMA_JENIS = { persegi: 'Persegi', pp: 'Persegi panjang', segitiga: 'Segitiga', jajar: 'Jajargenjang', trapesium: 'Trapesium',
  ketupat: 'Belah ketupat', rumah: 'Bangun gabungan', L: 'Bangun gabungan' };
const WARNA_P = { persegi: '#8bc98b', pp: '#f0d8c8', segitiga: '#e8907a', jajar: '#9ccbe8', trapesium: '#7fc7d9', ketupat: '#f2a7c3',
  rumah: '#f0d8c8', L: '#a5d6a7', garis: '#5d4a3e', kedua: '#ffd54a', ketiga: '#ce93d8' };

/* ---------- geometri (satuan meter, sumbu y ke bawah) ---------- */
function ukuranAkhir(g) {           // kotak pembatas termasuk keadaan akhir animasi
  switch (g.j) {
    case 'persegi': return [g.s, g.s];
    case 'pp': return [g.p, g.l];
    case 'segitiga': return [g.a, g.t];
    case 'jajar': return [g.a * 1.3, g.t];
    case 'trapesium': { const o = (g.b - g.a) / 2; return [o + g.a + g.b, g.t]; }
    case 'ketupat': return [g.d1, g.d2];
    case 'rumah': return [g.p, g.t + g.l + Math.max(1, g.l * 0.28)];
    case 'L': return [g.s + g.p + Math.max(1, g.s * 0.22), g.s];
  }
  return [1, 1];
}
function ukuranKartu(g) {          // kotak pembatas bangun saja (untuk kartu soal bebas)
  if (g.j === 'jajar') return [g.a * 1.3, g.t];
  if (g.j === 'trapesium') return [g.b, g.t];
  if (g.j === 'rumah') return [g.p, g.t + g.l];
  if (g.j === 'L') return [g.s + g.p, g.s];
  return ukuranAkhir(g);
}

/* menggambar bangun + label ukuran ke dalam <svg>; mengembalikan fungsi skala */
function gambarBangun(svg, g, lebar, tinggi, kotak) {
  const [W, H] = kotak, m = 19;
  const k = Math.min((lebar - 2 * m) / W, (tinggi - 2 * m) / H);
  const ox = (lebar - W * k) / 2, oy = (tinggi - H * k) / 2;
  const P = (x, y) => `${(ox + x * k).toFixed(1)},${(oy + y * k).toFixed(1)}`;
  const X = x => ox + x * k, Y = y => oy + y * k;
  const poli = (pts, warna, kelas = '') => svgEl('polygon', { points: pts.map(p => P(p[0], p[1])).join(' '), fill: warna, stroke: WARNA_P.garis, 'stroke-width': 1.4, 'stroke-linejoin': 'round', class: kelas }, svg);
  const teks = (x, y, s, anchor = 'middle', kelas = 'lbl') => { const t = svgEl('text', { x, y, 'text-anchor': anchor, class: kelas }, svg); t.textContent = s; return t; };
  const putus = (x1, y1, x2, y2) => svgEl('line', { x1: X(x1), y1: Y(y1), x2: X(x2), y2: Y(y2), class: 'putus' }, svg);
  const h = {};
  switch (g.j) {
    case 'persegi': case 'pp': {
      const c = g.j === 'persegi' ? g.s : g.p, r = g.j === 'persegi' ? g.s : g.l;
      h.badan = poli([[0, 0], [c, 0], [c, r], [0, r]], WARNA_P[g.j]);
      teks(X(c / 2), Y(r) + 10, `${c} m`); teks(X(c) + 3, Y(r / 2) + 3, `${r} m`, 'start');
      break;
    }
    case 'segitiga':
      h.badan = poli([[0, g.t], [g.a, g.t], [g.a / 2, 0]], WARNA_P.segitiga);
      putus(g.a / 2, 0, g.a / 2, g.t);
      teks(X(g.a / 2), Y(g.t) + 10, `${g.a} m`); teks(X(g.a / 2) + 3, Y(g.t * 0.62), `${g.t} m`, 'start');
      break;
    case 'jajar': {
      const o = g.a * 0.3;
      h.badan = poli([[o, 0], [g.a + o, 0], [g.a, g.t], [0, g.t]], WARNA_P.jajar);
      h.o = o; putus(o, 0, o, g.t);
      teks(X(g.a / 2), Y(g.t) + 10, `${g.a} m`); teks(X(o) + 3, Y(g.t * 0.6), `${g.t} m`, 'start');
      break;
    }
    case 'trapesium': {
      const o = (g.b - g.a) / 2; h.o = o;
      h.pts = [[o, 0], [o + g.a, 0], [g.b, g.t], [0, g.t]];
      h.badan = poli(h.pts, WARNA_P.trapesium);
      putus(o, 0, o, g.t);
      teks(X(o + g.a / 2), Y(0) - 4, `${g.a} m`); teks(X(g.b / 2), Y(g.t) + 10, `${g.b} m`); teks(X(o) + 3, Y(g.t * 0.6), `${g.t} m`, 'start');
      break;
    }
    case 'ketupat':
      h.badan = poli([[g.d1 / 2, 0], [g.d1, g.d2 / 2], [g.d1 / 2, g.d2], [0, g.d2 / 2]], WARNA_P.ketupat);
      putus(0, g.d2 / 2, g.d1, g.d2 / 2); putus(g.d1 / 2, 0, g.d1 / 2, g.d2);
      teks(X(g.d1 * 0.25), Y(g.d2 / 2) - 3, `${g.d1} m`); teks(X(g.d1 / 2) + 3, Y(g.d2 * 0.8), `${g.d2} m`, 'start');
      break;
    case 'rumah':
      h.atap = poli([[0, g.t], [g.p, g.t], [g.p / 2, 0]], WARNA_P.segitiga);
      h.badan = poli([[0, g.t], [g.p, g.t], [g.p, g.t + g.l], [0, g.t + g.l]], WARNA_P.rumah);
      putus(g.p / 2, 0, g.p / 2, g.t);
      teks(X(g.p / 2), Y(g.t + g.l) + 10, `${g.p} m`); teks(X(g.p) + 3, Y(g.t + g.l / 2) + 3, `${g.l} m`, 'start'); teks(X(g.p / 2) + 3, Y(g.t * 0.7), `${g.t} m`, 'start');
      break;
    case 'L':
      h.badan = poli([[0, 0], [g.s, 0], [g.s, g.s], [0, g.s]], WARNA_P.L);
      h.kanan = poli([[g.s, g.s - g.l], [g.s + g.p, g.s - g.l], [g.s + g.p, g.s], [g.s, g.s]], WARNA_P.L);
      teks(X(g.s / 2), Y(0) - 4, `${g.s} m`); teks(X(0) - 3, Y(g.s / 2) + 3, `${g.s} m`, 'end');
      teks(X(g.s + g.p / 2), Y(g.s) + 10, `${g.p} m`); teks(X(g.s + g.p) + 3, Y(g.s - g.l / 2) + 3, `${g.l} m`, 'start');
      break;
  }
  return { k, X, Y, P, poli, teks, h };
}

/* ---------- papan peraga: animasi penjelasan saat jawaban salah ---------- */
const PAPAN = { x: 38, y: 78, w: 190, h: 154, svgH: 128 };
async function papanPeraga(g) {
  hapusBantu();
  elBantu = document.createElement('div'); elBantu.className = 'bantu'; stage.appendChild(elBantu);
  const papan = document.createElement('div'); papan.className = 'papanPeraga';
  papan.style.cssText = `left:${PAPAN.x}px;top:${PAPAN.y}px;width:${PAPAN.w}px;height:${PAPAN.h}px`;
  const svg = svgEl('svg', { viewBox: `0 0 ${PAPAN.w} ${PAPAN.svgH}`, width: PAPAN.w, height: PAPAN.svgH });
  const ket = document.createElement('div'); ket.className = 'ketPeraga';
  papan.append(svg, ket); elBantu.appendChild(papan);
  animasi(papan, [{ opacity: 0, transform: 'scale(.94)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'ease-out' });
  const tulis = async (s, akhir = false) => {
    ket.textContent = s; ket.classList.toggle('akhir', akhir);
    ket.style.whiteSpace = 'nowrap'; ket.style.fontSize = '';
    for (let fs = 9.5; (ket.scrollWidth > ket.clientWidth + 1 || ket.scrollHeight > ket.clientHeight + 1) && fs > 6.5; fs -= 0.5) ket.style.fontSize = (fs - 0.5) + 'px';
    animasi(ket, [{ opacity: 0, transform: 'translateY(4px)' }, { opacity: 1, transform: 'none' }], { duration: 240 });
  };
  const L = gambarBangun(svg, g, PAPAN.w, PAPAN.svgH, ukuranAkhir(g));
  const { X, Y, P, poli, teks, h } = L;
  const luas = Number(SA.jawaban);
  const geser = (el, dx, dy, ms = 900) => animasi(el, [{ transform: 'translate(0,0)' }, { transform: `translate(${dx}px,${dy}px)` }], { duration: ms, easing: 'cubic-bezier(.45,0,.2,1)', fill: 'forwards' });
  const kotakPutus = (w, t) => svgEl('rect', { x: X(0), y: Y(0), width: w * L.k, height: t * L.k, class: 'kotakPutus' }, svg);
  const arsirLuar = (w, t, dalam) => svgEl('path', { d: `M${P(0, 0)}H${X(w)}V${Y(t)}H${X(0)}Z M${dalam.map(p => P(p[0], p[1])).join(' L')}Z`, 'fill-rule': 'evenodd', class: 'arsir' }, svg);

  switch (g.j) {
    case 'persegi': case 'pp': {
      const c = g.j === 'persegi' ? g.s : g.p, r = g.j === 'persegi' ? g.s : g.l;
      const sel = [];
      for (let y = 0; y < r; y++) for (let x = 0; x < c; x++) sel.push(svgEl('rect', { x: X(x), y: Y(y), width: L.k, height: L.k, class: 'sel' }, svg));
      tulis('Hitung petak 1 m²');
      const jeda = Math.max(120, Math.min(360, 2200 / r));
      for (let y = 0; y < r; y++) { for (let x = 0; x < c; x++) sel[y * c + x].classList.add('on'); ket.textContent = `${(y + 1) * c} petak`; await sleep(jeda); }
      await tulis(`${c} × ${r} = ${luas} petak = ${luas} m²`, true);
      break;
    }
    case 'segitiga': {
      await tulis(`Segitiga: alas ${g.a} m, tinggi ${g.t} m`); await sleep(900);
      kotakPutus(g.a, g.t); await tulis(`Gambar persegi panjang ${g.a} × ${g.t}`); await sleep(1000);
      arsirLuar(g.a, g.t, [[0, g.t], [g.a, g.t], [g.a / 2, 0]]); await tulis('Segitiga = setengahnya'); await sleep(1000);
      await tulis(`½ × ${g.a} × ${g.t} = ${luas} m²`, true);
      break;
    }
    case 'jajar': {
      const o = h.o;
      await tulis(`Jajargenjang: alas ${g.a} m, tinggi ${g.t} m`); await sleep(1000);
      const pot = poli([[0, g.t], [o, 0], [o, g.t]], WARNA_P.kedua, 'potong');
      await tulis('Potong segitiga ini…'); await sleep(900);
      await tulis('…lalu geser ke kanan'); await geser(pot, g.a * L.k, 0);
      await tulis(`Jadi persegi panjang ${g.a} × ${g.t}`); await sleep(1000);
      await tulis(`${g.a} × ${g.t} = ${luas} m²`, true);
      break;
    }
    case 'trapesium': {
      const o = h.o, Mx = (o + g.a + g.b) / 2, My = g.t / 2;
      await tulis(`Sisi sejajar ${g.a} m dan ${g.b} m`); await sleep(900);
      const kembar = poli(h.pts, WARNA_P.kedua, 'kembar');
      kembar.style.transformOrigin = `${X(Mx)}px ${Y(My)}px`; kembar.style.transformBox = 'view-box';
      await tulis('Tambah trapesium kembar'); await sleep(700);
      await tulis('Putar ke samping…');
      await animasi(kembar, [{ transform: 'rotate(0deg)' }, { transform: 'rotate(180deg)' }], { duration: 1000, easing: 'cubic-bezier(.45,0,.2,1)', fill: 'forwards' });
      await tulis(`Jadi jajargenjang, alas ${g.a} + ${g.b}`); await sleep(1100);
      await tulis(`Satu trapesium = ½ × (${g.a} + ${g.b}) × ${g.t} = ${luas} m²`, true);
      break;
    }
    case 'ketupat': {
      await tulis(`Diagonal ${g.d1} m dan ${g.d2} m`); await sleep(900);
      kotakPutus(g.d1, g.d2); await tulis(`Persegi panjang ${g.d1} × ${g.d2}`); await sleep(1000);
      arsirLuar(g.d1, g.d2, [[g.d1 / 2, 0], [g.d1, g.d2 / 2], [g.d1 / 2, g.d2], [0, g.d2 / 2]]);
      await tulis('Belah ketupat = setengahnya'); await sleep(1000);
      await tulis(`½ × ${g.d1} × ${g.d2} = ${luas} m²`, true);
      break;
    }
    case 'rumah': {
      const jarak = Math.max(1, g.l * 0.28) * L.k, a1 = g.p * g.l, a2 = g.p * g.t / 2;
      h.atap.setAttribute('fill', WARNA_P.kedua); svg.classList.add('redup');
      await tulis('Pisahkan menjadi 2 bangun'); await geser(h.atap, 0, -jarak, 700);
      teks(X(g.p / 2), Y(g.t + g.l / 2) + 3, `${a1} m²`, 'middle', 'lblLuas');
      await tulis(`Persegi panjang: ${g.p} × ${g.l} = ${a1}`); await sleep(1100);
      teks(X(g.p / 2), Y(g.t * 0.72) - jarak + 3, `${a2} m²`, 'middle', 'lblLuas');
      await tulis(`Segitiga: ½ × ${g.p} × ${g.t} = ${a2}`); await sleep(1100);
      await tulis(`${a1} + ${a2} = ${luas} m²`, true);
      break;
    }
    case 'L': {
      const jarak = Math.max(1, g.s * 0.22) * L.k, a1 = g.s * g.s, a2 = g.p * g.l;
      h.kanan.setAttribute('fill', WARNA_P.kedua); svg.classList.add('redup');
      await tulis('Pisahkan menjadi 2 bangun'); await geser(h.kanan, jarak, 0, 700);
      teks(X(g.s / 2), Y(g.s / 2) + 3, `${a1} m²`, 'middle', 'lblLuas');
      await tulis(`Persegi: ${g.s} × ${g.s} = ${a1}`); await sleep(1100);
      teks(X(g.s + g.p / 2) + jarak, Y(g.s - g.l / 2) + 3, `${a2} m²`, 'middle', 'lblLuas');
      await tulis(`Persegi panjang: ${g.p} × ${g.l} = ${a2}`); await sleep(1100);
      await tulis(`${a1} + ${a2} = ${luas} m²`, true);
      break;
    }
  }
  if (g.j === 'L' || g.j === 'rumah') {   // bangun sudah dipisah: buang label dan garis sisi lama agar tidak tumpang tindih
    svg.classList.remove('redup');
    svg.querySelectorAll('.lbl, .putus').forEach(e => e.remove());
  }
  kilau(PAPAN.x + PAPAN.w / 2, PAPAN.y + PAPAN.h - 14, 10, '#fff59d', 45);
  await sleep(500);
}


/* teks soal di layar diambil dari ucapan kelinci (TEKS_SOAL), jadi tulisan dan suara selalu sama */
const ANGKA_KATA = { satu: 1, dua: 2, tiga: 3, empat: 4, lima: 5 };
function teksTampil(kode) {
  const t = TEKS_SOAL[kode] || '';
  const i = t.indexOf('. ');
  let judul = t.slice(0, i), isi = t.slice(i + 2);
  judul = judul.replace(/^Misi (\w+), (.+)$/, (_, n, nm) => `Misi ${ANGKA_KATA[n] || n}: ${nm}`)
               .replace(/^Latihan (\w+) (\w+)$/, (_, lv, n) => `Latihan ${lv[0].toUpperCase() + lv.slice(1)} ${ANGKA_KATA[n] || n}`);
  isi = isi.replace(/(\d+) meter\b/g, '$1\u00a0m').replace(/ kali /g, '\u00a0× ');
  return { judul, isi };
}
function tampilKartuTeks(judul, isi) {
  const kartu = document.createElement('div'); kartu.className = 'kartuSoalBebas';
  kartu.innerHTML = '<h4></h4><p></p>';
  kartu.querySelector('h4').textContent = judul; kartu.querySelector('p').textContent = isi;
  stage.appendChild(kartu); elKartuBebas.push(kartu); pasKartu(kartu); if (window.isiSoalLuar) isiSoalLuar(judul, isi);
  animasi(kartu, [{ transform: 'translateX(60px) rotate(3deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 520, easing: PEGAS });
}

/* kartu soal & gambar bangun untuk soal bebas */
let elKartuBebas = [];
function hapusKartuBebas() { elKartuBebas.forEach(e => e.remove()); elKartuBebas = []; if (window.isiSoalLuar) isiSoalLuar('', ''); }
/* teks kartu soal dikecilkan bila tidak muat; dijalankan lagi setiap ukuran layar berubah (lihat aturSkala) */
function pasKartu(kartu) {
  const p = kartu.querySelector('p'), h = kartu.querySelector('h4'); p.style.fontSize = ''; h.style.fontSize = '';
  const lewat = () => kartu.scrollHeight > kartu.clientHeight + 1;
  let f = parseFloat(getComputedStyle(p).fontSize), g = parseFloat(getComputedStyle(h).fontSize);
  // judul dikecilkan lebih dulu (agar muat satu baris), baru teks soal, supaya teks soal tetap sebesar mungkin
  while (lewat() && g > Math.max(f, 10.5)) { g -= 0.25; h.style.fontSize = g + 'px'; }
  while (lewat() && f > 8) { f -= 0.25; p.style.fontSize = f + 'px'; if (g > f + 1) { g = f + 1; h.style.fontSize = g + 'px'; } }
}
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => document.querySelectorAll('.kartuSoalBebas').forEach(pasKartu));
function tampilKartuBebas(sa) {
  hapusKartuBebas();
  const kartu = document.createElement('div'); kartu.className = 'kartuSoalBebas';
  kartu.innerHTML = '<h4></h4><p></p>';
  kartu.querySelector('h4').textContent = sa.judul; kartu.querySelector('p').textContent = sa.teks;
  const bangun = document.createElement('div'); bangun.className = 'kartuBangunBebas';
  const svg = svgEl('svg', { viewBox: '0 0 164 140', width: 164, height: 140 }, bangun);
  gambarBangun(svg, sa.geo, 164, 140, ukuranKartu(sa.geo));
  stage.append(bangun, kartu); elKartuBebas.push(bangun, kartu); pasKartu(kartu); if (window.isiSoalLuar) isiSoalLuar(sa.judul, sa.teks);
  animasi(kartu, [{ transform: 'translateX(60px) rotate(3deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 520, easing: PEGAS });
  animasi(bangun, [{ clipPath: 'inset(0 100% 0 0)', transform: 'scale(.92)' }, { clipPath: 'inset(0 0% 0 0)', transform: 'none' }], { duration: 650, easing: 'cubic-bezier(.4,0,.2,1)' });
}
async function pudarkanKartuBebas() {
  if (!elKartuBebas.length) return;
  await Promise.all(elKartuBebas.map(e => animasi(e, [{ opacity: 1 }, { opacity: 0, transform: 'translateY(-10px) scale(.96)' }], { duration: 220, fill: 'forwards' })));
  hapusKartuBebas();
}
function kilauKartuBebas() {
  const b = elKartuBebas[0]; if (!b) return;
  animasi(b, [{ transform: 'scale(1)' }, { transform: 'scale(1.05)' }, { transform: 'none' }], { duration: 500, easing: 'ease-out' });
  for (let i = 0; i < 5; i++) setTimeout(() => kilau(acak(70, 190), acak(100, 200), 6, '#fff9c4', 40), 120 * i);
}

/* tombol di layar awal */
function tampilTombolAwal(ya = true) {
  if (!ya) { S.tombolMulai.sembunyi(); S.tombolMulai.el.classList.remove('ajak'); return; }
  S.tombolMulai.tampil(); S.tombolMulai.el.classList.add('ajak');
  animasi(S.tombolMulai.isi, [{ transform: 'scale(0)' }, { transform: 'none' }], { duration: 450, easing: PEGAS });
}

