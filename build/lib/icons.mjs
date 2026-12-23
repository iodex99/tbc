// Inline SVG icon set (24x24, stroke-based). Usage: icon('seal') or icon('seal', 'extra-class')
const P = {
  'arrow-right': '<path d="M5 12h14M13 6l6 6-6 6"/>',
  'arrow-up-right': '<path d="M7 17 17 7M8 7h9v9"/>',
  'arrow-down-right': '<path d="M7 7l10 10M17 8v9H8"/>',
  'arrow-down': '<path d="M12 5v14M6 13l6 6 6-6"/>',
  'chevron-down': '<path d="m6 9 6 6 6-6"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  menu: '<path d="M4 8h16M4 16h16"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  seal: '<path d="M12 2.8 14.4 5l3.2-.3.7 3.1 2.7 1.7-1.3 2.9 1.3 2.9-2.7 1.7-.7 3.1-3.2-.3-2.4 2.2-2.4-2.2-3.2.3-.7-3.1L3 15.3l1.3-2.9L3 9.5l2.7-1.7.7-3.1 3.2.3L12 2.8z"/><path d="m8.8 12.4 2.2 2.2 4.2-4.4"/>',
  tax: '<path d="M7 3h10a1 1 0 0 1 1 1v17l-3-2-3 2-3-2-3 2V4a1 1 0 0 1 1-1z"/><path d="M9 8h6M9 12h6"/>',
  gst: '<path d="M4 8h14M14 4l4 4-4 4M20 16H6M10 12l-4 4 4 4"/>',
  corporate: '<path d="M4 21V5a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1v16M14 9h5a1 1 0 0 1 1 1v11M3 21h18M8 8h2M8 12h2M8 16h2"/>',
  chart: '<path d="M4 4v16h16M7 15l4-4 3 3 5-6"/>',
  briefcase: '<path d="M4 8h16a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1zM9 8V6a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M3 13h18"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.500 5.700 12 3z"/>',
  shield: '<path d="m12 3 7 3v5c0 4.500-2.900 8.300-7 10-4.100-1.700-7-5.500-7-10V6l7-3z"/><path d="m9 12 2.200 2.200L15 10.500"/>',
  scale: '<path d="M12 4v16M7 20h10M5 7h14M5 7l-2.500 6a3 3 0 0 0 5 0L5 7zM19 7l-2.500 6a3 3 0 0 0 5 0L19 7z"/>',
  eye: '<path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z"/><circle cx="12" cy="12" r="3"/>',
  lock: '<rect x="5" y="11" width="14" height="9" rx="1.500"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  book: '<path d="M12 6c-2-1.300-4.500-2-8-2v14c3.500 0 6 .7 8 2 2-1.300 4.500-2 8-2V4c-3.500 0-6 .7-8 2zM12 6v14"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.500 2"/>',
  chat: '<path d="M5 5h14a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1h-8l-4.500 3.500V17H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z"/>',
  calendar: '<rect x="4" y="5" width="16" height="15" rx="1.500"/><path d="M4 10h16M8 3v4M16 3v4"/>',
  phone: '<path d="M6 3h3l1.500 5-2 1.500a12 12 0 0 0 6 6l1.500-2 5 1.500v3a2 2 0 0 1-2 2A16 16 0 0 1 4 5a2 2 0 0 1 2-2z"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="1.500"/><path d="m3.500 6.500 8.500 7 8.500-7"/>',
  pin: '<path d="M12 21s-6.500-6-6.500-11a6.500 6.500 0 0 1 13 0c0 5-6.500 11-6.500 11z"/><circle cx="12" cy="10" r="2.300"/>',
  zap: '<path d="M13 3 5 13.500h6L10 21l9-11h-6.500L13 3z"/>',
  plane: '<path d="m3 11 18-7-7 18-2.500-7.500L3 11z"/>',
  heart: '<path d="M12 20s-7.500-4.600-7.500-10A4.500 4.500 0 0 1 12 7a4.500 4.500 0 0 1 7.500 3c0 5.400-7.500 10-7.500 10z"/>',
  home: '<path d="m4 11 8-7 8 7M6 9.500V20h12V9.500M10 20v-6h4v6"/>',
  calculator: '<rect x="5" y="3" width="14" height="18" rx="1.500"/><path d="M8.500 7.500h7"/><path stroke-width="2.200" d="M8.500 12h.01M12 12h.01M15.500 12h.01M8.500 16h.01M12 16h.01M15.500 16h.01"/>',
  download: '<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.700 0l3-3a4 4 0 0 0-5.700-5.700l-1 1M14 10a4 4 0 0 0-5.700 0l-3 3a4 4 0 0 0 5.700 5.700l1-1"/>',
  rss: '<path d="M5 5a14 14 0 0 1 14 14M5 11a8 8 0 0 1 8 8"/><circle cx="6" cy="18" r="1.200"/>',
  users: '<circle cx="9" cy="8" r="3.200"/><path d="M3 20a6 6 0 0 1 12 0M16 5.200a3.200 3.200 0 0 1 0 5.600M17.500 14.500A6 6 0 0 1 21 20"/>',
  cloud: '<path d="M7 18a4 4 0 0 1-.6-7.960A6 6 0 0 1 18 9.500a4.250 4.250 0 0 1-.5 8.500H7z"/>',
  refresh: '<path d="M4 12a8 8 0 0 1 14-5.300L20 9M20 4v5h-5M20 12a8 8 0 0 1-14 5.300L4 15M4 20v-5h5"/>',
  file: '<path d="M7 3h7l5 5v12a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM14 3v5h5"/>',
  layers: '<path d="m12 4 9 4.500-9 4.500-9-4.500L12 4zM3 12.500l9 4.500 9-4.500M3 16.500 12 21l9-4.500"/>',
  flag: '<path d="M5 21V4M5 4h13l-2.500 4.500L18 13H5"/>',
  folder: '<path d="M3 7a1 1 0 0 1 1-1h5l2 2.500h9a1 1 0 0 1 1 1V18a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V7z"/>',
  bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.500 2h-15L6 16zM10 20.500a2.200 2.200 0 0 0 4 0"/>',
  pen: '<path d="M4 20h4L19.500 8.500a2.100 2.100 0 0 0-3-3L5 17v3zM14.500 7.500l3 3"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.200"/>',
  moon: '<path d="M20 14.500A8 8 0 0 1 9.500 4a8 8 0 1 0 10.500 10.500z"/>'
};

