// Small moving illustrations, one per practice area, drawn as inline SVG and animated in main.css (.art).
// They are decorative: hidden from assistive technology and left out of the Markdown mirrors.
const svg = (box, cls, inner) => `<!--md:skip--><svg class="art art--${cls}" viewBox="${box}" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true" focusable="false">${inner}</svg><!--/md:skip-->`;
const range = (n) => Array.from({ length: n }, (_, i) => i);
const f = (n) => Number(n.toFixed(1));

// the four advance-tax instalments (15, 45, 75, 100 per cent) as nested arches that fill one after another
const tax = () => {
  const cx = 190, base = 196;
  const arch = (r) => `M${cx - r} ${base}V${base - 34}a${r} ${r} 0 0 1 ${2 * r} 0V${base}`;
  const rows = [[150, '100%', '15 Mar'], [114, '75%', '15 Dec'], [78, '45%', '15 Sep'], [42, '15%', '15 Jun']];
  return svg('0 0 380 200', 'tax', rows.map(([r, pct, date], i) => `<path class="t" d="${arch(r)}" stroke-width="20" opacity=".13"/><path class="v" pathLength="100" style="--o:${100 - parseInt(pct, 10)};--k:${3 - i}" d="${arch(r)}" stroke-width="20"/>`).join('')
    + rows.map(([r, pct], i) => `<text class="lbl${parseInt(pct, 10) < 50 ? ' lbl--on' : ''}" style="--k:${3 - i}" x="${cx}" y="${base - 34 - r + 4}" text-anchor="middle">${pct}</text>`).join('')
    + `<path d="M8 ${base}h364" opacity=".35"/>`);
};

// two ledgers being matched line by line
const gst = () => {
  const L = [22, 44, 66, 88, 110], P = [2, 0, 3, 1, 4];
  return svg('0 0 240 132', 'gst', L.map((y, i) => `<rect x="4" y="${y - 6}" width="${[58, 46, 62, 40, 54][i]}" height="12" rx="6" fill="currentColor" stroke="none" opacity=".16"/><rect x="${236 - [50, 60, 44, 58, 48][i]}" y="${y - 6}" width="${[50, 60, 44, 58, 48][i]}" height="12" rx="6" fill="currentColor" stroke="none" opacity=".16"/>`).join('')
    + L.map((y, i) => `<path d="M76 ${y}C124 ${y} 116 ${L[P[i]]} 166 ${L[P[i]]}" opacity=".22"/><path class="run" pathLength="100" style="--k:${i}" stroke-width="2.4" d="M76 ${y}C124 ${y} 116 ${L[P[i]]} 166 ${L[P[i]]}"/><circle class="end" style="--k:${i}" cx="76" cy="${y}" r="3.6"/><circle class="end" style="--k:${i}" cx="166" cy="${L[P[i]]}" r="3.6"/>`).join(''));
};

// a building of arches whose windows light up in turn
const roc = () => svg('0 0 240 132', 'roc', range(3).flatMap((row) => range(7).map((c) => {
  const x = 16 + c * 30, y = 14 + row * 39, tall = c > 1 && c < 5;
  return row === 0 && !tall ? '' : `<path class="win" style="--k:${(c * 5 + row * 7) % 11}" d="M${x} ${y + 32}V${y + 11}a11 11 0 0 1 22 0v21z"/>`;
})).join('') + '<path d="M4 126h232" opacity=".5"/>');

// monthly closing: columns settle, the trend is drawn over them
const mis = () => {
  const h = [34, 52, 44, 66, 58, 82, 96], pts = h.map((v, i) => `${20 + i * 33} ${112 - v}`);
  return svg('0 0 240 132', 'mis', h.map((v, i) => `<rect class="col" style="--k:${i}" x="${9 + i * 33}" y="${122 - v}" width="22" height="${v}" rx="5" fill="currentColor" stroke="none"/>`).join('')
    + `<path class="trend" pathLength="100" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" d="M${pts.join('L')}"/><circle class="tip" cx="${pts[6].split(' ')[0]}" cy="${pts[6].split(' ')[1]}" r="5" fill="currentColor"/><path d="M4 126h232" opacity=".5"/>`);
};

// two entities coming together
const deal = () => {
  const rings = (cx, cls) => `<g class="${cls}">${[54, 42, 30, 18, 6].map((r, i) => `<circle cx="${cx}" cy="66" r="${r}" opacity="${f(0.35 + i * 0.14)}"/>`).join('')}</g>`;
  return svg('0 0 240 132', 'deal', rings(82, 'a') + rings(158, 'b') + '<circle class="mid" cx="120" cy="66" r="7" fill="currentColor" stroke="none"/>');
};

// a turning globe with money crossing it
const fema = () => svg('0 0 240 132', 'fema', '<circle cx="120" cy="66" r="56"/>' + [-34, -12, 12, 34].map((y) => { const w = f(Math.sqrt(56 * 56 - y * y)); return `<path d="M${120 - w} ${66 + y}h${2 * w}" opacity=".3"/>`; }).join('')
  + range(4).map((i) => `<ellipse class="mer" style="--k:${i}" cx="120" cy="66" rx="56" ry="56"/>`).join('')
  + '<path d="M22 100C60 -8 180 -8 218 100" stroke-dasharray="2 6" opacity=".6"/><path class="fly" pathLength="100" stroke-width="3.4" stroke-linecap="round" d="M22 100C60 -8 180 -8 218 100"/><circle class="end" cx="22" cy="100" r="4.500" fill="currentColor"/><circle class="end" style="--k:2" cx="218" cy="100" r="4.500" fill="currentColor"/>');

// a sweep that finds things
const risk = () => svg('0 0 240 132', 'risk', [58, 42, 26, 10].map((r) => `<circle cx="120" cy="66" r="${r}" opacity=".34"/>`).join('') + '<path d="M120 4v124M58 66h124" opacity=".2"/>'
  + '<g class="sweep"><path d="M120 66L120 8A58 58 0 0 1 170.200 37z" fill="currentColor" stroke="none" opacity=".2"/><path d="M120 66L170.200 37" stroke-width="2"/></g>'
  + [[146, 40, 1], [92, 84, 4], [150, 92, 3], [104, 34, 6]].map(([x, y, k]) => `<circle class="blip" style="--k:${k}" cx="${x}" cy="${y}" r="4" fill="currentColor" stroke="none"/>`).join(''));

const ART = { 'direct-taxation': tax, 'gst-indirect-taxes': gst, 'corporate-roc-compliance': roc, 'accounting-mis-virtual-cfo': mis, 'advisory-transactions': deal, 'fema-international-nri': fema, 'risk-forensic-governance': risk };
export const art = (slug) => (ART[slug] ? ART[slug]() : '');
