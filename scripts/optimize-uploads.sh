#!/usr/bin/env bash
# Script optimasi gambar di public/uploads/ tanpa mengubah nama file/URL.
# Aman dijalankan langsung di VPS: bash scripts/optimize-uploads.sh
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
UPLOAD_DIR="${1:-$ROOT_DIR/public/uploads}"
MAX_WIDTH="${MAX_WIDTH:-1200}"
MIN_SIZE_KB="${MIN_SIZE_KB:-150}"

if [ ! -d "$UPLOAD_DIR" ]; then
  echo "Folder upload tidak ditemukan: $UPLOAD_DIR"
  exit 1
fi

TOOL=""
if command -v magick >/dev/null 2>&1; then
  TOOL="magick"
elif command -v convert >/dev/null 2>&1; then
  TOOL="convert"
elif command -v ffmpeg >/dev/null 2>&1; then
  TOOL="ffmpeg"
elif command -v python3 >/dev/null 2>&1 && python3 -c "import PIL" >/dev/null 2>&1; then
  TOOL="pillow"
fi

if [ -z "$TOOL" ]; then
  echo "Belum ada tool optimasi gambar terpasang (ImageMagick / ffmpeg / Python Pillow)."
  echo "Install salah satu di VPS Ubuntu/Debian:"
  echo "  sudo apt update && sudo apt install -y imagemagick"
  echo "atau:"
  echo "  sudo apt update && sudo apt install -y ffmpeg"
  exit 1
fi

BACKUP_DIR="$ROOT_DIR/public/uploads-backup-$(date +%Y%m%d-%H%M%S)"
mkdir -p "$BACKUP_DIR"

echo "Tool optimasi : $TOOL"
echo "Folder target : $UPLOAD_DIR"
echo "Folder backup : $BACKUP_DIR"
echo "Lebar maks    : ${MAX_WIDTH}px (khusus file >= ${MIN_SIZE_KB} KB)"
echo ""

TOTAL_BEFORE=0
TOTAL_AFTER=0
COUNT=0

shopt -s nullglob nocaseglob
for f in "$UPLOAD_DIR"/*.{png,jpg,jpeg,webp}; do
  [ -f "$f" ] || continue
  SIZE_BYTES=$(stat -c%s "$f" 2>/dev/null || stat -f%z "$f")
  if [ "$SIZE_BYTES" -lt $((MIN_SIZE_KB * 1024)) ]; then
    continue
  fi

  BASE="$(basename "$f")"
  EXT="${BASE##*.}"
  EXT_LOWER="$(echo "$EXT" | tr '[:upper:]' '[:lower:]')"
  TMP="${f}.opt.${EXT_LOWER}"

  cp -p "$f" "$BACKUP_DIR/$BASE"

  OK=0
  case "$TOOL" in
    magick|convert)
      if [ "$EXT_LOWER" = "png" ]; then
        "$TOOL" "$f" -auto-orient -strip -resize "${MAX_WIDTH}x${MAX_WIDTH}>" -define png:compression-level=9 "$TMP" && OK=1 || OK=0
      elif [ "$EXT_LOWER" = "webp" ]; then
        "$TOOL" "$f" -auto-orient -strip -resize "${MAX_WIDTH}x${MAX_WIDTH}>" -quality 80 "$TMP" && OK=1 || OK=0
      else
        "$TOOL" "$f" -auto-orient -strip -resize "${MAX_WIDTH}x${MAX_WIDTH}>" -quality 82 -interlace Plane "$TMP" && OK=1 || OK=0
      fi
      ;;
    ffmpeg)
      if [ "$EXT_LOWER" = "jpg" ] || [ "$EXT_LOWER" = "jpeg" ]; then
        ffmpeg -loglevel error -y -i "$f" -vf "scale='min(${MAX_WIDTH},iw)':-2" -q:v 4 "$TMP" && OK=1 || OK=0
      elif [ "$EXT_LOWER" = "webp" ]; then
        ffmpeg -loglevel error -y -i "$f" -vf "scale='min(${MAX_WIDTH},iw)':-2" -q:v 75 "$TMP" && OK=1 || OK=0
      else
        ffmpeg -loglevel error -y -i "$f" -vf "scale='min(${MAX_WIDTH},iw)':-2" "$TMP" && OK=1 || OK=0
      fi
      ;;
    pillow)
      python3 - "$f" "$TMP" "$MAX_WIDTH" <<'PY' && OK=1 || OK=0
import sys
from PIL import Image, ImageOps
src, dst, max_w = sys.argv[1], sys.argv[2], int(sys.argv[3])
im = ImageOps.exif_transpose(Image.open(src))
if im.width > max_w:
    im.thumbnail((max_w, max_w * 4), Image.Resampling.LANCZOS)
ext = dst.rsplit('.', 1)[-1].lower()
if ext in ('jpg', 'jpeg'):
    im.convert('RGB').save(dst, quality=82, optimize=True, progressive=True)
elif ext == 'webp':
    im.save(dst, quality=80, method=6)
else:
    im.save(dst, optimize=True)
PY
      ;;
  esac

  if [ "$OK" -eq 1 ] && [ -f "$TMP" ]; then
    NEW_BYTES=$(stat -c%s "$TMP" 2>/dev/null || stat -f%z "$TMP")
    if [ "$NEW_BYTES" -gt 0 ] && [ "$NEW_BYTES" -lt "$SIZE_BYTES" ]; then
      mv "$TMP" "$f"
      TOTAL_BEFORE=$((TOTAL_BEFORE + SIZE_BYTES))
      TOTAL_AFTER=$((TOTAL_AFTER + NEW_BYTES))
      COUNT=$((COUNT + 1))
      printf "✓ %-35s %6d KB -> %6d KB
" "$BASE" $((SIZE_BYTES / 1024)) $((NEW_BYTES / 1024))
    else
      rm -f "$TMP"
      printf "• %-35s sudah optimal (%d KB)
" "$BASE" $((SIZE_BYTES / 1024))
    fi
  else
    rm -f "$TMP"
    printf "! %-35s dilewati (gagal optimasi)
" "$BASE"
  fi
done

echo ""
if [ "$COUNT" -gt 0 ]; then
  SAVED_KB=$(((TOTAL_BEFORE - TOTAL_AFTER) / 1024))
  echo "Selesai: $COUNT file dioptimasi, hemat sekitar ${SAVED_KB} KB."
  echo "Backup asli disimpan di: $BACKUP_DIR"
else
  rmdir "$BACKUP_DIR" 2>/dev/null || true
  echo "Tidak ada file >= ${MIN_SIZE_KB} KB yang perlu diperkecil."
fi
