#!/usr/bin/env bash
# After a crash: re-run this. Skips any flavour/topping that already has all its frames.
cd "$(dirname "$0")"
bash render_seq.sh   # skips finished flavours itself
B="C:/Program Files/Blender Foundation/Blender 5.2/blender.exe"
for k in gummy lime strawberry ice mango; do
  [ "$(ls renders/tops/$k/*.png 2>/dev/null | wc -l)" -ge 12 ] && continue
  "$B" -b --factory-startup -P build_toppings.py -- --kind $k --frames 12 --res 480 --samples 64 --out renders/tops/$k | grep -E "FRAME|Traceback" || true
done
echo RESUME_DONE
