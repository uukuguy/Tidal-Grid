"""Prepare the three public download files from the committed offline game."""

import hashlib
import json
import re
import subprocess
from datetime import UTC, datetime
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parents[1]
HTML = "release/index.html"


def main():
    subprocess.run(
        ["git", "diff", "--exit-code", "--quiet", "HEAD", "--", HTML, "package.json"],
        cwd=ROOT,
        check=True,
    )
    subprocess.run(["node", "scripts/check_standalone.mjs"], cwd=ROOT, check=True)
    version = json.loads((ROOT / "package.json").read_text(encoding="utf-8"))["version"]
    if not re.fullmatch(r"\d+\.\d+\.\d+(?:-(?:alpha|beta|rc)\.\d+)?", version):
        raise ValueError(f"Invalid release version: {version}")

    # Keep local paths, timestamps and build directory contents out of the archive.
    stamp = subprocess.check_output(["git", "log", "-1", "--format=%ct", "--", HTML], cwd=ROOT)
    modified = datetime.fromtimestamp(int(stamp), UTC)
    directory = ROOT / "var" / "releases" / f"v{version}"
    directory.mkdir(parents=True, exist_ok=True)
    page = directory / "index.html"
    archive = directory / f"Tidal-Grid-v{version}-offline.zip"
    page.write_bytes((ROOT / HTML).read_bytes())
    entry = ZipInfo(page.name, modified.timetuple()[:6])
    entry.create_system = 3
    entry.external_attr = 0o100644 << 16
    with ZipFile(archive, "w") as output:
        output.writestr(entry, page.read_bytes(), compress_type=ZIP_DEFLATED, compresslevel=9)
    with ZipFile(archive) as check:
        if check.namelist() != [page.name] or check.read(page.name) != page.read_bytes():
            raise ValueError("ZIP contents differ from the standalone game")

    checksums = "".join(
        f"{hashlib.sha256(f.read_bytes()).hexdigest()}  {f.name}\n" for f in (page, archive)
    )
    (directory / "SHA256SUMS.txt").write_bytes(checksums.encode("ascii"))
    print(directory.relative_to(ROOT))
    print(checksums, end="")


if __name__ == "__main__":
    main()
