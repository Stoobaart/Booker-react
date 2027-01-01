"""The SOCO's, the neighbour's and PC Bartlet's talking portraits, the neighbour's drag on her cigarette, Bartlet's bite
of his sandwich, and a blink frame for
Frank's angry portrait. Prints where each strip's eyes are, for the game's `portraitEyes`.
Usage: npc-portraits.py <the existing portraits' folder> <out folder>"""
import json
import sys
import numpy as np
from PIL import Image, ImageDraw

SRC, OUT = sys.argv[1], sys.argv[2]
W, H = 80, 96
# frame 5 blinks
MOUTHS = ['closed', 'half', 'wide', 'small', 'half', 'half', 'wide', 'small',
          'closed', 'wide', 'small', 'half', 'wide', 'small', 'half']
BLINK = 5

RINGS = [(34, 0, 0), (58, 0, 0), (75, 0, 0), (97, 0, 0)]   # inside out
Y, X = np.mgrid[0:H, 0:W] + 0.5


def ellipse(cx, cy, rx, ry):
    return ((X - cx) / rx) ** 2 + ((Y - cy) / ry) ** 2 <= 1


def circle():
    """The ring index (0 inside .. 3 the rim, -1 outside) of every pixel."""
    rings = np.full((H, W), -1)
    for k, (sx, sy) in enumerate([(0, 0), (1.5, 0.5), (4, 2), (7, 5.5)]):
        cy = 61.5 - (0.5 if k else 0)
        rings[ellipse(40, cy, 41 - sx, 34.5 - sy)] = 3 - k
    shown = [np.asarray(Image.open(f'{SRC}/{name}.png').convert('RGBA'))[:, :W]
             for name in ('portrait-derek', 'portrait-frank-regular', 'portrait-frank-angry')]
    # Derek's is cut away under his cap's brim
    for a in shown[1:]:
        rings[a[..., 3] == 0] = -1
    for a in shown:
        for k, c in enumerate(RINGS):
            rings[(a[..., :3] == c).all(-1) & (a[..., 3] > 0)] = k
    return rings


RING = circle()
# the figure shows inside the two outer rings, and above them where its head is
SHOWS = (RING >= 0) & (RING < 2) | (Y < 46)


class Canvas:
    def __init__(self):
        self.im = Image.new('RGBA', (W, H))
        self.d = ImageDraw.Draw(self.im)

    def poly(self, pts, c):
        self.d.polygon(pts, fill=c)

    def line(self, pts, c):
        self.d.line(pts, fill=c, width=1)

    def px(self, pts, c):
        for p in pts:
            self.d.point(p, fill=c)

    def rect(self, x0, y0, x1, y1, c):
        self.d.rectangle((x0, y0, x1, y1), fill=c)


# ---------------------------------------------------------------------------------------------------------------
# The neighbour

N = dict(
    hair_dk=(73, 35, 23), hair=(116, 59, 35), hair_md=(163, 89, 54), hair_lt=(209, 121, 76),
    skin_lt=(240, 202, 170), skin=(224, 178, 140), skin_sh=(192, 140, 106), skin_dk=(156, 104, 78),
    knit_lt=(249, 234, 210), knit=(232, 210, 178), knit_sh=(202, 172, 138), knit_dk=(164, 132, 102),
    line=(48, 24, 18), white=(236, 224, 210), iris=(92, 118, 84), lid=(170, 120, 120),
    lip=(184, 86, 88), lip_dk=(124, 48, 54), mouth=(70, 22, 26), teeth=(236, 224, 210),
    paper=(240, 236, 228), paper_sh=(196, 190, 182), filter=(214, 150, 84), filter_sh=(170, 110, 58),
    ash=(132, 126, 122), ember=(196, 64, 36), ember_lt=(246, 132, 52), ember_hot=(255, 214, 128),
    smoke_lt=(226, 228, 232), smoke=(184, 188, 198),
)


