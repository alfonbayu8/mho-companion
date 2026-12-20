#!/usr/bin/env python3
"""Package only the empty-by-default Studio build and launcher."""
import argparse
import importlib.util
from pathlib import Path
import re
from zipfile import ZipFile, ZIP_DEFLATED

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", required=True, type=Path)
    parser.add_argument("--source-commit", required=True)
    args = parser.parse_args()
    if not re.fullmatch(r"[0-9a-f]{40}", args.source_commit):
        parser.error("source commit must be a full verified Git SHA")
    root = Path(__file__).resolve().parent.parent
    dist = root / "dist-studio"
    spec = importlib.util.spec_from_file_location("studio_preview", root / "scripts" / "preview-studio.py")
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    server = module.make_server(dist, 0)
    server.server_close()
    prefix = "MHO-Database-Studio/"
    args.output.parent.mkdir(parents=True, exist_ok=True)
    with ZipFile(args.output, "w", ZIP_DEFLATED, compresslevel=9) as z:
        for path in sorted(dist.rglob("*")):
            if path.is_file():
                z.write(path, prefix + "dist-studio/" + path.relative_to(dist).as_posix())
        for name in ("preview-local.py", "preview-studio.py"):
            z.write(root / "scripts" / name, prefix + name)
        bat = (root / "scripts" / "START_STUDIO.cmd").read_text(encoding="utf-8").replace("\n", "\r\n")
        z.writestr(prefix + "START_STUDIO.cmd", bat)
        z.write(root / "docs" / "STUDIO_GUIDE.md", prefix + "BACA_DULU.txt")
        z.writestr(prefix + "BUILD_INFO.txt", "MHO Database Studio - Web-only review Alpha\nApplication source commit: " + args.source_commit + "\nNo game dataset or player data is bundled.\n")
    print(f"Packaged {args.output.resolve()} ({args.output.stat().st_size:,} bytes)")

if __name__ == "__main__":
    main()
