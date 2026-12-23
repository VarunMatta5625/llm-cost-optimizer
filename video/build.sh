#!/usr/bin/env bash
# Rebuilds the demo video from the committed sources into out/tokenwise-demo.mp4.
# Needs Node, Python 3.13 and ffmpeg. "./build.sh --narration" also regenerates the voice (downloads about 354 MB).
set -euo pipefail
cd "$(dirname "$0")"

npm ci --no-audit --no-fund
[ -d venv ] || python3 -m venv venv
venv/bin/pip install -q -r requirements.txt

if [ "${1:-}" = "--narration" ]; then
  url=https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.1
  mkdir -p models audio3
  [ -f models/kokoro-v1.0.onnx ] || curl -fL -o models/kokoro-v1.0.onnx "$url/kokoro-v1.0.onnx"
  [ -f models/voices-v1.0.bin ] || curl -fL -o models/voices-v1.0.bin "$url/voices-v1.0.bin"
  shasum -a 256 -c - <<'SUMS'
beb0d1848dee9a49da392cc3df26958d46cfa35d321edf434f52949153f0df3a  models/kokoro-v1.0.onnx
bca610b8308e8d99f32e6fe4197e7ec01679264efed0cac9140fe9c29f1fbf7d  models/voices-v1.0.bin
SUMS
  venv/bin/python audio3.py
  cp audio3/*.wav public/audio3/
  echo "If clip lengths changed, update the durations at the top of src/Video.tsx."
fi

# screen footage: stored as two small videos, unpacked to the frames Remotion reads
for s in main mobile; do
  mkdir -p "public/frames/$s"
  ffmpeg -loglevel error -y -i "footage/$s.mp4" -q:v 2 -start_number 0 "public/frames/$s/f%05d.jpg"
done

venv/bin/python sfxfinal.py
mkdir -p out
npx remotion render src/index.ts Tokenwise out/raw.mp4 --color-space=bt709
ffmpeg -loglevel error -y -i out/raw.mp4 -c:v copy -af loudnorm=I=-14:TP=-1.5:LRA=11 -ar 48000 -c:a aac -b:a 192k out/tokenwise-demo.mp4
rm out/raw.mp4
echo "built out/tokenwise-demo.mp4"
