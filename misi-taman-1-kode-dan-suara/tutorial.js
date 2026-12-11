/*
 * Tutorial interaktif: muncul sekali untuk setiap nama siswa, pada soal pertama misi utama.
 * Menyorot bagian layar satu per satu dengan tangan penunjuk. Bisa dilewati.
 */
'use strict';
const GESER_JAWAB = 80;   // sama dengan translate .geserJawab di style.css

async function tutorialJikaPerlu() {
  const n = (V.nama || '').trim().toLowerCase();
  DB.tutor = DB.tutor || {};
  if (!n || DB.tutor[n]) return;
  await jalankanTutorial();
  DB.tutor[n] = true; simpanDB();
}

function batasGabung(daftar) {
  const b = daftar.map(s => s.batas());
  const l = Math.min(...b.map(x => x.l)), t = Math.min(...b.map(x => x.t)), r = Math.max(...b.map(x => x.r)), bw = Math.max(...b.map(x => x.b));
  return [l, t, r - l, bw - t];
}

async function jalankanTutorial() {
  const ok = tombolAngka.find(t => t.namaKostum === 'ok');
  const angka = tombolAngka.filter(t => t !== ok);
  const langkah = [
    { r: [231, 81, 207, 149], t: 'Baca soalnya di sini. Tekan tombol speaker kalau ingin Kelinci membacakannya.' },
    { r: [43, 81, 175, 149], t: 'Lihat gambar bangun dan ukurannya.' },
    { r: [44, 236, 394, 34], t: 'Pakai rumus ini untuk menghitung luasnya.' },
    { r: batasGabung(angka), t: 'Sentuh angka untuk menulis jawabanmu. Salah ketik? Tekan Hapus.' },
    { r: ok ? batasGabung([ok]) : [430, 300, 40, 40], t: 'Terakhir, tekan OK untuk mengirim jawaban. Bismillah, selamat mencoba!' },
  ];
  // papan angka besar di luar panggung: sorot kotak jawaban di panggung dan beri tanda pada panel
  const luar = modeLayar === 'lebar' || modeLayar === 'tegak';
  if (luar) {
    const kj = batasGabung([S.kotakJawaban]); kj[0] += GESER_JAWAB;
    langkah[0].luar = modeLayar === 'tegak' ? '.soalLuar' : null;
    langkah[2].luar = modeLayar === 'tegak' ? '.rumusSlot' : null;
    langkah[3].r = kj; langkah[3].luar = '.kisiPad';
    langkah[3].t = (modeLayar === 'tegak' ? 'Sentuh angka di bawah' : 'Sentuh angka di sebelah kanan') + ' untuk menulis jawabanmu di kotak ini. Salah ketik? Tekan Hapus.';
    langkah[4].r = kj; langkah[4].luar = '.kisiPad .ok';
  }
  const tandaiLuar = sel => {
    document.querySelectorAll('#padLuar .sorotTutor').forEach(e => e.classList.remove('sorotTutor'));
    const e = sel && document.querySelector('#padLuar ' + sel); if (e) e.classList.add('sorotTutor');
  };
  K.katakan('Aku tunjukkan caranya dulu ya!'); aksi('lambai', 1800);
  await tunggu(1.4); K.katakan('');

  const g = gen;
  const lapis = document.createElement('div'); lapis.id = 'tutor';
  lapis.innerHTML = `<div class="sorotT"></div><div class="tanganT"><span class="riak"></span><span class="jari">👆</span></div>
    <div class="kartuT"><div class="atasT"><b class="noT"></b><button type="button" class="lewatT">Lewati</button></div><p></p><button type="button" class="lanjutT">Lanjut ›</button></div>`;
  stage.appendChild(lapis);
  const sorot = lapis.querySelector('.sorotT'), tangan = lapis.querySelector('.tanganT'), kartu = lapis.querySelector('.kartuT');
  animasi(lapis, [{ opacity: 0 }, { opacity: 1 }], { duration: 300 });

  let i = 0, selesai;
  const akhir = new Promise(r => { selesai = r; });
  const tampil = () => {
    const { r: [x, y, w, h], t } = langkah[i], pad = 5;
    Object.assign(sorot.style, { left: (x - pad) + 'px', top: (y - pad) + 'px', width: (w + pad * 2) + 'px', height: (h + pad * 2) + 'px' });
    kartu.querySelector('.noT').textContent = `${i + 1}/${langkah.length}`;
    kartu.querySelector('p').textContent = t;
    kartu.querySelector('.lanjutT').textContent = i === langkah.length - 1 ? 'Mulai!' : 'Lanjut ›';
    const cx = x + w / 2, kw = 200, bawah = y + h / 2 < 180;
    kartu.style.left = Math.max(6, Math.min(474 - kw, cx - kw / 2)) + 'px';
    kartu.style.top = bawah ? (y + h + 14) + 'px' : '';
    kartu.style.bottom = bawah ? '' : (360 - y + 14) + 'px';
    tangan.style.left = (cx - 6) + 'px'; tangan.style.top = (y + h / 2 - 4) + 'px';
    tandaiLuar(langkah[i].luar);
    animasi(kartu, [{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 260 });
    mainkan('stage.pop', 0.5);
  };
  const maju = () => { if (g !== gen) return selesai(); i++; if (i >= langkah.length) selesai(); else tampil(); };
  lapis.addEventListener('pointerdown', e => { e.stopPropagation(); e.preventDefault(); });
  lapis.addEventListener('click', e => {
    e.stopPropagation();
    if (e.target.closest('.lewatT')) { mainkan('tombolMulai.klik'); return selesai(); }
    mainkan('tombolMulai.klik'); maju();
  });
  tampil();
  await akhir;
  tandaiLuar(null);
  await animasi(lapis, [{ opacity: 1 }, { opacity: 0 }], { duration: 220 });
  lapis.remove();
  if (g !== gen) throw new Batal();
}
