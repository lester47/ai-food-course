// 原創向量插畫：南投走訪冒險地圖（無外部圖片、無版權疑慮）
const C = {
  sky1: '#cfeaf2', sky2: '#f3faf4', sun: '#f6c544', far: '#b9d8d0', far2: '#9cc7bb', snow: '#ffffff',
  mid: '#5fa36f', mid2: '#3f8a58', forest: '#1d4a36', tea: '#2e7d4f', tea2: '#4f9a5e', lake: '#3b8db5', lake2: '#6fb3d3',
  paddy: '#a9cf6a', paddy2: '#c4de86', path: '#f7efd6', red: '#d6493a', green: '#2e8b57', ink: '#1d3b2f', soil: '#d9c48f'
};

const STATIONS = [
  {x: 300, y: 560, n: 1, label: '計步器'},
  {x: 560, y: 488, n: 2, label: '雙隊網頁'},
  {x: 840, y: 520, n: 3, label: '雙人對戰'},
  {x: 1080, y: 450, n: 4, label: '鄉鎮資料卡'},
  {x: 1300, y: 392, n: 5, label: '領地戰'}
];
const PATH = 'M150,640 C230,600 250,575 300,560 S470,500 560,488 S760,545 840,520 S1000,455 1080,450 S1240,410 1300,392';

function footprints() {
  // 沿著小路放置交錯的腳印
  const pts = [[190,617],[226,598],[262,578],[340,545],[385,528],[430,512],[475,500],[520,492],[605,492],[650,502],[695,516],[740,527],[790,527],[885,507],[930,490],[975,470],[1020,456],[1125,440],[1170,428],[1215,414],[1258,402]];
  return pts.map(([x, y], i) => `<g class="fp" style="--i:${i}" transform="translate(${x} ${y + (i % 2 ? 6 : -6)}) rotate(${-18 + (i % 2) * 6})"><ellipse rx="5.5" ry="8" fill="${C.ink}" opacity=".55"/><circle cx="-3.5" cy="-11" r="1.8" fill="${C.ink}" opacity=".55"/><circle cx="0" cy="-12.5" r="1.8" fill="${C.ink}" opacity=".55"/><circle cx="3.5" cy="-11" r="1.8" fill="${C.ink}" opacity=".55"/></g>`).join('');
}

function flag({x, y, n, label}) {
  const color = n === 3 ? C.red : n === 5 ? C.red : C.green;
  return `<g class="station" transform="translate(${x} ${y})"><ellipse cx="0" cy="4" rx="22" ry="6" fill="${C.forest}" opacity=".18"/><line x1="0" y1="2" x2="0" y2="-62" stroke="${C.ink}" stroke-width="3" stroke-linecap="round"/><path d="M0,-62 L40,-52 L0,-40 Z" fill="${n === 3 ? C.green : color}"/>${n === 3 ? `<path d="M0,-40 L34,-31 L0,-22 Z" fill="${C.red}"/>` : ''}<circle cx="0" cy="-70" r="13" fill="#fff" stroke="${C.ink}" stroke-width="2.5"/><text x="0" y="-65" text-anchor="middle" font-size="15" font-weight="700" fill="${C.ink}" font-family="inherit">${n}</text><g transform="translate(0 26)"><rect x="${-(14 + (label.length + 3) * 7.5)}" y="-14" width="${28 + (label.length + 3) * 15}" height="26" rx="13" fill="#fffdf4" stroke="${C.ink}" stroke-width="1.5"/><text x="0" y="5" text-anchor="middle" font-size="14" fill="${C.ink}" font-family="inherit">第${n}週 ${label}</text></g></g>`;
}

