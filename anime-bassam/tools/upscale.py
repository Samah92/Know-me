"""Upscale the source painting x4 with EDSR (OpenCV dnn_superres), after removing the 'BASSAM' label."""
import cv2, sys
src = cv2.imread('tools/source.png')
# remove the small 'BASSAM' label in the sky (top-left) by inpainting
mask = cv2.cvtColor(src, cv2.COLOR_BGR2GRAY) * 0
mask[36:58, 46:126] = 255
src = cv2.inpaint(src, mask, 5, cv2.INPAINT_TELEA)
sr = cv2.dnn_superres.DnnSuperResImpl_create()
sr.readModel('tools/EDSR_x4.pb'); sr.setModel('edsr', 4)
out = sr.upsample(src)
cv2.imwrite('tools/up4.png', out)
print(out.shape)
