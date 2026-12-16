"""Gera SVGs do logo a partir do PNG oficial (uso único)."""
import sys, cv2, numpy as np
src = sys.argv[1]
im = cv2.imread(src, cv2.IMREAD_UNCHANGED)
alpha = im[:, :, 3]
# upscale p/ contornos mais suaves
s = 4
a = cv2.resize(alpha, None, fx=s, fy=s, interpolation=cv2.INTER_CUBIC)
_, th = cv2.threshold(a, 127, 255, cv2.THRESH_BINARY)
ys, xs = np.where(th > 0)
x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max()

def svg(mask, ox, oy, w, h, out):
    cnts, _ = cv2.findContours(mask, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE)
    d = []
    for c in cnts:
        c = cv2.approxPolyDP(c, 1.2, True).reshape(-1, 2)
        if len(c) < 3: continue
        pts = [f"{(x-ox)/s:.1f} {(y-oy)/s:.1f}" for x, y in c]
        d.append("M" + " L".join(pts) + "Z")
    open(out, "w").write(
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w/s:.1f} {h/s:.1f}">'
        f'<path fill="currentColor" fill-rule="evenodd" d="{"".join(d)}"/></svg>\n')

pad = 0
svg(th, x0, y0, x1 - x0 + 1, y1 - y0 + 1, "public/brand/utrip-logo.svg")
# símbolo: primeira coluna de componentes (antes do maior vão horizontal)
cols = (th[y0:y1+1, x0:x1+1] > 0).any(axis=0)
gaps, run, start = [], 0, None
for i, v in enumerate(cols):
    if not v:
        if start is None: start = i
    else:
        if start is not None: gaps.append((i - start, start)); start = None
gw, gs = max(gaps)
sym = th.copy(); sym[:, x0 + gs:] = 0
ys2, xs2 = np.where(sym > 0)
svg(sym, xs2.min(), ys2.min(), xs2.max()-xs2.min()+1, ys2.max()-ys2.min()+1, "public/brand/utrip-simbolo.svg")
print("ok", gaps[:5])
