/*
 * Maskot kelinci "Misi Membangun Taman".
 * Digambar per bagian (telinga, mata, alis, mulut, tangan, kaki) agar bisa dianimasikan.
 */
/* Aksesori kelinci (terbuka dari lencana). Ditampilkan lewat atribut data-aks pada <svg class="maskot">. */
window.AKSESORI_SVG = (() => {
  const O = '#55463e', g = `stroke="${O}" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"`;
  const bunga = (x, y, w) => `<g transform="translate(${x} ${y})"><g fill="${w}">${[0, 72, 144, 216, 288].map(a => `<circle cx="${(Math.cos(a * Math.PI / 180) * 2.6).toFixed(2)}" cy="${(Math.sin(a * Math.PI / 180) * 2.6).toFixed(2)}" r="2.3"/>`).join('')}</g><circle r="1.6" fill="#ffd54a"/></g>`;
  return `
  <g class="aks aks-selendang"><path d="M37.5 99Q60 109 82.5 99L84 106.5Q60 116 36 106.5Z" fill="#43a047" ${g}/><path d="M69 106.5L73.5 124L65.5 123L63.5 108Z" fill="#43a047" ${g}/><path d="M38.5 104.6Q60 113.6 81.6 104.6" stroke="#d4a017" stroke-width="1.4" fill="none"/></g>
  <g class="aks aks-kacamata" fill="rgba(190,225,255,.28)" stroke="#2f3a4a" stroke-width="2.2"><circle cx="48" cy="78" r="8.6"/><circle cx="72" cy="78" r="8.6"/><path d="M56.6 77Q60 74.4 63.4 77M39.4 76.5L31 73.5M80.6 76.5L89 73.5" fill="none" stroke-linecap="round"/></g>
  <g class="aks aks-sorban"><path d="M39.5 60.5Q38.5 41 60 40Q81.5 41 80.5 60.5Q60 64 39.5 60.5Z" fill="#2e7d32" ${g}/><path d="M42 51.5Q60 45.5 78 51.5M40.8 56.8Q60 51.8 79.2 56.8" stroke="#1b5e20" stroke-width="1.4" fill="none"/><circle cx="73" cy="47.5" r="3.4" fill="#388e3c" ${g}/></g>
  <g class="aks aks-peciputih"><path d="M44 57.5L45.4 46.5Q60 42.6 74.6 46.5L76 57.5Q60 60 44 57.5Z" fill="#f7f5ee" ${g}/><path d="M45 54.2Q60 56.8 75 54.2" stroke="#2f9e8f" stroke-width="1.6" fill="none"/><path d="M50 50.4h3M56 49.6h3M62 49.6h3M68 50.4h3" stroke="#d4a017" stroke-width="1.2"/></g>
  <g class="aks aks-peci"><path d="M44 57.5L45.4 46.5Q60 42.6 74.6 46.5L76 57.5Q60 60 44 57.5Z" fill="#2b2b2b" ${g}/><path d="M45 54.2Q60 56.8 75 54.2" stroke="#d4a017" stroke-width="1.6" fill="none"/><path d="M47 48.6Q60 46 73 48.6" stroke="#4a4a4a" stroke-width="1" fill="none"/></g>
  <g class="aks aks-helm"><path d="M43.5 56Q43 37 60 37Q77 37 76.5 56Z" fill="#ffca28" ${g}/><path d="M60 37.6V55" stroke="#f9a825" stroke-width="4"/><rect x="38.5" y="53" width="43" height="5.6" rx="2.8" fill="#ffb300" ${g}/></g>
`;
})();

