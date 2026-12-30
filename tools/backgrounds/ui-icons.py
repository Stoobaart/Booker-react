"""The HUD buttons' icons, and the mouse cursors.

usage: ui-icons.py <evidence-box-icon.png> <notebook.png> <cursor dir> <cork-board.png>

The fullscreen button's two icons and the deductions board's string spool go in the cursor dir too.
"""
import sys

from PIL import Image

SIZE = 32
OUTLINE = (26, 16, 10, 255)


def canvas(size=SIZE):
    return [[None] * size for _ in range(size)]


def rect(px, top, left, bottom, right, colour):
    """Fills rows top..bottom and columns left..right, inclusive."""
    for y in range(top, bottom + 1):
        for x in range(left, right + 1):
            px[y][x] = colour


def dot(px, y, x, colour):
    px[y][x] = colour


def line(px, y0, x0, y1, x1, colour, thickness=1):
    """A pixel line from (y0, x0) to (y1, x1), thickened sideways."""
    steps = max(abs(y1 - y0), abs(x1 - x0))
    for i in range(steps + 1):
        y = round(y0 + (y1 - y0) * i / steps)
        x = round(x0 + (x1 - x0) * i / steps)
        for t in range(thickness):
            px[y][x + t] = colour


def outlined(px):
    size = len(px)
    image = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    for y in range(size):
        for x in range(size):
            if px[y][x]:
                image.putpixel((x, y), px[y][x])
            elif any(
                0 <= y + dy < size and 0 <= x + dx < size and px[y + dy][x + dx]
                for dy, dx in ((-1, 0), (1, 0), (0, -1), (0, 1))
            ):
                image.putpixel((x, y), OUTLINE)
    return image


def outline_and_save(px, path):
    outlined(px).save(path)


def evidence_box(path):
    """The inventory: a cardboard archive box with its lid on, like the big one it opens."""
    lid_top, lid_lip, front, speck = (214, 164, 106, 255), (206, 153, 96, 255), (200, 147, 90, 255), (180, 128, 74, 255)
    side, rim, stamp, label, ink = (160, 112, 62, 255), (232, 194, 140, 255), (160, 40, 30, 255), (230, 224, 206, 255), (96, 92, 120, 255)
    px = canvas()

    # The box, its right side turned towards us a little
    rect(px, 13, 4, 27, 24, front)
    rect(px, 27, 4, 27, 24, speck)
    for x, (top, bottom) in zip(range(25, 29), ((13, 27), (12, 26), (11, 25), (10, 24))):
        rect(px, top, x, bottom, x, side)
    # The hand-hole in its side
    rect(px, 16, 26, 17, 26, OUTLINE)
    rect(px, 15, 27, 16, 27, OUTLINE)

    # The lid on top: its top seen from just above, its lip round the front and side
    for y, (left, right) in zip(range(6, 9), ((7, 29), (6, 28), (4, 27))):
        rect(px, y, left, y, right, lid_top)
    rect(px, 8, 4, 8, 26, rim)
    rect(px, 9, 3, 12, 26, lid_lip)
    for x, (top, bottom) in zip(range(27, 30), ((8, 12), (7, 11), (6, 10))):
        rect(px, top, x, bottom, x, side)

    # The red EVIDENCE stamp, too small to read at this size, and the label under it
    rect(px, 15, 7, 19, 21, stamp)
    rect(px, 16, 8, 18, 20, front)
    rect(px, 17, 9, 17, 19, stamp)
    rect(px, 21, 10, 24, 18, label)
    rect(px, 22, 11, 22, 17, ink)

    outline_and_save(px, path)


def notebook(path):
    paper, paper_shade, rule, margin = (232, 223, 200, 255), (196, 180, 142, 255), (124, 146, 186, 255), (176, 52, 44, 255)
    cover, cover_light = (110, 14, 14, 255), (150, 30, 26, 255)
    wire, wire_shine = (150, 150, 158, 255), (220, 220, 228, 255)
    px = canvas()

    # The notebook as it opens: the red cover showing behind the pages at the right and bottom
    rect(px, 7, 9, 27, 28, cover)
    rect(px, 7, 27, 27, 28, cover_light)
    rect(px, 5, 7, 25, 26, paper)
    rect(px, 5, 26, 25, 26, paper_shade)
    rect(px, 25, 7, 25, 26, paper_shade)
    for y in range(9, 25, 3):
        rect(px, y, 13, y, 25, rule)
    rect(px, 6, 13, 24, 13, margin)

    # The spiral binding down the left: each coil round the edge of the page into its hole
    for y in range(7, 24, 3):
        rect(px, y, 4, y + 1, 9, wire)
        rect(px, y, 4, y, 9, wire_shine)
        dot(px, y, 10, OUTLINE)
        dot(px, y + 1, 10, OUTLINE)

    # A pencil laid across it
    wood, lead, rubber, ferrule = (222, 184, 132, 255), (40, 40, 44, 255), (220, 120, 130, 255), (180, 180, 186, 255)
    line(px, 12, 28, 25, 15, (218, 168, 32, 255), thickness=2)
    line(px, 13, 28, 25, 16, (176, 130, 20, 255))
    rect(px, 10, 29, 11, 30, rubber)
    rect(px, 11, 28, 12, 29, ferrule)
    dot(px, 26, 14, wood)
    dot(px, 26, 15, wood)
    dot(px, 27, 13, lead)

    outline_and_save(px, path)


