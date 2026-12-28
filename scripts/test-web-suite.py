#!/usr/bin/env python3
"""Smoke test extracted portal. App and Studio are verified by their packagers."""
import importlib.util
import re
import sys
import threading
from pathlib import Path
from urllib.request import urlopen, Request
from urllib.error import HTTPError
from tempfile import TemporaryDirectory
from zipfile import ZipFile

with TemporaryDirectory() as tmp:
    tmp=Path(tmp)
    with ZipFile(sys.argv[1]) as z:
        assert z.testzip() is None
        names=z.namelist()
        assert len(set(names))==len(names)
        assert not any('private-reference' in n or 'Review-Catalog' in n for n in names)
        assert {'PANDUAN_V1.md','UJI_PENGGUNA.md','BACA_DULU.txt'} <= set(names)
        shas=[]
        for folder in ('MHO-Companion-Web-Alpha','MHO-Database-Studio','MHO-Public-Portal'):
            info=z.read(folder+'/BUILD_INFO.txt').decode()
            match=re.search(r'(?i)source commit: ([0-9a-f]{40})',info)
            assert match and match.group(1)
            shas.append(match.group(1))
        assert len(set(shas))==1
        assert not any('/functions/' in n or '/dist-admin/' in n for n in names)
        z.extractall(tmp)
    root=tmp/'MHO-Public-Portal'
    spec=importlib.util.spec_from_file_location("preview_portal",root/"preview-portal.py")
    m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)
    server=m.make_server(root/"dist-portal",0)
    thread=threading.Thread(target=server.serve_forever,daemon=True);thread.start()
    url=f"http://127.0.0.1:{server.server_port}"
    try:
        for path in ('/en/','/en/guides/upgrade-planner/','/en/guides/zenny-energy/','/en/guides/event-checklist/','/en/guides/local-backup/','/en/guides/season-shop/','/en/guides/server-time/','/en/guides/daily-weekly-activity/','/en/guides/weapon-armor-farming/','/en/about/','/en/privacy/','/tool-labels.mjs','/','/guides/upgrade-planner/','/guides/zenny-energy/','/guides/event-checklist/','/guides/local-backup/','/guides/season-shop/','/guides/server-time/','/guides/daily-weekly-activity/','/guides/weapon-armor-farming/','/about/','/privacy/','/tools.mjs','/portal.css','/robots.txt','/art/wilderness-wallpaper.webp'):
            with urlopen(url+path,timeout=5) as res:
                assert res.status==200
                assert "connect-src 'none'" in res.headers["Content-Security-Policy"]
                if path.endswith('/'):
                    data=res.read();assert b'noindex,nofollow' in data and b'adsbygoogle' not in data
        for path in ('/../MHO-Database-Studio/START_STUDIO.cmd','/dist-studio/index.html','/data/private-reference/catalog.json'):
            try: urlopen(url+path,timeout=5); raise AssertionError("Unexpected private file")
            except HTTPError as e: assert e.code==404
        try: urlopen(Request(url+'/',headers={'Host':'example.invalid'}),timeout=5);raise AssertionError("Wrong host allowed")
        except HTTPError as e: assert e.code==403
    finally: server.shutdown();server.server_close();thread.join(3)
print("Extracted web portal: routes, assets, no ads, no private files, CSP and loopback host passed.")
