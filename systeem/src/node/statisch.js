// Statische bestanden voor de lokale server: alleen de genoemde mappen, met controle op padtraversal en symlinks.
import fs from 'node:fs';
import path from 'node:path';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
};

/** `koppelingen` is een lijst `{ prefix, map }`; wat onder geen prefix valt, bestaat niet. */
export function maakStatisch(koppelingen) {
  /** Vertaal een URL-pad naar een bestand op schijf, of null. */
  function bestandVoor(urlPad) {
    let pad;
    try {
      pad = decodeURIComponent(String(urlPad).split('?')[0].split('#')[0]);
    } catch {
      return null;
    }
    const k = koppelingen.find((x) => pad.startsWith(x.prefix));
    if (!k || pad.includes('\0')) return null;
    let bestand = path.resolve(k.map, pad.slice(k.prefix.length).replace(/^\/+/, ''));
    try {
      if (fs.statSync(bestand).isDirectory()) bestand = path.join(bestand, 'index.html');
      const echt = fs.realpathSync(bestand);
      return echt.startsWith(fs.realpathSync(k.map) + path.sep) && fs.statSync(echt).isFile() ? echt : null;
    } catch (e) {
      if (e.code === 'ENOENT' || e.code === 'ENOTDIR') return null;
      throw e;
    }
  }

  /** Serveer het bestand achter `urlPad` op `res`. Geeft false terug als er niets te sturen is. */
  function serveer(res, urlPad, { alleenKop = false } = {}) {
    const bestand = bestandVoor(urlPad);
    if (!bestand) return false;
    res.writeHead(200, { 'content-type': MIME[path.extname(bestand)] ?? 'application/octet-stream' });
    if (alleenKop) res.end();
    else fs.createReadStream(bestand).on('error', () => res.destroy()).pipe(res);
    return true;
  }

  return { bestandVoor, serveer };
}
