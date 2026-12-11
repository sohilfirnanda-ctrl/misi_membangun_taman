/*
 * Sertifikat "Arsitek Taman Masjid Cilik" yang bisa diunduh sebagai gambar PNG.
 * Digambar dengan canvas tanpa gambar dari luar, jadi tetap jalan walau dibuka langsung dari file.
 */
'use strict';

function tampilTombolSertifikat(ulangi) {
  if (V.tahap === 'bebas') return;
  const b = document.createElement('button'); b.id = 'btnSertifikat'; b.type = 'button';
  b.innerHTML = '<svg viewBox="0 0 24 24"><path d="M8 14l-2 8 4-2 2 3 1.6-7z" fill="#e53950"/><path d="M16 14l2 8-4-2-2 3-1.6-7z" fill="#c62a40"/><circle cx="12" cy="9.5" r="7" fill="#ffd54a" stroke="#f9a825" stroke-width="1.2"/><path d="M12 5.6l1.2 2.5 2.7.3-2 1.9.5 2.7L12 11.7l-2.4 1.3.5-2.7-2-1.9 2.7-.3z" fill="#fff"/></svg><span>Sertifikat</span>';
  const bt = ulangi.batas();
  b.style.left = Math.min(bt.r + 6, 430) + 'px'; b.style.top = (bt.cy - 21) + 'px';
  stage.appendChild(b); elTaman.push(b);
  animasi(b, [{ transform: 'scale(0) rotate(-20deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 450, delay: 250, easing: PEGAS, fill: 'backwards' });
  b.addEventListener('pointerdown', e => e.stopPropagation());
  b.addEventListener('click', e => { e.stopPropagation(); mainkan('tombolMulai.klik'); bukaSertifikat(); });
}

function gambarKelinciSertifikat(aks) {
  let s = MASKOT_SVG.replace('<svg class="maskot"', '<svg xmlns="http://www.w3.org/2000/svg" width="240" height="340" class="maskot"');
  const gaya = `<style>.mataBuka,.mulutSenyum,.mulutO,.mulutSedih,.airmata,.aks{display:none}.pipi{opacity:.6}${aks ? `.aks-${aks}{display:inline}` : ''}</style>`;
  s = s.replace(/(<svg[^>]*>)/, '$1' + gaya);
  return new Promise(ok => {
    const im = new Image();
    im.onload = () => ok(im); im.onerror = () => ok(null);
    im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s);
  });
}

function bintang5(c, x, y, r, isi) {
  c.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
  c.closePath(); c.fillStyle = isi ? '#ffc93c' : '#e3e7e6'; c.fill();
  c.lineWidth = 3; c.strokeStyle = isi ? '#f2a516' : '#cfd6d4'; c.stroke();
}
function bungaPojok(c, x, y, s, warna) {
  c.fillStyle = warna;
  for (let i = 0; i < 5; i++) { const a = i * Math.PI * 2 / 5 - Math.PI / 2; c.beginPath(); c.arc(x + Math.cos(a) * s, y + Math.sin(a) * s, s * 0.85, 0, 7); c.fill(); }
  c.fillStyle = '#ffd54a'; c.beginPath(); c.arc(x, y, s * 0.7, 0, 7); c.fill();
}
function kotakBulat(c, x, y, w, h, r) { c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h); }

async function buatSertifikat(denganKelinci = true) {
  const W = 1600, H = 1131, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const c = cv.getContext('2d'), F = '"Poppins","Segoe UI",system-ui,sans-serif';
  const I = window.IDENTITAS || {};
  const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#fffaf0'); g.addColorStop(1, '#eef8f4');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.lineWidth = 22; c.strokeStyle = '#2f9e8f'; kotakBulat(c, 34, 34, W - 68, H - 68, 40); c.stroke();
  c.lineWidth = 5; c.strokeStyle = '#ffc93c'; kotakBulat(c, 66, 66, W - 132, H - 132, 28); c.stroke();
  [[96, 96, '#f48fb1'], [W - 96, 96, '#ce93d8'], [96, H - 96, '#4fc3f7'], [W - 96, H - 96, '#ff8a65']].forEach(([x, y, w]) => bungaPojok(c, x, y, 22, w));

  c.textAlign = 'center'; c.textBaseline = 'alphabetic';
  c.fillStyle = '#2f9e8f'; c.font = `900 104px ${F}`; c.fillText('SERTIFIKAT', W / 2, 220);
  c.fillStyle = '#f08a24'; c.font = `800 46px ${F}`; c.fillText('Arsitek Taman Masjid Cilik', W / 2, 290);
  c.fillStyle = '#5b6b67'; c.font = `600 32px ${F}`; c.fillText('diberikan kepada', W / 2, 380);
  c.fillStyle = '#8a6d00'; c.font = `900 112px ${F}`; c.fillText(V.nama || 'Siswa', W / 2, 500);
  c.strokeStyle = '#ffc93c'; c.lineWidth = 5; c.beginPath(); c.moveTo(W / 2 - 360, 530); c.lineTo(W / 2 + 360, 530); c.stroke();
  c.fillStyle = '#3d4f4b'; c.font = `600 34px ${F}`;
  c.fillText('telah menyelesaikan Misi Membangun Taman', W / 2, 600);
  c.fillText('dan belajar menghitung luas bangun datar.', W / 2, 648);

  const kotak = [['Nilai tes awal', String(V.nilai)], ['Level', V.level ? V.level[0].toUpperCase() + V.level.slice(1) : '–']];
  if (V.tahap === 'latihan') kotak.push(['Nilai latihan', String(V.nilai_level)]);
  kotak.push(['Bagian taman', `${petakTerkumpul(V.nama).size}/20`]);
  const kw = 250, gap = 30, x0 = W / 2 - (kotak.length * kw + (kotak.length - 1) * gap) / 2;
  kotak.forEach(([lbl, val], i) => {
    const x = x0 + i * (kw + gap);
    c.fillStyle = '#ffffff'; kotakBulat(c, x, 700, kw, 130, 22); c.fill();
    c.lineWidth = 4; c.strokeStyle = '#b8e0da'; c.stroke();
    c.fillStyle = '#5b6b67'; c.font = `700 26px ${F}`; c.fillText(lbl, x + kw / 2, 745);
    c.fillStyle = '#2f9e8f'; c.font = `900 52px ${F}`; c.fillText(val, x + kw / 2, 806);
  });
  const nb = Math.round((V.tahap === 'latihan' ? Math.max(V.nilai, V.nilai_level) : V.nilai) / 20);
  for (let i = 0; i < 5; i++) bintang5(c, W / 2 - 160 + i * 80, 900, 32, i < nb);

  c.fillStyle = '#2f9e8f'; c.font = `italic 700 26px ${F}`; c.fillText('Barakallahu fiik!', W / 2, 957);

  const tgl = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  c.textAlign = 'left'; c.fillStyle = '#5b6b67'; c.font = `600 26px ${F}`;
  c.fillText(tgl, 160, 990);
  const lencana = hitungLencana(V.nama).filter(l => l.dapat).length;
  c.fillText(`${lencana} lencana diraih`, 160, 1030);
  c.textAlign = 'right';
  c.fillText('Media Pembelajaran Misi Membangun Taman', W - 160, 990);
  if (I.nama) { c.font = `600 22px ${F}`; c.fillText(`Dibuat oleh ${I.nama}${I.kampus ? ' · ' + I.kampus : ''}`, W - 160, 1030); }

  if (denganKelinci) {
    const im = await gambarKelinciSertifikat(aksesoriDipakai(V.nama));
    if (im) { c.drawImage(im, 120, 330, 230, 326); c.drawImage(im, W - 350, 330, 230, 326); }
  }
  try { return cv.toDataURL('image/png'); }
  catch (e) { return denganKelinci ? buatSertifikat(false) : ''; }
}

async function bukaSertifikat() {
  bukaPanel('Sertifikat', '<p class="ket">Menyiapkan sertifikat…</p>');
  const url = await buatSertifikat();
  if (!url) { bukaPanel('Sertifikat', '<p class="ket">Maaf, sertifikat tidak bisa dibuat di perangkat ini.</p>'); return; }
  bukaPanel('Sertifikat', `<img class="pratinjauSert" src="${url}" alt="Sertifikat">
    <div class="baris"><button class="utama" id="unduhSert">Unduh sertifikat (PNG)</button></div>
    <p class="ket">Simpan atau cetak sertifikat ini untuk ditunjukkan kepada orang tua serta mualim dan mualimah.</p>`);
  document.getElementById('unduhSert').addEventListener('click', () => {
    mainkan('bintang.ting', 0.6);
    const a = document.createElement('a'); a.href = url;
    a.download = `sertifikat-${(V.nama || 'siswa').replace(/\s+/g, '-').toLowerCase()}.png`;
    document.body.appendChild(a); a.click(); a.remove();
  });
}
