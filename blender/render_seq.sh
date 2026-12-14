#!/usr/bin/env bash
# Web hero frames: each flavour = 40 Cycles cut-outs sweeping -12..+12 deg (0.6 deg/step, smooth),
# one Blender at a time (thermal limit). Finished flavours are skipped, so a crash just means re-run.
cd "$(dirname "$0")"
B="C:/Program Files/Blender Foundation/Blender 5.2/blender.exe"
for f in ${FLAVOURS:-strawberry mango rainbow}; do
  [ "$(ls renders/seq40/$f/*.png 2>/dev/null | wc -l)" -ge 40 ] && continue
  "$B" -b -P build_pouch.py -- --flavour $f --cutout --res 720x900 --pct 100 --samples 64 --swing 40 --swing-deg 12 --out renders/seq40/$f | grep -E "Traceback" || true
  echo "$f $(ls renders/seq40/$f/*.png | wc -l)"
done
echo ALL_DONE
