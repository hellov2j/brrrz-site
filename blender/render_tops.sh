#!/usr/bin/env bash
# Click-topping sprites: 12-frame Cycles turns, one Blender at a time (thermal limit).
B="C:/Program Files/Blender Foundation/Blender 5.2/blender.exe"
for k in gummy lime strawberry ice mango; do
  "$B" -b --factory-startup -P build_toppings.py -- --kind $k --frames 12 --res 480 --samples 64 --out renders/tops/$k | grep -E "FRAME|Traceback" || true
done
echo ALL_DONE
