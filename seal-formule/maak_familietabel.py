"""Schrijft APPLICATIEFAMILIES.md uit applicatiefamilies.yaml en de matrix. Deterministisch."""
from pathlib import Path

from matrix import FAMILIES, LABEL, familie

UIT = Path(__file__).with_name("APPLICATIEFAMILIES.md")


def tabel():
    regels = [
        "# Applicatiefamilies: K, D, ATLAS en SEAL-eis",
        "",
        f"**Status: {LABEL}.** Gemaakt door `maak_familietabel.py`; niet met de hand bewerken. "
        "Niet getoetst door een jurist of inkoopdeskundige.",
        "",
        "| Familie | K | D | ATLAS | Eis | Streef | Onderbouwing |",
        "|---|---|---|---|---|---|---|",
    ]
    for naam in FAMILIES["families"]:
        u = familie(naam)
        regels.append(f"| {naam} | K{u['K']} | D{u['D']} | {u['atlas']} | {u['eis']} | {u['streef']} | {u['onderbouwing']} |")
    return "\n".join(regels) + "\n"


if __name__ == "__main__":
    UIT.write_text(tabel(), encoding="utf-8")
    print(f"geschreven: {UIT}")