def neighbour(mouth, blink=False, eyes=None, hand=None, glow=0, smoke=None):
    """For her drag: `hand` is its offset from her lips, `glow` 0-3, `smoke` the puff's stage."""
    eyes = eyes or ('shut' if blink else 'open')
    c = Canvas()
    p = N
    # hair behind her
    c.poly([(16, 22), (28, 11), (48, 9), (62, 16), (68, 30), (70, 50), (71, 70), (68, 86), (60, 90), (54, 76),
            (26, 72), (20, 84), (12, 86), (9, 74), (10, 54), (12, 36)], p['hair'])
    for pts in ([(14, 40), (12, 50), (14, 60), (11, 70), (13, 80)],
                [(18, 46), (16, 56), (18, 66), (16, 76), (18, 84)]):
        c.line(pts, p['hair_dk'])
    c.line([(13, 44), (11, 52), (12, 58)], p['hair_md'])
    c.line([(12, 66), (10, 72)], p['hair_md'])
    for pts in ([(62, 30), (66, 42), (64, 54), (67, 66), (65, 78)],
                [(58, 50), (60, 62), (58, 72)]):
        c.line(pts, p['hair_dk'])
    c.line([(66, 34), (68, 46), (66, 56)], p['hair_md'])

    # jumper
    c.poly([(0, 96), (2, 88), (12, 80), (24, 76), (52, 76), (64, 80), (76, 88), (80, 96)], p['knit'])
    c.poly([(56, 77), (64, 80), (76, 88), (80, 96), (60, 96), (58, 86)], p['knit_sh'])
    for x, y0 in ((10, 84), (18, 82), (30, 88), (44, 88), (66, 86)):
        for y in range(y0, 96, 4):
            c.px([(x, y), (x + 1, y + 1), (x + 1, y + 2), (x, y + 3)], p['knit_sh'] if x < 56 else p['knit_dk'])
            c.px([(x + 3, y), (x + 2, y + 1), (x + 2, y + 2), (x + 3, y + 3)], p['knit_sh'] if x < 56 else p['knit_dk'])

    # inside of the crew neck
    c.d.ellipse((25, 72, 51, 86), fill=p['knit_sh'])
    c.d.ellipse((28, 74, 48, 84), fill=p['knit_dk'])
    # neck
    c.poly([(30, 62), (46, 60), (48, 82), (28, 82)], p['skin'])
    c.poly([(41, 60), (46, 60), (48, 82), (42, 82)], p['skin_sh'])
    c.poly([(29, 70), (38, 70), (44, 64), (47, 64), (47, 70), (39, 75), (29, 75)], p['skin_sh'])
    c.poly([(41, 71), (47, 66), (47, 73), (42, 75)], p['skin_dk'])
    # collar
    c.d.arc((25, 72, 51, 86), 0, 180, fill=p['knit_lt'], width=4)
    for x in range(28, 50, 2):
        top = 79 + round(4 * (1 - ((x - 38) / 13) ** 2) ** 0.5)
        c.px([(x, top), (x, top + 1)], p['knit'])
    c.d.arc((28, 75, 48, 83), 10, 170, fill=p['knit_sh'], width=1)
    c.d.arc((25, 72, 51, 86), 0, 45, fill=p['knit_sh'], width=4)

    # face
    c.poly([(30, 25), (46, 26), (50, 32), (52, 44), (51, 54), (48, 60), (44, 65), (38, 69), (32, 71), (26, 71),
            (23, 68), (21, 63), (20, 57), (19, 50), (20, 44), (20, 38), (21, 33), (23, 28)], p['skin'])
    c.poly([(46, 28), (50, 32), (52, 44), (51, 54), (48, 60), (46, 60), (47, 52), (48, 42)], p['skin_sh'])
    # nose
    c.px([(27, 44), (26, 45), (26, 46), (26, 47), (26, 48), (25, 49), (25, 50), (25, 51), (25, 52), (24, 53)],
         p['skin_sh'])
    c.px([(27, 47), (27, 48), (26, 49), (26, 50), (26, 51), (26, 52)], p['skin_lt'])
    c.px([(28, 53), (29, 53), (30, 54)], p['skin_sh'])
    c.px([(23, 54), (24, 54), (25, 55), (26, 55), (27, 55), (28, 55), (29, 55)], p['skin_dk'])
    c.px([(22, 55), (23, 55), (24, 55)], p['skin_sh'])
    c.px([(26, 66), (27, 66), (28, 67)], p['skin_sh'])

    # the hair's shadow
    fringe = [(48, 20), (46, 27), (40, 30), (32, 32), (26, 35), (22, 40), (19, 46)]
    for dy, colour in ((4, 'skin_sh'), (3, 'skin_sh'), (2, 'skin_sh'), (1, 'skin_dk')):
        c.line([(x, y + dy) for x, y in fringe], p[colour])
    c.px([(43, 30), (43, 31), (36, 33), (36, 34), (29, 35), (29, 36), (24, 39), (24, 40)], p['skin_dk'])
    c.px([(45, 33), (38, 35), (33, 37), (27, 38)], p['skin_sh'])
    c.line([(47, 30), (47, 36), (48, 46), (48, 56), (46, 64)], p['skin_dk'])
    c.line([(46, 32), (46, 36), (47, 44)], p['skin_dk'])
    c.px([(45, 38), (46, 48), (46, 49), (45, 58)], p['skin_sh'])

    # hair
    c.poly([(15, 40), (15, 30), (19, 21), (27, 14), (38, 10), (50, 11), (59, 16), (64, 24), (66, 36), (67, 50),
            (66, 64), (63, 76), (58, 84), (52, 80), (49, 72), (47, 64), (49, 56), (49, 46), (48, 36), (44, 28),
            (36, 28), (28, 29), (23, 33), (21, 38), (19, 44)], p['hair_md'])
    c.poly([(50, 11), (59, 16), (64, 24), (66, 36), (67, 50), (66, 64), (63, 76), (58, 84), (60, 70), (60, 52),
            (58, 34), (56, 22)], p['hair'])
    # fringe
    c.poly([(47, 12), (48, 20), (46, 27), (40, 30), (32, 32), (26, 35), (22, 40), (19, 46), (16, 46), (15, 38),
            (17, 28), (22, 20), (30, 14), (40, 10)], p['hair_md'])
    c.poly([(40, 11), (44, 14), (40, 18), (32, 22), (25, 28), (20, 36), (18, 42), (16, 40), (17, 30), (22, 21),
            (30, 14)], p['hair_lt'])
    for pts in ([(46, 14), (45, 21), (40, 26), (32, 29), (25, 33), (21, 39)],
                [(42, 13), (38, 20), (30, 25), (24, 31), (20, 37)],
                [(38, 12), (31, 16), (25, 22), (21, 28)]):
        c.line(pts, p['hair'])
    c.line([(47, 21), (44, 26), (38, 29), (30, 31), (24, 35), (21, 41)], p['hair_dk'])
    c.px([(46, 11), (47, 12), (48, 13)], p['hair_dk'])
    for pts in ([(51, 16), (54, 26), (53, 38), (55, 48), (53, 58), (55, 68), (54, 78)],
                [(56, 18), (59, 28), (58, 40), (61, 52), (59, 64), (61, 74)],
                [(61, 22), (64, 34), (63, 46), (65, 58)]):
        c.line(pts, p['hair_dk'])
    for pts in ([(49, 30), (51, 40), (50, 50), (52, 60), (51, 70)], [(57, 34), (56, 44), (58, 56)]):
        c.line(pts, p['hair_lt'])
    c.line([(48, 46), (48, 56), (47, 62)], p['hair_dk'])

    # so the shadow meets the hair everywhere
    under_hair(c, [p[k] for k in ('hair_dk', 'hair', 'hair_md', 'hair_lt')],
               [p[k] for k in ('skin_lt', 'skin', 'skin_sh')], p['skin_dk'], p['skin_sh'], bottom=46)

    # brows and eyes
    c.line([(21, 40), (24, 39)], p['hair'])
    c.line([(31, 40), (34, 39), (38, 39), (40, 40)], p['hair'])
    if eyes == 'shut':
        c.line([(21, 45), (25, 45)], p['line'])
        c.line([(32, 45), (39, 45)], p['line'])
    elif eyes == 'half':
        c.line([(21, 42), (25, 42)], p['lid'])
        c.line([(21, 43), (25, 43)], p['lid'])
        c.line([(21, 44), (25, 44)], p['line'])
        c.line([(21, 45), (25, 45)], p['white'])
        c.px([(22, 45), (24, 45)], p['iris'])
        c.px([(23, 45)], p['line'])
        c.line([(32, 42), (38, 42)], p['lid'])
        c.line([(31, 43), (39, 43)], p['lid'])
        c.line([(31, 44), (39, 44)], p['line'])
        c.line([(32, 45), (38, 45)], p['white'])
        c.px([(34, 45), (36, 45)], p['iris'])
        c.px([(35, 45)], p['line'])
    else:
        c.line([(21, 43), (25, 43)], p['line'])
        c.line([(21, 44), (25, 44)], p['white'])
        c.line([(21, 45), (25, 45)], p['white'])
        c.px([(22, 44), (24, 44), (22, 45), (24, 45)], p['iris'])
        c.px([(23, 44), (23, 45)], p['line'])
        c.line([(21, 42), (25, 42)], p['lid'])
        c.line([(31, 43), (39, 43)], p['line'])
        c.line([(32, 44), (38, 44)], p['white'])
        c.line([(32, 45), (38, 45)], p['white'])
        c.px([(34, 44), (35, 44), (36, 44), (34, 45), (36, 45)], p['iris'])
        c.px([(35, 44), (35, 45)], p['line'])
        c.px([(39, 44)], p['line'])
        c.line([(32, 42), (38, 42)], p['lid'])
    c.line([(33, 46), (38, 46)], p['skin_sh'])
    c.line([(21, 46), (25, 46)], p['skin_sh'])
    lips_neighbour(c, mouth)
    if hand is not None:
        arm = Image.new('RGBA', (W, H))
        arm.alpha_composite(cigarette_hand(glow, wisp=hand != (0, 0)), hand)
        cast_shadow(c, np.asarray(arm)[..., 3] > 0)
        c.im.alpha_composite(arm)
    if smoke is not None:
        exhaled(c, smoke)
    return c.im


def cast_shadow(c, shape):
    """The shadow her hand throws on her face, with the light on the left."""
    p = N
    a = np.asarray(c.im)
    face = np.any([(a[..., :3] == p[k]).all(-1) for k in ('skin_lt', 'skin')], axis=0)
    shadow = np.zeros_like(shape)
    for dx, dy in ((1, 0), (2, 0), (1, 1), (2, 1)):
        shadow[dy:, dx:] |= shape[:H - dy, :W - dx]
    for y, x in zip(*np.nonzero(shadow & ~shape & face)):
        c.d.point((int(x), int(y)), fill=p['skin_sh'])


