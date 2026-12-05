"""Relieve real: DEM Terrarium (AWS Open Data, elevation-tiles-prod; fuentes SRTM/GMTED/ETOPO)
-> hillshade az 315 alt 45 en la proyección del mapa -> public/images/relieve-sonora.jpg"""
import math, os, io, json, concurrent.futures as cf, urllib.request
import numpy as np
from PIL import Image
Z = 8
CACHE = "/workspace/geo/terrarium"
m = json.load(open(os.path.join(os.path.dirname(__file__), "../../content/sonora-map.json")))
bx0, by0, bx1, by1 = m["bbox"]; S = m["scale"]; kx = math.cos(math.radians(m["lat0"])) * S
X0, X1, Y0, Y1, RES = -250, 1250, -200, 1200, 1.6  # unidades del mapa, px por unidad
W, H = int((X1 - X0) * RES), int((Y1 - Y0) * RES)
xs = X0 + (np.arange(W) + 0.5) / RES; ys = Y0 + (np.arange(H) + 0.5) / RES
lon = bx0 + xs / kx; lat = by1 - ys / S
n = 2 ** Z
def tx(lo): return (lo + 180) / 360 * n
def ty(la): r = np.radians(la); return (1 - np.log(np.tan(r) + 1 / np.cos(r)) / math.pi) / 2 * n
TX, TY = tx(lon), ty(lat)
tiles = [(x, y) for x in range(int(TX.min()), int(TX.max()) + 1) for y in range(int(TY.min()), int(TY.max()) + 1)]
def get(t):
    p = f"{CACHE}/{Z}_{t[0]}_{t[1]}.png"
    if not os.path.exists(p):
        urllib.request.urlretrieve(f"https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{Z}/{t[0]}/{t[1]}.png", p)
    a = np.asarray(Image.open(p).convert("RGB"), dtype=np.float64)
    return t, a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768
with cf.ThreadPoolExecutor(16) as ex: dem = dict(ex.map(get, tiles))
tx0, ty0 = min(t[0] for t in tiles), min(t[1] for t in tiles)
nx, ny = max(t[0] for t in tiles) - tx0 + 1, max(t[1] for t in tiles) - ty0 + 1
mos = np.zeros((ny * 256, nx * 256))
for (x, y), a in dem.items(): mos[(y - ty0) * 256:(y - ty0 + 1) * 256, (x - tx0) * 256:(x - tx0 + 1) * 256] = a
# muestreo bilineal en la proyección del mapa
px = (TX - tx0) * 256 - 0.5; py = (TY - ty0) * 256 - 0.5
PX, PY = np.meshgrid(px, py)
x0 = np.clip(np.floor(PX).astype(int), 0, mos.shape[1] - 2); y0 = np.clip(np.floor(PY).astype(int), 0, mos.shape[0] - 2)
fx, fy = PX - x0, PY - y0
E = (mos[y0, x0] * (1 - fx) * (1 - fy) + mos[y0, x0 + 1] * fx * (1 - fy) + mos[y0 + 1, x0] * (1 - fx) * fy + mos[y0 + 1, x0 + 1] * fx * fy)
E = np.maximum(E, 0)  # el mar queda plano
# hillshade (fórmula de gdaldem), az 315 alt 45, celdas en metros
dx = 111320 * math.cos(math.radians(m["lat0"])) / kx / RES
dy = 111320 / S / RES
gy, gx = np.gradient(E, dy, dx)
slope = np.arctan(np.hypot(gx, gy) * 1.6)  # leve exageración vertical
aspect = np.arctan2(-gx, gy)
az, alt = math.radians(360 - 315 + 90), math.radians(45)
hs = np.sin(alt) * np.cos(slope) + np.cos(alt) * np.sin(slope) * np.cos(az - aspect)
hs = np.clip(hs, 0, 1)
v = np.clip(hs / math.sin(alt), 0, 1)  # plano = blanco; sólo las sombras oscurecen al multiplicar
out = os.path.join(os.path.dirname(__file__), "../../public/images/relieve-sonora.jpg")
Image.fromarray((v * 255).astype(np.uint8), "L").save(out, quality=78, optimize=True, progressive=True)
print(W, H, len(tiles), "tiles", os.path.getsize(out) // 1024, "KB", "extent", X0, Y0, X1 - X0, Y1 - Y0)
