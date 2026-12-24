// Plays the ready-made voice files in /voice. If a line has no file, the caller's fallback is used. No keys here: the files are made beforehand by voice-maker.
const base = new URL('./voice/', import.meta.url).href, slug = t => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);
let tried = false, have = new Set(), cur = null; const files = new Map(); const listed = fetch(base + 'index.json').then(r => r.ok ? r.json() : []).then(l => { have = new Set(l); }).catch(() => {});
export const hush = () => { if (cur) { cur.pause(); cur = null; } };
export const hold = on => { if (!cur || cur.ended) return; if (on) cur.pause(); else cur.play().catch(() => {}); }; // the voice stops and carries on with the game
export function speak(text, { volume = 1, fallback, onLength } = {}) {
  const k = slug(text); if (!have.size && !tried) { listed.then(() => { tried = true; speak(text, { volume, fallback, onLength }); }); return; } if (!have.has(k)) { fallback?.(); return; } hush(); let a = files.get(k); if (!a) files.set(k, a = new Audio(base + k + '.mp3')); a.currentTime = 0; a.volume = volume; cur = a;
  if (onLength) { if (a.duration) onLength(a.duration); else a.addEventListener('loadedmetadata', () => onLength(a.duration), { once: true }); } a.play().catch(e => { if (cur === a && e.name !== 'AbortError') fallback?.(); }); // a line that was cut short by the next one is not a failure
}