def cigarette_hand(glow, wisp):
    """Her right hand holding the cigarette at her lips; offset to raise or lower it."""
    c = Canvas()
    p = N
    lit, base, shade = p['skin_lt'], p['skin'], p['skin_sh']
    # sleeve
    c.poly([(8, 96), (10, 91), (26, 91), (29, 96)], p['knit'])
    c.poly([(22, 91), (26, 91), (29, 96), (23, 96)], p['knit_sh'])
    c.poly([(11, 86), (25, 86), (26, 91), (10, 91)], p['knit_lt'])
    for x in range(12, 26, 2):
        c.px([(x, 87), (x, 88), (x, 89), (x, 90)], p['knit'])
    c.line([(10, 91), (26, 91)], p['knit_dk'])
    c.line([(11, 85), (25, 85)], p['knit_dk'])
    c.line([(26, 86), (26, 91)], p['knit_dk'])
    # back of the hand
    c.poly([(12, 70), (23, 69), (25, 73), (24, 80), (22, 85), (14, 85), (12, 80), (11, 74)], base)
    c.poly([(12, 71), (16, 70), (15, 78), (13, 84), (12, 80), (11, 74)], lit)
    c.poly([(20, 70), (23, 69), (25, 73), (24, 80), (22, 85), (19, 85), (21, 78)], shade)
    # curled fingers
    c.poly([(10, 64), (13, 63), (14, 66), (14, 70), (11, 71), (9, 68)], shade)
    c.poly([(10, 70), (13, 70), (14, 74), (11, 75), (9, 73)], shade)
    c.px([(11, 64), (12, 64), (10, 65), (11, 70), (12, 70)], base)
    # thumb
    c.poly([(22, 79), (24, 75), (26, 72), (28, 71), (29, 72), (27, 75), (25, 79), (23, 81)], shade)
    c.px([(27, 71), (28, 71)], base)
    # the two fingers holding it
    c.poly([(14, 56), (15, 55), (16, 55), (17, 56), (17, 71), (14, 71)], base)
    c.line([(14, 56), (14, 70)], lit)
    c.poly([(18, 58), (19, 57), (20, 57), (21, 58), (21, 71), (18, 71)], base)
    c.line([(21, 59), (21, 70)], shade)
    c.line([(19, 58), (19, 70)], lit)
    c.line([(17, 57), (17, 70)], shade)
    c.line([(18, 58), (18, 71)], p['skin_dk'])
    # cigarette
    line = [(25 - i, 61 - round(i * 9 / 17)) for i in range(18)]
    for i, (x, y) in enumerate(line):
        if 18 <= x <= 21:
            continue                                                                # behind the near finger
        top, under = ('filter', 'filter_sh') if i < 3 else ('paper', 'paper_sh')
        c.px([(x, y)], p[top])
        c.px([(x, y + 1)], p[under])
    end = {0: ('ash', 'ash'), 1: ('ember', 'ash'), 2: ('ember_lt', 'ember'), 3: ('ember_hot', 'ember_lt')}[glow]
    x, y = line[-1][0] - 1, line[-1][1]
    c.px([(x, y)], p[end[0]])
    c.px([(x, y + 1)], p[end[1]])
    if glow >= 2:
        c.px([(x - 1, y), (x - 1, y + 1)], p['ember'])
    if wisp:
        c.px([(x, y - 2), (x - 1, y - 3), (x, y - 4), (x + 1, y - 5), (x, y - 6)], p['smoke'])
    # outline: darker on the shadow side
    a = np.asarray(c.im)
    solid = a[..., 3] > 0
    skin = np.any([(a[..., :3] == col).all(-1) for col in (lit, base, shade)], axis=0)
    dark, soft = np.zeros_like(solid), np.zeros_like(solid)
    dark[:-1] |= skin[:-1] & ~solid[1:]
    dark[:, :-1] |= skin[:, :-1] & ~solid[:, 1:]
    soft[1:] |= skin[1:] & ~solid[:-1]
    soft[:, 1:] |= skin[:, 1:] & ~solid[:, :-1]
    for mask, colour in ((soft & ~dark, shade), (dark, p['skin_dk'])):
        for y, x in zip(*np.nonzero(mask)):
            c.d.point((int(x), int(y)), fill=colour)
    return c.im


def exhaled(c, stage):
    """The puff she breathes out, spreading and thinning by stage."""
    p = N
    rng = np.random.default_rng(stage)
    clouds = [  # (x, y, radius) per stage
        [(23, 62, 1)],
        [(21, 61, 2), (23, 62, 1)],
        [(18, 59, 2), (21, 58, 2), (16, 61, 1)],
        [(15, 56, 3), (19, 54, 2), (13, 59, 2)],
        [(12, 52, 3), (17, 50, 3), (11, 56, 2)],
    ][stage]
    thin = [0, 0, 0.15, 0.35, 0.55][stage]
    for cx, cy, r in clouds:
        for y in range(cy - r, cy + r + 1):
            for x in range(cx - r, cx + r + 1):
                if (x - cx) ** 2 + (y - cy) ** 2 <= r * r + r and rng.random() >= thin:
                    lit = y < cy or stage >= 4
                    c.d.point((x, y), fill=p['smoke_lt'] if lit else p['smoke'])


def under_hair(c, hair, skin, dark, shade, bottom):
    """Skin right under hair, above row `bottom`, takes the dark shade, and plain skin under that the lighter one."""
    a = np.asarray(c.im)[..., :3]
    def match(cols):
        return np.any([(a == col).all(-1) for col in cols], axis=0)
    is_hair, is_skin = match(hair), match(skin)
    first = np.zeros_like(is_skin)
    first[1:bottom] = is_skin[1:bottom] & is_hair[:bottom - 1]
    second = np.zeros_like(is_skin)
    second[1:bottom] = first[:bottom - 1] & is_skin[1:bottom]
    second &= ~match([shade])
    for (y, x) in zip(*np.nonzero(first)):
        c.d.point((int(x), int(y)), fill=dark)
    for (y, x) in zip(*np.nonzero(second)):
        c.d.point((int(x), int(y)), fill=shade)


def lips_neighbour(c, mouth):
    p = N
    if mouth == 'closed':
        c.px([(26, 61), (27, 61), (29, 61), (30, 61)], p['lip'])
        c.line([(25, 62), (32, 62)], p['lip_dk'])
        c.line([(26, 63), (31, 63)], p['lip'])
    elif mouth == 'small':
        c.px([(26, 61), (27, 61), (29, 61), (30, 61)], p['lip'])
        c.line([(25, 62), (32, 62)], p['lip_dk'])
        c.line([(27, 63), (30, 63)], p['mouth'])
        c.line([(26, 64), (31, 64)], p['lip'])
    elif mouth == 'half':
        c.px([(26, 61), (27, 61), (29, 61), (30, 61)], p['lip'])
        c.line([(25, 62), (32, 62)], p['lip_dk'])
        c.line([(26, 63), (31, 63)], p['teeth'])
        c.line([(26, 64), (31, 64)], p['mouth'])
        c.line([(26, 65), (31, 65)], p['lip'])
    elif mouth == 'pursed':                                      # round the filter
        c.line([(25, 61), (29, 61)], p['lip'])
        c.line([(25, 62), (30, 62)], p['lip_dk'])
        c.line([(25, 63), (29, 63)], p['lip'])
        c.px([(26, 64), (27, 64)], p['lip'])
    elif mouth == 'puff':                                        # blowing it out
        c.line([(25, 61), (29, 61)], p['lip'])
        c.px([(25, 62), (29, 62), (25, 63), (29, 63)], p['lip'])
        c.px([(26, 62), (27, 62), (28, 62), (26, 63), (27, 63), (28, 63)], p['mouth'])
        c.line([(25, 64), (29, 64)], p['lip'])
    else:   # wide
        c.px([(26, 60), (27, 60), (29, 60), (30, 60)], p['lip'])
        c.line([(25, 61), (32, 61)], p['lip_dk'])
        c.line([(26, 62), (31, 62)], p['teeth'])
        c.rect(25, 63, 32, 65, p['mouth'])
        c.line([(26, 66), (31, 66)], p['lip'])
        c.px([(25, 66), (32, 66)], p['lip_dk'])


