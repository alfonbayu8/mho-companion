#!/usr/bin/env python3
"""Create a private, empty-by-default MHO Companion Windows local preview ZIP."""
import argparse
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
import re
import importlib.util

def load_preview(path):
    spec=importlib.util.spec_from_file_location('avenor_preview_local',path)
    module=importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", required=True, type=Path)
    parser.add_argument("--source-commit", required=True)
    args = parser.parse_args()
    if not re.fullmatch(r"[0-9a-f]{40}", args.source_commit):
        parser.error("source commit must be a full verified git SHA")
    root = Path(__file__).resolve().parent.parent
    dist = root / "dist"
    server = load_preview(root / "scripts" / "preview-local.py").make_server(dist, 0)
    server.server_close()
    paths = sorted(p for p in dist.rglob("*") if p.is_file())
    if any(p.is_symlink() for p in paths):
        raise ValueError("Unexpected symlink")
    args.output.parent.mkdir(parents=True, exist_ok=True)
    with ZipFile(args.output, "w", ZIP_DEFLATED, compresslevel=9) as z:
        prefix = "MHO-Companion-Web-Alpha/"
        for p in paths:
            z.write(p, prefix + "dist/" + p.relative_to(dist).as_posix())
        z.write(root / "scripts" / "preview-local.py", prefix+"preview-local.py")
        # CRLF batch file for Windows CMD.
        bat=(root/"scripts"/"START_MHO.cmd").read_text(encoding="utf-8").replace("\n","\r\n")
        z.writestr(prefix+"START_MHO.cmd", bat)
        z.write(root/"data"/"demo"/"demo-profile.json",prefix+"DEMO_PROFILE.json")
        z.write(root/"docs"/"LOCAL_PREVIEW.md",prefix+"BACA_DULU.txt")
        z.writestr(prefix+"BUILD_INFO.txt","MHO Companion Personal Alpha - Web-only catalog lifecycle\nApplication source commit: "+args.source_commit+"\nNo real player data. No private reference catalog.\n")
    print(f"Packaged {len(paths)} dist files: {args.output.resolve()} ({args.output.stat().st_size:,} bytes)")
if __name__=="__main__":
    main()
