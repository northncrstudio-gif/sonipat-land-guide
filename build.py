"""Build the static landing site into docs/ (the folder GitHub Pages serves).

    python build.py          real build: the form appears only when site.json has form_endpoint,
                             collector_name and retention. Until then no visitor data is collected.
    python build.py --demo   preview into demo/: shows the form, which sends nothing.

No env variables. Nothing secret belongs in this repo: everything in it is public.
"""
import json
import shutil
import sys
from html import escape
from pathlib import Path
from string import Template
from urllib.parse import quote

ROOT = Path(__file__).parent


def form_ready(cfg: dict) -> bool:
    filled = [bool(cfg[k].strip()) for k in ("form_endpoint", "collector_name", "retention")]
    if filled[0] and not all(filled):
        raise SystemExit("form_endpoint needs collector_name and retention too: a visitor must be told who collects the data")
    if filled[0] and not cfg["form_endpoint"].startswith("https://"):
        raise SystemExit("form_endpoint must be https")
    return all(filled)


def tpl(file: str, **kw: str) -> str:
    return Template((ROOT / "templates" / file).read_text(encoding="utf-8")).substitute(kw)


def build(demo: bool = False) -> Path:
    cfg = json.loads((ROOT / "site.json").read_text(encoding="utf-8"))
    live = form_ready(cfg)
    form_on = live or demo
    out = ROOT / ("demo" if demo else "docs")
    (out / "img").mkdir(parents=True, exist_ok=True)
    name, email = escape(cfg["channel_name"]), escape(cfg["contact_email"])
    collector = escape(cfg["collector_name"]) or "[DATA LENE WALE KA NAAM]"

    items = "\n".join(
        f'<li><strong>{escape(a)}</strong>' + ("" if form_on else f"<span>{escape(b)}</span>") + "</li>"
        for a, b in cfg["checklist"])
    text = f"Plot lene se pehle 10 check ({cfg['channel_name']}):\n" + "\n".join(
        f"{i}. {a}: {b}" for i, (a, b) in enumerate(cfg["checklist"], 1))
    if form_on:
        card = tpl("card_form.html", collector=collector,
                   endpoint=escape(cfg["form_endpoint"] if live and not demo else ""),
                   areas="".join(f"<option>{escape(a)}</option>" for a in cfg["areas"]))
        cta = "Free checklist lo"
    else:
        card = tpl("card_open.html", share="https://wa.me/?text=" + quote(text))
        cta = "Checklist dekho"
    canonical = f'<link rel="canonical" href="{escape(cfg["base_url"])}">' if cfg["base_url"] else ""
    (out / "index.html").write_text(tpl(
        "index.html", name=name, slug=escape(cfg["channel_slug"]), card=card, cta=cta, items=items, canonical=canonical,
        robots='<meta name="robots" content="noindex">' if demo else ""), encoding="utf-8")
    collected = tpl("privacy_form_on.html", collector=collector, email=email,
                    retention=escape(cfg["retention"]) or "[KITNE SAMAY TAK]") if form_on else tpl("privacy_form_off.html")
    (out / "privacy.html").write_text(tpl(
        "privacy.html", name=name, email=email, date=escape(cfg["policy_date"]), collected=collected), encoding="utf-8")
    for f in ("style.css", "app.js"):
        shutil.copyfile(ROOT / "templates" / f, out / f)
    if demo:
        shutil.copyfile(ROOT / "docs" / "img" / "khet.jpg", out / "img" / "khet.jpg")
    (out / ".nojekyll").touch()
    return out


if __name__ == "__main__":
    print(build("--demo" in sys.argv))
