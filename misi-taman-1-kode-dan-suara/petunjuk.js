/* Tombol "Petunjuk" di layar tanya nama sudah dihapus (v90): cara bermain cukup ditampilkan sekali setelah tombol Mulai. */

/* Cara Bermain 3 halaman yang tampil setelah tombol Mulai. Tombol "Mulai bermain!" menutupnya. */
(function () {
  const stage = document.getElementById('stage');
  const m = document.createElement('div');
  m.id = 'panelMulai';
  m.className = 'hidden';
  const IKON = {"buku": "<svg viewBox=\"0 0 24 24\"><path d=\"M2 5h9v14H2z\" fill=\"#4a90d9\"/><path d=\"M13 5h9v14h-9z\" fill=\"#7fb3ea\"/></svg>", "grid": "<svg viewBox=\"0 0 24 24\"><rect x=\"2\" y=\"2\" width=\"9\" height=\"9\" rx=\"2\" fill=\"#4a90d9\"/><rect x=\"13\" y=\"2\" width=\"9\" height=\"9\" rx=\"2\" fill=\"#4a90d9\"/><rect x=\"2\" y=\"13\" width=\"9\" height=\"9\" rx=\"2\" fill=\"#4a90d9\"/><rect x=\"13\" y=\"13\" width=\"9\" height=\"9\" rx=\"2\" fill=\"#4a90d9\"/></svg>", "angka": "<svg viewBox=\"0 0 24 24\"><rect x=\"1\" y=\"6\" width=\"22\" height=\"12\" rx=\"3\" fill=\"#2f6fd0\"/><text x=\"12\" y=\"16\" font-size=\"9\" fill=\"#fff\" text-anchor=\"middle\" font-weight=\"700\">10</text></svg>", "ok": "<svg viewBox=\"0 0 24 24\"><rect x=\"1\" y=\"7\" width=\"22\" height=\"10\" rx=\"5\" fill=\"#f2c14e\"/><text x=\"12\" y=\"15\" font-size=\"8\" text-anchor=\"middle\" font-weight=\"700\" fill=\"#333\">OK</text></svg>", "centang": "<svg viewBox=\"0 0 24 24\"><circle cx=\"12\" cy=\"12\" r=\"10\" fill=\"#4caf50\"/><path d=\"M7 12.5l3 3 7-7\" stroke=\"#fff\" stroke-width=\"2.6\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg>", "kotak": "<svg viewBox=\"0 0 24 24\"><rect x=\"2\" y=\"2\" width=\"20\" height=\"20\" rx=\"4\" fill=\"#fff3c4\" stroke=\"#e0a800\"/><path d=\"M6 8h12M6 12h12M6 16h8\" stroke=\"#e0a800\" stroke-width=\"1.6\"/></svg>", "grafik": "<svg viewBox=\"0 0 24 24\"><rect x=\"3\" y=\"12\" width=\"4\" height=\"9\" fill=\"#4a90d9\"/><rect x=\"10\" y=\"7\" width=\"4\" height=\"14\" fill=\"#f0a04b\"/><rect x=\"17\" y=\"3\" width=\"4\" height=\"18\" fill=\"#e8825a\"/></svg>", "bintang": "<svg viewBox=\"0 0 24 24\"><path d=\"M12 2l3 7 7 .6-5.5 4.7 1.8 7.2L12 17.8 5.7 21.5l1.8-7.2L2 9.6 9 9z\" fill=\"#f2c14e\"/></svg>", "menu": "<svg viewBox=\"0 0 24 24\"><rect x=\"2\" y=\"2\" width=\"20\" height=\"20\" rx=\"4\" fill=\"#2a6a73\"/><path d=\"M6 8h12M6 12h12M6 16h12\" stroke=\"#fff\" stroke-width=\"2\"/></svg>", "lencana": "<svg viewBox=\"0 0 24 24\"><circle cx=\"12\" cy=\"9\" r=\"6\" fill=\"#f2c14e\"/><path d=\"M8 14l-2 8 6-3 6 3-2-8\" fill=\"#e8825a\"/></svg>", "sertifikat": "<svg viewBox=\"0 0 24 24\"><rect x=\"2\" y=\"4\" width=\"20\" height=\"16\" rx=\"2\" fill=\"#fff\" stroke=\"#4a90d9\" stroke-width=\"1.5\"/><path d=\"M6 9h12M6 13h8\" stroke=\"#4a90d9\" stroke-width=\"1.6\"/></svg>", "latihan": "<svg viewBox=\"0 0 24 24\"><rect x=\"2\" y=\"2\" width=\"20\" height=\"20\" rx=\"5\" fill=\"#f0a04b\"/><path d=\"M12 6l1.8 3.7 4 .6-2.9 2.8.7 4L12 15l-3.6 1.9.7-4-2.9-2.8 4-.6z\" fill=\"#fff\"/></svg>"};
  const halaman = [
    { judul: 'Cara Menjawab', sub: '1/3', item: [
      ['buku', 'Baca soal dan lihat gambar bangunnya. Tekan tombol <b>speaker</b> kalau ingin Kelinci membacakan soal.'],
      ['grid', 'Gunakan <b>rumus</b> di bawah gambar untuk menghitung luas.'],
      ['angka', 'Sentuh <b>angka</b> untuk menulis jawaban. Salah ketik? Tekan <b>Hapus</b>.'],
      ['ok', 'Tekan <b>OK</b> untuk mengirim jawaban.'] ] },
    { judul: 'Setelah Menjawab', sub: '2/3', item: [
      ['centang', '<b>Benar</b>: skor bertambah 20 dan satu bagian taman terbangun.'],
      ['kotak', '<b>Belum tepat</b>: Kelinci menunjukkan cara menghitungnya. Perhatikan, ya!'],
      ['grafik', 'Setelah 5 soal, nilaimu menentukan level: <b>Mudah</b> (di bawah 70), <b>Sedang</b> (70–84), <b>Sulit</b> (85 ke atas).'],
      ['bintang', 'Tekan <b>Lanjut</b> untuk 5 soal latihan sesuai levelmu, atau <b>Ulangi</b> untuk mulai dari awal.'] ] },
    { judul: 'Fitur Lainnya', sub: '3/3', item: [
      ['menu', 'Tombol <b>menu</b> di pojok kanan atas: Taman Besar, Lencana, dan Lemari Kelinci.'],
      ['lencana', 'Kumpulkan <b>lencana</b> untuk membuka aksesori Kelinci.'],
      ['sertifikat', 'Unduh <b>sertifikat</b> bernama kamu di layar Hasil.'] ] },
  ];
  let aktif = 0, selesai = null;
  const kartu = document.createElement('div');
  kartu.className = 'kartu';
  m.appendChild(kartu);
  function gambar() {
    const h = halaman[aktif], terakhir = aktif === halaman.length - 1;
    kartu.innerHTML = `
      <div class="pill">Cara Bermain</div>
      <p class="sub">${h.sub} · ${h.judul}</p>
      ${aktif === 0 ? '<p class="doa">Sebelum belajar, yuk berdoa: <i>Rabbi zidnī ‘ilmā</i> (Ya Allah, tambahkanlah ilmuku)</p>' : ''}
      <ol>${h.item.map(([ik, tx], i) => `<li><span class="no">${i + 1}</span><span class="ik">${IKON[ik] || ""}</span><span class="tx">${tx}</span></li>`).join('')}</ol>
      <div class="titik">${halaman.map((_, i) => `<i class="${i === aktif ? 'on' : ''}"></i>`).join('')}</div>
      <div class="nav">
        <button type="button" class="kembali" data-a="kembali" style="visibility:${aktif === 0 ? 'hidden' : 'visible'}">‹ Kembali</button>
        ${terakhir
          ? '<button type="button" class="lanjut utama" data-a="mulai">Mulai bermain!</button>'
          : '<button type="button" class="lanjut" data-a="lanjut">Lanjut ›</button>'}
      </div>`;
  }
  kartu.addEventListener('click', e => {
    e.stopPropagation();
    const b = e.target.closest('button'); if (!b || b.disabled) return;
    const a = b.dataset.a;
    if (a === 'kembali') { aktif = Math.max(0, aktif - 1); gambar(); }
    if (a === 'lanjut') { aktif = Math.min(halaman.length - 1, aktif + 1); gambar(); }
    if (a === 'mulai' && selesai) { const f = selesai; selesai = null; f(); }
  });
  stage.appendChild(m);
  window.tampilCaraMulai = () => { aktif = 0; gambar(); m.classList.remove('hidden'); };
  window.sembunyiCaraMulai = () => { m.classList.add('hidden'); return Promise.resolve(); };
  window.tungguCaraMulai = () => new Promise(r => { selesai = r; });
})();