# ---------------------------------------------------------------------------------------------------------------
# The SOCO

S = dict(
    suit_lt=(232, 238, 238), suit=(188, 200, 208), suit_sh=(132, 146, 160), suit_dk=(92, 104, 118),
    skin_lt=(198, 142, 108), skin=(172, 118, 88), skin_sh=(140, 92, 66), skin_dk=(108, 68, 48),
    brow=(60, 38, 26), line=(24, 28, 32), white=(234, 224, 214), iris=(70, 46, 32),
    mask_lt=(96, 196, 228), mask=(44, 124, 204), mask_sh=(28, 78, 150), strap=(24, 28, 32), strap_lt=(64, 70, 78),
)


def soco(mouth, blink):
    c = Canvas()
    p = S
    drop = {'closed': 0, 'small': 1, 'half': 1, 'wide': 2}[mouth]
    # suit and camera strap
    c.poly([(2, 96), (4, 84), (16, 76), (30, 72), (50, 72), (64, 78), (76, 86), (78, 96)], p['suit_lt'])
    c.poly([(48, 74), (64, 78), (76, 86), (78, 96), (58, 96), (54, 84)], p['suit'])
    c.poly([(66, 82), (76, 86), (78, 96), (70, 96)], p['suit_sh'])
    c.line([(38, 78), (38, 96)], p['suit_sh'])
    c.line([(39, 78), (39, 96)], p['suit'])
    c.line([(14, 84), (18, 92)], p['suit'])
    c.line([(26, 80), (28, 88)], p['suit'])
    c.poly([(54, 72), (60, 74), (30, 96), (22, 96)], p['strap'])
    c.line([(55, 73), (25, 96)], p['strap_lt'])
    # hood
    c.poly([(20, 30), (24, 16), (34, 10), (48, 10), (60, 16), (66, 28), (68, 44), (66, 62), (60, 74), (48, 78),
            (30, 76), (20, 70), (16, 56), (16, 42)], p['suit_lt'])
    c.poly([(48, 12), (60, 16), (66, 28), (68, 44), (66, 62), (60, 74), (48, 78), (56, 64), (60, 44), (58, 26)],
           p['suit'])
    c.poly([(62, 40), (68, 44), (66, 62), (60, 74), (54, 76), (60, 62)], p['suit_sh'])
    c.line([(50, 30), (54, 44), (52, 58)], p['suit'])
    # face
    c.poly([(23, 32), (30, 27), (42, 26), (48, 30), (50, 40), (50, 56), (46, 66), (36, 70), (28, 70), (22, 66),
            (20, 58), (19, 50), (21, 40)], p['skin'])
    c.poly([(40, 28), (48, 30), (50, 40), (50, 56), (46, 50), (44, 38)], p['skin_sh'])
    c.poly([(23, 33), (31, 29), (32, 37), (24, 39)], p['skin_lt'])
    # the hood's elastic edge
    c.line([(23, 31), (30, 26), (42, 25), (49, 29), (51, 40), (51, 56), (47, 67), (36, 71), (27, 71), (21, 67),
            (19, 58), (18, 50), (20, 40), (23, 31)], p['suit_sh'])
    c.line([(24, 30), (30, 25), (42, 24), (50, 28)], p['suit'])
    # nose bridge
    c.px([(28, 43), (28, 44), (27, 45), (27, 46)], p['skin_sh'])
    # mask; it moves with his jaw
    top, bottom = 48, 69 + drop
    c.poly([(20, top + 1), (24, top), (27, top - 1), (31, top), (36, top + 1), (40, top + 2), (41, top + 7),
            (41, bottom - 9), (39, bottom - 3), (34, bottom), (28, bottom + 1), (23, bottom - 1), (20, bottom - 6),
            (19, top + 7)], p['mask'])
    c.poly([(20, top + 1), (23, top + 1), (22, top + 8), (22, bottom - 4), (20, bottom - 6), (19, top + 7)],
           p['mask_lt'])
    c.poly([(37, top + 2), (40, top + 2), (41, top + 7), (41, bottom - 9), (39, bottom - 3), (36, bottom - 1),
            (38, bottom - 8), (38, top + 7)], p['mask_sh'])
    c.line([(20, top + 1), (24, top), (27, top - 1), (31, top), (36, top + 1), (40, top + 2)], p['mask_sh'])
    c.px([(27, top), (26, top + 2), (26, top + 3), (25, top + 5)], p['mask_lt'])
    c.px([(25, top + 6), (26, top + 7), (27, top + 7), (28, top + 7)], p['mask_sh'])
    # pleats open out as his jaw drops
    gap = 4 + drop
    for y in (top + 9, top + 9 + gap):
        c.line([(23, y), (30, y), (37, y + 1)], p['mask_sh'])
    if mouth == 'wide':
        c.line([(26, bottom - 5), (31, bottom - 4)], p['mask_sh'])            # his mouth open, under the cloth
    # straps, going under the hood
    for (x0, y0), (x1, y1) in (((41, top + 3), (50, top - 1)), ((40, bottom - 6), (49, bottom - 10))):
        c.line([(x0, y0 + 1), (x1, y1 + 1)], p['skin_sh'])
        c.line([(x0, y0), (x1, y1)], (232, 236, 240))
    # brows and eyes
    c.line([(21, 39), (25, 38)], p['brow'])
    c.line([(31, 38), (39, 38)], p['brow'])
    c.px([(31, 39), (38, 37)], p['brow'])
    if blink:
        c.line([(22, 43), (25, 43)], p['line'])
        c.line([(32, 43), (38, 43)], p['line'])
    else:
        c.line([(22, 41), (25, 41)], p['line'])
        c.px([(22, 42), (25, 42)], p['white'])
        c.px([(23, 42), (24, 42)], p['iris'])
        c.px([(23, 43), (24, 43)], p['line'])
        c.line([(31, 41), (38, 41)], p['line'])
        c.line([(32, 42), (37, 42)], p['white'])
        c.line([(32, 43), (37, 43)], p['white'])
        c.px([(34, 42), (35, 42), (34, 43)], p['iris'])
        c.px([(35, 43)], p['line'])
        c.px([(38, 42)], p['line'])
    c.line([(32, 44), (37, 44)], p['skin_sh'])
    return c.im


# ---------------------------------------------------------------------------------------------------------------
# PC Bartlet, near retirement, after the Met in photos: custodian helmet, moustache, white shirt and tie, radio