def cork_board(path):
    """The deductions board: cork in a wooden frame, two notes and a photo pinned up, a red string between them."""
    wood, wood_light, wood_dark = (122, 78, 40, 255), (156, 104, 56, 255), (88, 54, 28, 255)
    cork, cork_dark, cork_light = (181, 129, 79, 255), (142, 95, 53, 255), (207, 157, 104, 255)
    paper, paper_shade, photo, photo_inside = (232, 223, 200, 255), (196, 180, 142, 255), (244, 241, 232, 255), (70, 76, 96, 255)
    pin, pin_shine, string, rule = (192, 40, 42, 255), (238, 106, 94, 255), (210, 34, 34, 255), (124, 146, 186, 255)
    px = canvas()

    # The frame, lit from the top left
    rect(px, 4, 2, 27, 29, wood)
    rect(px, 4, 2, 4, 29, wood_light)
    rect(px, 4, 2, 27, 2, wood_light)
    rect(px, 27, 2, 27, 29, wood_dark)
    rect(px, 4, 29, 27, 29, wood_dark)
    rect(px, 6, 4, 25, 27, cork)
    for y, x in ((7, 6), (9, 16), (11, 25), (14, 9), (17, 20), (19, 5), (21, 14), (23, 24), (24, 8), (12, 13), (8, 22)):
        dot(px, y, x, cork_dark)
    for y, x in ((8, 11), (10, 5), (15, 26), (18, 12), (22, 19), (24, 26), (13, 18)):
        dot(px, y, x, cork_light)

    # A note at the top left, a photo at the right and a note at the bottom
    rect(px, 8, 5, 14, 12, paper)
    rect(px, 14, 5, 14, 12, paper_shade)
    for y in (10, 12):
        rect(px, y, 6, y, 11, rule)
    rect(px, 9, 19, 17, 26, photo)
    rect(px, 10, 20, 15, 25, photo_inside)
    rect(px, 18, 9, 24, 17, paper)
    rect(px, 24, 9, 24, 17, paper_shade)
    for y in (20, 22):
        rect(px, y, 10, y, 16, rule)

    # The string between the pins, then the pins over it
    line(px, 8, 8, 9, 22, string)
    line(px, 9, 22, 18, 13, string)
    for y, x in ((7, 8), (8, 22), (17, 13)):
        rect(px, y, x, y + 1, x + 1, pin)
        dot(px, y, x, pin_shine)

    outline_and_save(px, path)


