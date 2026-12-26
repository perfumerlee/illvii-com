#!/usr/bin/env python3
"""Read public config and check/refresh the dated, crawlable price references.
Usage: python3 _seo/sync_public_prices.py [--apply]
No customer data, POST requests, private sheet access, or automatic publishing.
"""
import argparse, datetime, json, pathlib, re, urllib.request, xml.etree.ElementTree as ET
ROOT = pathlib.Path(__file__).resolve().parents[1]
PAGES = ("guide/development-cost/index.html", "guide/fragrance-development/index.html")
ALLOWED = {"FRAGRANCE", "REVISION", "BOTTLE15", "BOTTLE30", "BOTTLE50", "BOTTLE100", "STD1", "STD4", "LABEL_CUSTOM", "CARTON50"}
RX = re.compile(r"(<!-- price:([A-Z0-9_]+) -->)(.*?)(<!-- /price -->)")
def refresh(config, apply=False):
    if config.get("ok") is not True or not isinstance(config.get("prices"), list):
        raise ValueError("Public price config is invalid; no changes made")
    if config.get("vatRate") != 0.1:
        raise ValueError("VAT policy changed; review all documents manually")
    prices = {}
    for item in config["prices"]:
        k, n = item.get("id"), item.get("price")
        if k not in ALLOWED: continue
        if k in prices or type(n) is not int or n < 0:
            raise ValueError(f"Invalid or duplicate public price: {k}")
        prices[k] = n
    if not all(k in prices and prices[k] > 0 for k in ("FRAGRANCE", "REVISION")):
        raise ValueError("Fragrance or revision price missing; review availability before publication")
    day = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=9))).date().isoformat()
    changes = {}
    for rel in PAGES:
        file = ROOT / rel
        before = file.read_text(encoding="utf-8")
        def repl(m):
            opening, k, previous, closing = m.groups()
            if k not in ALLOWED: raise ValueError(f"Unexpected price marker: {k}")
            value = f"{prices[k]:,}원" if prices.get(k, 0) > 0 else "실시간 견적 확인"
            if value != previous: print(f"{rel}: {k}: {previous} -> {value}")
            return opening + value + closing
        after = RX.sub(repl, before)
        if after != before:
            d = day.replace("-", ".")
            after = re.sub(r'<time datetime="\d{4}-\d{2}-\d{2}"( data-price-date)?>\d{4}\.\d{2}\.\d{2}</time>', lambda m: f'<time datetime="{day}"{m[1] or ""}>{d}</time>', after)
            after = re.sub(r'"dateModified":"\d{4}-\d{2}-\d{2}"', f'"dateModified":"{day}"', after)
            changes[rel] = after
    if not changes:
        print("No public price changes"); return
    if not apply:
        print("Check only. Review the changes, then run --apply."); return
    sitemap = ROOT / "sitemap.xml"
    xml = sitemap.read_text(encoding="utf-8")
    for rel in changes:
        url = "https://illvii.com/" + rel.removesuffix("index.html")
        xml, hits = re.subn(r"(<loc>" + re.escape(url) + r"</loc><lastmod>)\d{4}-\d{2}-\d{2}(</lastmod>)", lambda m: m[1]+day+m[2], xml)
        if hits != 1: raise ValueError("Missing or duplicate sitemap entry: " + url)
    ET.fromstring(xml)
    for rel, html in changes.items():
        (ROOT / rel).write_text(html, encoding="utf-8")
    sitemap.write_text(xml, encoding="utf-8")
    print("Updated local references and sitemap. Review git diff and publish deliberately.")
if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("--apply", action="store_true")
    args = p.parse_args()
    endpoint = re.search(r"const API='([^']+)'", (ROOT/"index.html").read_text(encoding="utf-8")).group(1)
    if not re.fullmatch(r"https://script\.google\.com/macros/s/[A-Za-z0-9_-]+/exec", endpoint):
        raise SystemExit("Unexpected config URL")
    with urllib.request.urlopen(endpoint + "?action=config", timeout=30) as response:
        config = json.load(response)
    refresh(config, args.apply)