export function icon(name, cls = '') {
  const body = P[name];
  if (!body) throw new Error(`Unknown icon: ${name}`);
  return `<svg class="icon${cls ? ' ' + cls : ''}" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${body}</svg>`;
}

// Brand mark: a wall and two arches (the gateways of Bassein Fort, turned on their side) that read as a B.
// The same geometry is used by build/og.mjs, build/tools/make-icons.py, favicon.svg and logo.svg.
export const MARK = {
  box: '0 0 57 100',
  frame: 'M0 0h12v100H0zM17 0h8a23 23 0 0 1 0 46h-8v-9h8a14 14 0 0 0 0-28h-8zM17 48h14a26 26 0 0 1 0 52H17v-9h14a17 17 0 0 0 0-34H17z',
  core: 'M17 14h8a9 9 0 0 1 0 18h-8zM17 62h14a12 12 0 0 1 0 24H17z'
};
export function mark({ frame = 'currentColor', core = 'var(--mark-core, #8d98f0)', cls = '' } = {}) {
  return `<svg class="mark${cls ? ' ' + cls : ''}" viewBox="${MARK.box}" aria-hidden="true" focusable="false"><path fill="${frame}" d="${MARK.frame}"/><path fill="${core}" d="${MARK.core}"/></svg>`;
}

export const iconNames = Object.keys(P);