window.MASKOT_SVG = (() => {
  const O = '#55463e', BADAN = '#eef3f4', BAYANG = '#d3dfe2', PERUT = '#ffffff', PINK = '#f6a5b5', HIDUNG = '#ef7f98', MATA = '#3a2d28';
  const garis = `stroke="${O}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"`;
  const mata = cx => `<g class="mata"><g class="lirik"><ellipse cx="${cx}" cy="78" rx="4.6" ry="5.8" fill="${MATA}"/><circle cx="${cx + 1.6}" cy="75.6" r="1.8" fill="#fff"/><circle cx="${cx - 1.2}" cy="80.6" r=".9" fill="#fff"/></g></g>`;
  return `<svg class="maskot" viewBox="0 0 120 170" data-pose="berdiri" data-ekspresi="normal">
<g class="rig">
  <circle class="ekor" cx="87" cy="136" r="9" fill="#fff" ${garis}/>
  <g class="kakiKiri"><ellipse cx="45" cy="158.5" rx="13" ry="7.5" fill="${BADAN}" ${garis}/><ellipse cx="44" cy="159.5" rx="6" ry="3" fill="${PINK}" opacity=".55"/></g>
  <g class="kakiKanan"><ellipse cx="75" cy="158.5" rx="13" ry="7.5" fill="${BADAN}" ${garis}/><ellipse cx="76" cy="159.5" rx="6" ry="3" fill="${PINK}" opacity=".55"/></g>
  <path class="badan" d="M60 100C38 100 32 122 34 140C36 156 48 160 60 160C72 160 84 156 86 140C88 122 82 100 60 100Z" fill="${BADAN}" ${garis}/>
  <path d="M38 132C38 148 47 156 60 156" fill="none" stroke="${BAYANG}" stroke-width="3" stroke-linecap="round" opacity=".8"/>
  <ellipse cx="60" cy="138" rx="15" ry="17" fill="${PERUT}"/>
  <g class="kepala">
    <g class="telingaPoseKiri"><g class="telinga">
      <path d="M47 58C38 44 34 22 38 10C42 2 50 4 52 14C55 28 56 44 55 56Z" fill="${BADAN}" ${garis}/>
      <path d="M47.5 51C43 40 41 25 42.6 16C44 11 47.6 11.6 48.6 17C50.6 28 51.6 39 51 49Z" fill="${PINK}"/>
    </g></g>
    <g class="telingaPoseKanan"><g class="telinga">
      <path d="M73 58C82 44 86 22 82 10C78 2 70 4 68 14C65 28 64 44 65 56Z" fill="${BADAN}" ${garis}/>
      <path d="M72.5 51C77 40 79 25 77.4 16C76 11 72.4 11.6 71.4 17C69.4 28 68.4 39 69 49Z" fill="${PINK}"/>
    </g></g>
    <ellipse cx="60" cy="78" rx="31" ry="26" fill="${BADAN}" ${garis}/>
    <path d="M33 84C35 96 46 103 60 103" fill="none" stroke="${BAYANG}" stroke-width="3" stroke-linecap="round" opacity=".7"/>
    <ellipse class="pipi" cx="41.5" cy="88" rx="6" ry="3.6" fill="${PINK}"/>
    <ellipse class="pipi" cx="78.5" cy="88" rx="6" ry="3.6" fill="${PINK}"/>
    <g class="mataBuka">${mata(48)}${mata(72)}</g>
    <g class="mataSenyum" fill="none" stroke="${MATA}" stroke-width="2.6" stroke-linecap="round"><path d="M43 80Q48 73 53 80"/><path d="M67 80Q72 73 77 80"/></g>
    <g class="alisKiri"><path d="M44 67.5Q48 65 52 67" fill="none" stroke="${MATA}" stroke-width="1.8" stroke-linecap="round"/></g>
    <g class="alisKanan"><path d="M68 67Q72 65 76 67.5" fill="none" stroke="${MATA}" stroke-width="1.8" stroke-linecap="round"/></g>
    <g stroke="#bfb1a8" stroke-width="1.1" stroke-linecap="round"><path d="M40 89.5L29.5 87.5M40 92.5L30.5 94.5M80 89.5L90.5 87.5M80 92.5L89.5 94.5"/></g>
    <path d="M56.8 85.6Q60 83.6 63.2 85.6Q62.2 88.8 60 89.2Q57.8 88.8 56.8 85.6Z" fill="${HIDUNG}"/>
    <path class="mulutSenyum" d="M54 91.5Q57 95 60 91.5Q63 95 66 91.5" fill="none" stroke="${O}" stroke-width="1.8" stroke-linecap="round"/>
    <g class="mulutBuka"><path d="M53.5 91Q60 92 66.5 91Q65.5 100 60 100Q54.5 100 53.5 91Z" fill="#8c3b47" stroke="${O}" stroke-width="1.6" stroke-linejoin="round"/><path d="M56.6 97.4Q60 94.6 63.4 97.4Q62 99.4 60 99.4Q58 99.4 56.6 97.4Z" fill="#f47e95"/></g>
    <ellipse class="mulutO" cx="60" cy="94.4" rx="2.6" ry="3.2" fill="#8c3b47" stroke="${O}" stroke-width="1.4"/>
    <path class="mulutSedih" d="M54.5 97Q60 91.6 65.5 97" fill="none" stroke="${O}" stroke-width="1.8" stroke-linecap="round"/>
    <path class="airmata" d="M44 85Q41.2 89.4 44 91Q46.8 89.4 44 85Z" fill="#7fc8f0" stroke="#4fa3d1" stroke-width=".6"/>
    ${window.AKSESORI_SVG}
  </g>
  <g class="tanganKiri"><path d="M40 108C33 114 31 126 34 134C36 139 43 138 43 132C44 124 45 116 44 110Z" fill="${BADAN}" ${garis}/></g>
  <g class="tanganKanan"><path d="M80 108C87 114 89 126 86 134C84 139 77 138 77 132C76 124 75 116 76 110Z" fill="${BADAN}" ${garis}/></g>
</g>
</svg>`;
})();

