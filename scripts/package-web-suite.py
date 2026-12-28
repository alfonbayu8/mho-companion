#!/usr/bin/env python3
"""One local ZIP: public portal, player Companion, and private Studio; no candidate catalog."""
import argparse
import re
import subprocess
import sys
import tempfile
from pathlib import Path, PurePosixPath
from zipfile import ZipFile, ZIP_DEFLATED

def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--output", required=True,type=Path)
    ap.add_argument("--source-commit",required=True)
    args = ap.parse_args()
    if not re.fullmatch(r"[0-9a-f]{40}",args.source_commit): ap.error("full commit SHA required")
    root=Path(__file__).resolve().parent.parent
    args.output.parent.mkdir(parents=True,exist_ok=True)
    # Only package the noindex, ads-off preview; production origins configured separately.
    if (root/"dist-portal"/"sitemap.xml").exists() or 'name="robots" content="noindex,nofollow"' not in (root/"dist-portal"/"index.html").read_text() or "http://127.0.0.1:8765/#/" not in (root/"dist-portal"/"index.html").read_text(): raise ValueError("Build local portal preview first")
    with tempfile.TemporaryDirectory() as tmp:
        tmp=Path(tmp)
        for script,name,test in (("package-local-preview.py","app.zip","test-local-preview.py"),("package-studio.py","studio.zip","test-studio-release.py")):
            subprocess.run([sys.executable,str(root/"scripts"/script),"--source-commit",args.source_commit,"--output",str(tmp/name)],check=True)
            subprocess.run([sys.executable,str(root/"scripts"/test),str(tmp/name)],check=True)
        seen=set()
        with ZipFile(args.output,"w",ZIP_DEFLATED,compresslevel=9) as z:
            def entry(name,data):
                p=PurePosixPath(name)
                if p.is_absolute() or ".." in p.parts or name in seen or "private-reference" in name or "Review-Catalog" in name: raise ValueError("Invalid package path: "+name)
                seen.add(name);z.writestr(name,data)
            for file in ("app.zip","studio.zip"):
                with ZipFile(tmp/file) as r:
                    for n in r.namelist(): entry(n,r.read(n))
            for p in sorted((root/"dist-portal").rglob("*")):
                if p.is_symlink(): raise ValueError("Symlink")
                if p.is_file(): entry("MHO-Public-Portal/dist-portal/"+p.relative_to(root/"dist-portal").as_posix(),p.read_bytes())
            entry("MHO-Public-Portal/preview-portal.py",(root/"scripts"/"preview-portal.py").read_bytes())
            entry("MHO-Public-Portal/START_PORTAL.cmd",(root/"scripts"/"START_PORTAL.cmd").read_text().replace("\n","\r\n").encode())
            entry("MHO-Public-Portal/BUILD_INFO.txt",("MHO Companion website portal preview\nSource commit: "+args.source_commit+"\nAds OFF; no private catalog.\n").encode())
            entry("PANDUAN_V1.md",(root/"docs"/"V1_FINALIZATION.md").read_bytes())
            entry("UJI_PENGGUNA.md",(root/"docs"/"V1_OWNER_UAT.md").read_bytes())
            entry("BACA_DULU.txt",("""MHO Companion — Web Suite (preview, belum dipublikasikan)

Sebelum update, ekspor backup profil/katalog dari aplikasi lama.
Ekstrak seluruh ZIP pada HDD eksternal; hentikan launcher lama.
1. MHO-Companion-Web-Alpha/START_MHO.cmd → http://127.0.0.1:8765/#/
2. MHO-Public-Portal/START_PORTAL.cmd → http://127.0.0.1:8767/
3. MHO-Database-Studio/START_STUDIO.cmd → http://127.0.0.1:8766/

Python 3.8+ yang sudah tersedia diperlukan. Tidak ada instalasi Node/pip.
Gunakan origin dan browser yang sama untuk mempertahankan penyimpanan.
Portal adalah website panduan/kalkulator terpisah; iklan belum diaktifkan.
Studio dan katalog kandidat untuk penggunaan pribadi, bukan untuk deployment publik.
Update database tanpa coding:
1. Di Companion, Game Database → ekspor backup katalog aktif; untuk memulai dari
   referensi bawaan, pilih Unduh referensi untuk Studio.
2. Buka Studio dan import JSON tersebut. Edit data atau gunakan impor Excel satu sheet.
   Isi sumber dan versi; nilai belum diketahui tetap kosong. Tinjau sebelum simpan.
3. Ekspor JSON lokal dari Studio. Di Companion, Game Database → Import dataset JSON,
   tinjau perubahan dan konfirmasi. Backup katalog lama lebih dahulu. Profil dan
   saldo pemain tidak diubah oleh impor katalog.
4. Simpan ekspor JSON terbaru pada HDD. Studio tidak memperbarui rumus Wiki
   yang dikodekan dan tidak mengunggah data ke website otomatis.
Admin online dan login tidak termasuk dalam preview ini; pengujiannya ditunda.
Lihat UJI_PENGGUNA.md untuk tes penerimaan pengguna dan BACA_DULU.txt di tiap folder untuk panduan lebih lengkap.
Jangan unggah ZIP ini sebagai satu situs. Deployment memakai build app dan portal terpisah.
""").encode())
        with ZipFile(args.output) as z:
            if z.testzip() is not None or set(z.namelist())!=seen: raise ValueError("ZIP validation failed")
        print("Web suite packaged:",args.output.resolve(),args.output.stat().st_size,"bytes")
if __name__=="__main__": main()
