export const icon = (name, size = 56) => {
  const paths = {
    malen: '<path d="m12 18 7-7-6-6-7 7-2 8z"/><path d="m13 7 6 6M4 20h17"/>',
    foto: '<rect x="3" y="6" width="18" height="15" rx="3"/><circle cx="12" cy="13.5" r="3.5"/><path d="m7 6 1.5-3h7L17 6"/>',
    wesen: '<path d="M12 3c-2-2-5 0-4 3-4-1-6 2-3 5-3 2-1 6 3 5-1 4 3 6 5 3 3 3 6 0 4-3 4 0 5-4 2-6 3-3 0-6-3-4 0-4-3-5-4-3Z"/><circle cx="9" cy="10" r="1"/><circle cx="15" cy="10" r="1"/><path d="M9 14q3 3 6 0"/>',
    zahlen: '<path d="M7 7h3v11M7 18h10M15 7h3v4l-6 7h6"/>',
    weg: '<path d="M4 20 9 4l6 16 5-16"/><path d="M6 14h2m5-5h2m3 7h2"/>',
    puzzle: '<path d="M4 4h6a2 2 0 1 1 4 0h6v6a2 2 0 1 0 0 4v6h-6a2 2 0 1 1-4 0H4v-6a2 2 0 1 0 0-4z"/>',
    friseur: '<path d="M5 5 19 19M19 5 5 19"/><circle cx="5" cy="5" r="3"/><circle cx="19" cy="5" r="3"/><path d="M10 10 5 15m9-5 5 5"/>',
    musik: '<path d="M9 18V5l12-2v13M9 8l12-2"/><ellipse cx="6" cy="18" rx="3" ry="2"/><ellipse cx="18" cy="16" rx="3" ry="2"/>',
    memory: '<rect x="3" y="4" width="8" height="9" rx="2"/><rect x="13" y="4" width="8" height="9" rx="2"/><path d="M7 8h.1m10-.1h.1M7 17h10"/>',
    eltern: '<path d="M12 3 4 6v5c0 5 3 8 8 10 5-2 8-5 8-10V6z"/><path d="m9 12 2 2 4-5"/>',
    zurueck: '<path d="m14 5-7 7 7 7"/><path d="M7 12h13"/>',
    lupe: '<circle cx="10" cy="10" r="6"/><path d="m14.5 14.5 5 5"/>',
    loeschen: '<path d="M4 7h16M9 7V4h6v3m3 0-1 13H7L6 7"/>',
    drucken: '<path d="M6 9V3h12v6M6 17H4V9h16v8h-2M6 14h12v7H6z"/>',
    ton: '<path d="M4 10v4h4l5 4V6l-5 4z"/><path d="M16 9q4 3 0 6m2-9q7 6 0 12"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
  };
  const shape = paths[name] || paths.malen;
  return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${shape}</svg>`;
};

export function element(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (key === 'class') node.className = value;
    else if (key === 'text') node.textContent = value;
    else if (key === 'html') node.innerHTML = value;
    else if (key.startsWith('on') && typeof value === 'function') node.addEventListener(key.slice(2).toLowerCase(), value);
    else if (value !== undefined && value !== null) node.setAttribute(key, String(value));
  }
  for (const child of children) node.append(child instanceof Node ? child : document.createTextNode(String(child)));
  return node;
}

export function button(text, onClick, opts = {}) {
  const node = element('button', { type: 'button', class: opts.class || 'knopf', 'aria-label': opts.label || text, ...(opts.attrs || {}) }, []);
  if (opts.icon) node.append(element('span', { class: 'knopf-bild', html: icon(opts.icon, opts.size || 42) }));
  if (text) node.append(element('span', { class: 'knopf-text', text }));
  node.addEventListener('click', onClick);
  return node;
}

/** Fertig ausgemaltes Motiv, scharf vergrößert und durchsichtig, wo nichts ist. */
export function motivBild(motiv, seite = 384) {
  const n = motiv.rows.length, z = Math.max(1, Math.floor(seite / n)), c = document.createElement('canvas'), g = c.getContext('2d'); c.width = c.height = n * z;
  motiv.rows.forEach((r, y) => [...r].forEach((f, x) => { if (f !== '.') { g.fillStyle = motiv.pal[parseInt(f, 36) - 1].hex; g.fillRect(x * z, y * z, z, z); } })); return c;
}
