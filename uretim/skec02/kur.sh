#!/usr/bin/env bash
# Şantiye Halleri B1 (kontrol görevlisi + şantiye şefi) kurgu: ham klibe bant + altyazı + final başlığı bindirir, ses -14 LUFS.
# Kullanım: bash uretim/skec02/kur.sh <ham.mp4> [çıktı.mp4]
set -euo pipefail
H=$(cd "$(dirname "$0")" && pwd); KOK=$(cd "$H/../.." && pwd)
HAM=$(realpath "$1"); CIKTI=$(realpath -m "${2:-$KOK/videolar/santiye/01-egri-degil-mimari-detay.mp4}")
T=$(mktemp -d); cd "$T"
node "$H/katmanlar.js"                      # banner/title/cap1-5.png (1080x1920, saydam)
bash "$KOK/uretim/kit/loudnorm.sh" "$HAM" a.m4a
f(){ echo "[$1:v]format=rgba,fade=in:st=$2:d=0.15:alpha=1,fade=out:st=$3:d=0.15:alpha=1[l$1]"; }
L="-loop 1 -t 15.1 -i"
# altyazılar kelime zamanlarına göre (senaryo.md); başlık son sessiz planda (12.25 sn →)
ffmpeg -v error -y -i "$HAM" $L banner.png $L cap1.png $L cap2.png $L cap3.png $L cap4.png $L cap5.png $L title.png -i a.m4a \
 -filter_complex "[0:v]scale=1098:1920:flags=lanczos,crop=1080:1920,setsar=1[v0];$(f 2 0.15 2.75);$(f 3 3.50 5.85);$(f 4 6.10 7.30);$(f 5 7.65 9.40);$(f 6 9.80 11.95);$(f 7 12.25 30);[v0][1:v]overlay[a1];[a1][l2]overlay[a2];[a2][l3]overlay[a3];[a3][l4]overlay[a4];[a4][l5]overlay[a5];[a5][l6]overlay[a6];[a6][l7]overlay,format=yuv420p[v]" \
 -map "[v]" -map 8:a -t 15.04 -r 24 -c:v libx264 -preset slow -crf 20 -c:a copy -movflags +faststart "$CIKTI"
rm -rf "$T"; echo "$CIKTI"