B = dict(
    shirt_hl=(248, 248, 250), shirt=(226, 228, 234), shirt_sh=(184, 190, 204), shirt_dk=(138, 146, 164),
    tie=(22, 22, 26), tie_lt=(58, 58, 66), black=(16, 16, 20), black_lt=(52, 54, 60),
    silver_hl=(244, 246, 250), silver_lt=(214, 218, 226), silver=(170, 176, 188), silver_dk=(112, 118, 132),
    silver_dd=(76, 80, 94), plate_blue=(44, 72, 150), plate_white=(232, 234, 240),
    helmet_hl=(66, 78, 126), helmet_lt=(44, 52, 96), helmet=(30, 36, 70), helmet_dk=(19, 22, 46),
    helmet_dd=(10, 11, 26),
    skin_hl=(240, 200, 172), skin_lt=(226, 176, 148), skin=(206, 148, 120), skin_sh=(176, 116, 94),
    skin_dk=(136, 82, 68), skin_dd=(96, 56, 50), ruddy=(214, 130, 110),
    hair_lt=(206, 204, 200), hair=(164, 162, 158), hair_dk=(116, 114, 112),
    tache_lt=(214, 204, 190), tache=(176, 164, 148), tache_dk=(128, 116, 102),
    brow=(92, 86, 82), line=(30, 22, 22), white=(236, 230, 222), iris=(76, 92, 110), lip=(166, 92, 80),
    mouth=(74, 32, 32), teeth=(232, 226, 214),
    bread=(232, 210, 164), bread_sh=(198, 168, 120), crust=(152, 100, 54), lettuce=(110, 170, 70), ham=(222, 138, 138),
)


def toned(c, mask, value, ramp):
    """Fill `mask` with `ramp` (dark to light) by `value` (0-1 per pixel)."""
    n = len(ramp) - 1
    v = np.clip(value, 0, 1) * n
    lo = np.floor(v).astype(int)
    frac = v - lo
    pick = np.minimum(lo + (frac > 0.5), n)
    a = np.asarray(c.im).copy()
    for k, colour in enumerate(ramp):
        a[mask & (pick == k)] = (*colour, 255)
    c.im = Image.fromarray(a)
    c.d = ImageDraw.Draw(c.im)


FRONT = 27                # the helmet's front, over his nose: it's turned with his face


def brim_y(x):
    """The bottom edge of the helmet's brim: it dips to a point over his nose, and rises further round the back."""
    d = abs(x - FRONT)
    return 46.3 - 0.5 * min(d, 2) - (0.34 if x < FRONT else 0.2) * max(d - 2, 0)


def sandwich_hand(bitten):
    """His near hand holding a sandwich up to his mouth, its corner at his lips; offset to lower it."""
    c = Canvas()
    p = B
    # bare forearm, sleeves rolled short
    c.poly([(3, 96), (6, 82), (20, 80), (27, 96)], p['skin'])
    c.poly([(16, 81), (20, 80), (27, 96), (20, 96)], p['skin_sh'])
    c.px([(9, 88), (12, 91), (8, 93), (14, 86)], p['skin_sh'])
    # fist
    c.poly([(7, 68), (21, 65), (26, 69), (26, 78), (22, 83), (9, 83), (6, 76)], p['skin'])
    c.poly([(20, 66), (21, 65), (26, 69), (26, 78), (22, 83), (20, 83), (23, 75)], p['skin_sh'])
    c.poly([(7, 68), (13, 67), (12, 70), (7, 71)], p['skin_lt'])
    for y in (71, 75, 79):
        c.line([(7, y), (14, y)], p['skin_sh'])
        c.px([(8, y - 1), (9, y - 1)], p['skin_lt'])
    c.poly([(21, 63), (26, 61), (28, 63), (26, 68), (22, 69)], p['skin_lt'])        # thumb on top
    c.px([(26, 62), (27, 63)], p['skin_hl'])
    # the sandwich: a wedge of white bread, its corner at his mouth
    c.poly([(27, 56), (5, 61), (6, 64), (27, 59)], p['bread'])
    c.poly([(6, 64), (27, 59), (28, 60), (6, 66)], p['lettuce'])
    c.poly([(6, 66), (28, 60), (28, 61), (7, 67)], p['ham'])
    c.poly([(7, 67), (28, 61), (28, 64), (8, 70)], p['bread_sh'])
    c.line([(5, 61), (27, 56)], p['crust'])
    c.line([(5, 61), (8, 70)], p['crust'])
    a = np.asarray(c.im).copy()
    if bitten:                                          # the corner gone, in a ragged curve
        yy, xx = np.mgrid[0:H, 0:W]
        gone = ((xx - 28) ** 2 + ((yy - 60) * 1.4) ** 2 < 34) & (xx > 18)
        a[gone] = 0
        edge = np.zeros_like(gone)
        edge[:, :-1] |= ~gone[:, :-1] & gone[:, 1:]
        edge &= a[..., 3] > 0
        a[edge] = (*p['bread_sh'], 255)
    return Image.fromarray(a)


HELMET_FORWARD = 2        # px the helmet sits forward of where it's drawn, tipped towards his face
SANDWICH_AT = (-5, 7)     # the hand's place with the sandwich's corner at his lips


