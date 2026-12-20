#!/bin/bash
# Cuplikan adegan sebelum render penuh: still setengah ukuran per detik + sheet.png berdampingan.
# Pemakaian: tools/sheet.sh <bundle_dir> <CompId> <outdir> t1 t2 ...   (t dalam detik video)
#   Bundle dulu: rm -rf $B && npx remotion bundle --out-dir=$B --log=error   (hapus folder lama: bundle gagal = tanpa index.html)
B=$1; C=$2; D=$3; shift 3; mkdir -p "$D"
cd "$(dirname "$0")/.." || exit 1
for t in "$@"; do
  f=$(python3 -c "print(round($t*30))")
  npx remotion still "$B" "$C" "$D/s_$t.png" --frame=$f --scale=0.5 --browser-executable=/opt/pw-browsers/chromium --log=error 2>&1 | tail -3
done
cd "$D" || exit 1
ins=""; n=0; for t in "$@"; do ins="$ins -i s_$t.png"; n=$((n+1)); done
if [ "$n" -gt 1 ]; then
  ffmpeg -nostdin -v error -y $ins -filter_complex "$(for i in $(seq 0 $((n-1))); do printf "[$i]"; done)hstack=$n" sheet.png
else
  cp "s_$1.png" sheet.png
fi
