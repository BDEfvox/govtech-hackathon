import json
import sys
import unittest
from pathlib import Path

HIER = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(HIER))
import beoordeel as b  # noqa: E402
import haal_op as h  # noqa: E402


def voorbeeld(naam):
    return json.loads((HIER / "voorbeelden" / f"{naam}.json").read_text(encoding="utf-8"))


def status(uitslag, regel):
    return next(x["status"] for x in uitslag["regels"] if x["id"] == regel)


def snap(commits, bijdragers=None, licentie="MIT", release="2026-11-01"):
    return {"project": "t", "peildatum": "2026-12-01", "licentie": licentie,
            "laatste_release": release, "bijdragers": bijdragers or {}, "commits": commits}


class Voorbeelden(unittest.TestCase):
    def test_eindoordelen(self):
        self.assertEqual(b.beoordeel(voorbeeld("voorbeeld-gemeenschapsproject"))["oordeel"], "levensvatbaar")
        self.assertEqual(b.beoordeel(voorbeeld("voorbeeld-bedrijfsproject"))["oordeel"], "nader onderzoek")
        self.assertEqual(b.beoordeel(voorbeeld("voorbeeld-hobbyproject"))["oordeel"], "niet levensvatbaar")

    def test_deterministisch(self):
        s = voorbeeld("voorbeeld-bedrijfsproject")
        self.assertEqual(b.beoordeel(s), b.beoordeel(json.loads(json.dumps(s))))

    def test_elke_regel_heeft_reden_en_uitkomst(self):
        u = b.beoordeel(voorbeeld("voorbeeld-bedrijfsproject"))
        self.assertEqual(len(u["regels"]), 9)
        for x in u["regels"]:
            self.assertTrue(x["waarom"])
            self.assertIn(x["status"], {"voldoet", "voldoet niet", "onbekend"})

    def test_markdown_export(self):
        md = b.als_markdown(b.beoordeel(voorbeeld("voorbeeld-gemeenschapsproject")))
        self.assertIn("Oordeel: levensvatbaar", md)
        self.assertEqual(md.count("| LV-"), 9)


class Regels(unittest.TestCase):
    def test_oude_commits_tellen_niet(self):
        c = [{"auteur": f"p{i}", "datum": "2025-11-30"} for i in range(10)]
        self.assertEqual(b.metingen(snap(c))["LV-1"], 0)

    def test_drempel_precies_gehaald(self):
        c = [{"auteur": f"p{i}", "datum": "2026-11-01"} for i in range(5)]
        self.assertEqual(status(b.beoordeel(snap(c)), "LV-1"), "voldoet")

    def test_onbekende_organisatie_is_geen_gok(self):
        c = [{"auteur": "a", "datum": "2026-11-01"}] * 3 + [{"auteur": "b", "datum": "2026-11-01"}]
        u = b.beoordeel(snap(c, {"a": {}, "b": {"organisatie": "x"}}))
        self.assertEqual(status(u, "LV-3"), "onbekend")
        self.assertEqual(status(u, "LV-4"), "onbekend")

    def test_eu_aandeel(self):
        c = [{"auteur": "a", "datum": "2026-11-01"}] * 2 + [{"auteur": "b", "datum": "2026-11-01"}]
        u = b.beoordeel(snap(c, {"a": {"land": "NL"}, "b": {"land": "US"}}))
        self.assertEqual(status(u, "LV-5"), "voldoet")
        u = b.beoordeel(snap(c, {"a": {"land": "GB"}, "b": {"land": "NL"}}))
        self.assertEqual(status(u, "LV-5"), "voldoet niet")

    def test_licentie(self):
        c = [{"auteur": "a", "datum": "2026-11-01"}]
        self.assertEqual(status(b.beoordeel(snap(c, licentie="EUPL-1.2")), "LV-9"), "voldoet")
        self.assertEqual(status(b.beoordeel(snap(c, licentie="BUSL-1.1")), "LV-9"), "voldoet niet")
        self.assertEqual(status(b.beoordeel(snap(c, licentie=None)), "LV-9"), "onbekend")

    def test_harde_regel_wint(self):
        c = [{"auteur": f"p{i}", "datum": "2026-11-01"} for i in range(6)]
        self.assertEqual(b.beoordeel(snap(c, licentie="SSPL-1.0"))["oordeel"], "niet levensvatbaar")


class Ophalen(unittest.TestCase):
    def test_land_alleen_uit_tabel(self):
        self.assertEqual(h.land_uit_locatie("Utrecht, The Netherlands"), "NL")
        self.assertIsNone(h.land_uit_locatie("Earth"))
        self.assertIsNone(h.land_uit_locatie("Berlin / London"))  # tegenstrijdig
        self.assertIsNone(h.land_uit_locatie(None))

    def test_organisatie_normaliseren(self):
        self.assertEqual(h.organisatie_uit_company("@Acme B.V."), "acme")
        self.assertIsNone(h.organisatie_uit_company("  "))


if __name__ == "__main__":
    unittest.main()