def bartlet_helmet(c):
    p = B
    cx, top, base = 41, 3, 37      # the dome's middle is behind its front
    t = np.clip((base - Y) / (base - top), 0, 1)
    hw = (23 + 3.5 * (1 - t)) * np.clip(1 - t ** 4, 0, 1) ** (1 / 4) + 1.5 * (1 - t) ** 8
    body = (Y >= top) & (Y < base + 2) & (np.abs(X - cx) <= hw)
    u = (X - cx) / np.maximum(hw, 1)
    light = 0.4 - 0.4 * u - 0.12 * (1 - t) + 0.1 * t + 0.2 * ((u > -0.72) & (u < -0.55)) - 0.18 * (u > 0.82)
    toned(c, body, light, [p['helmet_dd'], p['helmet_dk'], p['helmet'], p['helmet_lt'], p['helmet_hl']])
    # the band, stitched, just above the brim
    for x in range(15, 68):
        y = int(round(brim_y(x))) - 5
        if y > base:
            c.line([(x, base), (x, y)], p['helmet'])
        c.px([(x, y)], p['helmet_dd'])
        c.px([(x, y + 1)], p['helmet_dk'] if x > 40 else p['helmet'])
        if x % 2:
            c.px([(x, y - 1)], p['helmet_dk'] if x > 40 else p['helmet_lt'])
    # the brim, with its metal edge
    for x in range(10, 71):
        y = int(round(brim_y(x)))
        lit = x < 44
        c.line([(x, y - 3), (x, y - 1)], p['helmet_lt'] if lit else p['helmet_dk'])
        c.px([(x, y - 3)], p['helmet'] if lit else p['helmet_dd'])
        c.px([(x, y)], p['silver_lt'] if x < 36 else p['silver'] if x < 52 else p['silver_dk'])
        if x < 15 or x > 58:
            c.px([(x, y + 1)], p['helmet_dd'])
    for x in (10, 70):
        c.px([(x, int(round(brim_y(x))) - 3)], (0, 0, 0, 0))
    # the rose on top, ribbed
    rx = int(np.round(X[3][body[3]].mean() - 0.5)) - 5      # on the dome's top, forward of its middle
    ry = 0
    c.line([(rx - 6, ry + 6), (rx + 6, ry + 6)], p['helmet_dd'])                           # its shadow
    ramp = ['silver_lt', 'silver_hl', 'silver_lt', 'silver', 'silver_lt', 'silver', 'silver_dk', 'silver',
            'silver_dk', 'silver_dd', 'silver_dk']
    for i, dx in enumerate(range(-5, 6)):                                         # a low dome of ridged petals
        top = ry + (1 if abs(dx) < 4 else 2)
        if dx in (-2, 1, 4):
            top += 1                                                              # the notches between them
        c.line([(rx + dx, top), (rx + dx, ry + 4)], p[ramp[i]])
    c.px([(rx - 3, ry + 1), (rx - 4, ry + 2)], p['silver_hl'])
    c.line([(rx - 6, ry + 5), (rx + 6, ry + 5)], p['silver_dd'])                           # its rim
    c.line([(rx - 5, ry + 5), (rx - 1, ry + 5)], p['silver_dk'])
    # the plate: a crown over a Brunswick star of many rays, a blue ring in its middle
    sx, sy = FRONT, 25
    for k in range(32):
        a = k * np.pi / 16
        r = 9 if k % 4 == 0 else 7.5 if k % 2 == 0 else 6.2
        ex, ey = sx + np.sin(a) * r * 0.74, sy - np.cos(a) * r
        shade = np.cos(a + np.pi / 4)
        colour = 'silver_hl' if shade > 0.6 else 'silver_lt' if shade > 0 else 'silver' if shade > -0.6 else 'silver_dk'
        c.line([(sx, sy), (round(ex), round(ey))], p[colour])
    c.d.ellipse((sx - 4, sy - 4, sx + 4, sy + 4), fill=p['plate_blue'])
    c.px([(sx - 2, sy - 4), (sx, sy - 4), (sx + 2, sy - 4), (sx - 4, sy), (sx + 4, sy), (sx - 2, sy + 4), (sx + 2, sy + 4)],
         p['plate_white'])
    c.d.ellipse((sx - 2, sy - 2, sx + 2, sy + 2), fill=p['plate_white'])
    c.px([(sx - 1, sy - 1), (sx - 1, sy), (sx - 1, sy + 1), (sx + 1, sy - 1), (sx + 1, sy + 1)], p['plate_blue'])
    # the crown
    c.poly([(sx - 4, sy - 9), (sx - 5, sy - 13), (sx - 3, sy - 15), (sx, sy - 14), (sx + 3, sy - 15),
            (sx + 5, sy - 13), (sx + 4, sy - 9)], p['silver_lt'])
    c.px([(sx - 2, sy - 13), (sx - 1, sy - 12), (sx + 1, sy - 12), (sx + 2, sy - 13)], p['silver_dk'])     # its arches
    c.line([(sx - 4, sy - 10), (sx + 4, sy - 10)], p['silver_dk'])
    c.line([(sx - 4, sy - 9), (sx + 4, sy - 9)], p['silver'])
    c.px([(sx - 4, sy - 13), (sx - 3, sy - 14)], p['silver_hl'])
    c.px([(sx, sy - 15), (sx, sy - 16), (sx, sy - 17), (sx - 1, sy - 16), (sx + 1, sy - 16)], p['silver_hl'])
    c.px([(sx + 4, sy - 12), (sx + 4, sy - 11)], p['silver'])


def brim_shadow(c):
    """On his shaded side the helmet casts its shadow from the brim down to his ear, as dark as the ear."""
    p = B
    darker = {p['skin_hl']: p['skin_dk'], p['skin_lt']: p['skin_dk'], p['skin']: p['skin_dk'],
              p['skin_sh']: p['skin_dk'], p['ruddy']: p['skin_dk'],
              p['hair_lt']: p['hair_dk'], p['hair']: p['hair_dk']}
    a = np.asarray(c.im).copy()
    for x in range(46, 66):
        for y in range(int(round(brim_y(x))) + 1, 46 if x < 50 else 48):
            key = tuple(int(v) for v in a[y, x, :3])
            if a[y, x, 3] and key in darker:
                a[y, x, :3] = darker[key]
    c.im = Image.fromarray(a)
    c.d = ImageDraw.Draw(c.im)


