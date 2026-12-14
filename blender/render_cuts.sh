#!/usr/bin/env bash
# 8 flavour cut-outs, no shadow, strictly one Blender at a time (thermal limit).
B="C:/Program Files/Blender Foundation/Blender 5.2/blender.exe"
for f in strawberry mango rainbow; do
  "$B" -b -P build_pouch.py -- --flavour $f --cutout --out renders/final/cut_$f.png --pct 100 --samples 128 | grep -E "RENDERED|Traceback" || true
done
echo ALL_DONE
