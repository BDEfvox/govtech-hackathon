// D1-opslag voor de tellers van de limiet (tabel 'limiet', zie schema.sql). Interface: zie src/limiet.js.
export function maakD1LimietOpslag(db, { nu = () => new Date(), logFout = console.error } = {}) {
  return {
    async verhoog(sleutel, verlooptMs) {
      const n = await db.prepare(
        'INSERT INTO limiet (sleutel, n, verloopt) VALUES (?1, 1, ?2) ' +
        'ON CONFLICT(sleutel) DO UPDATE SET n = n + 1 RETURNING n',
      ).bind(sleutel, verlooptMs).first('n');
      if (!Number.isInteger(n)) throw new Error('De limietteller gaf geen getal terug.');
      // Opruimen bij een nieuw venster. Lukt dat niet, dan is het verzoek al wel geteld.
      if (n === 1) {
        try {
          await db.prepare('DELETE FROM limiet WHERE verloopt <= ?1').bind(nu().getTime()).run();
        } catch (e) {
          logFout(e);
        }
      }
      return n;
    },
  };
}
