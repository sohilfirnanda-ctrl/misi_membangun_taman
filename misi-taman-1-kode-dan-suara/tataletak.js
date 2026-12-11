/*
 * Tampilan responsif (saran pakar: tampilan menyesuaikan ukuran layar perangkat).
 *
 * Saat siswa menjawab soal:
 *  - layar lebar (HP mendatar, laptop) : papan angka besar di sisi kanan panggung
 *  - layar tegak (HP / tablet tegak)   : panggung di atas, teks soal + rumus + papan angka di bawah
 * Di luar layar soal, panggung tetap di tengah seperti biasa.
 * Tombol di sini memanggil klikAngka() yang sama dengan papan angka di panggung,
 * jadi penilaian dan alur permainan tidak berubah.
 */
'use strict';

(function () {
  const wrap = document.getElementById('wrap');
  const pad = document.createElement('div');
  pad.id = 'padLuar';
  pad.innerHTML = `
    <div class="soalLuar"><h4></h4><p></p></div>
    <div class="rumusSlot"></div>
    <div class="kartuPad"><h5 class="judulPad">Ketik Jawabanmu</h5><div class="kisiPad"></div><div class="tipHapus">Salah ketik? Tekan <b>Hapus</b></div></div>`;
  wrap.appendChild(pad);
  const soalLuar = pad.querySelector('.soalLuar'), rumusSlot = pad.querySelector('.rumusSlot'), kisi = pad.querySelector('.kisiPad');

  // 1 2 3 / 4 5 6 / 7 8 9 / Hapus 0 OK
  const URUT = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'hapus', '0', 'ok'];
  const tombol = {};
  for (const k of URUT) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'tp' + (k === 'hapus' ? ' hapus' : k === 'ok' ? ' ok' : ''); b.dataset.k = k;
    b.textContent = k === 'hapus' ? 'Hapus' : k === 'ok' ? 'OK' : k;
    b.setAttribute('aria-label', k === 'hapus' ? 'Hapus jawaban' : k === 'ok' ? 'Kirim jawaban' : 'Angka ' + k);
    b.addEventListener('pointerdown', e => {
      e.preventDefault(); e.stopPropagation();
      const t = tombolAngka.find(x => x.namaKostum === k);
      if (!t) return;
      b.classList.add('tekan'); setTimeout(() => b.classList.remove('tekan'), 140);
      klikAngka(t);
    });
    kisi.appendChild(b); tombol[k] = b;
  }

  // teks soal untuk susunan tegak (salinan dari kartu soal di panggung)
  window.isiSoalLuar = (judul, isi) => {
    soalLuar.querySelector('h4').textContent = judul || '';
    soalLuar.querySelector('p').textContent = isi || '';
    soalLuar.classList.toggle('kosong', !isi);
    pasPad();
  };

  // tombol OK berdenyut saat jawaban sudah diketik, sama seperti di panggung
  const tampilAsli = tampilIsian;
  tampilIsian = function () { tampilAsli(); tombol.ok.classList.toggle('ajak', V.isian !== ''); };

  window.aturPadLuar = function () {
    const aktif = modeLayar !== 'normal' && padKotak;
    pad.classList.toggle('tampil', !!aktif);
    pad.dataset.layar = modeLayar;
    // rumus ikut pindah ke panel bawah pada susunan tegak
    if (typeof elRumus !== 'undefined') {
      const tujuan = modeLayar === 'tegak' ? rumusSlot : stage;
      if (elRumus.parentElement !== tujuan) { tujuan.appendChild(elRumus); if (!elRumus.classList.contains('hidden')) pasPanjangRumus(); }
    }
    aturTaman();
    if (!aktif) return;
    const { x, y, w, h } = padKotak;
    Object.assign(pad.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' });
    // ukuran tombol: sebesar mungkin, minimal 44 px, tidak terlalu tinggi
    const celah = Math.max(6, Math.round(Math.min(w, h) * 0.025));
    let bw, bh;
    if (modeLayar === 'lebar') {
      // papan angka di dalam kartu: bingkai 4 px + jarak dalam (celah) di tiap sisi, ditambah judul
      const ruangW = w - 12 - 8 - 2 * celah;
      bw = Math.min(Math.floor((ruangW - 2 * celah) / 3), 150);
      const judul = Math.max(13, Math.min(26, Math.round(bw * 0.2)));
      const jh = Math.round(judul * 2);
      pad.style.setProperty('--judul', judul + 'px'); pad.style.setProperty('--jh', jh + 'px');
      // tinggi kartu = dari bagian putih jendela soal sampai bar rumus (koordinat panggung 70 s.d. 270)
      const atasPanggung = parseFloat(stage.style.top) || 0;
      let kAtas = atasPanggung + 70 * skala, kTinggi = 200 * skala;
      const th = Math.round(judul * 1.4);          // baris petunjuk Hapus di bawah tombol
      pad.style.setProperty('--th', th + 'px');
      const isi = t => Math.floor((t - 8 - jh - th - 6 * celah) / 4);
      bh = Math.min(isi(kTinggi), Math.round(bw * 0.95), 145);
      if (bh < 52) {          // layar pendek: kartu boleh lebih tinggi dari jendela, tetap di tengah jendela
        const tengah = kAtas + kTinggi / 2;
        kTinggi = Math.min(h - 22, kTinggi + (52 - bh) * 4);
        bh = Math.min(isi(kTinggi), Math.round(bw * 0.95), 145);
        kAtas = Math.max(8, Math.min(h - 14 - kTinggi, tengah - kTinggi / 2));
      }
      const tinggiNyata = 8 + jh + th + 6 * celah + 4 * bh;
      kAtas += (kTinggi - tinggiNyata) / 2;      // bila tombol sudah maksimal, kartu ditengahkan pada jendela
      pad.style.setProperty('--atasKartu', Math.max(8, Math.round(kAtas - y)) + 'px');
    } else {
      // layar tegak yang pendek (mis. iPhone dengan bilah Safari): papan angka 4 kolom x 3 baris agar tombol tetap besar
      const empat = innerHeight < 800; pad.classList.toggle('empatKolom', empat);
      const kol = empat ? 4 : 3;
      bw = Math.floor((Math.min(w - 24, 520) - (kol - 1) * celah) / kol);
      bh = Math.min(76, Math.max(46, Math.round(bw * (empat ? 0.62 : 0.55))));
    }
    pad.style.setProperty('--bw', bw + 'px');
    pad.style.setProperty('--bh', bh + 'px');
    pad.style.setProperty('--celah', celah + 'px');
    pad.style.setProperty('--huruf', Math.round(Math.min(bw * 0.42, bh * 0.5, 54)) + 'px');
    tinggiAwal = bh;
    pasPad();
  };
  // tegak: tombol memendek bila teks soal panjang dan ruang tidak cukup (tetap minimal 44 px)
  let tinggiAwal = 0;
  function pasPad() {
    if (modeLayar !== 'tegak' || !tinggiAwal) return;
    requestAnimationFrame(() => {
      let t = tinggiAwal; pad.style.setProperty('--bh', t + 'px');
      while (pad.scrollHeight > pad.clientHeight + 1 && t > 44) { t -= 2; pad.style.setProperty('--bh', t + 'px'); }
      const p = soalLuar.querySelector('p'); p.style.fontSize = '';
      let f = 16; while (pad.scrollHeight > pad.clientHeight + 1 && f > 13) { f -= 0.5; p.style.fontSize = f + 'px'; }
      while (pad.scrollHeight > pad.clientHeight + 1 && t > 40) { t -= 2; pad.style.setProperty('--bh', t + 'px'); }   // layar sangat pendek
    });
  }
  /* Pemandangan taman di luar panggung (pengganti latar buram).
     Garis rumput dan warna langit disamakan dengan tepi gambar panggung,
     jadi panggung terlihat menyambung dengan taman di sekitarnya. */
  const taman = document.getElementById('taman');
  const AWAN = [[4, .10, 1], [20, .26, .7], [80, .07, .85], [93, .22, 1.1], [62, .03, .6]];
  const SEMAK = [2, 12, 86, 96];
  const BUNGA = [[3, .06, '#ff8fb1'], [9, .16, '#ffd54a'], [15, .09, '#ffffff'], [6, .27, '#c59bff'],
                 [84, .08, '#ffd54a'], [90, .19, '#ff8fb1'], [97, .11, '#ffffff'], [88, .30, '#c59bff']];
  const svgAwan = '<svg viewBox="0 0 120 50"><g fill="#fff"><ellipse cx="38" cy="32" rx="30" ry="16"/><ellipse cx="66" cy="22" rx="28" ry="20"/><ellipse cx="90" cy="33" rx="24" ry="14"/><rect x="14" y="32" width="96" height="16" rx="8"/></g></svg>';
  const svgSemak = '<svg viewBox="0 0 140 70"><g fill="#3e9a3a"><circle cx="35" cy="45" r="28"/><circle cx="72" cy="34" r="34"/><circle cx="108" cy="46" r="26"/></g><g fill="#56b44b"><circle cx="40" cy="44" r="18"/><circle cx="74" cy="32" r="22"/><circle cx="104" cy="46" r="15"/></g></svg>';
  const svgBunga = w => `<svg viewBox="0 0 30 40"><rect x="14" y="16" width="2.5" height="24" fill="#3e9a3a"/><g fill="${w}"><circle cx="15" cy="7" r="6"/><circle cx="23" cy="13" r="6"/><circle cx="15" cy="19" r="6"/><circle cx="7" cy="13" r="6"/></g><circle cx="15" cy="13" r="4" fill="#f5a623"/></svg>`;
  const buat = (kelas, html) => { const d = document.createElement('div'); d.className = kelas; d.innerHTML = html; taman.appendChild(d); return d; };
  const awan = AWAN.map(([x, , s], i) => { const d = buat('awan', svgAwan); d.style.left = x + '%'; d.style.setProperty('--s', s); d.style.animationDelay = (-i * 9) + 's'; return d; });
  const semak = SEMAK.map(x => { const d = buat('semak', svgSemak); d.style.left = x + '%'; return d; });
  const bunga = BUNGA.map(([x, , w]) => { const d = buat('bunga', svgBunga(w)); d.style.left = x + '%'; return d; });
  function aturTaman() {
    const H = innerHeight, sk = skala, atas = parseFloat(stage.style.top) || 0, tinggi = 360 * sk;
    const g = atas + tinggi * 0.517;                 // garis rumput pada gambar panggung
    const p = v => Math.round(v) + 'px';
    taman.style.background = `linear-gradient(180deg, #74c9f0 0, #80d1f5 ${p(atas)}, #aae2fa ${p(g - 1)},
      #3f9d39 ${p(g)}, #4aad43 ${p(g + tinggi * .02)}, #4aad43 ${p(atas + tinggi * .65)}, #7bc55a ${p(atas + tinggi * .65)},
      #7bc55a ${p(atas + tinggi * .717)}, #6abf4a ${p(atas + tinggi * .717)}, #6abf4a ${p(atas + tinggi * .883)},
      #5db23f ${p(atas + tinggi * .883)}, #5db23f 100%)`;
    taman.style.setProperty('--jalan', p(atas + tinggi * 670 / 720)); taman.style.setProperty('--k', (tinggi / 720).toFixed(4));   // jalan raya latar menu
    const u = Math.max(0.6, Math.min(1.4, tinggi / 600));     // ukuran hiasan ikut tinggi panggung
    awan.forEach((d, i) => { const lb = 120 * u * AWAN[i][2]; d.style.top = p(Math.max(6, g * AWAN[i][1] + 4)); d.style.width = p(lb);
      d.style.left = p(Math.max(4, Math.min(innerWidth * AWAN[i][0] / 100, innerWidth - lb - 34))); });
    semak.forEach(d => { d.style.width = p(150 * u); d.style.top = p(g + 8 * u); });
    bunga.forEach((d, i) => { d.style.width = p(22 * u); d.style.top = p(g + (H - g) * BUNGA[i][1] + 6); });
  }
  aturPadLuar();
})();

