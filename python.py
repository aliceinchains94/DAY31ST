import sys, json
from PIL import Image, ImageSequence

RAMP = " .:-=+*#%@"

def cells(img, cols, skip_white=False, boost=1.0):
    img = img.convert("RGB")
    rows = max(1, round(cols * img.height / img.width * 0.57))
    small = img.resize((cols, rows), Image.LANCZOS)
    out = []
    for y in range(rows):
        for x in range(cols):
            r, g, b = small.getpixel((x, y))
            if skip_white and min(r, g, b) > 225:
                continue
            lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255
            if skip_white:
                ch = "@" if lum < 0.3 else "#" if lum < 0.75 else "%"
            else:
                ch = RAMP[min(9, int(lum * boost * 9))]
            if ch != " ":
                out.append([x, y, ch, "#%02x%02x%02x" % (r, g, b)])
    return {"cols": cols, "rows": rows, "cells": out}

aurora_path = sys.argv[1]
frames = [f.convert("RGB") for f in ImageSequence.Iterator(Image.open(aurora_path))]
step = max(1, len(frames) // 10)
data = {"aurora": [cells(f, 150, boost=1.7) for f in frames[::step][:10]]}
open("data.js", "w").write("const DATA=" + json.dumps(data, separators=(",", ":")) + ";")