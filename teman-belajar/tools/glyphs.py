"""Perbarui daftar glyph Noto Sans JP di src/theme.ts (ALL_TEXT) supaya semua huruf Jepang/simbol di layar dimuat
sebelum frame pertama.
Pemakaian (dari folder teman-belajar):
  python3 tools/glyphs.py                       # baris "Unit 15 + 14": semua huruf non-ASCII di src/unit14 + src/unit15
  python3 tools/glyphs.py "Hari 07 (judul)" src/hari07     # baris per folder; dibuat bila belum ada (sebelum "Dokumenter 01")
Baris berada tepat di bawah komentar `  // <label>` di dalam ALL_TEXT. Mencetak jumlah glyph pada baris itu."""
import glob, os, re, sys

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
THEME = os.path.join(ROOT, "src", "theme.ts")
UNIT_LABEL = "Unit 15 + 14 (障害者総合支援法 46–50, 障害者福祉 51–)"
if len(sys.argv) > 2:
    label, dirs = sys.argv[1], sys.argv[2:]
else:
    label, dirs = UNIT_LABEL, ["src/unit14", "src/unit15"]
chars = set()
for d in dirs:
    for f in glob.glob(os.path.join(ROOT, d, "**", "*.ts*"), recursive=True):
        chars |= {c for c in open(f, encoding="utf-8").read() if ord(c) > 127}
chars -= {"\u200b", "\ufeff"}
line = '  "' + "".join(sorted(chars)).replace("\\", "\\\\").replace('"', '\\"') + '" +'
src = open(THEME, encoding="utf-8").read().split("\n")
key = "  // " + label
if key in src:
    i = src.index(key)
    src[i + 1] = line
else:
    j = next(k for k, l in enumerate(src) if l.startswith("  // Dokumenter 01"))
    src[j:j] = [key, line]
open(THEME, "w", encoding="utf-8").write("\n".join(src))
print(len(chars))
