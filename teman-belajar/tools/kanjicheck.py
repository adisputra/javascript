#!/usr/bin/env python3
"""Cari kanji tanpa furigana di teks layar vNN.tsx.
Pemakaian: python3 tools/kanjicheck.py src/unit14/v83.tsx [...]
Memeriksa semua string literal ("...", '...', `...`) dan teks JSX di luar komentar.
Kanji dianggap aman hanya bila berada di bagian dasar markup [漢字|かな]."""
import re, sys

KANJI = re.compile(r"[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff々]")
RUBY = re.compile(r"\[([^\[\]|]+)\|([^\[\]]+)\]")

def strip_comments(src: str) -> str:
    src = re.sub(r"/\*.*?\*/", lambda m: "\n" * m.group(0).count("\n"), src, flags=re.S)
    return "\n".join(re.sub(r"(^|\s)//.*$", "", l) for l in src.split("\n"))

def main(paths):
    bad = 0
    for p in paths:
        src = strip_comments(open(p, encoding="utf-8").read())
        for n, line in enumerate(src.split("\n"), 1):
            rest = RUBY.sub("", line)
            # ignore regex literals / import lines
            if line.lstrip().startswith("import "):
                continue
            hits = KANJI.findall(rest)
            if hits:
                bad += 1
                print(f"{p}:{n}: kanji tanpa furigana: {''.join(dict.fromkeys(hits))}  |  {line.strip()[:110]}")
    print(f"{bad} baris bermasalah" if bad else "OK: semua kanji berfurigana")
    return 1 if bad else 0

if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