function microbitBuddy() {
  // micro:bit 大使：LED 笑臉、A/B 按鈕、金手指當腳，手拿茶葉
  const led = (x, y) => `<rect x="${x}" y="${y}" width="9" height="9" rx="2" fill="#ff7a59"/>`;
  const off = (x, y) => `<rect x="${x}" y="${y}" width="9" height="9" rx="2" fill="#3c4d47"/>`;
  const face = [[0,1,0,1,0],[0,1,0,1,0],[0,0,0,0,0],[1,0,0,0,1],[0,1,1,1,0]];
  let grid = '';
  face.forEach((row, r) => row.forEach((on, c) => { grid += (on ? led : off)(-30 + c * 13, -40 + r * 13); }));
  return `<g class="buddy" transform="translate(140 572)"><ellipse cx="0" cy="92" rx="58" ry="10" fill="${C.forest}" opacity=".2"/><g class="buddy-body"><path d="M-62,50 Q-86,30 -78,6" stroke="${C.ink}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M62,46 Q88,26 92,-4" stroke="${C.ink}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M92,-4 C108,-30 128,-26 124,-6 C120,10 100,10 92,-4 Z" fill="${C.tea2}" stroke="${C.forest}" stroke-width="2"/><path d="M93,-4 L118,-14" stroke="${C.forest}" stroke-width="1.5"/><rect x="-62" y="-62" width="124" height="134" rx="22" fill="#24302c"/><rect x="-62" y="58" width="124" height="22" rx="4" fill="#d8b552"/>${[-48,-30,-12,6,24,42].map(x => `<rect x="${x}" y="60" width="9" height="18" rx="2" fill="#24302c" opacity=".45"/>`).join('')}<circle cx="-46" cy="6" r="9" fill="#9aa6a1" stroke="#101816" stroke-width="3"/><circle cx="46" cy="6" r="9" fill="#9aa6a1" stroke="#101816" stroke-width="3"/><text x="-46" y="-8" text-anchor="middle" font-size="10" fill="#cfd8d4" font-family="inherit">A</text><text x="46" y="-8" text-anchor="middle" font-size="10" fill="#cfd8d4" font-family="inherit">B</text>${grid}</g><g transform="translate(40 -92)"><rect x="-70" y="-26" width="150" height="40" rx="20" fill="#fff" stroke="${C.ink}" stroke-width="2"/><path d="M-6,14 L4,26 L12,14" fill="#fff" stroke="${C.ink}" stroke-width="2" stroke-linejoin="round"/><rect x="-6" y="10" width="20" height="6" fill="#fff"/><text x="5" y="0" text-anchor="middle" font-size="16" fill="${C.ink}" font-family="inherit">出發走訪南投！</text></g></g>`;
}