/* Maskot tampak samping (menghadap kanan) untuk gerakan berlari. */
window.MASKOT_SAMPING_SVG = (() => {
  const O = '#55463e', BADAN = '#eef3f4', BAYANG = '#d3dfe2', PERUT = '#ffffff', PINK = '#f6a5b5', HIDUNG = '#ef7f98', MATA = '#3a2d28';
  const garis = `stroke="${O}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"`;
  const kakiBelakang = (warna, dx, dy) => `<g transform="translate(${dx} ${dy})"><ellipse cx="51" cy="160" rx="15" ry="5.2" fill="${warna}" ${garis}/><ellipse cx="40" cy="140" rx="15" ry="13" fill="${warna}" ${garis}/></g>`;
  const kakiDepan = (warna, dx) => `<path transform="translate(${dx} 0)" d="M72 130C70 141 71 151 74 158C76 162.5 84.5 162 84 157.5C82 150 81 141 82.5 131Z" fill="${warna}" ${garis}/>`;
  return `<svg class="maskotSamping" viewBox="0 0 120 170" data-pose="lari2">
<ellipse class="bayangS" cx="58" cy="164" rx="32" ry="4.6" fill="#1d3b2f" opacity=".16"/>
<g class="rigS">
  <g class="kakiBelakangJauh">${kakiBelakang(BAYANG, 7, -3)}</g>
  <g class="kakiDepanJauh">${kakiDepan(BAYANG, -6)}</g>
  <circle class="ekorS" cx="25" cy="123" r="8.5" fill="#fff" ${garis}/>
  <ellipse cx="56" cy="132" rx="30" ry="21" fill="${BADAN}" ${garis}/>
  <path d="M34 140C42 151 58 154 74 149" fill="none" stroke="${BAYANG}" stroke-width="3" stroke-linecap="round"/>
  <ellipse cx="60" cy="139" rx="15" ry="6.5" fill="${PERUT}"/>
  <g class="kakiBelakangDekat">${kakiBelakang(BADAN, 0, 0)}</g>
  <g class="kepalaS">
    <g class="telingaS">
      <path d="M80 96C70 84 60 70 56 60C53 53 58 49 63 53C70 60 80 76 86 92Z" fill="${BAYANG}" ${garis}/>
      <path d="M84 95C76 82 68 66 66 56C64 48 70 46 74 51C80 60 88 78 90 92Z" fill="${BADAN}" ${garis}/>
      <path d="M84.5 88C79 78 73.5 66 71.5 58.5C70.6 54 73.4 53.4 75 56C79 63 84.6 75.5 87.4 86Z" fill="${PINK}"/>
    </g>
    <ellipse cx="91" cy="108" rx="20" ry="16" fill="${BADAN}" ${garis}/>
    <path d="M74 115C79 122 88 125 97 123" fill="none" stroke="${BAYANG}" stroke-width="2.6" stroke-linecap="round" opacity=".8"/>
    <ellipse cx="99.5" cy="114.5" rx="4.6" ry="2.8" fill="${PINK}" opacity=".6"/>
    <g class="mata"><ellipse cx="97.5" cy="103" rx="3.4" ry="4.4" fill="${MATA}"/><circle cx="98.8" cy="101.2" r="1.4" fill="#fff"/></g>
    <path d="M93 96.5Q96.5 94.6 100 96" fill="none" stroke="${MATA}" stroke-width="1.6" stroke-linecap="round"/>
    <ellipse cx="109.6" cy="108.4" rx="2.3" ry="1.9" fill="${HIDUNG}"/>
    <path d="M108.6 111.4Q107.4 115 103.6 114.2" fill="none" stroke="${O}" stroke-width="1.5" stroke-linecap="round"/>
    <g stroke="#bfb1a8" stroke-width="1" stroke-linecap="round"><path d="M106 110.5L116.5 108.5M106 112.5L116 115"/></g>
  </g>
  <g class="kakiDepanDekat">${kakiDepan(BADAN, 0)}</g>
</g>
</svg>`;
})();
