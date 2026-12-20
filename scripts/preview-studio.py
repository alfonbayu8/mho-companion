#!/usr/bin/env python3
"""Local Database Studio. Static assets only; isolated from the player origin."""
import argparse
import importlib.util
from pathlib import Path
import threading
import webbrowser
HOST, PORT = "127.0.0.1", 8766

def make_server(root, port=PORT):
    spec = importlib.util.spec_from_file_location("mho_preview", Path(__file__).with_name("preview-local.py"))
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module.make_server(root, port, require_pwa=False)

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--no-browser", action="store_true")
    args = parser.parse_args()
    here = Path(__file__).resolve().parent
    root = here / "dist-studio" if (here / "dist-studio").is_dir() else here.parent / "dist-studio"
    url = f"http://{HOST}:{PORT}/"
    try:
        server = make_server(root)
    except (OSError, ValueError) as exc:
        print("Studio belum bisa dibuka:", exc, flush=True)
        return 1
    print(f"MHO DATABASE STUDIO\n{url}\nDraft disimpan lokal pada browser. Ekspor JSON secara rutin. Ctrl+C untuk berhenti.", flush=True)
    if not args.no_browser:
        threading.Thread(target=lambda: webbrowser.open(url), daemon=True).start()
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()
    return 0

if __name__ == "__main__":
    raise SystemExit(main())
