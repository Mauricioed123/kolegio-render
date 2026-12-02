#!/bin/bash
cd "$(dirname "$0")"
for i in 0 1 2 3; do node cap.mjs $1 video $i 4 > render_$i.log 2>&1 & done
wait
echo done
