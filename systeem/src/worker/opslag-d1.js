// D1 storage for analyses (Cloudflare Worker). Schema in schema.sql.
export function maakD1Opslag(db) {
  return {
    async lees(id) {
      const rij = await db.prepare('SELECT data FROM analyses WHERE id = ?1').bind(id).first();
      return rij ? JSON.parse(rij.data) : null;
    },
    async schrijf(analyse) {
      if (typeof analyse?.id !== 'string' || !analyse.id.trim()) throw new Error('Ongeldig analyse-id.');
      await db.prepare(
        'INSERT INTO analyses (id, naam, status, bijgewerkt, data) VALUES (?1, ?2, ?3, ?4, ?5) ' +
        'ON CONFLICT(id) DO UPDATE SET naam = excluded.naam, status = excluded.status, bijgewerkt = excluded.bijgewerkt, data = excluded.data',
      ).bind(analyse.id, (analyse.invoer && analyse.invoer.naam) || null, analyse.status, analyse.bijgewerkt || analyse.aangemaakt, JSON.stringify(analyse)).run();
    },
    async lijst() {
      // Meetbaar-resultaten staan in dezelfde tabel; ze horen niet in de lijst met analyses.
      const { results } = await db.prepare("SELECT id, naam, status, bijgewerkt FROM analyses WHERE status IS NOT 'meetbaar' ORDER BY bijgewerkt DESC LIMIT 100").all();
      return results;
    },
  };
}
