"""Arma img/hero-players.jpg (fondo de la portada) a partir de la captura.

Uso (desde la raíz del proyecto):
    python -E -P scripts/prep_players.py "<captura.png>" img <carpeta_temporal>

Pasos: recorta el banner, borra el hashtag con inpainting (OpenCV) protegiendo
las cabezas, rellena arriba con grano y chispas, extiende el humo hacia abajo
y lo pasa a blanco y negro. Necesita Pillow, numpy y opencv-python.
"""
import sys
import cv2
import numpy as np
from PIL import Image, ImageFilter, ImageEnhance, ImageDraw

src, out, dbg = sys.argv[1], sys.argv[2], sys.argv[3]
im = Image.open(src).convert("RGB").crop((75, 57, 1275, 442))  # sin menú ni flechas
W, H = im.size
bgr = cv2.cvtColor(np.array(im), cv2.COLOR_RGB2BGR)

# Máscara SOLO de las letras del hashtag de la otra tienda:
# relleno blanco (muy claro y poco saturado) dentro de la franja del texto...
hsv = cv2.cvtColor(bgr, cv2.COLOR_BGR2HSV)
band = np.zeros((H, W), np.uint8)
band[0:70, 205:1005] = 255
letters = ((hsv[..., 2] > 175) & (hsv[..., 1] < 80)).astype(np.uint8) * 255
letters = cv2.bitwise_and(letters, band)
# ...ensanchada para tapar también el borde verde y la sombra 3D de cada letra.
mask = cv2.dilate(letters, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (13, 13)))
mask = cv2.bitwise_and(mask, band)
# Zona protegida: la cabeza de Cristiano va DELANTE del hashtag en la original,
# así que su pelo está entero y no hay que tocarlo.
protect = np.zeros((H, W), np.uint8)
cv2.ellipse(protect, (735, 108), (52, 53), 0, 0, 360, 255, -1)
mask[protect > 0] = 0
# Puntitos del carrusel.
mask[344:368, 565:640] = 255

fixed = cv2.inpaint(bgr, mask, 9, cv2.INPAINT_TELEA)
cv2.imwrite(f"{dbg}/mask.png", mask)
res = Image.fromarray(cv2.cvtColor(fixed, cv2.COLOR_BGR2RGB))
# Suaviza un poco la zona reconstruida para que no se noten las pinceladas.
soft = Image.fromarray(cv2.GaussianBlur(mask, (0, 0), 6))
res = Image.composite(res.filter(ImageFilter.GaussianBlur(3)), res, soft)
# Donde estaba el hashtag, lo reconstruido queda manchado: lo reemplazamos por
# un fondo liso y desenfocado (tipo bokeh), un poco más oscuro.
zone = Image.new("L", (W, H), 0)
ImageDraw.Draw(zone).rectangle((150, -40, 1050, 74), fill=255)
zone_np = np.array(zone.filter(ImageFilter.GaussianBlur(14)))
keep = np.zeros((H, W), np.uint8)
cv2.ellipse(keep, (735, 110), (50, 52), 0, 0, 360, 255, -1)   # cabeza de Cristiano
cv2.rectangle(keep, (395, 62), (570, 140), 255, -1)             # manos de Messi
cv2.ellipse(keep, (160, 95), (100, 90), 0, 0, 360, 255, -1)  # cabeza de Maradona
cv2.ellipse(keep, (1058, 80), (52, 70), 0, 0, 360, 255, -1)  # cabeza de Zidane
keep = cv2.GaussianBlur(keep, (0, 0), 6)
zone_np = (zone_np.astype(np.float32) * (1 - keep.astype(np.float32) / 255)).astype(np.uint8)
# Relleno arriba de Messi y Cristiano: gris parejo con el mismo grano de la
# foto y chispas blancas al azar (como las que hay alrededor de Cristiano).
# Se genera, no se copia, así no quedan uniones.
rng2 = np.random.default_rng(11)
ref = np.asarray(res).astype(np.float32)[78:95, 300:1000].mean()
# Variación suave de luz (nube) + grano fino.
cloud = rng2.normal(0, 1, (H // 20 + 2, W // 20 + 2)).astype(np.float32)
cloud = cv2.resize(cv2.GaussianBlur(cloud, (0, 0), 1.2), (W, H), interpolation=cv2.INTER_CUBIC)
tex = ref + cloud * 10 + rng2.normal(0, 13, (H, W)).astype(np.float32)
# Chispas: puntitos claros de 1-3 px, algunos más grandes y suaves.
sparks = np.zeros((H, W), np.float32)
for _ in range(260):
    x, y = int(rng2.integers(0, W)), int(rng2.integers(0, 90))
    r = float(rng2.choice([0.8, 1.0, 1.3, 2.0], p=[.4, .3, .2, .1]))
    cv2.circle(sparks, (x, y), max(1, round(r)), float(rng2.uniform(70, 140)), -1)
sparks = cv2.GaussianBlur(sparks, (0, 0), 0.8)
tex = np.clip(tex + sparks, 0, 255).astype(np.uint8)
tex = np.repeat(tex[..., None], 3, axis=2)
res = Image.composite(Image.fromarray(tex), res, Image.fromarray(zone_np))
res.save(f"{dbg}/color.jpg", quality=90)

# Extiende la foto hacia abajo: el borde inferior es humo, así que estiramos
# esa franja y la difuminamos para que el humo siga hasta el final de la portada.
EXT_H = 700
SEAM = 90  # alto del fundido entre la foto y el humo
ext = Image.new("RGB", (W, EXT_H))
smoke = res.crop((0, H - SEAM, W, H)).resize((W, EXT_H - H + SEAM), Image.BICUBIC)
smoke = smoke.filter(ImageFilter.GaussianBlur(40))  # sin rayas
# El humo se va apagando hacia abajo (de 85% a 15% de brillo).
shade = np.linspace(0.9, 0.45, smoke.height).reshape(-1, 1, 1)
smoke = Image.fromarray((np.asarray(smoke) * shade).astype(np.uint8))
ext.paste(smoke, (0, H - SEAM))
fade = Image.linear_gradient("L").resize((W, SEAM)).point(lambda v: int(255 - 255 * (3 * (v/255) ** 2 - 2 * (v/255) ** 3)))  # curva suave
fade_full = Image.new("L", (W, H), 255)
fade_full.paste(fade, (0, H - SEAM))
ext.paste(res, (0, 0), fade_full)
# Grano fino para que la parte extendida tenga la misma textura que la foto.
rng = np.random.default_rng(7)
arr = np.asarray(ext).astype(np.int16)
noise = rng.normal(0, 7, (EXT_H, W, 1)).astype(np.int16)
arr[H - SEAM:] = np.clip(arr[H - SEAM:] + noise[H - SEAM:], 0, 255)
res = Image.fromarray(arr.astype(np.uint8))

g = ImageEnhance.Contrast(res.convert("L")).enhance(1.2)
g.save(f"{out}/hero-players.jpg", "JPEG", quality=78, optimize=True, progressive=True)
print("hero-players.jpg", g.size, "píxeles reconstruidos:", int((mask > 0).sum()))
