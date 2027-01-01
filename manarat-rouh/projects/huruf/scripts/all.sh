bash scripts/full.sh && (node scripts/render.mjs stills Cover 0 out/full 1 & node scripts/render.mjs stills Thumb 0 out/full 1 & wait) >/dev/null 2>&1 && bash scripts/finish.sh
