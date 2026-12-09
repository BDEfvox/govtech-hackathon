// Neemt elke AI-aanroep op: wat erin ging (prompt of Metis-vragen), wat eruit kwam (ruw antwoord), tokens,
// energie en tijd. Alleen voor opnames voor het proeflab (scripts/neem-spoor-op.mjs); de API gebruikt dit niet,
// want een volledig spoor is enkele honderden kilobytes en hoort niet in elke analyse.
// Er komen geen headers of sleutels in het spoor: alleen de argumenten en antwoorden van chat() en beslis().

function kortImpact(impact) {
  if (!impact) return null;
  return {
    energieWh: impact.energieWh ?? null,
    co2Gram: impact.co2Gram ?? null,
    inferentieMs: impact.inferentieMs ?? null,
    invoerTokens: impact.invoerTokens ?? null,
    uitvoerTokens: impact.uitvoerTokens ?? null,
  };
}

/**
 * Verpakt een provider zodat elke aanroep in `spoor.aanroepen` komt. Zet `spoor.fase` en `spoor.stuk` vóór elk
 * stuk AI-werk; aanroepen die tegelijk lopen, krijgen dezelfde fase en hetzelfde stuk.
 * @returns {{ provider: object, spoor: { fase: string|null, stuk: number|null, aanroepen: object[] } }}
 */
export function metSpoor(provider, { klok = () => Date.now() } = {}) {
  const spoor = { fase: null, stuk: null, aanroepen: [] };

  async function neem(soort, invoer, roep) {
    const rec = { nr: spoor.aanroepen.length + 1, stuk: spoor.stuk, fase: spoor.fase, soort, ...invoer, fout: null };
    spoor.aanroepen.push(rec);
    const begin = klok();
    try {
      const r = await roep();
      rec.ms = klok() - begin;
      return { rec, r };
    } catch (e) {
      rec.ms = klok() - begin;
      rec.fout = e?.message || String(e);
      throw e;
    }
  }

  const verpakt = {
    ...provider,
    async chat(o) {
      const { rec, r } = await neem('chat', { systeem: o.systeem ?? null, gebruiker: o.gebruiker, maxTokens: o.maxTokens ?? null }, () => provider.chat(o));
      Object.assign(rec, { model: r.model ?? null, antwoord: r.tekst, afgekapt: !!r.afgekapt, impact: kortImpact(r.impact) });
      return r;
    },
    async beslis(o) {
      const vragen = (o.vragen || []).map((v) => ({ id: v.id, type: v.type, vraag: v.vraag }));
      const { rec, r } = await neem('metis', { state: o.state, vragen }, () => provider.beslis(o));
      Object.assign(rec, {
        model: r.model ?? null,
        antwoorden: (r.antwoorden || []).map((a) => ({ id: a.id, antwoord: a.antwoord, kans: a.kans })),
        impact: kortImpact(r.impact),
      });
      return r;
    },
  };
  return { provider: verpakt, spoor };
}
