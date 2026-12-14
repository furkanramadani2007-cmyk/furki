// Eigenes Icon-Set für Hood Barber 32: 24er Raster, 1.5er Strich, runde Enden.
// Jede Form bekommt pathLength="1", damit die Linien sich beim Einblenden "zeichnen".
const ICONS = {
  scissors: '<circle cx="6.5" cy="6.5" r="2.8"/><circle cx="6.5" cy="17.5" r="2.8"/><path d="M8.6 8.4 20 17.8"/><path d="M8.6 15.6 20 6.2"/><circle cx="13.2" cy="12" r=".6"/>',
  clipper: '<rect x="7.5" y="8.5" width="9" height="12.5" rx="3"/><path d="M8 8.5V5.2h8v3.3"/><path d="M9.5 5.2V3M12 5.2V3M14.5 5.2V3"/><path d="M10.5 14h3"/><path d="M10.5 16.8h3"/>',
  razor: '<path d="M4.2 19.8 10 14"/><path d="M10 14 18.6 5.4a2.2 2.2 0 0 1 3.1 3.1L13 17.2"/><circle cx="10.6" cy="14.6" r="1"/><path d="M13.6 9.8l2 2"/>',
  comb: '<rect x="3" y="7" width="18" height="4.5" rx="1.4"/><path d="M5.5 11.5V17M8.5 11.5V17M11.5 11.5V17M14.5 11.5V17M17.5 11.5V15"/>',
  beard: '<path d="M5.5 7.5C5.5 4.8 8.4 3 12 3s6.5 1.8 6.5 4.5"/><path d="M5.5 7.5c0 6.8 2.6 13.5 6.5 13.5s6.5-6.7 6.5-13.5"/><path d="M8.6 13.2c1.2-1 2.4-1 3.4 0 1-1 2.2-1 3.4 0"/><path d="M10.5 17h3"/>',
  brow: '<path d="M3.5 13.5c2.8-3.4 14.2-3.4 17 0-2.8 3.4-14.2 3.4-17 0Z"/><circle cx="12" cy="13.5" r="2.2"/><path d="M4.5 7.5c3.6-2.6 11.4-2.6 15 0"/>',
  kid: '<circle cx="12" cy="13.5" r="6.5"/><path d="M12 7c-.2-2 1.2-3.6 3.2-3.6"/><path d="M9.5 15.5c1.4 1.2 3.6 1.2 5 0"/><path d="M9.6 12h.01M14.4 12h.01"/>',
  wax: '<path d="M12 3s6 6.4 6 11a6 6 0 0 1-12 0c0-4.6 6-11 6-11Z"/><path d="M9.2 14.6A2.8 2.8 0 0 0 12 17.4"/>',
  dye: '<path d="M14.5 3.5l6 6-7.8 7.8-6-6z"/><path d="M6.7 11.3 3.5 20.5l9.2-3.2"/><path d="M11 8l5 5"/>',
  wash: '<path d="M8 4s3.2 3.6 3.2 6.2a3.2 3.2 0 0 1-6.4 0C4.8 7.6 8 4 8 4Z"/><path d="M16 9.5s3.2 3.6 3.2 6.2a3.2 3.2 0 0 1-6.4 0c0-2.6 3.2-6.2 3.2-6.2Z"/>',
  coffee: '<path d="M4 9.5h12v4.5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5Z"/><path d="M16 11h1.5a2.5 2.5 0 0 1 0 5H16"/><path d="M8 3.5c-.8 1.2.8 1.8 0 3.2M12 3.5c-.8 1.2.8 1.8 0 3.2"/><path d="M3 21h14"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  pin: '<path d="M12 21s-6.5-6-6.5-11.2a6.5 6.5 0 0 1 13 0C18.5 15 12 21 12 21Z"/><circle cx="12" cy="9.8" r="2.3"/>',
  phone: '<path d="M6.5 3.5h3l1.5 4-2 1.3a10 10 0 0 0 6.2 6.2l1.3-2 4 1.5v3a2 2 0 0 1-2.2 2A16 16 0 0 1 4.5 5.7a2 2 0 0 1 2-2.2Z"/>',
  walk: '<circle cx="13.5" cy="4.5" r="1.8"/><path d="M10 21l2.2-5.5 2.6 2.2V21"/><path d="M12.2 15.5 13 9.8l3 2.7 2.5.5"/><path d="M13 9.8l-3.4 1.6L8 14.5"/>',
  cue: '<path d="M3.5 20.5 16 8"/><circle cx="18.5" cy="5.5" r="2.4"/><circle cx="8" cy="7.5" r="2.4"/>',
  pan: '<circle cx="10" cy="13" r="6.5"/><path d="M16.5 13H22"/><path d="M7.5 6c-.6-1 .6-1.6 0-2.6M11 6c-.6-1 .6-1.6 0-2.6"/>',
  plate: '<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="3.8"/><path d="M2.5 4v6M2.5 10v10M21.5 4c-1.6 1.6-1.6 5 0 6.6V20"/>',
  key: '<circle cx="8" cy="15" r="4.5"/><path d="M11.2 11.8 20 3"/><path d="M17 6l2.5 2.5M14.5 8.5l2 2"/>',
  bed: '<path d="M3 18V7"/><path d="M3 14h18v4"/><path d="M21 14v-3a3 3 0 0 0-3-3h-7v6"/><circle cx="7" cy="11" r="2"/>',
  dumbbell: '<path d="M6.5 12h11"/><rect x="3" y="8" width="3.5" height="8" rx="1"/><rect x="17.5" y="8" width="3.5" height="8" rx="1"/><path d="M1.5 10.5v3M22.5 10.5v3"/>',
  bag: '<path d="M5 8h14l-1.2 12.5H6.2Z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/>',
  arrow: '<path d="M5 12h14"/><path d="M13 6l6 6-6 6"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  insta: '<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.2 6.8h.01"/>',
  tiktok: '<path d="M14 3.5v11.2a3.8 3.8 0 1 1-3.8-3.8"/><path d="M14 3.5c.4 2.6 2.3 4.4 5 4.6"/>',
  spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M18.4 5.6l-2.8 2.8M8.4 15.6l-2.8 2.8"/>',
};

export function icon(name, cls = '') {
  const body = (ICONS[name] || '').replace(/<(path|circle|rect)/g, '<$1 pathLength="1"');
  return `<svg class="ic ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
}

// Ersetzt alle <i data-icon="name"></i> im Dokument durch Inline-SVGs
export function mountIcons(root = document) {
  root.querySelectorAll('i[data-icon]').forEach((el) => {
    el.outerHTML = icon(el.dataset.icon, el.className);
  });
}
