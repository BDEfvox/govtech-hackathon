CREATE TABLE IF NOT EXISTS analyses (
  id TEXT PRIMARY KEY,
  naam TEXT,
  status TEXT,
  bijgewerkt TEXT,
  data TEXT NOT NULL
);

-- Tellers van de limiet op de modeleindpunten (src/limiet.js). Eén rij per venster; verlopen rijen worden gewist.
CREATE TABLE IF NOT EXISTS limiet (
  sleutel TEXT PRIMARY KEY,
  n INTEGER NOT NULL,
  verloopt INTEGER NOT NULL
);
