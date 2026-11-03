#!/bin/zsh
cd "$(dirname $0)/.."
mkdir -p build/renders
VIEWS=("$@"); [ ${#VIEWS[@]} -eq 0 ] && VIEWS=(front detail alt)
for v in "${VIEWS[@]}"; do /Applications/Blender.app/Contents/MacOS/Blender -b build/wanaka.blend -P scripts/render_compare.py -- $v build/renders/$v.png 48 2>&1 | grep -iE "error|Traceback|gpu:" ; done
python3 - <<'PY'
from PIL import Image
refs={"front":"01_wanaka_front.jpg","detail":"02_wanaka_detail.jpg","alt":"03_wanaka_alt_colour.jpg"}
import os
for k,v in refs.items():
    if not os.path.exists(f"build/renders/{k}.png"): continue
    a=Image.open(f"references/{v}").convert("RGB"); b=Image.open(f"build/renders/{k}.png").convert("RGB").resize(a.size)
    c=Image.new("RGB",(a.width*2,a.height)); c.paste(a,(0,0)); c.paste(b,(a.width,0)); c.save(f"build/renders/cmp_{k}.jpg",quality=88)
PY