def string_spool(path, path_held):
    """The deductions board's spool of red string, on its side on the ledge, its right end turned a little to show the
    hole; its loose end hangs over the ledge's front, gone while Frank holds it."""
    wood, wood_light, wood_dark, hole = (204, 158, 98, 255), (232, 194, 136, 255), (156, 110, 62, 255), (74, 44, 22, 255)
    red, red_light, red_dark = (192, 40, 42, 255), (240, 88, 76, 255), (130, 22, 26, 255)
    px = canvas()

    # The thread wound between the ends, lit from above, its turns fine lines slanting a little across it
    rect(px, 4, 5, 13, 20, red)
    rect(px, 4, 5, 4, 20, red_light)
    rect(px, 13, 5, 13, 20, red_dark)
    for y in range(5, 13):
        for x in range(6, 20):
            if (x + y // 3) % 3 == 0:
                dot(px, y, x, red_dark if y > 5 else red)

    # The left end, edge on, its corners rounded
    rect(px, 2, 1, 15, 4, wood)
    rect(px, 1, 2, 16, 3, wood)
    rect(px, 2, 1, 15, 1, wood_light)
    rect(px, 1, 2, 1, 3, wood_light)
    rect(px, 16, 2, 16, 3, wood_dark)
    rect(px, 3, 4, 14, 4, wood_dark)

    # The right end, turned to show its face and the hole through the middle
    rect(px, 2, 21, 15, 26, wood)
    rect(px, 1, 22, 16, 25, wood)
    rect(px, 2, 21, 15, 21, wood_light)
    rect(px, 1, 22, 1, 25, wood_light)
    rect(px, 16, 22, 16, 25, wood_dark)
    rect(px, 3, 26, 14, 26, wood_dark)
    rect(px, 7, 23, 10, 24, hole)
    rect(px, 6, 23, 6, 24, wood_dark)

    held = [row[:] for row in px]

    # The loose end, off the bottom of the thread and over the ledge, a little frayed at the tip
    for y, x in ((14, 9), (15, 9), (16, 9), (17, 10), (18, 10), (19, 10), (20, 10), (21, 11), (22, 11), (23, 11)):
        dot(px, y, x, red)
    dot(px, 24, 10, red_light)
    dot(px, 24, 12, red_light)

    # Both the same size, cropped round the spool with its loose end, so one lies exactly over the other
    image = outlined(px)
    box = image.getbbox()
    image.crop(box).save(path)
    outlined(held).crop(box).save(path_held)


CURSOR_PAPER, CURSOR_SHADE = (232, 223, 200, 255), (196, 180, 142, 255)


def fullscreen(path, out):
    """The fullscreen button: four corner brackets, pointing out to go fullscreen or in to leave it."""
    px = canvas()
    bar = range(4, 7) if out else range(10, 13)       # the bracket's corner: out at the edge, or in
    for y in range(4, 13):
        for x in range(4, 13):
            if y in bar or x in bar:
                for yy in (y, SIZE - 1 - y):
                    for xx in (x, SIZE - 1 - x):
                        px[yy][xx] = CURSOR_SHADE if yy > SIZE // 2 else CURSOR_PAPER
    outline_and_save(px, path)


# The tip at (1, 1) of the 32px image
CURSOR_ARROW = """
o
.W
.WW
.WWW
.WWWW
.WWWWW
.WWWWWW
.WWWWWWW
.WWWWWWWS
.WWWWSSS
.WWSWWS
.WS.WWS
.S...WWS
.....WWS
......SS
"""

# The fingertip at (9, 1) of the 32px image
CURSOR_HAND = """

....WS
....WS
....WS
....WS
....WSoWSoWS
....WSoWSoWSoWS
.WS.WWWWWWWWWWS
.WWWWWWWWWWWWWS
..WWWWWWWWWWWWS
..WWWWWWWWWWWWS
...WWWWWWWWWWS
....WWWWWWWWWS
....SSSSSSSSS
"""


# The walk cursor, for exits: a hand reaching down from the top right, walking left on two fingers
# with the others tucked in. Only the fingers change between frames; D is the far one.
# The click point is between its fingertips, (14, 28) of the 32px image.
CURSOR_WALK_HAND = """
..........WWWS
.........WWWWS
........WWWWWS
.......WWWWWWS
......WWWWWWS
......WWWWWSS
......WWWWoSS
..........oSS"""

CURSOR_WALK_FINGERS = [
    # stride: near finger forward, far finger back
    """
.....WSDD
.....WSDD
....WS..DD
....WS..DD
...WS....DD
...WS....DD
..WS......DD
..SS......SS""",
    # passing: near finger planted, far finger lifted
    """
.....WS.DD
.....WS.DD
.....WS.DD
.....WS.DD
.....WS.DD
.....WS
.....WS
.....SS""",
    # stride: far finger forward, near finger back
    """
.....DDWS
.....DDWS
....DD..WS
....DD..WS
...DD....WS
...DD....WS
..DD......WS
..DD......SS""",
    # passing: far finger planted, near finger lifted
    """
.....DD.WS
.....DD.WS
.....DD.WS
.....DD.WS
.....DD.WS
.....DD
.....DD
.....DD""",
]


def walk_frame(fingers):
    """The hand with one frame's fingers laid over it, as one text map."""
    hand = CURSOR_WALK_HAND.split("\n")[1:]
    rows = hand[:-1] + [""] * 8
    for i, row in enumerate(fingers.split("\n")[1:]):
        under = hand[-1] if i == 0 else ""
        width = max(len(row), len(under))
        row, under = row.ljust(width, "."), under.ljust(width, ".")
        rows[len(hand) - 1 + i] = "".join(f if f != "." else u for f, u in zip(row, under))
    return "\n" + "\n".join(rows)


def cursor(art, path_1x, path_2x):
    """A 16px cursor drawn from a text map, saved at 2x (32px) and 4x for Retina screens."""
    colours = {"W": CURSOR_PAPER, "S": CURSOR_SHADE, "D": (176, 160, 124, 255)}
    px = canvas(16)
    for y, row in enumerate(art.split("\n")[1:]):
        for x, ch in enumerate(row):
            px[y][x] = colours.get(ch)
    image = outlined(px)
    for y, row in enumerate(art.split("\n")[1:]):
        for x, ch in enumerate(row):
            if ch == "o":
                image.putpixel((x, y), OUTLINE)
    image.resize((32, 32), Image.NEAREST).save(path_1x)
    image.resize((64, 64), Image.NEAREST).save(path_2x)


if __name__ == "__main__":
    evidence_box(sys.argv[1])
    notebook(sys.argv[2])
    out = sys.argv[3]
    cork_board(sys.argv[4])
    string_spool(f"{out}/string-spool.png", f"{out}/string-spool-held.png")
    fullscreen(f"{out}/fullscreen-enter.png", True)
    fullscreen(f"{out}/fullscreen-exit.png", False)
    cursor(CURSOR_ARROW, f"{out}/cursor-arrow.png", f"{out}/cursor-arrow@2x.png")
    cursor(CURSOR_HAND, f"{out}/cursor-hand.png", f"{out}/cursor-hand@2x.png")
    for i, fingers in enumerate(CURSOR_WALK_FINGERS, 1):
        cursor(walk_frame(fingers), f"{out}/cursor-walk-{i}.png", f"{out}/cursor-walk-{i}@2x.png")
