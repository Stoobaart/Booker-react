"""Pictures for the pages in the victim's laptop browser: each article's photo, Weatherline's forecast icons and the
little pictures in the fake ads. Words on them (the police board) stay English, like the game's painted signs.

usage: laptop-pages.py <out dir>
"""
import math
import os
import sys

from PIL import Image

OUTLINE = (26, 22, 30, 255)
PHOTO = (96, 54)


def rgb(hex_colour, alpha=255):
    h = hex_colour.lstrip("#")
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4)) + (alpha,)


class Canvas:
    def __init__(self, width, height, fill=(0, 0, 0, 0)):
        self.image = Image.new("RGBA", (width, height), fill)
        self.width, self.height = width, height

    def px(self, x, y, colour):
        if 0 <= x < self.width and 0 <= y < self.height:
            self.image.putpixel((int(x), int(y)), colour)

    def rect(self, x0, y0, x1, y1, colour):
        """Inclusive corners."""
        for y in range(max(0, y0), min(self.height, y1 + 1)):
            for x in range(max(0, x0), min(self.width, x1 + 1)):
                self.image.putpixel((x, y), colour)

    def line(self, x0, y0, x1, y1, colour):
        steps = max(abs(x1 - x0), abs(y1 - y0), 1)
        for i in range(steps + 1):
            self.px(round(x0 + (x1 - x0) * i / steps), round(y0 + (y1 - y0) * i / steps), colour)

    def ellipse(self, cx, cy, rx, ry, colour):
        for y in range(int(cy - ry), int(cy + ry) + 1):
            for x in range(int(cx - rx), int(cx + rx) + 1):
                if ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1:
                    self.px(x, y, colour)

    def bands(self, y0, y1, colours):
        """Vertical gradient as flat bands, top to bottom."""
        span = y1 - y0 + 1
        for i in range(span):
            self.rect(0, y0 + i, self.width - 1, y0 + i, colours[min(len(colours) - 1, i * len(colours) // span)])

    def outline(self):
        filled = {(x, y) for y in range(self.height) for x in range(self.width) if self.image.getpixel((x, y))[3]}
        for y in range(self.height):
            for x in range(self.width):
                if (x, y) not in filled and any((x + dx, y + dy) in filled for dx, dy in ((-1, 0), (1, 0), (0, -1), (0, 1))):
                    self.image.putpixel((x, y), OUTLINE)

    def save(self, path):
        self.image.save(path)


# A 5-high font for the few words painted on things
GLYPHS = {
    "A": ["010", "101", "111", "101", "101"], "C": ["011", "100", "100", "100", "011"],
    "D": ["110", "101", "101", "101", "110"], "E": ["111", "100", "110", "100", "111"],
    "F": ["111", "100", "110", "100", "100"], "I": ["111", "010", "010", "010", "111"],
    "L": ["100", "100", "100", "100", "111"], "N": ["1001", "1101", "1011", "1001", "1001"],
    "O": ["010", "101", "101", "101", "010"], "P": ["110", "101", "110", "100", "100"],
    "R": ["110", "101", "110", "101", "101"], "S": ["011", "100", "010", "001", "110"],
    "T": ["111", "010", "010", "010", "010"], "W": ["10001", "10001", "10101", "10101", "01010"],
    "G": ["011", "100", "101", "101", "011"], "K": ["101", "110", "100", "110", "101"], "U": ["101", "101", "101", "101", "111"],
    " ": ["000", "000", "000", "000", "000"],
}


def text(canvas, x, y, words, colour):
    for char in words:
        for row, bits in enumerate(GLYPHS[char]):
            for col, bit in enumerate(bits):
                if bit == "1":
                    canvas.px(x + col, y + row, colour)
        x += len(GLYPHS[char][0]) + 1


def text_width(words):
    return sum(len(GLYPHS[char][0]) + 1 for char in words) - 1


# ---- article photos (96x54) ----

def server_room(path):
    """A server room's aisle in blue light, racks blinking either side, taped off by the police."""
    c = Canvas(*PHOTO)
    c.bands(0, 53, [rgb("#0a1220"), rgb("#0d1a2c"), rgb("#112238"), rgb("#0d1a2c")])
    # the floor, tiles running back to the far wall
    for y in range(40, 54):
        c.rect(0, y, 95, y, rgb("#1a2a40") if y % 3 else rgb("#22354f"))
    c.rect(40, 12, 55, 39, rgb("#16263c"))
    # racks down each side, nearest first: (x, width, top, bottom) on the left, mirrored on the right
    racks = [(0, 12, 2, 50), (12, 9, 6, 46), (21, 7, 9, 43), (28, 5, 11, 41), (33, 4, 12, 40)]
    for k, (x, w, top, bottom) in enumerate(racks):
        for x_left in (x, 95 - (x + w - 1)):
            c.rect(x_left, top, x_left + w - 1, bottom, rgb("#26303c"))
            c.rect(x_left, top, x_left + w - 1, top, rgb("#3a4656"))
            for y in range(top + 2, bottom - 1, 3):
                c.rect(x_left + 1, y, x_left + w - 2, y + 1, rgb("#161c24"))
                for lx in range(x_left + 1, x_left + w - 1, 2):
                    if (lx * 5 + y * 3 + k) % 7 < 2:
                        c.px(lx, y, rgb("#5dff7a") if (lx + y) % 3 else rgb("#ffb43a"))
    # police tape across the aisle
    for x in range(14, 82):
        y = 30 + abs(x - 48) // 9
        colour = rgb("#f2d230") if (x // 3) % 2 else rgb("#1a1a1a")
        c.px(x, y, colour)
        c.px(x, y + 1, colour)
    c.save(path)


def login_screen(path):
    """A monitor on an office desk at night, a log-in box on it, accepted."""
    c = Canvas(*PHOTO)
    c.bands(0, 40, [rgb("#141a24"), rgb("#1a222e"), rgb("#202a38")])
    c.bands(41, 53, [rgb("#3a2e24"), rgb("#33281f")])
    c.rect(18, 3, 77, 38, rgb("#1c1e22"))
    c.rect(21, 6, 74, 35, rgb("#1f5a9e"))
    c.rect(21, 6, 74, 8, rgb("#164479"))
    # the dialog
    c.rect(29, 9, 66, 34, rgb("#d9dee5"))
    c.rect(29, 9, 66, 16, rgb("#2c6ec4"))
    text(c, 31, 11, "LOG IN", rgb("#ffffff"))
    for row, y in enumerate((19, 24)):
        c.rect(32, y, 63, y + 3, rgb("#ffffff"))
        c.rect(32, y, 63, y, rgb("#8a96a3"))
        for x in range(34, 34 + (8 if row else 6) * 3, 3):
            c.rect(x, y + 1, x + 1, y + 2, rgb("#1a1f26"))
    c.rect(54, 28, 63, 34, rgb("#3ab55a"))
    text(c, 56, 29, "OK", rgb("#ffffff"))
    # stand, keyboard and the glow on the desk
    c.rect(44, 39, 51, 42, rgb("#1c1e22"))
    c.rect(38, 43, 57, 44, rgb("#1c1e22"))
    c.rect(26, 47, 69, 50, rgb("#2a2c31"))
    for x in range(28, 68, 3):
        c.rect(x, 48, x + 1, 49, rgb("#4a4d55"))
    for y in range(41, 47):
        for x in range(30, 66):
            if (x + y) % 3 == 0:
                c.px(x, y, rgb("#3b4a5e"))
    c.save(path)


def cash_screen(path):
    """Banknotes pouring out of a computer screen, lit red: a tabloid's picture of a theft at the click of a mouse."""
    c = Canvas(*PHOTO)
    c.bands(0, 53, [rgb("#3a0b0e"), rgb("#4a1013"), rgb("#5a1418"), rgb("#4a1013")])
    c.rect(8, 10, 45, 39, rgb("#1c1e22"))
    c.rect(11, 13, 42, 36, rgb("#0d0f12"))
    c.rect(11, 13, 42, 36, rgb("#2a4a6e"))
    for y in range(15, 35, 4):
        c.rect(14, y, 30 + (y * 7) % 10, y + 1, rgb("#6aa0d8"))
    c.rect(22, 40, 31, 43, rgb("#1c1e22"))
    c.rect(16, 44, 37, 46, rgb("#1c1e22"))
    note, dark, band = rgb("#b58ec9"), rgb("#7c5c93"), rgb("#efe7c6")
    red_note, red_dark = rgb("#d4645a"), rgb("#93413a")
    # notes streaming out of the screen, growing as they come at us
    flight = [(30, 20, 7, 0), (40, 16, 9, 1), (50, 22, 11, 0), (58, 12, 13, 1), (64, 30, 15, 0), (74, 8, 17, 1), (70, 38, 17, 1)]
    for x, y, w, red in flight:
        face, edge = (red_note, red_dark) if red else (note, dark)
        h = max(3, w // 2)
        c.rect(x, y, x + w, y + h, edge)
        c.rect(x, y, x + w, y + h - 1, face)
        c.rect(x + w // 2 - 1, y, x + w // 2, y + h, band)
        c.px(x + 2, y + 1, edge)
    c.save(path)


def office(path):
    """A City office block at night, its entrance taped off, a police car outside."""
    c = Canvas(*PHOTO)
    c.bands(0, 53, [rgb("#0b1224"), rgb("#101a31"), rgb("#16223d"), rgb("#1b2946")])
    c.rect(18, 2, 77, 44, rgb("#2a3246"))
    c.rect(18, 2, 19, 44, rgb("#3a4560"))
    for row, y in enumerate(range(5, 36, 5)):
        for col, x in enumerate(range(22, 74, 6)):
            lit = (row * 7 + col * 3) % 5 == 0
            c.rect(x, y, x + 3, y + 2, rgb("#e8c766") if lit else rgb("#1b2131"))
    # entrance
    c.rect(38, 36, 57, 44, rgb("#7fa3bf"))
    c.rect(47, 36, 48, 44, rgb("#2a3246"))
    c.rect(36, 35, 59, 35, rgb("#4b566e"))
    # pavement
    c.bands(45, 53, [rgb("#3a3f48"), rgb("#454a53")])
    # police tape, yellow and black, across the door
    for x in range(30, 66):
        y = 40 + (x - 30) // 12
        c.px(x, y, rgb("#f2d230") if (x // 3) % 2 else rgb("#1a1a1a"))
        c.px(x, y + 1, rgb("#f2d230") if (x // 3) % 2 else rgb("#1a1a1a"))
    c.rect(29, 38, 29, 47, rgb("#c9c9c9"))
    c.rect(66, 41, 66, 47, rgb("#c9c9c9"))
    # police car, Battenburg squares along its side
    c.rect(2, 44, 26, 50, rgb("#e9ecef"))
    c.rect(7, 40, 21, 44, rgb("#e9ecef"))
    c.rect(9, 41, 19, 43, rgb("#4e6a85"))
    for i, x in enumerate(range(2, 27, 3)):
        c.rect(x, 46, x + 2, 48, rgb("#2a62c9") if i % 2 else rgb("#e6e01f"))
    c.rect(4, 50, 7, 52, rgb("#111111"))
    c.rect(20, 50, 23, 52, rgb("#111111"))
    c.rect(12, 38, 13, 39, rgb("#3b7bff"))
    c.rect(15, 38, 16, 39, rgb("#3b7bff"))
    for r, alpha in ((7, 60), (4, 110)):
        for y in range(38 - r, 39 + r):
            for x in range(14 - r, 15 + r):
                if (x - 14) ** 2 + (y - 38) ** 2 <= r * r:
                    base = c.image.getpixel((x, y)) if 0 <= x < 96 and 0 <= y < 54 else None
                    if base:
                        c.px(x, y, tuple(round(b + (t - b) * alpha / 255) for b, t in zip(base[:3], (59, 123, 255))) + (255,))
    c.save(path)


def police_appeal(path):
    """A yellow police appeal board on a wet pavement at night, under a street lamp."""
    c = Canvas(*PHOTO)
    c.bands(0, 34, [rgb("#0d1322"), rgb("#121a2c"), rgb("#182236")])
    c.bands(35, 53, [rgb("#2a2e36"), rgb("#30353e"), rgb("#373c46")])
    # lamp and its glow
    c.rect(80, 4, 81, 40, rgb("#3a3f48"))
    c.rect(75, 3, 82, 5, rgb("#3a3f48"))
    c.rect(74, 6, 77, 7, rgb("#ffd98a"))
    for y in range(8, 34):
        spread = (y - 8) // 3
        for x in range(75 - spread, 77 + spread):
            if (x + y) % 3 == 0:
                c.px(x, y, rgb("#2c3346"))
    # the board on its stand
    c.rect(26, 6, 69, 37, rgb("#1a1a1a"))
    c.rect(27, 7, 68, 36, rgb("#f4d21c"))
    c.rect(27, 7, 68, 14, rgb("#1a1a1a"))
    text(c, 48 - text_width("POLICE") // 2, 9, "POLICE", rgb("#f4d21c"))
    text(c, 48 - text_width("APPEAL") // 2, 17, "APPEAL", rgb("#1a1a1a"))
    text(c, 48 - text_width("FOR") // 2, 23, "FOR", rgb("#1a1a1a"))
    text(c, 48 - text_width("WITNESSES") // 2, 29, "WITNESSES", rgb("#1a1a1a"))
    c.rect(30, 38, 31, 46, rgb("#5a5f66"))
    c.rect(64, 38, 65, 46, rgb("#5a5f66"))
    c.rect(27, 46, 34, 47, rgb("#5a5f66"))
    c.rect(61, 46, 68, 47, rgb("#5a5f66"))
    # its reflection in the wet pavement
    for y in range(48, 54):
        for x in range(28, 68):
            if (x + y) % 2 == 0:
                c.px(x, y, rgb("#6b6230"))
    c.save(path)


def share_chart(path):
    """A share price chart on salmon paper, level for weeks, then falling off a cliff."""
    c = Canvas(*PHOTO, fill=rgb("#f6dccb"))
    grid = rgb("#e4c3b0")
    for y in range(6, 48, 8):
        c.rect(8, y, 92, y, grid)
    for x in range(8, 93, 12):
        c.rect(x, 4, x, 47, grid)
    c.rect(8, 47, 92, 47, rgb("#6b4a3a"))
    c.rect(8, 4, 8, 47, rgb("#6b4a3a"))
    points = [(8, 16), (16, 15), (24, 17), (32, 14), (40, 15), (48, 13), (56, 15), (60, 14), (64, 30), (68, 35), (74, 33), (80, 39), (86, 41), (92, 40)]
    for (x0, y0), (x1, y1) in zip(points, points[1:]):
        colour = rgb("#c0262d") if x0 >= 60 else rgb("#1d3f66")
        c.line(x0, y0, x1, y1, colour)
        c.line(x0, y0 + 1, x1, y1 + 1, colour)
    # the down arrow
    c.rect(70, 8, 72, 18, rgb("#c0262d"))
    for i in range(5):
        c.rect(66 + i, 18 + i, 76 - i, 18 + i, rgb("#c0262d"))
    for x in range(10, 92, 12):
        c.rect(x, 49, x + 2, 50, rgb("#9a7a6a"))
    c.save(path)


def football(path):
    """A pitch under floodlights: a goalmouth scramble, the ball on its way in."""
    c = Canvas(*PHOTO)
    c.bands(0, 13, [rgb("#101826"), rgb("#1a2436"), rgb("#2a3346")])
    # the stand: rows of crowd as dots
    for y in range(4, 14, 2):
        for x in range(0, 96, 2):
            if (x * 7 + y * 3) % 5 < 3:
                c.px(x + (y // 2) % 2, y, [rgb("#c94a4a"), rgb("#e0d6c8"), rgb("#4a6fc9")][(x + y) % 3])
    for y in range(14, 54):
        c.rect(0, y, 95, y, rgb("#3f8f3a") if ((y - 14) // 5) % 2 else rgb("#4aa043"))
    c.rect(0, 14, 95, 14, rgb("#e8e8e8"))
    # the goal, side on at the right
    c.rect(70, 22, 71, 44, rgb("#f4f4f4"))
    c.rect(70, 22, 90, 23, rgb("#f4f4f4"))
    for x in range(72, 91, 3):
        c.line(x, 24, x + 2, 44, rgb("#b9c9b9"))
    for y in range(26, 45, 4):
        c.rect(72, y, 90, y, rgb("#b9c9b9"))
    c.line(52, 45, 95, 45, rgb("#e8e8e8"))

    def player(x, y, shirt, shorts):
        c.rect(x, y, x + 2, y + 1, rgb("#e0b48a"))
        c.rect(x - 1, y + 2, x + 3, y + 6, shirt)
        c.rect(x - 1, y + 7, x + 3, y + 8, shorts)
        c.rect(x - 1, y + 9, x, y + 11, rgb("#e0b48a"))
        c.rect(x + 2, y + 9, x + 3, y + 11, rgb("#e0b48a"))

    player(40, 30, rgb("#d33a3a"), rgb("#ffffff"))
    player(55, 27, rgb("#d33a3a"), rgb("#ffffff"))
    player(62, 31, rgb("#2b4fb3"), rgb("#1a1a1a"))
    player(73, 28, rgb("#e6d23a"), rgb("#1a1a1a"))
    c.ellipse(68, 30, 1.5, 1.5, rgb("#ffffff"))
    c.px(68, 30, rgb("#333333"))
    c.save(path)


def tv(path):
    """A widescreen telly in a front room, a cookery programme on."""
    c = Canvas(*PHOTO)
    for x in range(96):
        c.rect(x, 0, x, 41, rgb("#8a6f52") if (x // 4) % 2 else rgb("#957a5c"))
    c.bands(42, 53, [rgb("#5a3b26"), rgb("#4d321f")])
    c.rect(22, 6, 73, 35, rgb("#151515"))
    c.rect(24, 8, 71, 33, rgb("#e9d9b8"))
    # on screen: a chef behind a counter
    c.rect(24, 24, 71, 33, rgb("#a8553c"))
    c.rect(24, 24, 71, 25, rgb("#d9d9d9"))
    c.rect(44, 13, 51, 23, rgb("#ffffff"))
    c.rect(45, 9, 50, 13, rgb("#ffffff"))
    c.rect(45, 14, 50, 17, rgb("#e0b48a"))
    c.rect(30, 20, 37, 23, rgb("#6b6b6b"))
    c.rect(58, 21, 63, 23, rgb("#c7a43a"))
    c.rect(26, 29, 42, 31, rgb("#f4d21c"))
    c.rect(44, 36, 51, 38, rgb("#151515"))
    c.rect(34, 39, 61, 42, rgb("#3a2617"))
    c.rect(34, 39, 61, 39, rgb("#6e4a30"))
    c.px(70, 34, rgb("#4cff6a"))
    c.save(path)


# ---- Weatherline's forecast icons (16x16) ----

def cloud(c, x, y, body, shadow):
    c.ellipse(x + 5, y + 6, 4, 3, body)
    c.ellipse(x + 9, y + 4, 4, 4, body)
    c.ellipse(x + 11, y + 7, 3, 2, body)
    c.rect(x + 2, y + 7, x + 13, y + 9, body)
    c.rect(x + 2, y + 9, x + 13, y + 9, shadow)


def weather_icons(out):
    drop = rgb("#3a7bd5")
    icons = {}

    c = Canvas(16, 16)
    cloud(c, 0, 1, rgb("#c9d3dd"), rgb("#9aa8b6"))
    for x, y in ((4, 12), (8, 13), (11, 12)):
        c.rect(x, y, x, y + 1, drop)
    icons["rain"] = c

    c = Canvas(16, 16)
    cloud(c, 0, 0, rgb("#7d8a98"), rgb("#5c6774"))
    for x, y in ((3, 11), (6, 12), (9, 11), (12, 12), (4, 14), (10, 14)):
        c.rect(x, y, x, y + 1, drop)
    icons["heavy-rain"] = c

    c = Canvas(16, 16)
    cloud(c, 0, 0, rgb("#b5c0cb"), rgb("#8996a4"))
    c.rect(1, 12, 9, 12, rgb("#e8eef4"))
    c.rect(4, 14, 13, 14, rgb("#e8eef4"))
    c.px(10, 11, rgb("#e8eef4"))
    c.px(14, 13, rgb("#e8eef4"))
    c.rect(12, 11, 12, 12, drop)
    icons["wind"] = c

    c = Canvas(16, 16)
    cloud(c, 0, 3, rgb("#d5dde5"), rgb("#a7b4c1"))
    icons["cloud"] = c

    c = Canvas(16, 16)
    c.ellipse(10, 5, 3.5, 3.5, rgb("#f6c33b"))
    for dx, dy in ((0, -5), (5, 0), (4, -4), (-4, -4)):
        c.px(10 + dx, 5 + dy, rgb("#f6c33b"))
    cloud(c, -1, 4, rgb("#eef2f6"), rgb("#b9c5d1"))
    icons["sun-cloud"] = c

    for name, canvas in icons.items():
        canvas.outline()
        canvas.save(os.path.join(out, f"weather-{name}.png"))


# ---- the ads' pictures (24x24, outlined) ----

def ad_pictures(out):
    pics = {}

    c = Canvas(24, 24)  # a slider phone, slid open
    c.rect(7, 2, 16, 13, rgb("#2c2f36"))
    c.rect(8, 3, 15, 10, rgb("#6ec6ff"))
    c.rect(8, 3, 15, 4, rgb("#b7e4ff"))
    c.rect(7, 13, 16, 21, rgb("#c7ccd3"))
    for y in range(15, 21, 2):
        for x in range(9, 15, 2):
            c.px(x, y, rgb("#5a606a"))
    c.rect(10, 11, 13, 12, rgb("#9aa1ab"))
    pics["phone"] = c

    c = Canvas(24, 24)  # a palm on an island in the sun
    c.ellipse(16, 6, 4, 4, rgb("#ffcf3a"))
    c.ellipse(12, 20, 10, 3, rgb("#f0d58a"))
    for i in range(10):
        c.px(9 + i // 4, 19 - i, rgb("#8a5a2b"))
        c.px(10 + i // 4, 19 - i, rgb("#8a5a2b"))
    for dx, dy in ((-5, 1), (-4, 0), (-3, -1), (4, 1), (3, 0), (2, -1), (-2, 2), (3, 2)):
        c.line(11, 9, 11 + dx, 9 + dy + 2, rgb("#3f9b44"))
    pics["holiday"] = c

    c = Canvas(24, 24)  # a big red sofa
    c.rect(3, 8, 20, 13, rgb("#b5383a"))
    c.rect(1, 11, 4, 18, rgb("#9a2e30"))
    c.rect(19, 11, 22, 18, rgb("#9a2e30"))
    c.rect(4, 14, 19, 17, rgb("#cc4a4c"))
    c.rect(11, 14, 11, 17, rgb("#9a2e30"))
    c.rect(3, 18, 4, 20, rgb("#4a2a1a"))
    c.rect(19, 18, 20, 20, rgb("#4a2a1a"))
    pics["sofa"] = c

    c = Canvas(24, 24)  # a pile of pound coins
    for x, y, n in ((3, 18, 4), (10, 18, 6), (17, 18, 3)):
        for i in range(n):
            c.rect(x, y - i * 2, x + 5, y - i * 2 + 1, rgb("#e2b53a") if i % 2 else rgb("#c99a26"))
    c.ellipse(18, 6, 4, 4, rgb("#e2b53a"))
    c.rect(17, 4, 18, 8, rgb("#a07a1c"))
    c.rect(16, 4, 19, 4, rgb("#a07a1c"))
    c.rect(16, 6, 18, 6, rgb("#a07a1c"))
    c.rect(16, 8, 20, 8, rgb("#a07a1c"))
    pics["loan"] = c

    c = Canvas(24, 24)  # a private bank's columns
    for i in range(10):
        c.rect(12 - i, 2 + i // 2 + 1, 12 + i, 2 + i // 2 + 1, rgb("#d9cfb8"))
    c.rect(2, 8, 22, 9, rgb("#c2b69b"))
    for x in (4, 9, 14, 19):
        c.rect(x, 10, x + 1, 18, rgb("#eee6d2"))
    c.rect(2, 19, 22, 21, rgb("#c2b69b"))
    pics["bank"] = c

    c = Canvas(24, 24)  # a broadband router, its lights on
    c.rect(2, 13, 21, 19, rgb("#f0f2f5"))
    c.rect(2, 18, 21, 19, rgb("#c4c9d0"))
    c.rect(5, 4, 5, 12, rgb("#3a3f48"))
    c.rect(18, 4, 18, 12, rgb("#3a3f48"))
    for i, x in enumerate(range(6, 18, 3)):
        c.px(x, 15, rgb("#3ad55a") if i < 3 else rgb("#ffb43a"))
    pics["broadband"] = c

    c = Canvas(24, 24)  # a scratchcard, half scratched
    c.rect(2, 4, 21, 19, rgb("#7a3fc9"))
    for x, y in ((6, 9), (12, 9), (18, 9)):
        c.rect(x - 2, y - 2, x + 2, y + 2, rgb("#ffd83a"))
        c.px(x, y - 3, rgb("#ffd83a"))
        c.px(x, y + 3, rgb("#ffd83a"))
        c.px(x - 3, y, rgb("#ffd83a"))
        c.px(x + 3, y, rgb("#ffd83a"))
    c.rect(4, 14, 19, 17, rgb("#b9bec6"))
    c.rect(4, 14, 9, 17, rgb("#ffffff"))
    c.px(6, 15, rgb("#c0262d"))
    pics["lotto"] = c

    c = Canvas(24, 24)  # a black umbrella, up
    c.ellipse(12, 10, 10, 7, rgb("#2a2c33"))
    c.rect(1, 10, 23, 17, (0, 0, 0, 0))
    for x in range(2, 23, 5):
        c.rect(x, 10, x + 2, 10, rgb("#2a2c33"))
    c.rect(12, 3, 12, 20, rgb("#6b6f78"))
    c.rect(10, 20, 12, 20, rgb("#6b6f78"))
    c.px(10, 19, rgb("#6b6f78"))
    c.px(12, 2, rgb("#6b6f78"))
    pics["umbrella"] = c

    c = Canvas(24, 24)  # a small hatchback
    c.rect(2, 11, 21, 17, rgb("#2f6fd0"))
    c.rect(6, 6, 16, 11, rgb("#2f6fd0"))
    c.rect(7, 7, 10, 10, rgb("#bfe2ff"))
    c.rect(12, 7, 15, 10, rgb("#bfe2ff"))
    c.rect(20, 12, 21, 13, rgb("#ffe27a"))
    c.ellipse(6, 17, 2.5, 2.5, rgb("#1a1a1a"))
    c.ellipse(17, 17, 2.5, 2.5, rgb("#1a1a1a"))
    pics["car"] = c

    for name, canvas in pics.items():
        canvas.outline()
        canvas.save(os.path.join(out, f"ad-{name}.png"))


if __name__ == "__main__":
    out = sys.argv[1]
    os.makedirs(out, exist_ok=True)
    for name, draw in (("server-room", server_room), ("login-screen", login_screen), ("cash-screen", cash_screen),
                       ("office", office), ("police-appeal", police_appeal),
                       ("share-chart", share_chart), ("football", football), ("tv", tv)):
        draw(os.path.join(out, f"photo-{name}.png"))
    weather_icons(out)
    ad_pictures(out)
