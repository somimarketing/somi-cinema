"""Textura de piedra de los portales de Álamos, generada en código (sin fotos ni descargas).

Sustituye a la textura anterior, de fuente desconocida. Ruido periódico filtrado en frecuencia,
con vetas en diagonal y manchas grandes, en café oscuro con transparencia. Se repite sin costuras
porque el ruido se construye con la FFT, que es periódica.

    python3 scripts/textura-piedra.py   # -> public/images/relieve.webp (512 x 512, RGBA)

components/signatures.tsx la usa como patrón de 300 x 300 con opacidad 0.25 sobre el muro.
"""
import os
import numpy as np
from PIL import Image

N = 512
SEED = 7  # cambia la semilla para otra veta con el mismo carácter
COLOR = (39, 30, 19)  # café oscuro de cantera; el tono lo da la transparencia
ALPHA_MAX = 127
CLEAR = 0.57  # parte del muro que queda limpia, sin grano

rng = np.random.default_rng(SEED)
f = np.fft.fftfreq(N) * N  # ciclos por imagen
fx, fy = np.meshgrid(f, f)
ANGLE = np.radians(32)  # la veta sube de izquierda a derecha, unos 32 grados sobre la horizontal
along = fx * np.cos(ANGLE) - fy * np.sin(ANGLE)  # a lo largo de la veta
across = fx * np.sin(ANGLE) + fy * np.cos(ANGLE)  # a través de la veta


def field(sigma_along: float, sigma_across: float, slope: float = 0.0) -> np.ndarray:
    """Ruido blanco filtrado con un espectro gaussiano anisótropo (más una cola 1/f opcional)."""
    spec = np.exp(-((along / sigma_along) ** 2 + (across / sigma_across) ** 2))
    if slope:
        r = np.hypot(fx, fy)
        r[0, 0] = 1
        spec = spec + slope * np.exp(-((along / (sigma_along * 2.5)) ** 2 + (across / (sigma_across * 2.5)) ** 2)) / r
    spec[0, 0] = 0
    noise = np.fft.fft2(rng.standard_normal((N, N)))
    out = np.real(np.fft.ifft2(noise * spec))
    return (out - out.mean()) / out.std()


grain = field(55, 170, slope=0.6)  # vetas finas, alargadas en diagonal
flecks = field(130, 256)  # poro de la piedra
patches = field(4, 11)  # manchas largas en diagonal: zonas más gastadas y zonas limpias
clouds = field(14, 34)  # nubes medianas de grano

v = 0.6 * patches + 0.65 * clouds + 0.9 * grain + 0.4 * flecks
t = np.quantile(v, CLEAR)
# El 1 % más oscuro del grano llega a alfa 95 o más: así el muro tiene el mismo peso que antes con opacidad 0.25.
top = t + (np.quantile(v, 0.99) - t) / (95 / ALPHA_MAX) ** (1 / 0.9)
alpha = np.clip((v - t) / (top - t), 0, 1) ** 0.9 * ALPHA_MAX

rgba = np.zeros((N, N, 4), dtype=np.uint8)
rgba[..., 0], rgba[..., 1], rgba[..., 2] = COLOR
rgba[..., 3] = np.round(alpha).astype(np.uint8)

out = os.path.join(os.path.dirname(__file__), "../public/images/relieve.webp")
Image.fromarray(rgba, "RGBA").save(out, "WEBP", quality=82, method=6)
print(out, os.path.getsize(out), "bytes")
