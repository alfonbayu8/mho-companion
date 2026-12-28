#!/usr/bin/env python3
"""Validate the exact Studio ZIP and its isolated HTTP launcher."""
from pathlib import Path, PurePosixPath
from zipfile import ZipFile
from tempfile import TemporaryDirectory
from http.client import HTTPConnection
from threading import Thread
import importlib.util
import sys

def main(path):
    with ZipFile(path) as z, TemporaryDirectory(prefix="mho-studio-test-") as tmp:
        assert z.testzip() is None
        names = z.namelist()
        assert len(names) == len(set(names))
        assert all(n.startswith("MHO-Database-Studio/") and ".." not in PurePosixPath(n).parts and not PurePosixPath(n).is_absolute() for n in names)
        assert not any("private-reference" in n or "DEMO_PROFILE" in n or "node_modules" in n or "backup" in n.lower() for n in names)
        z.extractall(tmp)
        root = Path(tmp) / "MHO-Database-Studio"
        assert b"\r\n" in (root / "START_STUDIO.cmd").read_bytes()
        dist = root / "dist-studio"
        spec = importlib.util.spec_from_file_location("studio_preview", root / "preview-studio.py")
        module = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(module)
        assert module.PORT == 8766
        # Shared launcher must not expose app metadata or arbitrary JSON on Studio.
        stray=dist/"offline-packs.json"
        stray.write_text("{}")
        try:
            module.make_server(dist,0).server_close()
        except ValueError:
            pass
        else:
            raise AssertionError("Unexpected metadata accepted by Studio")
        finally:
            stray.unlink()
        server = module.make_server(dist, 0)
        assert server.server_address[0] == "127.0.0.1"
        thread = Thread(target=server.serve_forever, daemon=True); thread.start()
        def get(p, method="GET", headers=None):
            conn = HTTPConnection("127.0.0.1", server.server_address[1], timeout=5)
            try:
                conn.request(method, p, headers=headers or {})
                response = conn.getresponse()
                return response.status, response.read()
            finally:
                conn.close()
        try:
            assert get("/")[0] == 200
            assert b"MHO Database Studio" in get("/")[1]
            for p in dist.rglob("*"):
                if p.is_file():
                    status, data = get("/" + p.relative_to(dist).as_posix())
                    assert status == 200 and data == p.read_bytes()
                    if p.suffix == ".js":
                        assert b"2026-12-20-private-starter-v" not in data
                        assert b"avenor-personal" not in data
            assert get("/data/private-reference/catalog-2026-12-20-v2.json")[0] == 404
            assert get("/preview-studio.py")[0] == 404
            assert get("/api/session")[0] == 404
            assert get("/", headers={"Host": "example.invalid"})[0] == 403
            assert get("/", "POST")[0] == 501
        finally:
            server.shutdown(); server.server_close(); thread.join(timeout=2)
        print("Studio ZIP: static assets, independent origin, no player DB, no private files, no write routes — passed")

if __name__ == "__main__":
    main(sys.argv[1])
