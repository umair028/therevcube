// Line drawings for the animated service pages (black and white only).
// heroArt[key]: the drawing behind the hero title. Elements with class "rc-g" draw themselves in on load,
//   "rc-construct-spin" turns slowly, and "rc-anchors" rects pop in.
// stageArt[key]: the sticky drawing in a brandBuilder section with `art: key`. Each layer has data-l="N" and
//   shows from step N on (data-until="M" hides it again after step M). Inside a shown layer, "rc-draw" paths
//   draw themselves, "rc-grow" shapes grow up from their base and "rc-popin" shapes pop in (--d staggers them).
'use strict';

const fs = require('fs');
const path = require('path');

const mono = 'font-family="Ibmplexmono, monospace"';

// The site logo (src/icons/logo.svg) placed inside a drawing: its shapes in a nested <svg> at x, y, `width` wide.
const logoSvg = fs.readFileSync(path.join(__dirname, 'icons', 'logo.svg'), 'utf8');
const logoViewBox = logoSvg.match(/viewBox="([^"]+)"/)[1];
const logoShapes = logoSvg.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '').replace(/<title>[\s\S]*?<\/title>/, '');
const [, , lw, lh] = logoViewBox.split(/\s+/).map(Number);
const logoAt = (x, y, width, color) => `<svg x="${x}" y="${y}" width="${width}" height="${(width * lh / lw).toFixed(2)}" viewBox="${logoViewBox}" fill="${color}" style="color:${color}">${logoShapes}</svg>`;

const anchors = pts => `<g class="rc-anchors">${pts.map(([x, y]) => `<rect x="${x - 4}" y="${y - 4}" width="8" height="8"/>`).join('')}</g>`;

const heroArt = {
  // Online store: a browser window with a product page and a cart.
  store: `<svg class="rc-construct" viewBox="0 0 400 400" fill="none" aria-hidden="true">
    <g class="rc-construct-spin"><circle cx="200" cy="200" r="190" class="rc-g rc-g-dash"/></g>
    <rect x="50" y="70" width="300" height="250" rx="14" class="rc-g"/><path d="M50 104H350" class="rc-g rc-g-thin"/>
    <rect x="74" y="126" width="130" height="130" rx="8" class="rc-g"/><path d="M98 226L132 180L156 208L170 192L190 226Z" class="rc-g rc-g-thin"/>
    <path d="M224 140H326M224 160H296M224 196H262" class="rc-g"/><rect x="224" y="220" width="102" height="34" rx="17" class="rc-g"/>
    <path d="M300 30H316L328 72H366L374 46H322" class="rc-g"/><circle cx="334" cy="84" r="5" class="rc-g"/><circle cx="360" cy="84" r="5" class="rc-g"/>
    <path d="M10 200H390M200 10V390" class="rc-g rc-g-thin"/>
    ${anchors([[68, 87], [84, 87], [100, 87], [224, 237], [326, 237], [50, 320]])}
  </svg>`,
  // Paid ads: chart axes, bars and a rising trend line.
  ads: `<svg class="rc-construct" viewBox="0 0 400 400" fill="none" aria-hidden="true">
    <g class="rc-construct-spin"><circle cx="200" cy="200" r="190" class="rc-g rc-g-dash"/><circle cx="200" cy="200" r="120" class="rc-g rc-g-thin"/></g>
    <path d="M50 340H360M50 340V50" class="rc-g"/><path d="M50 270H360M50 200H360M50 130H360" class="rc-g rc-g-thin"/>
    <rect x="80" y="290" width="30" height="50" class="rc-g"/><rect x="135" y="260" width="30" height="80" class="rc-g"/><rect x="190" y="240" width="30" height="100" class="rc-g"/>
    <rect x="245" y="190" width="30" height="150" class="rc-g"/><rect x="300" y="130" width="30" height="210" class="rc-g"/>
    <path d="M70 280L140 236L200 250L260 160L330 96" class="rc-g"/><path d="M304 92L332 94L326 120" class="rc-g"/>
    ${anchors([[70, 280], [140, 236], [200, 250], [260, 160], [330, 96]])}
  </svg>`,
  // Packaging: a box dieline with dashed fold lines.
  box: `<svg class="rc-construct" viewBox="0 0 400 400" fill="none" aria-hidden="true">
    <g class="rc-construct-spin"><circle cx="200" cy="200" r="190" class="rc-g rc-g-dash"/></g>
    <path d="M140 60H260V140H340V260H260V340H140V260H60V140H140Z" class="rc-g"/>
    <path d="M140 140H260V260H140ZM140 60L160 30H240L260 60M60 140L36 160V240L60 260M340 140L364 160V240L340 260" class="rc-g rc-g-thin"/>
    <path d="M140 140V260M260 140V260M140 140H260M140 260H260" class="rc-g rc-g-dash"/>
    <path d="M10 200H390M200 10V390" class="rc-g rc-g-thin"/>
    ${anchors([[140, 140], [260, 140], [140, 260], [260, 260], [200, 60], [200, 340]])}
  </svg>`,
  // Photography: viewfinder corners, focus ring, aperture blades and thirds grid.
  camera: `<svg class="rc-construct" viewBox="0 0 400 400" fill="none" aria-hidden="true">
    <path d="M40 90V40H90M310 40H360V90M360 310V360H310M90 360H40V310" class="rc-g"/>
    <path d="M147 40V360M253 40V360M40 147H360M40 253H360" class="rc-g rc-g-thin"/>
    <circle cx="200" cy="200" r="92" class="rc-g"/>
    <g class="rc-construct-spin"><circle cx="200" cy="200" r="118" class="rc-g rc-g-dash"/><path d="M200 120L270 160V240L200 280L130 240V160ZM200 120L250 210M270 160L180 200M270 240L170 230M200 280L190 180M130 240L230 190M130 160L210 240" class="rc-g rc-g-thin"/></g>
    <path d="M186 200H214M200 186V214" class="rc-g"/>
    ${anchors([[200, 108], [292, 200], [200, 292], [108, 200]])}
  </svg>`,
};

