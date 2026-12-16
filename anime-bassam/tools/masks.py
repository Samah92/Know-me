"""Build layers from the upscaled painting:
 - bassam.png : the sticker (boy + fox + white outline) with alpha
 - bg.png     : the background with the sticker area inpainted
 - masks.png  : R = sky, G = palm fronds (for sway), B = depth (near = bright)"""
import cv2, numpy as np
img = cv2.imread('tools/up4.png'); H, W = img.shape[:2]
f = 4
hsv = cv2.cvtColor(img, cv2.COLOR_BGR2HSV)
b, g, r = [img[:, :, i].astype(int) for i in range(3)]
white = ((b > 232) & (g > 232) & (r > 232) & (hsv[:, :, 1] < 22)).astype(np.uint8) * 255
# keep the white band around the sticker: the component(s) inside the sticker's bounding area
x0, x1, y0, y1 = 215 * f, 400 * f, 30 * f, 425 * f
band = np.zeros_like(white); band[y0:y1, x0:x1] = white[y0:y1, x0:x1]
band = cv2.morphologyEx(band, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
n, lab, st, _ = cv2.connectedComponentsWithStats(band)
big = 1 + np.argmax(st[1:, cv2.CC_STAT_AREA])
band = (lab == big).astype(np.uint8) * 255
cnts, _ = cv2.findContours(band, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
sticker = np.zeros_like(band); cv2.drawContours(sticker, cnts, -1, 255, -1)
sticker = cv2.morphologyEx(sticker, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
print('sticker bbox', cv2.boundingRect(sticker), 'area frac', sticker.mean() / 255)
alpha = cv2.GaussianBlur(sticker, (5, 5), 0)
bx, by, bw, bh = cv2.boundingRect(sticker); pad = 40
bx, by = max(0, bx - pad), max(0, by - pad); bw, bh = min(W - bx, bw + 2 * pad), min(H - by, bh + 2 * pad)
cv2.imwrite('public/bassam.png', np.dstack([img, alpha])[by:by + bh, bx:bx + bw])
print('BASSAM_RECT', bx, by, bw, bh)
# background: inpaint the sticker area (at 1/2 scale for speed, then paste back)
dil = cv2.dilate(sticker, np.ones((25, 25), np.uint8))
small = cv2.resize(img, (W // 2, H // 2)); sm = cv2.resize(dil, (W // 2, H // 2))
inp = cv2.inpaint(small, sm, 15, cv2.INPAINT_TELEA)
inp = cv2.resize(inp, (W, H), interpolation=cv2.INTER_CUBIC)
bg = img.copy(); m3 = (dil > 0)[:, :, None]
bg = np.where(m3, inp, bg)
cv2.imwrite('public/bg.jpg', bg, [cv2.IMWRITE_JPEG_QUALITY, 93])
# sky: blue or bright cloud, above the cliff line
hb = cv2.cvtColor(bg, cv2.COLOR_BGR2HSV)
blue = (hb[:, :, 0] > 95) & (hb[:, :, 0] < 125) & (hb[:, :, 1] > 40)
cloud = (hb[:, :, 1] < 70) & (hb[:, :, 2] > 190)
sky = ((blue | cloud).astype(np.uint8) * 255)
sky[int(H * 0.62):] = 0
sky = cv2.morphologyEx(sky, cv2.MORPH_OPEN, np.ones((7, 7), np.uint8))
sky = cv2.GaussianBlur(sky, (21, 21), 0)
# palm fronds: green / yellow-green
fr = ((hb[:, :, 0] > 18) & (hb[:, :, 0] < 90) & (hb[:, :, 1] > 45) & (hb[:, :, 2] > 50)).astype(np.uint8) * 255
fr = cv2.GaussianBlur(fr, (15, 15), 0)
# depth: far sky 0, cliffs low, rising toward the bottom; big side palms nearer
yy = np.linspace(0, 1, H)[:, None] * np.ones((1, W))
depth = np.clip((yy - 0.35) / 0.65, 0, 1) * 0.75
xx = np.linspace(0, 1, W)[None, :] * np.ones((H, 1))
side = ((xx > 0.72) | (xx < 0.2)).astype(float)
depth = np.maximum(depth, side * (fr / 255.0) * 0.8)
depth = depth * (1 - sky / 255.0)
depth = cv2.GaussianBlur((depth * 255).astype(np.uint8), (61, 61), 0)
cv2.imwrite('public/masks.png', np.dstack([depth, fr, sky]))  # BGR order => R=sky, G=fronds, B=depth
for name, m in [('sticker', sticker), ('sky', sky), ('fronds', fr), ('depth', depth)]:
    cv2.imwrite(f'/tmp/claude-0/s/440242099989/scratchpad/m_{name}.jpg', cv2.resize(m, (W // 4, H // 4)))
cv2.imwrite('/tmp/claude-0/s/440242099989/scratchpad/m_bg.jpg', cv2.resize(bg, (W // 4, H // 4)))