export function heroScene() {
  return `<div class="hero-scene hero-raster" aria-hidden="true"></div>`;
  const teaRows = Array.from({length: 7}, (_, i) => `<path d="M${-20 + i * 6},${500 + i * 18} Q${200},${478 + i * 19} ${430 - i * 10},${520 + i * 16}" stroke="${i % 2 ? C.tea : C.tea2}" stroke-width="9" fill="none" stroke-linecap="round" opacity=".9"/>`).join('');
  const paddyRows = Array.from({length: 6}, (_, i) => `<path d="M${600 + i * 10},${590 + i * 9} L1440,${545 + i * 14}" stroke="${i % 2 ? C.paddy : C.paddy2}" stroke-width="7" opacity=".85"/>`).join('');
  return `<svg class="hero-scene" viewBox="0 0 1440 700" preserveAspectRatio="xMidYMax slice" role="img" aria-label="插畫：南投風景地圖，有玉山、日月潭、茶園與稻田；一條足跡小路從 micro:bit 大使出發，經過第 1 到第 5 週的旗子">
  <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.sky1}"/><stop offset=".7" stop-color="${C.sky2}"/></linearGradient>
  <linearGradient id="lake" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.lake2}"/><stop offset="1" stop-color="${C.lake}"/></linearGradient></defs>
  <rect width="1440" height="700" fill="url(#sky)"/>
  <g class="sun"><circle cx="1250" cy="120" r="70" fill="${C.sun}" opacity=".25"/><circle cx="1250" cy="120" r="46" fill="${C.sun}"/></g>
  <g fill="#fff" opacity=".9"><path d="M880,110 q20,-30 50,-12 q22,-22 48,0 q28,-4 26,22 l-128,0 q-14,-4 4,-10z"/><path d="M1040,215 q16,-22 40,-8 q18,-16 38,0 q22,-2 20,18 l-102,0 q-10,-4 4,-10z" opacity=".8"/></g>
  <path d="M560,420 L700,300 L760,340 L860,230 L905,262 L960,205 L1050,290 L1120,250 L1220,330 L1320,280 L1440,350 L1440,520 L560,520Z" fill="${C.far}"/>
  <path d="M905,262 L960,205 L1012,252 L992,246 L975,262 L955,244 L935,262Z" fill="${C.snow}"/>
  <path d="M700,300 L730,325 L718,322 L705,335 L690,318 L680,318Z" fill="${C.snow}" opacity=".85"/>
  <path d="M480,470 L620,360 L700,410 L790,330 L880,400 L980,340 L1080,410 L1180,360 L1300,420 L1440,380 L1440,560 L480,560Z" fill="${C.far2}"/>
  <path d="M0,530 C120,470 260,445 400,455 C520,465 600,490 700,505 L700,700 L0,700Z" fill="${C.mid}"/>
  ${teaRows}
  <path d="M660,520 C780,470 960,470 1120,500 C1240,520 1340,500 1440,470 L1440,700 L660,700Z" fill="${C.mid2}"/>
  <ellipse cx="1020" cy="520" rx="190" ry="34" fill="url(#lake)"/>
  <ellipse cx="1000" cy="516" rx="18" ry="6" fill="${C.tea2}"/><path d="M1000,510 l0,-14 l10,8z" fill="${C.forest}"/>
  <path d="M930,528 q40,6 80,0 M1050,530 q40,6 80,0" stroke="#fff" stroke-width="2" opacity=".6" fill="none"/>
  <g transform="translate(1110 525)"><path d="M-16,0 L16,0 L10,7 L-10,7Z" fill="#8a5a3b"/><line x1="0" y1="0" x2="0" y2="-18" stroke="#8a5a3b" stroke-width="2"/><path d="M0,-18 L12,-4 L0,-4Z" fill="#fff"/></g>
  <path d="M0,600 C200,560 420,580 640,610 C860,640 1100,600 1440,560 L1440,700 L0,700Z" fill="${C.tea}"/>
  ${paddyRows}
  <g fill="${C.forest}">${[[40,560],[70,575],[1380,520],[1410,535],[640,590],[1180,575]].map(([x,y]) => `<path d="M${x},${y} l-14,26 l28,0z"/><path d="M${x},${y + 12} l-17,30 l34,0z"/><rect x="${x - 2}" y="${y + 42}" width="4" height="8"/>`).join('')}</g>
  <path d="${PATH}" stroke="${C.path}" stroke-width="30" fill="none" stroke-linecap="round" opacity=".95"/>
  <path d="${PATH}" stroke="${C.soil}" stroke-width="2" stroke-dasharray="2 12" fill="none" stroke-linecap="round"/>
  ${footprints()}
  ${STATIONS.map(flag).join('')}
  ${microbitBuddy()}
  </svg>`;
}

export function ridge(color = '#123829', opacity = 1) {
  return `<svg class="ridge" viewBox="0 0 1200 90" preserveAspectRatio="none" aria-hidden="true"><path d="M0,90 L0,60 L90,30 L160,52 L260,8 L330,40 L420,22 L520,58 L600,26 L700,48 L790,12 L880,46 L980,24 L1080,52 L1200,30 L1200,90Z" fill="${color}" opacity="${opacity}"/></svg>`;
}

// 五週課程卡插圖
const ART = {
  w1: `<rect width="240" height="110" rx="12" fill="#0b3442"/><image href="./images/week1-card.webp" x="0" y="0" width="240" height="110" preserveAspectRatio="xMidYMid meet"/>`,
  w2: `<rect width="240" height="110" rx="12" fill="#062f45"/><image href="./images/week2-card.webp" x="0" y="0" width="240" height="110" preserveAspectRatio="xMidYMid meet"/>`,
  w3: `<rect width="240" height="110" rx="12" fill="#10192f"/><image href="./images/week3-card.webp" x="0" y="0" width="240" height="110" preserveAspectRatio="xMidYMid meet"/>`,
  w4: `<rect width="240" height="110" rx="12" fill="#062f45"/><image href="./images/week4-card.webp" x="0" y="0" width="240" height="110" preserveAspectRatio="xMidYMid meet"/>`,
  w5: `<rect width="240" height="110" rx="12" fill="#10192f"/><image href="./images/week5-card.webp" x="0" y="0" width="240" height="110" preserveAspectRatio="xMidYMid meet"/>`
};
export function weekArt(id) {
  return `<svg class="week-art" viewBox="0 0 240 110" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${ART[id] || ''}</svg>`;
}