const stageArt = {
  // Wireframe -> designed product page -> added to cart -> sales growing.
  store: `<svg class="rc-build-svg rc-art" viewBox="0 0 400 400" fill="none" aria-hidden="true">
    <g class="rc-l" data-l="1"><rect class="rc-draw" pathLength="1" x="60" y="40" width="280" height="320" rx="18" stroke="#0b0b0b" stroke-width="2"/><path class="rc-draw" pathLength="1" d="M60 76H340" stroke="#0b0b0b" stroke-width="1.5"/>
      <circle class="rc-popin" style="--d:1" cx="82" cy="58" r="5" fill="#0b0b0b"/><circle class="rc-popin" style="--d:2" cx="98" cy="58" r="5" fill="#b2b2b2"/><circle class="rc-popin" style="--d:3" cx="114" cy="58" r="5" fill="#d9d9d9"/></g>
    <g class="rc-l" data-l="1" data-until="1"><rect class="rc-draw" pathLength="1" x="84" y="96" width="232" height="130" rx="10" stroke="#9a9a9a" stroke-dasharray="1"/><path class="rc-draw" pathLength="1" d="M84 248H260M84 268H210M84 292H140" stroke="#b2b2b2" stroke-width="8" stroke-linecap="round"/>
      <rect class="rc-draw" pathLength="1" x="84" y="310" width="232" height="34" rx="17" stroke="#9a9a9a"/></g>
    <g class="rc-l" data-l="2"><rect x="84" y="96" width="232" height="130" rx="10" fill="#eeeeee"/><path class="rc-popin" d="M170 132H230L240 200H160Z" fill="#0b0b0b"/><path class="rc-draw" pathLength="1" d="M182 132C182 112 218 112 218 132" stroke="#0b0b0b" stroke-width="4"/>
      <rect x="84" y="242" width="176" height="12" rx="6" fill="#0b0b0b"/><rect x="84" y="262" width="126" height="10" rx="5" fill="#6e6e6e"/><text x="84" y="300" ${mono} font-size="18" fill="#0b0b0b">$129.00</text>
      <rect x="84" y="310" width="232" height="34" rx="17" fill="#0b0b0b"/><text x="200" y="332" ${mono} font-size="11" letter-spacing="2" fill="#ffffff" text-anchor="middle">ADD TO CART</text></g>
    <g class="rc-l" data-l="3"><g class="rc-popin"><circle cx="330" cy="58" r="30" fill="#0b0b0b"/><path d="M314 48H320L326 70H344L348 54H323" stroke="#ffffff" stroke-width="2.5"/><circle cx="328" cy="76" r="2.5" fill="#ffffff"/><circle cx="342" cy="76" r="2.5" fill="#ffffff"/></g>
      <g class="rc-popin" style="--d:3"><circle cx="352" cy="36" r="12" fill="#ffffff" stroke="#0b0b0b" stroke-width="2"/><text x="352" y="41" ${mono} font-size="13" fill="#0b0b0b" text-anchor="middle">1</text></g>
      <g class="rc-popin" style="--d:4"><rect x="150" y="150" width="200" height="54" rx="14" fill="#ffffff" stroke="#0b0b0b" stroke-width="1.5"/><circle cx="176" cy="177" r="12" fill="#0b0b0b"/><path d="M170 177L175 182L183 172" stroke="#ffffff" stroke-width="2.5"/><text x="198" y="182" ${mono} font-size="12" fill="#0b0b0b">Added to cart</text></g></g>
    <g class="rc-l" data-l="4"><rect x="24" y="222" width="190" height="150" rx="16" fill="#ffffff" stroke="#0b0b0b" stroke-width="1.5"/><text x="42" y="250" ${mono} font-size="10" letter-spacing="1.5" fill="#6e6e6e">TODAY'S SALES</text><text x="42" y="278" font-size="24" font-weight="600" fill="#0b0b0b">+38%</text>
      <rect class="rc-grow" style="--d:0" x="44" y="322" width="18" height="34" fill="#d9d9d9"/><rect class="rc-grow" style="--d:1" x="72" y="310" width="18" height="46" fill="#b2b2b2"/><rect class="rc-grow" style="--d:2" x="100" y="300" width="18" height="56" fill="#9a9a9a"/><rect class="rc-grow" style="--d:3" x="128" y="290" width="18" height="66" fill="#6e6e6e"/><rect class="rc-grow" style="--d:4" x="156" y="272" width="18" height="84" fill="#0b0b0b"/></g>
  </svg>`,
  // Audience -> campaigns (bars) -> optimisation (trend line) -> scale (ROAS badge).
  ads: `<svg class="rc-build-svg rc-art" viewBox="0 0 400 400" fill="none" aria-hidden="true">
    <g class="rc-l" data-l="1"><path class="rc-draw" pathLength="1" d="M50 350H370M50 350V40" stroke="#0b0b0b" stroke-width="2"/><path class="rc-draw" pathLength="1" d="M50 280H370M50 210H370M50 140H370" stroke="#d6d6d6" stroke-dasharray="1"/></g>
    <g class="rc-l" data-l="1" data-until="1">${[[120, 110], [180, 90], [240, 120], [300, 96], [150, 160], [270, 170], [210, 150]].map(([x, y], i) => `<g class="rc-popin" style="--d:${i}"><circle cx="${x}" cy="${y - 8}" r="7" fill="#0b0b0b"/><path d="M${x - 12} ${y + 12}C${x - 12} ${y - 2} ${x + 12} ${y - 2} ${x + 12} ${y + 12}" fill="#0b0b0b"/></g>`).join('')}</g>
    <g class="rc-l" data-l="2">${[[76, 60], [130, 90], [184, 80], [238, 140], [292, 180], [346, 250]].map(([x, h], i) => `<rect class="rc-grow" style="--d:${i}" x="${x - 16}" y="${350 - h}" width="32" height="${h}" rx="3" fill="${i === 5 ? '#0b0b0b' : '#d9d9d9'}"/>`).join('')}</g>
    <g class="rc-l" data-l="3"><path class="rc-draw" pathLength="1" d="M76 280L130 252L184 262L238 200L292 160L346 92" stroke="#0b0b0b" stroke-width="3" stroke-linejoin="round"/>
      ${[[76, 280], [130, 252], [184, 262], [238, 200], [292, 160], [346, 92]].map(([x, y], i) => `<circle class="rc-popin" style="--d:${i + 2}" cx="${x}" cy="${y}" r="6" fill="#ffffff" stroke="#0b0b0b" stroke-width="2.5"/>`).join('')}</g>
    <g class="rc-l" data-l="4"><g class="rc-popin"><rect x="70" y="56" width="164" height="74" rx="14" fill="#0b0b0b"/><text x="90" y="82" ${mono} font-size="10" letter-spacing="1.5" fill="#b2b2b2">ROAS</text><text x="90" y="116" font-size="32" font-weight="600" fill="#ffffff">4.8x</text><path d="M196 110V76M184 88L196 76L208 88" stroke="#ffffff" stroke-width="3"/></g>
      <g class="rc-popin" style="--d:3"><rect x="250" y="250" width="120" height="44" rx="22" fill="#ffffff" stroke="#0b0b0b" stroke-width="1.5"/><text x="310" y="277" ${mono} font-size="11" fill="#0b0b0b" text-anchor="middle">CPA −38%</text></g></g>
  </svg>`,
  // Flat dieline -> box rises up with its flaps open -> printed and finished -> flaps fold shut, taped, shipped.
  // The flaps are paths whose shape (CSS `d`) changes at step 4, so they swing closed; the face fills and the
  // flap shapes are driven by the section's data-stage in css/revcube-theme.css (.rc-build-box).
  // Box corners: back A(200,120), right B(310,170), front C(200,220), left D(90,170); 120 tall.
  box: `<svg class="rc-build-svg rc-art" viewBox="0 0 400 400" fill="none" aria-hidden="true">
    <g class="rc-l rc-dieline" data-l="1" data-until="1"><path d="M150 70H250V150H330V250H250V330H150V250H70V150H150Z" fill="#ffffff"/><path class="rc-draw" pathLength="1" d="M150 70H250V150H330V250H250V330H150V250H70V150H150Z" stroke="#0b0b0b" stroke-width="2" stroke-linejoin="round"/>
      <path class="rc-draw" pathLength="1" d="M150 70L166 44H234L250 70M70 150L48 166V234L70 250M330 150L352 166V234L330 250M150 330L166 356H234L250 330" stroke="#0b0b0b" stroke-width="1.5" stroke-linejoin="round"/>
      <path class="rc-draw" pathLength="1" d="M150 150H250V250H150Z" stroke="#9a9a9a" stroke-dasharray="1"/><text x="200" y="388" ${mono} font-size="10" letter-spacing="2" fill="#9a9a9a" text-anchor="middle">DIELINE · 350GSM</text></g>
    <g class="rc-l" data-l="4"><ellipse class="rc-bx-shadow" cx="200" cy="352" rx="128" ry="13" fill="#e3e3e3"/></g>
    <g class="rc-l rc-box3d" data-l="2">
      <path class="rc-bx-face rc-bx-inside" d="M200 120L310 170L200 220L90 170Z"/>
      <path class="rc-bx-face rc-bx-left" d="M90 170L200 220V340L90 290Z"/>
      <path class="rc-bx-face rc-bx-right" d="M310 170V290L200 340V220Z"/>
      <g class="rc-l" data-l="3">
        <g transform="matrix(1 0.4545 0 1 0 0)"><g class="rc-popin" style="--d:1"><rect x="112" y="176" width="66" height="28" rx="4" fill="#ffffff"/>${logoAt(117, 183.5, 56, '#0b0b0b')}</g>
          <g class="rc-popin" style="--d:3" stroke="#ffffff" stroke-width="2"><path d="M104 160V142M98 148L104 142L110 148M118 160V142M112 148L118 142L124 148"/></g></g>
        <g transform="matrix(1 -0.4545 0 1 0 0)"><g class="rc-popin" style="--d:4">${[0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => `<rect x="${232 + i * 6}" y="384" width="${i % 3 ? 2 : 4}" height="24" fill="#ffffff"/>`).join('')}<text x="258" y="420" ${mono} font-size="7" letter-spacing="1" fill="#ffffff" text-anchor="middle">No. 0427</text></g></g>
      </g>
      <path class="rc-draw" pathLength="1" d="M200 120L310 170V290L200 340L90 290V170ZM90 170L200 220L310 170M200 220V340" stroke="#0b0b0b" stroke-width="2" stroke-linejoin="round"/>
      <path class="rc-bx-flap rc-bx-flap-back" d="M90 170L60 128L170 78L200 120Z" stroke="#0b0b0b" stroke-width="1.6" stroke-linejoin="round"/>
      <path class="rc-bx-flap rc-bx-flap-front" d="M200 220L230 175L340 125L310 170Z" stroke="#0b0b0b" stroke-width="1.6" stroke-linejoin="round"/>
      <g class="rc-bx-closed"><path d="M90 170L145 195L255 145L200 120Z" fill="#d9d9d9" stroke="#0b0b0b" stroke-width="1.6"/><path d="M200 220L145 195L255 145L310 170Z" fill="#d9d9d9" stroke="#0b0b0b" stroke-width="1.6"/></g>
      <g class="rc-l" data-l="4"><path class="rc-bx-tape" pathLength="1" d="M255 145L145 195V232" stroke="#9a9a9a" stroke-width="13" stroke-linejoin="round"/><path class="rc-bx-tape" pathLength="1" d="M255 145L145 195V232" stroke="#b2b2b2" stroke-width="9" stroke-linejoin="round"/></g>
    </g>
    <g class="rc-l" data-l="4"><g class="rc-popin rc-bx-pill"><rect x="236" y="36" width="134" height="44" rx="22" fill="#0b0b0b"/><circle cx="260" cy="58" r="9" fill="#ffffff"/><path d="M255 58L259 62L266 54" stroke="#0b0b0b" stroke-width="2"/><text x="278" y="63" ${mono} font-size="12" fill="#ffffff">Shipped</text></g></g>
  </svg>`,
  // A branded watch: outline sketch -> lighting -> framing and focus on the dial -> the shot (filled, logo on the
  // dial, hands sweep round to the visitor's local time and keep ticking; js/revcube.js sets the [data-hand] angles
  // and the [data-watch-zone] city from the browser's time zone; 10:10 is shown if scripts are off). The thirds grid sits behind the product, the frame in front.
  camera: (() => {
    const cx = 206, cy = 215;
    const pt = (deg, r) => [cx + r * Math.sin(deg * Math.PI / 180), cy - r * Math.cos(deg * Math.PI / 180)].map(n => n.toFixed(1));
    const ticks = Array.from({ length: 12 }, (_, i) => { const [x1, y1] = pt(i * 30, 56); const [x2, y2] = pt(i * 30, i % 3 ? 50 : 44); return `M${x1} ${y1}L${x2} ${y2}`; }).join('');
    const minutes = Array.from({ length: 60 }, (_, i) => i % 5 ? (() => { const [x1, y1] = pt(i * 6, 57); const [x2, y2] = pt(i * 6, 54); return `M${x1} ${y1}L${x2} ${y2}`; })() : '').join('');
    const straps = '<rect x="180" y="56" width="52" height="96" rx="7"/><rect x="180" y="278" width="52" height="96" rx="7"/>';
    return `<svg class="rc-build-svg rc-art rc-watch" viewBox="0 0 400 400" fill="none" aria-hidden="true">
    <g class="rc-l" data-l="2"><ellipse cx="214" cy="384" rx="74" ry="7" fill="#e3e3e3"/><rect class="rc-popin" x="8" y="6" width="84" height="50" rx="6" fill="#ffffff" stroke="#0b0b0b" stroke-width="2"/><path class="rc-popin" d="M20 18H80M20 44H80" stroke="#e3e3e3" stroke-width="2"/>
      <path class="rc-draw" pathLength="1" d="M92 50L148 150M76 58L132 168M94 30L164 134" stroke="#9a9a9a" stroke-width="1.5" stroke-dasharray="1"/><text x="10" y="74" ${mono} font-size="10" letter-spacing="1.5" fill="#6e6e6e">5600K</text></g>
    <g class="rc-l" data-l="3"><path class="rc-draw" pathLength="1" d="M70 165H342M70 265H342M138 70V370M274 70V370" stroke="#e3e3e3" stroke-dasharray="1"/></g>
    <g class="rc-l" data-l="1"><g class="rc-draw-group" stroke="#0b0b0b" stroke-width="2"><rect class="rc-draw" pathLength="1" x="180" y="56" width="52" height="96" rx="7"/><rect class="rc-draw" pathLength="1" x="180" y="278" width="52" height="96" rx="7"/>
      <circle class="rc-draw" pathLength="1" cx="${cx}" cy="${cy}" r="76" fill="#ffffff"/><circle class="rc-draw" pathLength="1" cx="${cx}" cy="${cy}" r="62"/><rect class="rc-draw" pathLength="1" x="281" y="206" width="12" height="18" rx="2"/></g>
      <path class="rc-draw" pathLength="1" d="${ticks}" stroke="#9a9a9a" stroke-width="1.5"/></g>
    <g class="rc-l" data-l="4">
      <g fill="#0b0b0b">${straps}</g><path d="M187 62V146M225 62V146M187 284V368M225 284V368" stroke="#6e6e6e" stroke-width="1" stroke-dasharray="3 3"/>
      <circle cx="206" cy="318" r="3" fill="#ffffff"/><circle cx="206" cy="334" r="3" fill="#ffffff"/><circle cx="206" cy="350" r="3" fill="#ffffff"/>
      <rect x="281" y="206" width="12" height="18" rx="2" fill="#2b2b2b"/><path d="M285 206V224M289 206V224" stroke="#9a9a9a"/>
      <circle cx="${cx}" cy="${cy}" r="76" fill="#2b2b2b"/><circle cx="${cx}" cy="${cy}" r="70" stroke="#6e6e6e" stroke-width="2"/><circle cx="${cx}" cy="${cy}" r="62" fill="#ffffff"/>
      <path d="${ticks}" stroke="#0b0b0b" stroke-width="3" stroke-linecap="round"/><path d="${minutes}" stroke="#9a9a9a" stroke-width="1"/>
      ${logoAt(cx - 21, 180, 42, '#0b0b0b')}<text x="${cx}" y="256" ${mono} font-size="5.5" letter-spacing="2" fill="#6e6e6e" text-anchor="middle">AUTOMATIC</text>
      <g data-hand="h" transform="rotate(-60 ${cx} ${cy})"><path class="rc-wh" d="M${cx} ${cy + 6}V${cy - 32}" stroke="#0b0b0b" stroke-width="5" stroke-linecap="round"/></g>
      <g data-hand="m" transform="rotate(60 ${cx} ${cy})"><path class="rc-wh rc-wh-min" d="M${cx} ${cy + 8}V${cy - 48}" stroke="#0b0b0b" stroke-width="3.5" stroke-linecap="round"/></g>
      <g data-hand="s" class="rc-ws"><path d="M${cx} ${cy + 12}V${cy - 54}" stroke="#6e6e6e" stroke-width="1.2"/></g><circle cx="${cx}" cy="${cy}" r="4" fill="#0b0b0b"/><circle cx="${cx}" cy="${cy}" r="1.5" fill="#ffffff"/>
      <path d="M154 196A54 54 0 0 1 187 162" stroke="#f2f2f2" stroke-width="7" stroke-linecap="round" opacity=".9"/>
      <rect class="rc-flash" x="0" y="0" width="400" height="400" fill="#ffffff"/></g>
    <g class="rc-l" data-l="3"><path class="rc-draw" pathLength="1" d="M70 110V70H110M302 70H342V110M342 330V370H302M110 370H70V330" stroke="#0b0b0b" stroke-width="2.5"/>
      <g class="rc-popin rc-focus" style="--d:3"><path d="M148 170V157H161M251 157H264V170M264 260V273H251M161 273H148V260" stroke="#0b0b0b" stroke-width="2.5"/></g></g>
    <g class="rc-l" data-l="4"><g class="rc-popin" style="--d:5"><text data-watch-zone="" x="206" y="42" ${mono} font-size="10" letter-spacing="2" fill="#6e6e6e" text-anchor="middle">LOCAL TIME</text></g><g class="rc-popin" style="--d:4"><text x="206" y="396" ${mono} font-size="11" letter-spacing="1.5" fill="#0b0b0b" text-anchor="middle">1/125 · f/8 · ISO 100</text></g></g>
  </svg>`;
  })(),
};

