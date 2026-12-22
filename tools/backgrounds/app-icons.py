"""The game's app icons and favicon. The app icons are Frank's talking portrait (its first frame, on its
dark red circle) on the night blue of the splash screen, at whole-pixel scales; the favicon is his face
from the sprite sheet, facing forward, which still reads at 16px, on a circle in the portrait's red.

usage: app-icons.py <portrait strip.png> <sprite sheet.png> <out dir>
"""
import sys

from PIL import Image

PORTRAIT, SHEET, OUT = sys.argv[1:4]
NIGHT = (13, 13, 24, 255)
CIRCLE = (75, 0, 0, 255)                            # the portraits' circle
FRAME = (0, 0, 80, 96)                              # the portrait's first frame
FACE = (21, 607, 37, 623)                           # his head in the sheet's front-facing breathe row, 16px square


def app_icon(size, scale, path, background=NIGHT):
    portrait = Image.open(PORTRAIT).convert("RGBA").crop(FRAME)
    w, h = portrait.width * scale, portrait.height * scale
    icon = Image.new("RGBA", (size, size), background)
    icon.alpha_composite(portrait.resize((w, h), Image.NEAREST), ((size - w) // 2, (size - h) // 2))
    icon.save(path)


def favicon(path_png, path_ico):
    face = Image.open(SHEET).convert("RGBA").crop(FACE)
    icon = Image.new("RGBA", face.size, (0, 0, 0, 0))
    for y in range(16):
        for x in range(16):
            if (x - 7.5) ** 2 + (y - 7.5) ** 2 <= 8.2 ** 2:
                icon.putpixel((x, y), CIRCLE)
    icon.alpha_composite(face)
    sizes = [icon.resize((n, n), Image.NEAREST) for n in (16, 32, 48)]
    sizes[1].save(path_png)
    sizes[2].save(path_ico, sizes=[(16, 16), (32, 32), (48, 48)], append_images=sizes[:2])


app_icon(512, 5, f"{OUT}/icon-512.png")
app_icon(192, 2, f"{OUT}/icon-192.png")
# Maskable: Android crops it to a shape of its own, so the portrait stays inside the middle 80%
app_icon(512, 4, f"{OUT}/icon-maskable-512.png")
app_icon(192, 2, f"{OUT}/apple-touch-icon.png")                     # iOS scales it to fit
favicon(f"{OUT}/favicon.png", f"{OUT}/favicon.ico")
