from pathlib import Path
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED
root = Path(__file__).resolve().parent.parent
source = root / "companion"
with ZipFile(root / "src/ai-engineering-workspace.zip", "w", ZIP_DEFLATED) as z:
    for p in sorted(source.rglob("*")):
        rel = p.relative_to(source)
        if not p.is_file() or any(part in ("node_modules", "dist", ".venv", "__pycache__", ".env", ".git") for part in rel.parts):
            continue
        if any(part.startswith(".env.") and part != ".env.example" for part in rel.parts) or p.suffix == ".joblib":
            continue
        info = ZipInfo("policy-desk/" + rel.as_posix(), (2026, 1, 1, 0, 0, 0))
        info.compress_type = ZIP_DEFLATED
        z.writestr(info, p.read_bytes())