// ---------------------------------------------------------------------------
// Web design, digital marketing, video production and game design drawings.
// ---------------------------------------------------------------------------
Object.assign(heroArt, {
  // Web: a browser window with </> code brackets and a cursor.
  code: `<svg class="rc-construct" viewBox="0 0 400 400" fill="none" aria-hidden="true">
    <g class="rc-construct-spin"><circle cx="200" cy="200" r="190" class="rc-g rc-g-dash"/></g>
    <rect x="50" y="70" width="300" height="250" rx="14" class="rc-g"/><path d="M50 104H350" class="rc-g rc-g-thin"/>
    <path d="M160 160L118 205L160 250M240 160L282 205L240 250M218 146L182 264" class="rc-g"/>
    <path d="M300 250L300 292L311 282L320 300L328 296L319 278L334 278Z" class="rc-g"/>
    <path d="M10 200H390M200 10V390" class="rc-g rc-g-thin"/>
    ${anchors([[68, 87], [84, 87], [100, 87], [118, 205], [282, 205], [350, 320]])}
  </svg>`,
  // Digital marketing: a funnel, a magnifier and a rising chart.
  funnel: `<svg class="rc-construct" viewBox="0 0 400 400" fill="none" aria-hidden="true">
    <g class="rc-construct-spin"><circle cx="200" cy="200" r="190" class="rc-g rc-g-dash"/><circle cx="200" cy="200" r="130" class="rc-g rc-g-thin"/></g>
    <path d="M80 110H320L280 170H120ZM120 180H280L245 240H155ZM155 250H245L222 310H178ZM188 318H212V350H188Z" class="rc-g"/>
    <circle cx="310" cy="300" r="34" class="rc-g"/><path d="M334 324L366 356" class="rc-g"/>
    <path d="M40 90L80 60L110 74L150 34" class="rc-g rc-g-thin"/>
    ${anchors([[80, 110], [320, 110], [120, 180], [280, 180], [200, 350], [150, 34]])}
  </svg>`,
  // Video: a clapperboard with a play button and a film reel.
  film: `<svg class="rc-construct" viewBox="0 0 400 400" fill="none" aria-hidden="true">
    <g class="rc-construct-spin" style="transform-origin:300px 96px"><circle cx="300" cy="96" r="52" class="rc-g"/><circle cx="300" cy="96" r="10" class="rc-g"/>${[0, 72, 144, 216, 288].map(a => `<circle cx="${(300 + 30 * Math.sin(a * Math.PI / 180)).toFixed(1)}" cy="${(96 - 30 * Math.cos(a * Math.PI / 180)).toFixed(1)}" r="10" class="rc-g rc-g-thin"/>`).join('')}</g>
    <rect x="70" y="170" width="240" height="160" rx="10" class="rc-g"/><path d="M70 170L66 130L300 108L304 148" class="rc-g"/><path d="M108 127L126 166M150 123L168 162M192 119L210 158M234 115L252 154M276 111L294 150" class="rc-g rc-g-thin"/>
    <path d="M170 210L235 250L170 290Z" class="rc-g"/>
    <path d="M10 360H390" class="rc-g rc-g-thin"/>
    ${anchors([[70, 330], [310, 330], [70, 170], [170, 250], [300, 44]])}
  </svg>`,
  // Game: a controller with a d-pad and buttons over a pixel grid.
  game: `<svg class="rc-construct" viewBox="0 0 400 400" fill="none" aria-hidden="true">
    <g class="rc-construct-spin"><circle cx="200" cy="200" r="190" class="rc-g rc-g-dash"/></g>
    <path d="M60 120H340M60 160H340M60 280H340M100 80V320M300 80V320" class="rc-g rc-g-thin"/>
    <path d="M110 170C110 140 140 130 170 140H230C260 130 290 140 290 170L312 252C318 282 286 296 266 272L246 242H154L134 272C114 296 82 282 88 252Z" class="rc-g"/>
    <path d="M148 186H162V172H172V186H186V196H172V210H162V196H148Z" class="rc-g"/>
    <circle cx="246" cy="178" r="8" class="rc-g"/><circle cx="266" cy="198" r="8" class="rc-g"/><circle cx="226" cy="198" r="8" class="rc-g"/><circle cx="246" cy="218" r="8" class="rc-g"/>
    ${anchors([[60, 120], [340, 120], [60, 280], [340, 280], [200, 140]])}
  </svg>`,
});

