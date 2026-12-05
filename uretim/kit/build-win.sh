#!/usr/bin/env bash
# Windows (Git Bash) üretim akışı. build.sh / stills.sh burada çalışmaz (python3 ve playwright yok);
# bunun yerine numpy'li bir venv python'u ve uretim/render-cdp.js (yüklü Chrome + DevTools protokolü) kullanılır.
#
#   Video      : bash uretim/kit/build-win.sh uretim/videoNN [en]
#                tr: scene.html + audio.py → videolar/<meta.cikti>      en: scene.html?lang=en + audio_en.py → videolar/en/<meta.cikti_en>
#   Kontrol    : bash uretim/kit/build-win.sh stills uretim/videoNN 0,3,8,15,22 <klasör> [en]   → <klasör>/sheet.png (5 sütun)
#   Yalnız ses : bash uretim/kit/build-win.sh audio uretim/videoNN                                 → mevcut MP4'e yeni ses miksi (görüntü aynı)
#   10 MB kopya: bash uretim/kit/build-win.sh studio videolar/NN-ad.mp4 [hedef_klasör]            → Instagram yüklemesi için < 10 MB
#
# Ortam: SYN_PY (python yolu), SYN_FONT_DIR (Inter-*.otf/ttf klasörü; yoksa render-cdp.js Unity Editor'ün Fonts klasörünü dener),
#        CHROME_PATH (Chrome/Edge yolu), SYN_STUDIO (10 MB kopyaların klasörü).
# Not: Bu makinede Inter ExtraBold yok; 800 ağırlık Inter Bold ile çizilir (fark çok küçük).
set -euo pipefail
ROOT=$(cd "$(dirname "$0")/../.." && { pwd -W 2>/dev/null || pwd; })
PY=${SYN_PY:-"$ROOT/../Ai video editor/tts-yerel/.venv/Scripts/python.exe"}
[ -x "$PY" ] || PY=$(command -v python || command -v python3)
STUDIO=${SYN_STUDIO:-"$ROOT/../syntetic-studio"}
win(){ cygpath -m "$1" 2>/dev/null || echo "$1"; }

loudnorm(){ # $1 girdi, $2 çıktı.m4a — iki geçiş, -14 LUFS, TP -1.5, 48 kHz AAC 192k
  local J; J=$(ffmpeg -hide_banner -i "$1" -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
  local F; F=$(echo "$J" | "$PY" -c "import sys,json;d=json.load(sys.stdin);print('measured_I=%s:measured_TP=%s:measured_LRA=%s:measured_thresh=%s:offset=%s'%(d['input_i'],d['input_tp'],d['input_lra'],d['input_thresh'],d['target_offset']))")
  ffmpeg -y -loglevel error -i "$1" -vn -af "loudnorm=I=-14:TP=-1.5:LRA=11:$F:linear=true" -ar 48000 -c:a aac -b:a 192k "$2"
}

if [ "${1:-}" = "stills" ]; then
  DIR=$(win "$(cd "$2" && pwd)"); OUTD=$4; mkdir -p "$OUTD"; rm -f "$OUTD"/s_*.png "$OUTD"/sheet.png
  node "$ROOT/uretim/render-cdp.js" "$DIR/scene.html${5:+?lang=$5}" --stills "$3" "$OUTD"
  IFS=',' read -ra TS <<< "$3"; n=${#TS[@]}; INS=(); for t in "${TS[@]}"; do INS+=(-i "$OUTD/s_$t.png"); done
  cols=$(( n<5 ? n : 5 )); rows=$(( (n+cols-1)/cols ))
  ffmpeg -y -loglevel error "${INS[@]}" -filter_complex "concat=n=$n:v=1:a=0,scale=360:640,tile=${cols}x${rows}" -frames:v 1 "$OUTD/sheet.png"
  echo "$OUTD/sheet.png"; exit 0
fi

if [ "${1:-}" = "studio" ]; then
  SRC=$2; DST=${3:-$STUDIO}; mkdir -p "$DST"; OUT="$DST/$(basename "$SRC")"
  SIZE=$(stat -c %s "$SRC")
  if [ "$SIZE" -lt 10000000 ]; then cp "$SRC" "$OUT"
  else DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$SRC")
    VB=$("$PY" -c "print(int(9.0*8*1000/float('$DUR')-128))")   # ~9 MB hedef, kbit/sn
    ffmpeg -y -loglevel error -i "$SRC" -c:v libx264 -b:v "${VB}k" -maxrate "$((VB*13/10))k" -bufsize "$((VB*2))k" -c:a aac -b:a 128k -movflags +faststart "$OUT"
  fi
  echo "OK $OUT $(stat -c %s "$OUT") bayt"; exit 0
fi

if [ "${1:-}" = "audio" ]; then   # görüntüye dokunmadan sesi yeniden miksle (audio.py değiştiyse): build-win.sh audio uretim/videoNN
  DIR=$(win "$(cd "$2" && pwd)")
  OUT="$ROOT/videolar/$("$PY" -c "import json,sys;print(json.load(open(sys.argv[1],encoding='utf-8'))['cikti'])" "$DIR/meta.json")"
  TMP=$(win "$(mktemp -d)")
  ( cd "$DIR" && PYTHONPATH="$ROOT/uretim/kit" "$PY" audio.py "$TMP/a.wav" )
  loudnorm "$TMP/a.wav" "$TMP/a.m4a"
  ffmpeg -y -loglevel error -i "$OUT" -i "$TMP/a.m4a" -map 0:v -map 1:a -c copy -shortest -movflags +faststart "$TMP/o.mp4" && mv "$TMP/o.mp4" "$OUT"; rm -rf "$TMP"
  echo "OK $OUT $(ffmpeg -hide_banner -i "$OUT" -af loudnorm=print_format=summary -f null - 2>&1 | grep 'Input Integrated')"; exit 0
fi

DIR=$(win "$(cd "$1" && pwd)"); LANGX=${2:-tr}
if [ "$LANGX" = "en" ]; then KEY=cikti_en; AUD=audio_en.py; Q="?lang=en"; OUTD="$ROOT/videolar/en"; else KEY=cikti; AUD=audio.py; Q=""; OUTD="$ROOT/videolar"; fi
OUT=$("$PY" -c "import json,sys;print(json.load(open(sys.argv[1],encoding='utf-8'))[sys.argv[2]])" "$DIR/meta.json" "$KEY")
TMP=$(win "$(mktemp -d)"); mkdir -p "$OUTD"
( cd "$DIR" && PYTHONPATH="$ROOT/uretim/kit" "$PY" "$AUD" "$TMP/a.wav" )
node "$ROOT/uretim/render-cdp.js" "$DIR/scene.html$Q" "$TMP/v.mp4" 30
loudnorm "$TMP/a.wav" "$TMP/a.m4a"
ffmpeg -y -loglevel error -i "$TMP/v.mp4" -i "$TMP/a.m4a" -c copy -shortest -movflags +faststart "$OUTD/$OUT"
rm -rf "$TMP"
echo "OK $OUTD/$OUT $(ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUTD/$OUT") sn $(stat -c %s "$OUTD/$OUT") bayt"
