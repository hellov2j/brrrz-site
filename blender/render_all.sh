#!/usr/bin/env bash
# Final renders, strictly sequential (laptop thermal limit). Run from 05-brrrz/blender.
B="C:/Program Files/Blender Foundation/Blender 5.2/blender.exe"
set -e
"$B" -b -P build_pouch.py -- --flavour strawberry --out renders/final/hero_strawberry.png --pct 100 --samples 128 | grep -E "RENDERED|Traceback" || true
for f in strawberry mango rainbow blueraz watermelon pinacolada grape colalime; do
  "$B" -b -P build_pouch.py -- --flavour $f --cutout --out renders/final/cut_$f.png --pct 100 --samples 128 | grep -E "RENDERED|Traceback" || true
done
"$B" -b -P build_pouch.py -- --flavour strawberry --cutout --turntable 48 --res 800x1000 --pct 100 --samples 40 --out renders/final/turn | grep -E "Saved|Traceback" | tail -3 || true
echo ALL_DONE