Object.assign(stageArt, {
  // Wireframe -> designed page -> code -> launched (phone view, speed score, live).
  code: `<svg class="rc-build-svg rc-art" viewBox="0 0 400 400" fill="none" aria-hidden="true">
    <g class="rc-l" data-l="1"><rect x="40" y="50" width="320" height="250" rx="14" fill="#ffffff"/><rect class="rc-draw" pathLength="1" x="40" y="50" width="320" height="250" rx="14" stroke="#0b0b0b" stroke-width="2"/><path class="rc-draw" pathLength="1" d="M40 80H360" stroke="#0b0b0b" stroke-width="1.5"/>
      <circle class="rc-popin" style="--d:1" cx="60" cy="65" r="5" fill="#0b0b0b"/><circle class="rc-popin" style="--d:2" cx="76" cy="65" r="5" fill="#b2b2b2"/><circle class="rc-popin" style="--d:3" cx="92" cy="65" r="5" fill="#d9d9d9"/></g>
    <g class="rc-l" data-l="1" data-until="1"><rect class="rc-draw" pathLength="1" x="60" y="94" width="60" height="10" rx="2" stroke="#9a9a9a"/><rect class="rc-draw" pathLength="1" x="250" y="94" width="90" height="10" rx="2" stroke="#9a9a9a"/>
      <rect class="rc-draw" pathLength="1" x="60" y="118" width="280" height="80" rx="8" stroke="#9a9a9a" stroke-dasharray="1"/>
      <rect class="rc-draw" pathLength="1" x="60" y="212" width="84" height="70" rx="6" stroke="#9a9a9a"/><rect class="rc-draw" pathLength="1" x="158" y="212" width="84" height="70" rx="6" stroke="#9a9a9a"/><rect class="rc-draw" pathLength="1" x="256" y="212" width="84" height="70" rx="6" stroke="#9a9a9a"/></g>
    <g class="rc-l" data-l="2">${logoAt(60, 92, 48, '#0b0b0b')}<rect x="262" y="96" width="20" height="5" rx="2" fill="#6e6e6e"/><rect x="290" y="96" width="20" height="5" rx="2" fill="#6e6e6e"/><rect x="318" y="96" width="22" height="5" rx="2" fill="#0b0b0b"/>
      <rect class="rc-popin" x="60" y="118" width="280" height="80" rx="8" fill="#0b0b0b"/><rect x="78" y="136" width="140" height="11" rx="3" fill="#ffffff"/><rect x="78" y="154" width="100" height="7" rx="3" fill="#9a9a9a"/><rect x="78" y="170" width="58" height="16" rx="8" fill="#ffffff"/>
      ${[60, 158, 256].map((x, i) => `<g class="rc-popin" style="--d:${i + 2}"><rect x="${x}" y="212" width="84" height="70" rx="6" fill="#f2f2f2"/><rect x="${x + 10}" y="222" width="22" height="22" rx="4" fill="#0b0b0b"/><rect x="${x + 10}" y="252" width="56" height="6" rx="3" fill="#2b2b2b"/><rect x="${x + 10}" y="264" width="40" height="5" rx="2" fill="#b2b2b2"/></g>`).join('')}</g>
    <g class="rc-l" data-l="3"><g class="rc-popin rc-slide"><rect x="196" y="140" width="184" height="150" rx="12" fill="#0b0b0b"/><path d="M196 168H380" stroke="#2b2b2b"/><circle cx="212" cy="154" r="4" fill="#6e6e6e"/><circle cx="226" cy="154" r="4" fill="#6e6e6e"/><text x="366" y="158" ${mono} font-size="10" fill="#ffffff" text-anchor="end">&lt;/&gt;</text>
      ${[[0, 60, '#ffffff'], [12, 90, '#9a9a9a'], [24, 46, '#b2b2b2'], [24, 100, '#6e6e6e'], [12, 70, '#9a9a9a'], [0, 40, '#ffffff'], [12, 96, '#b2b2b2']].map(([ind, w, c], i) => `<rect class="rc-type" style="--d:${i}" x="${212 + ind}" y="${180 + i * 14}" width="${w}" height="6" rx="3" fill="${c}"/>`).join('')}</g></g>
    <g class="rc-l" data-l="4"><g class="rc-popin"><rect x="26" y="166" width="96" height="176" rx="16" fill="#ffffff" stroke="#0b0b0b" stroke-width="2.5"/><rect x="62" y="174" width="24" height="4" rx="2" fill="#0b0b0b"/><rect x="36" y="188" width="76" height="50" rx="6" fill="#0b0b0b"/><rect x="44" y="200" width="44" height="6" rx="3" fill="#ffffff"/><rect x="44" y="212" width="30" height="4" rx="2" fill="#9a9a9a"/>
      <rect x="36" y="246" width="76" height="34" rx="5" fill="#f2f2f2"/><rect x="36" y="286" width="76" height="34" rx="5" fill="#f2f2f2"/></g>
      <g class="rc-popin" style="--d:3"><circle cx="322" cy="326" r="36" fill="#ffffff" stroke="#e3e3e3" stroke-width="6"/><circle class="rc-draw" pathLength="1" cx="322" cy="326" r="36" stroke="#0b0b0b" stroke-width="6" transform="rotate(-90 322 326)"/><text x="322" y="333" font-size="20" font-weight="600" fill="#0b0b0b" text-anchor="middle">100</text><text x="322" y="376" ${mono} font-size="8" letter-spacing="1.5" fill="#6e6e6e" text-anchor="middle">PERFORMANCE</text></g>
      <g class="rc-popin" style="--d:5"><rect x="150" y="12" width="100" height="28" rx="14" fill="#0b0b0b"/><circle class="rc-blink" cx="170" cy="26" r="4" fill="#ffffff"/><text x="210" y="30" ${mono} font-size="11" letter-spacing="2" fill="#ffffff" text-anchor="middle">LIVE</text></g></g>
  </svg>`,
  // Funnel: outline and audience -> top band (attract) -> middle (engage) -> bottom (convert) and results.
  funnel: `<svg class="rc-build-svg rc-art" viewBox="0 0 400 400" fill="none" aria-hidden="true">
    <g class="rc-l" data-l="1">${[[110, 52], [150, 40], [190, 56], [230, 38], [270, 50], [130, 80], [210, 84], [290, 78], [170, 76], [250, 76]].map(([x, y], i) => `<circle class="rc-popin rc-person" style="--d:${i}" cx="${x}" cy="${y}" r="6" fill="#0b0b0b"/>`).join('')}
      <path class="rc-draw" pathLength="1" d="M70 110H330L290 170H110ZM110 180H290L250 240H150ZM150 250H250L225 310H175ZM186 318H214V340H186Z" stroke="#0b0b0b" stroke-width="2" stroke-linejoin="round"/></g>
    <g class="rc-l" data-l="2"><path d="M70 110H330L290 170H110Z" fill="#d9d9d9" stroke="#0b0b0b" stroke-width="2" stroke-linejoin="round"/><text x="200" y="138" ${mono} font-size="10" letter-spacing="2" fill="#6e6e6e" text-anchor="middle">ATTRACT</text><text x="200" y="158" font-size="16" font-weight="600" fill="#0b0b0b" text-anchor="middle">12.4K visitors</text>
      ${[150, 200, 250].map((x, i) => `<circle class="rc-fall" style="--d:${i}" cx="${x}" cy="96" r="4" fill="#0b0b0b"/>`).join('')}</g>
    <g class="rc-l" data-l="3"><path d="M110 180H290L250 240H150Z" fill="#6e6e6e" stroke="#0b0b0b" stroke-width="2" stroke-linejoin="round"/><text x="200" y="206" ${mono} font-size="10" letter-spacing="2" fill="#e3e3e3" text-anchor="middle">ENGAGE</text><text x="200" y="226" font-size="15" font-weight="600" fill="#ffffff" text-anchor="middle">3.1K leads</text></g>
    <g class="rc-l" data-l="4"><path d="M150 250H250L225 310H175ZM186 318H214V340H186Z" fill="#0b0b0b" stroke="#0b0b0b" stroke-width="2" stroke-linejoin="round"/><text x="200" y="274" ${mono} font-size="9" letter-spacing="2" fill="#b2b2b2" text-anchor="middle">CONVERT</text><text x="200" y="295" font-size="14" font-weight="600" fill="#ffffff" text-anchor="middle">248 sales</text>
      <g class="rc-popin" style="--d:3"><rect x="130" y="350" width="140" height="36" rx="18" fill="#0b0b0b"/><path d="M152 374L160 364L166 370L176 358" stroke="#ffffff" stroke-width="2"/><text x="218" y="373" ${mono} font-size="11" fill="#ffffff" text-anchor="middle">+312% ROI</text></g>
      <g class="rc-popin" style="--d:5"><rect x="292" y="252" width="94" height="58" rx="12" fill="#ffffff" stroke="#0b0b0b" stroke-width="1.5"/><path class="rc-draw" pathLength="1" d="M304 296L322 284L338 290L372 264" stroke="#0b0b0b" stroke-width="2.5"/></g></g>
  </svg>`,
  // Film: storyboard -> camera frame (REC) -> edit timeline -> finished video with play button.
  film: `<svg class="rc-build-svg rc-art" viewBox="0 0 400 400" fill="none" aria-hidden="true">
    <g class="rc-l" data-l="1" data-until="1">${[50, 155, 260].map((x, i) => `<g><rect class="rc-draw" pathLength="1" x="${x}" y="70" width="90" height="62" rx="5" stroke="#0b0b0b" stroke-width="1.8"/><text x="${x}" y="150" ${mono} font-size="8" letter-spacing="1.5" fill="#9a9a9a">SCENE 0${i + 1}</text></g>`).join('')}
      <path class="rc-draw" pathLength="1" d="M78 124V108M70 116H86M78 108C70 100 74 90 80 90C86 90 88 100 78 108M165 122L190 92L206 110L218 98L238 122M300 90A12 12 0 1 0 300.1 90M276 122H336" stroke="#6e6e6e" stroke-width="1.5"/>
      <path class="rc-draw" pathLength="1" d="M142 101H152M247 101H257" stroke="#0b0b0b" stroke-width="1.5"/></g>
    <g class="rc-l" data-l="2"><rect x="50" y="40" width="300" height="170" rx="10" fill="#ffffff"/><rect class="rc-draw" pathLength="1" x="50" y="40" width="300" height="170" rx="10" stroke="#0b0b0b" stroke-width="2"/>
      <path class="rc-draw" pathLength="1" d="M50 200L130 120L178 168L240 104L350 200" stroke="#0b0b0b" stroke-width="1.8" stroke-linejoin="round"/><circle class="rc-draw" pathLength="1" cx="302" cy="114" r="16" stroke="#0b0b0b" stroke-width="1.8"/></g>
    <g class="rc-l" data-l="3"><rect x="50" y="232" width="300" height="130" rx="10" fill="#f2f2f2"/>
      ${[[0, 70, 80, '#0b0b0b'], [0, 158, 120, '#2b2b2b'], [1, 70, 130, '#6e6e6e'], [1, 210, 90, '#9a9a9a'], [2, 70, 230, '#b2b2b2']].map(([row, x, w, c], i) => `<rect class="rc-growx" style="--d:${i}" x="${x}" y="${252 + row * 32}" width="${w}" height="22" rx="4" fill="${c}"/>`).join('')}
      <g class="rc-playhead"><path d="M90 240V354" stroke="#0b0b0b" stroke-width="2"/><path d="M84 240H96L90 248Z" fill="#0b0b0b"/></g></g>
    <g class="rc-l" data-l="4"><rect x="50" y="40" width="300" height="170" rx="10" fill="#e3e3e3"/><path d="M50 200L130 120L178 168L240 104L350 200V200A10 10 0 0 1 340 210H60A10 10 0 0 1 50 200Z" fill="#0b0b0b"/><circle cx="302" cy="114" r="16" fill="#ffffff"/>
      <rect x="70" y="190" width="260" height="4" rx="2" fill="#ffffff" opacity=".35"/><rect class="rc-growx" x="70" y="190" width="150" height="4" rx="2" fill="#ffffff"/>
      <g class="rc-popin" style="--d:2"><circle cx="200" cy="118" r="30" fill="#ffffff"/><path d="M191 103L217 118L191 133Z" fill="#0b0b0b"/></g>
      <g class="rc-popin" style="--d:4"><rect x="244" y="8" width="106" height="26" rx="13" fill="#0b0b0b"/><text x="297" y="25" ${mono} font-size="10" letter-spacing="1.5" fill="#ffffff" text-anchor="middle">4K · 60FPS</text></g></g>
    <g class="rc-l" data-l="2" data-until="3"><circle class="rc-blink" cx="70" cy="60" r="5" fill="#0b0b0b"/><text x="82" y="64" ${mono} font-size="10" letter-spacing="1.5" fill="#0b0b0b">REC</text><text x="334" y="64" ${mono} font-size="10" fill="#0b0b0b" text-anchor="end">00:00:12:04</text></g>
  </svg>`,
  // Game: level sketch -> world and hero -> coins, block and enemy -> playing (HUD, controller, level clear).
  game: `<svg class="rc-build-svg rc-art" viewBox="0 0 400 400" fill="none" aria-hidden="true">
    <g class="rc-l" data-l="1"><rect x="40" y="40" width="320" height="240" rx="12" fill="#ffffff"/><rect class="rc-draw" pathLength="1" x="40" y="40" width="320" height="240" rx="12" stroke="#0b0b0b" stroke-width="2"/></g>
    <g class="rc-l" data-l="1" data-until="1"><path class="rc-draw" pathLength="1" d="M80 40V280M120 40V280M160 40V280M200 40V280M240 40V280M280 40V280M320 40V280M40 80H360M40 120H360M40 160H360M40 200H360M40 240H360" stroke="#eeeeee"/>
      <path class="rc-draw" pathLength="1" d="M70 200H170V214H70ZM200 160H290V174H200ZM290 220H350V234H290ZM40 250H360" stroke="#6e6e6e" stroke-width="1.5" stroke-dasharray="1"/><text x="56" y="66" ${mono} font-size="9" letter-spacing="1.5" fill="#9a9a9a">LEVEL 1-1 · SKETCH</text></g>
    <g class="rc-l" data-l="2"><path d="M40 250C90 214 130 214 170 250ZM190 250C240 200 300 200 360 236V250Z" fill="#f2f2f2"/><path d="M40 250H360V268A12 12 0 0 1 348 280H52A12 12 0 0 1 40 268Z" fill="#2b2b2b"/>
      <rect class="rc-popin" x="70" y="200" width="100" height="14" rx="2" fill="#0b0b0b"/><rect class="rc-popin" style="--d:1" x="200" y="160" width="90" height="14" rx="2" fill="#0b0b0b"/><rect class="rc-popin" style="--d:2" x="290" y="220" width="60" height="14" rx="2" fill="#0b0b0b"/>
      <g class="rc-hero"><rect x="104" y="166" width="18" height="16" rx="2" fill="#ffffff" stroke="#0b0b0b" stroke-width="2"/><rect x="114" y="171" width="4" height="4" fill="#0b0b0b"/><rect x="102" y="182" width="22" height="12" rx="2" fill="#0b0b0b"/><rect x="104" y="194" width="6" height="6" fill="#0b0b0b"/><rect x="116" y="194" width="6" height="6" fill="#0b0b0b"/></g></g>
    <g class="rc-l" data-l="3">${[[100, 150], [130, 140], [230, 120], [260, 112], [320, 190]].map(([x, y], i) => `<g class="rc-popin" style="--d:${i}"><g class="rc-coin" style="--d:${i}"><circle cx="${x}" cy="${y}" r="7" fill="#ffffff" stroke="#0b0b0b" stroke-width="2"/><path d="M${x} ${y - 3}V${y + 3}" stroke="#0b0b0b" stroke-width="2"/></g></g>`).join('')}
      <g class="rc-popin" style="--d:5"><rect x="160" y="100" width="24" height="24" rx="2" fill="#ffffff" stroke="#0b0b0b" stroke-width="2"/><text x="172" y="118" font-size="16" font-weight="700" fill="#0b0b0b" text-anchor="middle">?</text></g>
      <g class="rc-popin rc-enemy" style="--d:6"><path d="M302 220V206A12 12 0 0 1 326 206V220Z" fill="#6e6e6e"/><rect x="307" y="204" width="4" height="5" fill="#ffffff"/><rect x="317" y="204" width="4" height="5" fill="#ffffff"/></g></g>
    <g class="rc-l" data-l="4"><text x="56" y="64" ${mono} font-size="11" letter-spacing="1.5" fill="#0b0b0b">SCORE 012450</text>
      ${[300, 318, 336].map((x, i) => `<path class="rc-popin" style="--d:${i}" d="M${x} 60C${x - 8} 52 ${x - 6} 46 ${x} 51C${x + 6} 46 ${x + 8} 52 ${x} 60Z" fill="#0b0b0b"/>`).join('')}
      <g class="rc-popin" style="--d:3"><rect x="140" y="253" width="120" height="22" rx="11" fill="#ffffff"/><text x="200" y="268" ${mono} font-size="10" letter-spacing="2" fill="#0b0b0b" text-anchor="middle">LEVEL CLEAR</text></g>
      <g class="rc-popin" style="--d:5"><path d="M130 312C130 296 146 290 162 296H238C254 290 270 296 270 312L282 360C285 378 266 386 254 372L242 354H158L146 372C134 386 115 378 118 360Z" fill="#0b0b0b"/><path d="M152 322H162V312H170V322H180V330H170V340H162V330H152Z" fill="#ffffff"/>
        <circle cx="236" cy="316" r="5" fill="#ffffff"/><circle cx="248" cy="328" r="5" fill="#ffffff"/><circle cx="224" cy="328" r="5" fill="#9a9a9a"/><circle cx="236" cy="340" r="5" fill="#9a9a9a"/></g></g>
  </svg>`,
});

module.exports = { heroArt, stageArt };