def bartlet(mouth, blink, sandwich=None, bitten=False):
    """For his bite: `sandwich` is its hand's offset from his mouth; mouth 'bite' and 'chew' as well as talking."""
    c = Canvas()
    p = B
    drop = {'closed': 0, 'small': 1, 'half': 2, 'wide': 3, 'bite': 4, 'chew': 0}[mouth]
    # white shirt, epaulettes, the radio on his chest
    c.poly([(0, 96), (2, 88), (12, 82), (26, 79), (52, 79), (62, 77), (70, 83), (78, 89), (80, 96)], p['shirt'])
    c.poly([(2, 88), (12, 82), (20, 80), (16, 88), (10, 96), (0, 96)], p['shirt_hl'])
    c.poly([(56, 80), (64, 79), (70, 83), (78, 89), (80, 96), (62, 96), (60, 88)], p['shirt_sh'])
    c.poly([(68, 84), (78, 89), (80, 96), (72, 96)], p['shirt_dk'])
    c.line([(24, 88), (22, 96)], p['shirt_sh'])
    c.poly([(4, 86), (16, 81), (20, 82), (8, 88)], p['black'])                  # epaulettes
    c.poly([(62, 80), (74, 86), (72, 89), (60, 84)], p['black'])
    c.px([(64, 83), (66, 84), (68, 85)], p['silver'])                           # collar number
    c.rect(50, 87, 59, 96, p['black'])                                          # radio
    c.rect(51, 88, 58, 91, p['black_lt'])
    c.px([(52, 89), (53, 89)], (124, 190, 124))
    c.rect(56, 83, 57, 87, p['black'])
    c.px([(52, 93), (54, 93), (56, 93), (52, 95), (54, 95), (56, 95)], p['black_lt'])
    # a thick neck, broad at the back, darker under his jaw
    back = [(61, 55), (61, 61), (60, 66), (60, 71), (61, 77)]      # the back of his neck, curving in a little
    c.poly([(26, 66), (54, 56), *back, (57, 84), (30, 84), (27, 80)], p['skin'])
    c.poly([(45, 62), (54, 56), *back, (57, 84), (49, 84), (48, 76)], p['skin_sh'])
    c.line(back, p['skin_dk'])
    c.poly([(27, 75), (36, 81), (52, 72), (54, 75), (44, 82), (34, 83), (27, 79)], p['skin_sh'])
    c.line([(28, 78), (36, 82), (44, 80), (53, 74)], p['skin_dk'])
    c.line([(49, 76), (50, 83)], p['skin_dk'])
    # the collar, up round the back of his neck, and the tie
    c.poly([(41, 85), (61, 75), (63, 77), (58, 81), (50, 86), (44, 88)], p['shirt'])
    c.poly([(54, 81), (58, 81), (63, 77), (63, 79), (58, 83), (52, 86)], p['shirt_sh'])
    a = np.asarray(c.im).copy()                                  # the back of his neck in shadow, down to the collar
    for y in range(56, 76):
        for x in range(56 if y < 74 else 58, 62):
            if a[y, x, 3] and tuple(a[y, x, :3]) in (p['skin'], p['skin_sh']):
                a[y, x, :3] = p['skin_dk']
    c.im = Image.fromarray(a)
    c.d = ImageDraw.Draw(c.im)
    c.poly([(30, 80), (38, 87), (42, 85), (49, 84), (40, 91), (36, 91), (27, 84)], p['shirt_sh'])
    c.poly([(28, 79), (37, 86), (31, 88), (26, 83)], p['shirt_hl'])
    c.poly([(41, 85), (39, 86), (44, 88), (51, 83)], p['shirt'])
    c.line([(41, 85), (61, 75)], p['shirt_hl'])                                   # its edge, his left
    c.poly([(35, 86), (41, 86), (40, 90), (36, 90)], p['tie'])                  # knot
    c.poly([(36, 90), (40, 90), (42, 96), (34, 96)], p['tie'])
    c.line([(37, 87), (36, 90)], p['tie_lt'])
    # short grey hair at the sides, under the helmet
    c.poly([(50, 38), (62, 38), (63, 48), (63, 56), (61, 56), (60, 48), (55, 46), (54, 46)], p['hair'])
    c.poly([(58, 40), (62, 38), (63, 48), (63, 57), (61, 58)], p['hair_dk'])
    c.px([(54, 44), (56, 46), (55, 49)], p['hair_lt'])
    c.poly([(14, 38), (19, 38), (18, 48), (15, 50)], p['hair_dk'])
    # the face, turned a little to our left: a square jaw and a chin that juts
    face = [(17, 38), (55, 38), (56, 46), (56, 58), (54, 65), (51, 70), (44, 75), (37, 79), (30, 80),
            (25, 78), (22, 74), (20, 69), (17, 63), (16, 56), (16, 48)]
    c.poly(face, p['skin'])
    c.poly([(46, 38), (55, 38), (56, 46), (56, 58), (54, 65), (51, 70), (44, 75), (47, 67), (49, 58), (49, 46)],
           p['skin_sh'])
    c.poly([(53, 40), (55, 38), (56, 46), (56, 58), (54, 65), (52, 67), (53, 58), (53, 46)], p['skin_dk'])
    c.line([(16, 50), (16, 57), (18, 64), (21, 70)], p['skin_lt'])               # the lit edge of his face
    c.line([(40, 52), (44, 54), (46, 60)], p['skin_sh'])                         # under his cheekbone
    c.line([(37, 68), (40, 72), (44, 75)], p['skin_sh'])                         # along his jaw
    c.px([(37, 53), (38, 53), (39, 54), (36, 54)], p['skin_lt'])
    for x, y in ((41, 57), (43, 57), (42, 58), (44, 59), (42, 60), (18, 58), (19, 59)):
        c.px([(x, y)], p['ruddy'])
    # the chin: lit at the front, a dimple of shade under his lip, dark beneath
    c.poly([(24, 73), (29, 72), (31, 75), (29, 78), (25, 77)], p['skin_lt'])
    c.px([(25, 74), (26, 74), (26, 75)], p['skin_hl'])
    c.line([(26, 79), (30, 80), (37, 79)], p['skin_dk'])
    c.line([(32, 74), (34, 77), (33, 79)], p['skin_sh'])
    # the brim's shadow over his brow
    for x in range(15, 58):
        y = int(round(brim_y(x)))
        c.line([(x, y + 1), (x, y + 3)], p['skin_sh'])
        c.px([(x, y + 1)], p['skin_dk'])
    # ear
    c.poly([(55, 48), (59, 47), (61, 50), (61, 55), (59, 59), (56, 59), (55, 56)], p['skin_dk'])
    c.px([(59, 48), (60, 49), (60, 50), (60, 51), (60, 52), (60, 53), (59, 54)], p['skin_sh'])     # its rim
    c.px([(57, 50), (57, 51), (57, 52), (56, 53), (58, 55), (57, 56)], p['skin_dd'])
    brim_shadow(c)
    # nose: broad, from the shadow of the brim to just above the moustache; lit from our left
    c.poly([(29, 49), (32, 50), (34, 55), (35, 58), (32, 60), (31, 56)], p['skin_sh'])      # the shadow it casts
    c.px([(26, 48), (26, 49), (25, 50), (25, 51), (25, 52), (24, 53), (24, 54)], p['skin_lt'])  # its ridge
    c.px([(23, 55), (24, 55), (23, 56), (24, 56), (25, 55)], p['skin_hl'])                     # the tip
    c.px([(28, 48), (28, 49), (29, 50), (29, 51), (29, 52), (30, 53), (30, 54)], p['skin_dk'])  # its near side
    c.px([(31, 55), (32, 56), (32, 57), (31, 58)], p['skin_dk'])                               # the nostril's wing
    c.px([(30, 56), (30, 57)], p['skin_lt'])
    c.line([(21, 58), (24, 59), (30, 59)], p['skin_dk'])                                      # underneath
    c.px([(23, 58), (28, 58), (29, 58)], p['skin_dd'])                                         # nostrils
    c.px([(21, 56), (21, 57), (20, 57)], p['skin_sh'])
    # folds down from his nose, and his chin
    c.line([(20, 59), (19, 63), (20, 67)], p['skin_sh'])
    c.line([(35, 59), (38, 64), (38, 68)], p['skin_sh'])
    c.px([(36, 60), (37, 62)], p['skin_dk'])
    # mouth under the moustache: only this moves
    my = 65
    if drop:
        c.poly([(23, my), (33, my), (32, my + drop), (24, my + drop)], p['mouth'])
        if drop > 1:
            c.line([(24, my), (32, my)], p['teeth'])
        c.line([(24, my + drop + 1), (32, my + drop + 1)], p['lip'])
    else:
        c.line([(23, my), (33, my)], p['skin_dk'])
        c.line([(25, my + 1), (31, my + 1)], p['lip'])
    jaw = 1 if mouth == 'chew' else 0
    c.line([(25, my + drop + 4 + jaw), (31, my + drop + 4 + jaw)], p['skin_sh'])
    c.line([(26, my + drop + 9 + jaw), (32, my + drop + 9 + jaw)], p['skin_sh'])
    if mouth == 'chew':
        c.px([(36, 66), (37, 67), (36, 68)], p['skin_lt'])
    # the moustache, full, drooping at the ends
    c.poly([(19, 63), (22, 60), (27, 59), (31, 60), (36, 59), (39, 62), (39, 66), (36, 64), (31, 64), (27, 64),
            (22, 64), (19, 66)], p['tache'])
    c.poly([(21, 61), (27, 59), (29, 60), (26, 62), (22, 63)], p['tache_lt'])
    c.poly([(32, 60), (36, 59), (38, 61), (34, 62)], p['tache_lt'])
    c.line([(36, 63), (39, 66)], p['tache_dk'])
    for x in (21, 24, 27, 30, 33, 36):
        c.px([(x, 64)], p['tache_dk'])
    c.px([(28, 60), (29, 61)], p['tache_dk'])
    # brows and eyes, as Frank's, in the brim's shadow
    c.line([(18, 46), (24, 45)], p['brow'])
    c.line([(31, 45), (36, 45), (40, 46)], p['brow'])
    if blink:
        c.line([(19, 48), (23, 48)], p['skin_dk'])
        c.line([(31, 48), (38, 48)], p['skin_dk'])
        c.line([(19, 49), (23, 49)], p['line'])
        c.line([(31, 49), (38, 49)], p['line'])
    else:
        c.line([(19, 47), (23, 47)], p['skin_dk'])
        c.line([(31, 47), (38, 47)], p['skin_dk'])
        c.line([(19, 48), (23, 48)], p['line'])
        c.px([(20, 49), (22, 49)], p['white'])
        c.px([(21, 49)], p['line'])
        c.line([(31, 48), (38, 48)], p['line'])
        c.line([(32, 49), (37, 49)], p['white'])
        c.px([(34, 49), (36, 49)], p['iris'])
        c.px([(35, 49)], p['line'])
        c.px([(38, 49)], p['skin_dk'])
    c.line([(32, 51), (37, 51)], p['skin_sh'])                                   # bags under his eyes
    c.line([(19, 51), (22, 51)], p['skin_sh'])
    c.px([(40, 48), (41, 49), (40, 50), (41, 51)], p['skin_sh'])                 # crow's feet
    helmet = Canvas()
    bartlet_helmet(helmet)
    worn = Image.new('RGBA', (W, H))
    worn.paste(helmet.im, (-HELMET_FORWARD, 0), helmet.im)
    c.im.alpha_composite(worn)
    if sandwich is not None:
        hand = Image.new('RGBA', (W, H))
        art = sandwich_hand(bitten)
        hand.paste(art, (sandwich[0] + SANDWICH_AT[0], sandwich[1] + SANDWICH_AT[1]), art)
        c.im.alpha_composite(hand)
    return c.im


