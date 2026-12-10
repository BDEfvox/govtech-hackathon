// D1-opslag voor dossiers en de stand van het Kantoor (Cloudflare Worker). De bestaande tabel heet 'analyses' (zie schema.sql).
export function maakD1Opslag(db) {
  return {
    async lees(id) {
      const rij = await db.prepare('SELECT data FROM analyses WHERE id = ?1').bind(id).first();
      return rij ? JSON.parse(rij.data) : null;
    },
    async schrijf(sessie) {
      if (typeof sessie?.id !== 'string' || !sessie.id.trim()) throw new Error('Ongeldig sessie-id.');
      await db.prepare(
        'INSERT INTO analyses (id, naam, status, bijgewerkt, data) VALUES (?1, ?2, ?3, ?4, ?5) ' +
        'ON CONFLICT(id) DO UPDATE SET naam = excluded.naam, status = excluded.status, bijgewerkt = excluded.bijgewerkt, data = excluded.data',
      ).bind(sessie.id, (sessie.invoer && sessie.invoer.naam) || null, sessie.status, sessie.bijgewerkt || sessie.aangemaakt, JSON.stringify(sessie)).run();
    },
  };
}