// 世界文化旅行：原創幾何地標插畫；非建築測繪。
export function travelArt(id){
  const common='<path d="M24 191H336" stroke="var(--travel-art-ink)" stroke-width="2" opacity=".25"/><circle cx="278" cy="55" r="28" fill="var(--travel-sun)"/>';
  const art={
    kyoto:`<path d="M30 188Q52 137 80 165Q95 117 119 162Q130 144 147 188" fill="var(--travel-leaf)" opacity=".5"/><path d="M233 188Q246 140 260 165Q283 125 309 188" fill="var(--travel-leaf)"/><path d="M100 172H244V188H100Z M116 130H230V171H116Z M131 95H215V130H131Z M147 66H200V95H147Z" fill="var(--travel-temple)"/><g fill="var(--travel-roof)"><path d="M76 174Q116 160 126 151H220Q235 166 268 174Z"/><path d="M96 132Q130 119 137 109H208Q218 123 249 132Z"/><path d="M114 97Q146 82 153 74H194Q204 88 233 97Z"/><path d="M133 68Q161 54 173 36Q183 54 214 68Z"/></g><path d="M173 35V22" stroke="var(--travel-roof)" stroke-width="4"/><g fill="var(--travel-art-ink)"><path d="M143 178V161H156V178 M166 178V161H179V178 M190 178V161H203V178"/></g><path d="M30 188Q44 170 59 170" stroke="var(--travel-art-ink)" fill="none"/>`,
    paris:`<path d="M173 31L117 188H139L173 83L207 188H230L176 31Z" fill="var(--travel-roof)"/><path d="M133 149H213 M143 118H203 M156 80H191 M111 185H236 M149 108L205 152 M196 108L139 152 M131 158L204 185 M215 158L143 185" stroke="var(--travel-paper)" stroke-width="3"/><path d="M171 17V34 M150 80H196" stroke="var(--travel-art-ink)" stroke-width="4"/><path d="M20 198Q76 177 126 201T249 201T350 196" fill="none" stroke="var(--travel-water)" stroke-width="10"/><path d="M41 178V122H85V178 M264 178V135H309V178" fill="var(--travel-building)"/><g stroke="var(--travel-paper)" stroke-width="4"><path d="M52 133V147 M68 133V147 M52 157V172 M68 157V172 M275 146V162 M292 146V162"/></g>`,
    giza:`<path d="M0 182Q80 139 171 176T360 173V220H0Z" fill="var(--travel-sand)"/><path d="M51 184L155 55L246 184Z" fill="var(--travel-pyramid)"/><path d="M155 55L184 184H246Z" fill="var(--travel-clay)"/><path d="M205 184L271 101L339 184Z" fill="var(--travel-pyramid)"/><path d="M271 101L288 184H339Z" fill="var(--travel-clay)"/><path d="M13 195Q120 172 218 200T357 199" stroke="var(--travel-clay)" stroke-width="2" fill="none" opacity=".4"/><path d="M119 100H185 M104 120H198 M88 141H214 M72 162H229" stroke="var(--travel-paper)" opacity=".25" stroke-width="2"/>`,
    rome:`<path d="M65 96L181 42L296 96Z" fill="var(--travel-clay)"/><path d="M89 91L181 55L270 91Z" fill="var(--travel-building)"/><path d="M63 98H298V112H63Z M54 181H307V195H54Z M66 171H296V181H66Z" fill="var(--travel-clay)"/><path d="M87 111H107V172H87Z M123 111H143V172H123Z M159 111H179V172H159Z M195 111H215V172H195Z M231 111H251V172H231Z M267 111H283V172H267Z" fill="var(--travel-building)"/><path d="M108 114H122V169H108Z M144 114H158V169H144Z M180 114H194V169H180Z M216 114H230V169H216Z M252 114H266V169H252Z" fill="var(--travel-roof)" opacity=".6"/><path d="M35 188Q42 141 66 136" stroke="var(--travel-leaf)" stroke-width="8" fill="none"/>`,
    istanbul:`<path d="M81 130H275V188H81Z" fill="var(--travel-building)"/><path d="M113 130Q113 75 178 67Q242 75 242 130Z" fill="var(--travel-roof)"/><path d="M173 65V51 M166 53H185" stroke="var(--travel-art-ink)" stroke-width="3"/><path d="M64 188V74H78V188 M281 188V74H295V188" fill="var(--travel-temple)"/><path d="M60 77L71 42L82 77 M277 77L288 42L299 77" fill="var(--travel-roof)"/><path d="M54 111H88 M271 111H304" stroke="var(--travel-roof)" stroke-width="5"/><path d="M157 188V161Q178 137 199 161V188" fill="var(--travel-roof)"/><path d="M100 153Q108 140 116 153V168H100Z M131 153Q139 140 147 153V168H131Z M211 153Q219 140 227 153V168H211Z M242 153Q250 140 258 153V168H242Z" fill="var(--travel-water)"/>`,
    rio:`<path d="M0 185Q60 137 93 175Q128 36 171 66Q194 94 223 182Q272 72 306 130Q325 157 360 175V220H0Z" fill="var(--travel-leaf)"/><path d="M93 186Q128 90 148 90Q158 89 174 122L188 186Z" fill="var(--travel-roof)" opacity=".4"/><path d="M148 69L146 48H130V42H147L151 34L156 42H174V48H158L155 69Z" fill="var(--travel-building)"/><circle cx="152" cy="28" r="6" fill="var(--travel-building)"/><path d="M0 190Q91 163 181 191T360 183V220H0Z" fill="var(--travel-sand)"/><path d="M0 204Q100 181 191 206T360 198V220H0Z" fill="var(--travel-water)"/><path d="M23 209Q68 193 115 209M236 213Q280 197 327 210" fill="none" stroke="var(--travel-paper)" stroke-width="3"/>`
  };
  return `<svg viewBox="0 0 360 220" aria-hidden="true" class="travel-landmark">${common}${art[id]||art.kyoto}</svg>`;
}
export function travelGlobe(){
  return `<svg viewBox="0 0 540 440" aria-hidden="true" class="travel-globe"><circle cx="273" cy="215" r="171" fill="var(--travel-water)"/><g fill="none" stroke="var(--travel-paper)" opacity=".45"><circle cx="273" cy="215" r="171"/><ellipse cx="273" cy="215" rx="91" ry="171"/><ellipse cx="273" cy="215" rx="145" ry="171"/><path d="M108 174H439 M103 225H444 M122 280H424 M151 115H394 M158 336H386"/></g><g fill="var(--travel-leaf)"><path d="M158 111L195 89L227 109L217 132L245 156L223 180L187 174L179 197L147 190L124 160Z"/><path d="M180 207L215 201L246 232L237 269L218 277L204 322L184 347L169 311L177 277L157 246Z"/><path d="M289 105L328 76L369 106L402 111L417 146L388 166L353 157L339 181L304 174L272 143Z"/><path d="M280 182L316 173L341 207L327 236L304 269L278 248L264 215Z"/><path d="M369 284L405 275L426 303L414 323L376 322L357 301Z"/></g><path d="M68 243C120 50 477 15 484 204C489 337 95 407 65 290" stroke="var(--travel-gold)" stroke-width="3" stroke-dasharray="7 8" fill="none"/><g fill="var(--travel-coral)" stroke="var(--travel-paper)" stroke-width="4"><circle cx="190" cy="130" r="8"/><circle cx="314" cy="137" r="8"/><circle cx="296" cy="202" r="8"/><circle cx="200" cy="264" r="8"/><circle cx="390" cy="163" r="8"/></g><g transform="translate(449 89) rotate(28)"><path d="M0-30L9-5L37 8L36 17L8 10L8 30L18 38V43L0 36L-18 43V38L-8 30L-8 10L-36 17L-37 8L-9-5Z" fill="var(--travel-paper)" stroke="var(--travel-art-ink)" stroke-width="2"/></g><g transform="translate(59 302) rotate(-12)"><rect width="128" height="87" rx="13" fill="var(--travel-paper)" stroke="var(--travel-gold)" stroke-width="2"/><circle cx="38" cy="43" r="25" fill="none" stroke="var(--travel-coral)" stroke-width="2"/><text x="38" y="51" text-anchor="middle" fill="var(--travel-coral)" font-size="26" font-family="serif">6</text><path d="M76 32H106 M76 44H100 M76 56H108" stroke="var(--travel-art-ink)" stroke-width="3"/></g></svg>`;
}