# ---------------------------------------------------------------------------------------------------------------

def frame(figure):
    out = np.zeros((H, W, 4), np.uint8)
    for k, colour in enumerate(RINGS):
        out[RING == k] = (*colour, 255)
    fig = np.asarray(figure)
    on = (fig[..., 3] > 0) & SHOWS
    out[on] = fig[on]
    return out


for name, draw in (('soco', soco), ('neighbour', neighbour), ('bartlet', bartlet)):
    strip = np.concatenate([frame(draw(m, i == BLINK)) for i, m in enumerate(MOUTHS)], axis=1)
    Image.fromarray(strip).save(f'{OUT}/portrait-{name}.png')
    big = Image.fromarray(np.concatenate([strip[:, i * W:(i + 1) * W] for i in (0, 1, 2, 3, BLINK)], axis=1))
    bg = Image.new('RGBA', big.size, (60, 60, 60, 255))
    bg.alpha_composite(big)
    bg.resize((big.width * 4, big.height * 4), Image.NEAREST).save(f'{OUT}/portrait-{name}.big.png')


def frank_angry_blink():
    """Frame 5 of his angry strip with his eyes shut, using his regular strip's lids."""
    reg = np.asarray(Image.open(f'{SRC}/portrait-frank-regular.png').convert('RGBA'))
    strip = np.asarray(Image.open(f'{SRC}/portrait-frank-angry.png').convert('RGBA')).copy()
    shut, opened = reg[:, BLINK * W:(BLINK + 1) * W], reg[:, :W]
    f = strip[:, BLINK * W:(BLINK + 1) * W]
    lids = (shut != opened).any(-1)
    lids[:42] = lids[44:] = False
    f[lids] = shut[lids]
    lid = (197, 164, 149, 255)
    for y in (40, 41):
        for x in range(36, 66):
            r, g, b, _ = f[y, x]
            if r == g == b and r in (197, 219):
                f[y, x] = lid
    f[41, 59] = f[41, 60] = lid                                 # his far pupil
    return strip


def eyes(strip):
    """A box round each eye: the pixels that change in frame 5, grouped by the gap between the eyes."""
    changed = (strip[:, BLINK * W:(BLINK + 1) * W] != strip[:, :W]).any(-1)
    changed[H // 2 + 8:] = False                                # the mouth's below
    cols = np.nonzero(changed.any(0))[0]
    groups = []
    for x in cols:
        if groups and x - groups[-1][-1] <= 2:
            groups[-1].append(x)
        else:
            groups.append([x])
    boxes = []
    for g in groups:
        rows = np.nonzero(changed[:, g[0]:g[-1] + 1].any(1))[0]
        boxes.append(dict(x=int(g[0]), y=int(rows.min()), width=int(g[-1] - g[0] + 1),
                          height=int(rows.max() - rows.min() + 1)))
    return boxes


angry = frank_angry_blink()
Image.fromarray(angry).save(f'{OUT}/portrait-frank-angry.png')
print(json.dumps({name: eyes(np.asarray(Image.open(f'{OUT}/portrait-{name}.png').convert('RGBA')))
                  for name in ('soco', 'neighbour', 'bartlet', 'frank-angry')}, indent=1))

# The neighbour's drag; it starts and ends on her portrait's first frame
DRAG = [
    dict(mouth='closed'),
    dict(mouth='closed', hand=(14, 30), glow=0),
    dict(mouth='closed', hand=(9, 20), glow=0),
    dict(mouth='closed', hand=(4, 11), glow=0),
    dict(mouth='closed', hand=(1, 4), glow=0),
    dict(mouth='pursed', hand=(0, 0), glow=1),
    dict(mouth='pursed', hand=(0, 0), glow=2, eyes='half'),
    dict(mouth='pursed', hand=(0, 0), glow=3, eyes='half'),
    dict(mouth='pursed', hand=(0, 0), glow=3, eyes='half'),
    dict(mouth='pursed', hand=(0, 0), glow=2, eyes='half'),
    dict(mouth='closed', hand=(1, 4), glow=1),
    dict(mouth='closed', hand=(4, 11), glow=1),
    dict(mouth='closed', hand=(9, 20), glow=0),
    dict(mouth='closed', hand=(14, 30), glow=0),
    dict(mouth='puff', smoke=0),
    dict(mouth='puff', smoke=1),
    dict(mouth='small', smoke=2),
    dict(mouth='closed', smoke=3),
    dict(mouth='closed', smoke=4),
    dict(mouth='closed'),
]
drag = np.concatenate([frame(neighbour(**f)) for f in DRAG], axis=1)
Image.fromarray(drag).save(f'{OUT}/portrait-neighbour-drag.png')

# Bartlet's bite of his sandwich; it starts and ends on his portrait's first frame
BITE = [dict(mouth='closed')]
BITE += [dict(mouth='closed', sandwich=o) for o in ((10, 30), (6, 18), (3, 9))]
BITE += [dict(mouth='half', sandwich=(1, 3)), dict(mouth='bite', sandwich=(0, 0)), dict(mouth='closed', sandwich=(0, 0))]
BITE += [dict(mouth='closed', sandwich=o, bitten=True) for o in ((1, 3), (3, 9), (6, 18), (10, 30))]
BITE += [dict(mouth=m) for m in ('chew', 'closed', 'chew', 'closed', 'chew', 'closed', 'chew', 'closed')]
bite = np.concatenate([frame(bartlet(blink=False, **f)) for f in BITE], axis=1)
Image.fromarray(bite).save(f'{OUT}/portrait-bartlet-bite.png')
preview = Image.new('RGBA', (bite.shape[1], H), (60, 60, 60, 255))
preview.alpha_composite(Image.fromarray(bite))
preview.resize((preview.width * 3, H * 3), Image.NEAREST).save(f'{OUT}/portrait-bartlet-bite.big.png')
print(f'bartlet bite: {len(BITE)} frames', file=sys.stderr)
