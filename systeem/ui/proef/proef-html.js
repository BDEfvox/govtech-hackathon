// Gedeelde HTML-opmaak voor de weergave van opnames.
export const E = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

export function profielGeschiedenisHtml(p) {
  return (p.geschiedenis ?? []).map((g) => `<span class="pf-rk">SEAL-${E(g.van)} → SEAL-${E(g.naar)}: ${E(g.reden)} (${E(g.door)})</span>`).join('');
}

export function bronLinkHtml(waarde) {
  if (typeof waarde !== 'string') return '';
  try {
    const url = new URL(waarde);
    if (url.protocol === 'https:' || url.protocol === 'http:') {
      return ` <a href="${E(url.href)}" target="_blank" rel="noopener">openen ↗</a>`;
    }
  } catch {
    // Een onleesbare URL uit de opname levert geen link op.
  }
  return '';
}
