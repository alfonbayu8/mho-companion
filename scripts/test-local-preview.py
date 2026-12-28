#!/usr/bin/env python3
"""Verify the exact ZIP and its Python static server. No Windows/real browser claim."""
from pathlib import Path, PurePosixPath
from zipfile import ZipFile
from tempfile import TemporaryDirectory
from http.client import HTTPConnection
from threading import Thread
import importlib.util
import sys

def main(zip_path):
    with TemporaryDirectory(prefix="avenor-preview-test-") as tmp, ZipFile(zip_path) as z:
        assert z.testzip() is None
        names = z.namelist()
        assert all(not PurePosixPath(name).is_absolute() and ".." not in PurePosixPath(name).parts for name in names)
        assert len(names) == len(set(names))
        assert all(name.startswith("MHO-Companion-Web-Alpha/") for name in names)
        assert all("private-reference" not in name and "node_modules" not in name for name in names)
        z.extractall(tmp)
        root = Path(tmp)/"MHO-Companion-Web-Alpha"
        assert (root/"DEMO_PROFILE.json").is_file()
        assert b"\r\n" in (root/"START_MHO.cmd").read_bytes()
        assert (root/"BACA_DULU.txt").is_file()
        dist = root/"dist"
        spec = importlib.util.spec_from_file_location("preview", root/"preview-local.py")
        module = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(module)
        # The optional pack manifest and dependency notices are generated
        # runtime files, not permission to serve arbitrary JSON/text.
        for relative in ("mock-backup.json", "notes.txt", "assets/offline-packs.json"):
            stray=dist/relative
            stray.write_text("{}")
            try:
                module.make_server(dist,0).server_close()
            except ValueError:
                pass
            else:
                raise AssertionError("Unexpected private file accepted: "+relative)
            finally:
                stray.unlink()
        server = module.make_server(dist,0)
        assert server.server_address[0]=="127.0.0.1"
        port = server.server_address[1]
        thread=Thread(target=server.serve_forever,daemon=True)
        thread.start()
        def get(path,method="GET",headers=None):
            conn=HTTPConnection("127.0.0.1",port,timeout=5)
            try:
                conn.request(method,path,headers=headers or {})
                r=conn.getresponse()
                return r.status,r.getheader("Content-Type"),r.read()
            finally:
                conn.close()
        try:
            assert get("/")[2]==(dist/"index.html").read_bytes()
            count=0
            for p in dist.rglob("*"):
                if not p.is_file():continue
                route="/"+p.relative_to(dist).as_posix()
                code,mime,body=get(route)
                assert code==200 and body==p.read_bytes() and mime==module.MIME[p.suffix], route
                if p.suffix in (".js",".html"):
                    assert b"DEMO - Contoh Fiktif" not in body
                count+=1
            assert get("/sw.js","HEAD")[0]==200
            assert get("/offline-packs.json")[1].startswith("application/json")
            assert get("/third-party-notices.txt")[1].startswith("text/plain")
            assert get("/DEMO_PROFILE.json")[0]==404
            assert get("/../DEMO_PROFILE.json")[0]==404
            assert get("/data/private-reference/catalog-2026-12-20-v2.json")[0]==404
            assert get("/",headers={"Host":"not-local.example"})[0]==403
            assert get("/","POST")[0]==501
            print(f"Verified ZIP and extracted preview: {count} web assets, loopback host, MIME types, private/demo files not served, no write route.")
        finally:
            server.shutdown()
            server.server_close()
            thread.join()
if __name__=="__main__":
    main(Path(sys.argv[1]))
