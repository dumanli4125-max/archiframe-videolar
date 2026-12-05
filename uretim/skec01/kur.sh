#!/usr/bin/env bash
# Şantiye skeci kurgu: ham AI klibine seri bandı + başlık + altyazı bindirir, sesi -14 LUFS yapar.
# Kullanım: bash uretim/skec01/kur.sh <ham.mp4> [çıktı.mp4]
set -euo pipefail
H=$(cd "$(dirname "$0")" && pwd); KOK=$(cd "$H/../.." && pwd)
HAM=$(realpath "$1"); CIKTI=$(realpath -m "${2:-$KOK/videolar/santiye/00-deneme-cemal-usta.mp4}")
T=$(mktemp -d); cd "$T"
node "$H/katmanlar.js"                      # banner/title/cap1-4.png (1080x1920, saydam)
bash "$KOK/uretim/kit/loudnorm.sh" "$HAM" a.m4a
f(){ echo "[$1:v]format=rgba,fade=in:st=$2:d=0.15:alpha=1,fade=out:st=$3:d=0.15:alpha=1[l$1]"; }
L="-loop 1 -t 15.1 -i"
# katman zamanları: başlık 0.15–2.95 | altyazılar kelime zamanlarına göre (bkz. senaryo.md)
ffmpeg -v error -y -i "$HAM" $L banner.png $L title.png $L cap1.png $L cap2.png $L cap3.png $L cap4.png -i a.m4a \
 -filter_complex "[0:v]scale=1098:1920:flags=lanczos,crop=1080:1920,setsar=1[v0];$(f 2 0.15 2.80);$(f 3 3.50 5.35);$(f 4 5.55 7.55);$(f 5 8.10 9.65);$(f 6 9.90 12.0);[v0][1:v]overlay[a1];[a1][l2]overlay[a2];[a2][l3]overlay[a3];[a3][l4]overlay[a4];[a4][l5]overlay[a5];[a5][l6]overlay,format=yuv420p[v]" \
 -map "[v]" -map 7:a -t 15.04 -r 24 -c:v libx264 -preset slow -crf 20 -c:a copy -movflags +faststart "$CIKTI"
rm -rf "$T"; echo "$CIKTI"
