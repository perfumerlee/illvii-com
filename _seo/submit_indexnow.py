#!/usr/bin/env python3
"""Submit only explicitly selected changed public URLs after production deployment."""
import argparse, json, pathlib, urllib.request
p = argparse.ArgumentParser()
p.add_argument("urls", nargs="+")
args = p.parse_args()
host = "illvii.com"
key = "8e7fbd3650a94b32919ec2640a1c67b1"
for url in args.urls:
    if not url.startswith("https://" + host + "/") or "#" in url or "?" in url:
        raise SystemExit("Use clean illvii.com canonical URLs only.")
with urllib.request.urlopen(f"https://{host}/{key}.txt", timeout=20) as r:
    if r.read().decode().strip() != key: raise SystemExit("Key not yet deployed")
body = json.dumps({"host":host,"key":key,"keyLocation":f"https://{host}/{key}.txt","urlList":list(dict.fromkeys(args.urls))}).encode()
request = urllib.request.Request("https://api.indexnow.org/indexnow", data=body, headers={"Content-Type":"application/json; charset=utf-8"}, method="POST")
with urllib.request.urlopen(request, timeout=30) as result:
    print(f"IndexNow HTTP {result.status}. Submission is not indexing.")
