#!/usr/bin/env python3
"""MHO Companion development preview. Static assets only, fixed IPv4 loopback origin."""
import argparse
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import threading
from urllib.parse import urlsplit
import webbrowser

HOST = "127.0.0.1"
PORT = 8765
MIME = {
    ".html": "text/html; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".webp": "image/webp",
    ".png": "image/png",
    ".webmanifest": "application/manifest+json",
    ".json": "application/json; charset=utf-8",
    ".txt": "text/plain; charset=utf-8",
}

def make_server(root, port=PORT, require_pwa=True):
    root = root.resolve()
    # Only the built application is served, never the ZIP directory or a backup.
    allowed = {}
    for path in root.rglob("*"):
        if path.is_symlink():
            raise ValueError("Symlink is not allowed in the preview build")
        if path.is_file():
            relative = path.relative_to(root).as_posix()
            # Only these exact generated root files are permitted; never serve
            # arbitrary JSON backups, catalogues or text files in the build.
            metadata = {".json": "offline-packs.json", ".txt": "third-party-notices.txt"}
            if (path.suffix not in MIME or relative.startswith("data/") or "private-reference" in relative
                or (path.suffix in metadata and (not require_pwa or relative != metadata[path.suffix]))):
                raise ValueError("Unexpected file in dist: " + relative)
            allowed["/" + relative] = path
    if "/index.html" not in allowed or (require_pwa and ("/sw.js" not in allowed or "/manifest.webmanifest" not in allowed)):
        raise ValueError("Incomplete build: index, service worker or manifest missing")
    allowed["/"] = allowed["/index.html"]

    class Handler(BaseHTTPRequestHandler):
        server_version = "MHO-Companion-Preview"
        sys_version = ""
        def serve(self, body):
            expected = HOST + ":" + str(self.server.server_address[1])
            if self.headers.get("Host") != expected:
                self.send_error(403, "Open the exact loopback URL printed by MHO Companion")
                return
            file = allowed.get(urlsplit(self.path).path)
            if file is None:
                self.send_error(404)
                return
            try:
                data = file.read_bytes()
            except OSError:
                self.send_error(404)
                return
            self.send_response(200)
            self.send_header("Content-Type", MIME[file.suffix])
            self.send_header("Content-Length", str(len(data)))
            self.send_header("Cache-Control", "no-cache")
            self.send_header("X-Content-Type-Options", "nosniff")
            self.send_header("Referrer-Policy", "no-referrer")
            self.end_headers()
            if body:
                self.wfile.write(data)
        def do_GET(self):
            self.serve(True)
        def do_HEAD(self):
            self.serve(False)
    return ThreadingHTTPServer((HOST, port), Handler)

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--no-browser", action="store_true", help="Do not open default browser")
    args = parser.parse_args()
    here = Path(__file__).resolve().parent
    root = here / "dist" if (here / "dist").is_dir() else here.parent / "dist"
    url = f"http://{HOST}:{PORT}/#/"
    try:
        server = make_server(root)
    except (OSError, ValueError) as exc:
        print("MHO Companion belum bisa dibuka:", exc, flush=True)
        print("Pastikan ZIP diekstrak. Jika port 8765 dipakai, tutup instance MHO Companion lama.", flush=True)
        print("Jangan mengganti port: alamat berbeda memiliki penyimpanan browser yang berbeda.", flush=True)
        return 1
    print(f"\nMHO COMPANION PERSONAL ALPHA\n{url}\n"
          "Buka URL tersebut di browser laptop. Biarkan jendela ini terbuka.\n"
          "Tekan Ctrl+C untuk menutup server. Data profil tetap di browser.\n"
          "Tidak melayani perangkat lain. Tidak ada koneksi akun MHO.\n", flush=True)
    if not args.no_browser:
        threading.Thread(target=lambda: webbrowser.open(url), daemon=True).start()
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nMHO Companion ditutup.", flush=True)
    finally:
        server.server_close()
    return 0

if __name__ == "__main__":
    raise SystemExit(main())
