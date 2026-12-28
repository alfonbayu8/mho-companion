#!/usr/bin/env python3
"""Static portal preview; no advertising scripts, directory listing, or player DB."""
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit
import argparse
import threading
import webbrowser

HOST, PORT = "127.0.0.1", 8767
MIME = {".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8",
        ".mjs": "text/javascript; charset=utf-8", ".png": "image/png", ".webp": "image/webp",
        ".txt": "text/plain; charset=utf-8", ".xml": "application/xml; charset=utf-8"}

def make_server(root, port=PORT):
    root = root.resolve()
    allowed = {}
    for p in root.rglob("*"):
        if p.is_symlink():
            raise ValueError("Symlink not allowed")
        if not p.is_file():
            continue
        rel = p.relative_to(root).as_posix()
        if rel == "_headers":
            continue
        if p.suffix not in MIME or "private-reference" in rel or "backup" in rel.lower() and rel not in {"guides/local-backup/index.html", "en/guides/local-backup/index.html"}:
            raise ValueError("Unexpected portal file: " + rel)
        allowed["/" + rel] = p
        if p.name == "index.html":
            allowed["/" + (rel[:-len("index.html")])] = p
    if "/" not in allowed:
        raise ValueError("Incomplete portal")
    class Handler(BaseHTTPRequestHandler):
        def serve(self, body):
            if self.headers.get("Host") != f"{HOST}:{self.server.server_port}":
                self.send_error(403); return
            p = allowed.get(urlsplit(self.path).path)
            if p is None:
                self.send_error(404); return
            data = p.read_bytes()
            self.send_response(200)
            self.send_header("Content-Type", MIME[p.suffix])
            self.send_header("Content-Security-Policy", "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src 'none'; frame-ancestors 'none'; object-src 'none'; base-uri 'self'; form-action 'none'")
            self.send_header("X-Content-Type-Options", "nosniff")
            self.send_header("X-Robots-Tag", "noindex, nofollow")
            self.send_header("Referrer-Policy", "no-referrer")
            self.send_header("Content-Length", str(len(data)))
            self.end_headers()
            if body:
                self.wfile.write(data)
        def do_GET(self): self.serve(True)
        def do_HEAD(self): self.serve(False)
    return ThreadingHTTPServer((HOST, port), Handler)

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--no-browser", action="store_true")
    args = parser.parse_args()
    here = Path(__file__).resolve().parent
    try:
        server = make_server(here / "dist-portal" if (here / "dist-portal").is_dir() else here.parent / "dist-portal")
    except (ValueError,OSError) as exc:
        print("Portal tidak dapat dibuka:", exc); return 1
    url = f"http://{HOST}:{PORT}/"
    print("MHO Companion public portal preview:", url, "\nIklan belum aktif. Buka Companion lokal di port 8765 secara terpisah.", flush=True)
    if not args.no_browser:
        threading.Thread(target=lambda: webbrowser.open(url), daemon=True).start()
    try: server.serve_forever()
    except KeyboardInterrupt: pass
    finally: server.server_close()
    return 0
if __name__ == "__main__": raise SystemExit(main())
