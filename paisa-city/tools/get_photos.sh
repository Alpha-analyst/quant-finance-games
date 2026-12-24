#!/bin/sh
# Downloads the nine photos that facade.py paints with. They come from Webots by Cyberbotics (Apache License 2.0).
cd "$(dirname "$0")" && mkdir -p photos && cd photos || exit 1
base=https://raw.githubusercontent.com/cyberbotics/webots/released/projects/appearances/protos/textures
for f in \
  plaster/plaster_base_color red_bricks/red_bricks_base_color rough_concrete/rough_concrete_base_color \
  corrugated_metal/corrugated_metal_base_color corrugated_metal/corrugated_metal_normal \
  grass/grass_mossy_base_color grass/grass_mossy_normal \
  pavement/grid_pavement_base_color pavement/grid_pavement_normal
do mkdir -p "$(dirname "$f")"; curl -fsSL -o "$f.jpg" "$base/$f.jpg" || { echo "could not get $f"; exit 1; }; done
echo "photos ready"