/* Layar tegak: panel "Cara Bermain" ditampilkan selebar layar (di luar panggung) agar tidak terpotong */
(function () {
  const m = document.getElementById('panelMulai');
  if (!m || !window.tampilCaraMulai) return;
  const stage = document.getElementById('stage'), wrap = document.getElementById('wrap');
  const tampilAsli = window.tampilCaraMulai;
  const tempatkan = () => {
    const tegak = innerHeight > innerWidth * 1.05;
    m.classList.toggle('luarPanggung', tegak);
    const tujuan = tegak ? wrap : stage;
    if (m.parentElement !== tujuan) tujuan.appendChild(m);
  };
  window.tampilCaraMulai = function () { tempatkan(); return tampilAsli.apply(this, arguments); };
  addEventListener('resize', () => { if (!m.classList.contains('hidden')) tempatkan(); });
})();

/* HP tegak, layar menu & hasil: tombol besar di bawah panggung (tombol di panggung terlalu kecil untuk jari) */
(function () {
  const wrap = document.getElementById('wrap'), stage = document.getElementById('stage');
  const bar = document.createElement('div'); bar.id = 'tombolBawah'; wrap.appendChild(bar);
  const DAFTAR = [
    { id: 'mulai', teks: 'Mulai', kelas: 'hijau', ada: () => S.tombolMulai.terlihat, tekan: () => S.tombolMulai.el.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })) },
    { id: 'lanjut', teks: 'Lanjut', kelas: 'hijau', ada: () => S.tombollanjut.terlihat, tekan: () => S.tombollanjut.el.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })) },
    { id: 'ulangi', teks: 'Ulangi', kelas: 'oranye', ada: () => S.tombolulangi.terlihat, tekan: () => S.tombolulangi.el.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })) },
    { id: 'sertifikat', teks: '🎖️ Sertifikat', kelas: 'kuning kecil', ada: () => !!document.getElementById('btnSertifikat'), tekan: () => document.getElementById('btnSertifikat').click() },
  ];
  const tombol = {};
  for (const d of DAFTAR) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'tb ' + d.kelas; b.textContent = d.teks;
    b.addEventListener('pointerdown', e => { e.stopPropagation(); });
    b.addEventListener('click', e => { e.stopPropagation(); if (d.ada()) { b.classList.add('tekan'); setTimeout(() => b.classList.remove('tekan'), 140); d.tekan(); } });
    bar.appendChild(b); tombol[d.id] = b;
  }
  for (const n of ['tombolMulai', 'tombollanjut', 'tombolulangi']) S[n].el.classList.add('tbAksi');
  let terakhir = '';
  function sinkron() {
    const aktif = modeLayar === 'tegakBiasa' && !(typeof panelBuka !== 'undefined' && panelBuka);   // sembunyi saat panel (Taman Besar, menu) terbuka
    const tampil = aktif ? DAFTAR.filter(d => d.ada()).map(d => d.id) : [];
    for (const d of DAFTAR) tombol[d.id].hidden = !tampil.includes(d.id);
    document.body.classList.toggle('adaTombolBawah', tampil.length > 0);
    const kunci = tampil.join() + innerWidth + 'x' + innerHeight;
    if (kunci !== terakhir && tampil.length) {
      terakhir = kunci;
      const atas = (parseFloat(stage.style.top) || 0) + 360 * skala;
      Object.assign(bar.style, { top: (atas + 18) + 'px', left: '0px', width: innerWidth + 'px' });
      bar.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 300, easing: 'ease-out' });
    }
  }
  setInterval(sinkron, 200); addEventListener('resize', () => { terakhir = ''; sinkron(); });
})();
