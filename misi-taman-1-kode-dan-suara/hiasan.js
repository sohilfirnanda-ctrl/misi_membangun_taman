/* v106: hiasan bernuansa Islami (bulan sabit, bintang, lentera, pohon kurma) di layar menu dan hasil,
   serta pita pola bintang delapan (khatam) di tepi bawah layar soal.
   Hanya gambar tambahan di belakang sprite; tidak mengubah soal, penilaian, atau alur permainan. */
(function () {
  const stage = document.getElementById('stage'), bg = document.getElementById('backdrop');
  const lentera = (x, tali, y = 0, sk = 1) => `<g class="lentera" transform="translate(${x} ${y}) scale(${sk})">
    <path d="M0 0V${tali}" stroke="#8a6d3b" stroke-width="1"/>
    <g transform="translate(0 ${tali})">
      <path d="M-3 0H3L4 3H-4Z" fill="#d4a017"/>
      <path d="M-7 3H7Q9 11 6 19H-6Q-9 11 -7 3Z" fill="#2f9e8f" stroke="#1f6f64" stroke-width=".8"/>
      <path d="M-3.5 5.5H3.5Q5 11 3 16.5H-3Q-5 11 -3.5 5.5Z" fill="#ffe082"/>
      <path d="M0 5.5V16.5M-4.4 11H4.4" stroke="#d4a017" stroke-width=".7"/>
      <path d="M-6 19H6L3 23H-3Z" fill="#d4a017"/><circle cx="0" cy="25" r="1.4" fill="#d4a017"/>
    </g></g>`;
  const kurma = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">
    <path d="M0 0Q-2 -20 1 -42" stroke="#8d6e4a" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M-1.5 -8H2.5M-1.5 -16H2.5M-1 -24H3M-.5 -32H3.5" stroke="#6d5236" stroke-width="1"/>
    <g fill="#3f9e4a" stroke="#2e7d32" stroke-width=".8">
      <path d="M1 -42Q-14 -50 -26 -38Q-12 -43 1 -40Z"/><path d="M1 -42Q16 -50 28 -38Q14 -43 1 -40Z"/>
      <path d="M1 -42Q-8 -58 -22 -56Q-8 -52 0 -41Z"/><path d="M1 -42Q10 -58 24 -56Q10 -52 2 -41Z"/>
      <path d="M1 -42Q0 -60 6 -64Q4 -54 2 -41Z"/>
    </g>
    <g fill="#8d4f2a"><circle cx="-2" cy="-39" r="2"/><circle cx="2" cy="-38" r="2"/><circle cx="0" cy="-36" r="2"/></g></g>`;
  const bintang = (x, y, r) => `<path transform="translate(${x} ${y})" d="M0 ${-r}L${r * .3} ${-r * .3}L${r} 0L${r * .3} ${r * .3}L0 ${r}L${-r * .3} ${r * .3}L${-r} 0L${-r * .3} ${-r * .3}Z" fill="#fff6c2"/>`;
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('id', 'hiasanIslami'); svg.setAttribute('viewBox', '0 0 480 360'); svg.setAttribute('aria-hidden', 'true');
  svg.innerHTML = `
    <g class="langit">
      <path d="M440 78a14 14 0 1 0 12 21a11.5 11.5 0 1 1 -12 -21Z" fill="#fff6c2" opacity=".95"/>
      ${bintang(462, 82, 3.6)}${bintang(468, 100, 2.4)}${bintang(424, 104, 2.2)}
    </g>
    <g class="gantung">
      <path d="M181 104Q240 128 299 104" fill="none" stroke="#8a6d3b" stroke-width="1"/>
      ${lentera(210, 3, 113, .8)}${lentera(240, 3, 116, .8)}${lentera(270, 3, 113, .8)}
    </g>
    <g class="polaSoal">${Array.from({ length: 21 }, (_, i) => `<g transform="translate(${i * 24} 351)"><rect x="-5" y="-5" width="10" height="10" fill="#ffffff"/><rect x="-5" y="-5" width="10" height="10" fill="#ffffff" transform="rotate(45)"/><circle r="2.4" fill="#d4a017"/></g>`).join('')}</g>
    <g class="pohon">${kurma(152, 214, .9)}${kurma(330, 206, .8)}</g>`;
  bg.insertAdjacentElement('afterend', svg);
})();
