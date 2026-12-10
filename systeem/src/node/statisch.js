// Gedeelde statische bestandsserver voor lokale Node-servers (src/node/server.js en scripts/serveer-ui.mjs).
// Mapt URL-paden op mappen op schijf, met padtraversal- en symlink-controle, MIME-types en kern/-filter (scripts/kern.mjs).
import fs from 'node:fs';
import path from 'node:path';
import { isKernBestand } from '../../scripts/kern.mjs';

export const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
  '.woff2': 'font/woff2',
};

/**
 * Maak een bestandszoeker en -serveerder voor een geordende lijst van `{ prefix, map, kern?: boolean }`.
 * De eerste passende prefix beslist; een geblokkeerd pad (bijvoorbeeld onder kern/ of buiten map) valt nooit terug
 * op een bredere prefix.
 */
export function maakStatisch(koppelingen) {
  function vind(urlPad) {
    let pad;
    try {
      pad = decodeURIComponent(String(urlPad ?? '/').split('?')[0].split('#')[0]);
    } catch {
      return null;
    }
    if (pad.includes('\0')) return null;
    for (const k of koppelingen) {
      if (!pad.startsWith(k.prefix)) continue;
      const rel = pad.slice(k.prefix.length);
      if (k.kern) {
        if (!isKernBestand(rel)) return null;
        const b = path.resolve(k.map, rel);
        return b.startsWith(k.map + path.sep) ? { bestand: b, map: k.map } : null;
      }
      let b = path.resolve(k.map, rel.replace(/^\/+/, ''));
      if (b !== k.map && !b.startsWith(k.map + path.sep)) return null;
      if (fs.existsSync(b) && fs.statSync(b).isDirectory()) b = path.join(b, 'index.html');
      return { bestand: b, map: k.map };
    }
    return null;
  }

  /** Vertaal een URL-pad naar een bestand op schijf, of null. */
  const bestandVoor = (urlPad) => vind(urlPad)?.bestand ?? null;

  /** Serveer het bestand achter `urlPad` op `res`. Geeft true terug als het bestand is verzonden, anders false. */
  function serveer(res, urlPad, { alleenKop = false, cacheControl = null, onFout = null } = {}) {
    const gevonden = vind(urlPad);
    if (!gevonden) return false;
    let echtBestand;
    let echteMap;
    try {
      echtBestand = fs.realpathSync(gevonden.bestand);
      echteMap = fs.realpathSync(gevonden.map);
      if (!echtBestand.startsWith(echteMap + path.sep)) return false;
      if (!fs.statSync(echtBestand).isFile()) return false;
    } catch (e) {
      if (e.code === 'ENOENT' || e.code === 'ENOTDIR') return false;
      throw e;
    }
    const headers = { 'content-type': MIME[path.extname(echtBestand)] ?? 'application/octet-stream' };
    if (cacheControl) headers['cache-control'] = cacheControl;
    res.writeHead(200, headers);
    if (alleenKop) {
      res.end();
      return true;
    }
    const stream = fs.createReadStream(echtBestand);
    if (onFout) stream.on('error', onFout);
    stream.pipe(res);
    return true;
  }

  return { bestandVoor, serveer };
}
