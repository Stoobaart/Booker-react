"""Splash screen: London at night from above, Westminster to Tower Bridge with the Thames through it,
as it was in 2010. A tilted camera looks north over a map of the river, streets and parks. City blocks
are split into lots and built up as prisms, with the landmarks (taller than life, so they read) built the
same way, and everything is drawn far to near at the game's pixel size. Windows are lit at random; a few
are left dark, and the red warning lights dim, for the game to twinkle and blink, and the busy roads'
visible stretches are written out for its traffic. Also draws the drifting cloud, which tiles.
Usage: london-night.py <out.png> <cloud.png> <lights.json> <traffic.json>"""
import sys
import json
import math
import numpy as np
import cv2
from PIL import Image

OUT, CLOUD_OUT, LIGHTS_OUT, TRAFFIC_OUT = sys.argv[1:5]
W, H = 960, 490                                    # art px; the game shows it at 2x
rng = np.random.default_rng(2010)

# Camera: world metres, x east and y north from Big Ben, z up
LOOK = np.array([1200., 600., 0.])
PITCH, YAW = math.radians(34), math.radians(40)   # over Lambeth, looking north-east down the river
DIST, FOC = 4400., 900.
fwd = np.array([math.sin(YAW) * math.cos(PITCH), math.cos(YAW) * math.cos(PITCH), -math.sin(PITCH)])
right = np.array([math.cos(YAW), -math.sin(YAW), 0.])
up = np.cross(right, fwd)
CAM = LOOK - fwd * DIST


def project(P):
    d = np.asarray(P, float) - CAM
    z = d @ fwd
    return np.stack([W / 2 + (d @ right) / z * FOC, H / 2 - (d @ up) / z * FOC], -1), z


def depth_of(x, y, z=0.):
    return float((np.array([x, y, z]) - CAM) @ fwd)


def C(*rgb):
    return np.array(rgb, np.float32)


# ---------------------------------------------------------------- the map
MX0, MX1, MY0, MY1, RES = -1500., 7000., -1900., 6000., 2.5
MW, MH = int((MX1 - MX0) / RES), int((MY1 - MY0) / RES)


def to_map(pts):
    pts = np.asarray(pts, float)
    return np.stack([(pts[:, 0] - MX0) / RES, (MY1 - pts[:, 1]) / RES], -1)


def map_poly(pts):
    return (to_map(pts) * 16).astype(np.int32)


def catmull(pts, n=12):
    pts = np.asarray(pts, float)
    p = np.vstack([pts[0], pts, pts[-1]])
    out = []
    for i in range(1, len(p) - 2):
        for t in np.linspace(0, 1, n, endpoint=False):
            a, b, c, d = p[i - 1], p[i], p[i + 1], p[i + 2]
            out.append(0.5 * ((2 * b) + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t * t
                              + (-a + 3 * b - 3 * c + d) * t ** 3))
    out.append(pts[-1])
    return np.array(out)


RIVER = catmull([(-420, -1500), (-60, -1050), (75, -680), (165, 0), (255, 520), (420, 790), (640, 890),
                 (1000, 950), (1400, 975), (1810, 925), (2125, 850), (2555, 790), (3000, 680), (3415, 535),
                 (3790, 400), (4300, 330), (4800, 330), (5400, 450), (6000, 620), (6500, 560),
                 (6800, 200), (6900, -600), (6950, -2000)])
RIVER_HALF = 125.

KIND_STREET, KIND_WATER, KIND_PARK, KIND_YARD, KIND_PLAZA = 0, 1, 2, 3, 4
kind = np.zeros((MH, MW), np.uint8)
emis = np.zeros((MH, MW, 3), np.float32)           # street lighting on the ground
blocked = np.zeros((MH, MW), np.uint8)             # no generic buildings here

PARKS = [
    [(-1300, 120), (-900, 330), (-380, 360), (-330, 250), (-700, 90), (-1150, 20)],      # St James's Park
    [(-1900, 200), (-1350, 260), (-1250, 700), (-1900, 750)],                            # Green Park
    [(30, -620), (75, -620), (60, -330), (15, -330)],                                    # Victoria Tower Gardens
    [(260, 240), (380, 210), (410, 340), (300, 360)],                                    # Jubilee Gardens
    [(90, 700), (260, 790), (420, 880), (400, 910), (240, 830), (70, 740)],              # Embankment Gardens
    [(880, 1120), (1060, 1130), (1060, 1240), (880, 1230)],                              # Temple Gardens
    [(470, 1620), (600, 1620), (600, 1720), (470, 1720)],                                # Lincoln's Inn Fields
    [(3260, 400), (3360, 420), (3360, 480), (3250, 470)],                                # Potters Fields
    [(-260, -40), (-120, -40), (-120, 40), (-260, 40)],                                  # Parliament Square
    [(1120, -460), (1460, -440), (1450, -260), (1110, -280)],                            # Geraldine Mary Harmsworth
    [(-1900, -400), (-1500, -420), (-1500, 150), (-1900, 150)],                          # palace gardens
]
ST_JAMES_LAKE = [(-1150, 170), (-800, 270), (-420, 290), (-420, 260), (-800, 230), (-1130, 140)]

MAJOR_ROADS = [  # (points, width m, lamp brightness, traffic)
    ([(-140, 0), (-190, 380), (-245, 800)], 26, 1.0, True),                                         # Whitehall
    ([(-245, 800), (-700, 520), (-1300, 380), (-1600, 260)], 22, 0.9, True),                        # The Mall
    ([(-245, 800), (80, 980), (330, 1180), (530, 1320), (1000, 1400), (1400, 1460), (1700, 1500),
      (2200, 1530), (2470, 1430), (3000, 1450), (3390, 1480), (3900, 1500), (4600, 1560)], 24, 1.0, True),
    ([(-160, -80), (-600, -350), (-1100, -620), (-1600, -900)], 22, 0.9, True),                     # Victoria St
    ([(300, 30), (700, -150), (1050, -330), (1500, -560), (1900, -800)], 22, 0.9, True),           # Westminster Br Rd
    ([(650, 690), (760, 300), (900, -150), (1100, -600), (1300, -1100)], 22, 0.9, True),           # Waterloo Rd
    ([(1400, 830), (1440, 300), (1470, -300), (1500, -900)], 22, 0.9, True),                       # Blackfriars Rd
    ([(2540, 650), (2480, 200), (2380, -300), (2250, -900)], 22, 0.9, True),                       # Borough High St
    ([(3440, 380), (3480, 0), (3520, -500), (3560, -1100)], 22, 0.9, True),                        # Tower Bridge Rd
    ([(1460, 780), (1900, 740), (2450, 660)], 18, 0.7, True),                                      # Southwark St
    ([(530, 1320), (520, 1800), (500, 2400), (480, 3200)], 22, 0.9, True),                         # Kingsway
    ([(-300, 820), (-360, 1300), (-380, 1700), (-420, 2400), (-450, 3200)], 18, 0.8, True),        # Charing X Rd
    ([(-1900, 1650), (-380, 1700), (500, 1720), (1300, 1740), (1700, 1600)], 22, 0.9, True),       # Holborn
    ([(2470, 1430), (2440, 1900), (2420, 2400), (2400, 3200)], 18, 0.8, True),                     # Moorgate
    ([(3020, 1450), (3070, 1900), (3110, 2400), (3150, 3200)], 20, 0.8, True),                     # Bishopsgate
    ([(-1900, 2650), (-500, 2700), (1000, 2730), (2400, 2760), (3500, 2800), (5200, 2900)], 26, 1.0, True),
    ([(2560, 920), (2520, 1150), (2470, 1430)], 20, 0.8, True),                                    # King William St
    ([(-140, -80), (-110, -400), (-80, -800), (-150, -1300)], 18, 0.8, True),                      # Millbank
    ([(3420, 680), (3600, 900), (4200, 1050), (5200, 1200)], 20, 0.8, True),                       # The Highway
    ([(310, -100), (230, -500), (140, -900), (0, -1400)], 18, 0.8, True),                          # Albert Embankment
    ([(2450, 660), (2900, 520), (3440, 380), (4000, 200), (5200, -100)], 18, 0.7, True),           # Tooley St
]


def river_offset(t0, t1, off):
    """The bank road: a stretch of the river's centreline pushed off to one side."""
    seg = RIVER[t0:t1]
    tang = np.gradient(seg, axis=0)
    tang /= np.linalg.norm(tang, axis=1, keepdims=True)
    nrm = np.stack([-tang[:, 1], tang[:, 0]], -1)          # left of the flow (north/west bank)
    return seg + nrm * off


def river_index(x, y):
    return int(np.argmin(np.hypot(RIVER[:, 0] - x, RIVER[:, 1] - y)))


EMBANKMENT_N = river_offset(river_index(165, 0), river_index(3300, 580), RIVER_HALF + 14)
EMBANKMENT_S = river_offset(river_index(75, -680), river_index(3300, 580), -(RIVER_HALF + 10))
MAJOR_ROADS.append((EMBANKMENT_N, 24, 1.0, True))
MAJOR_ROADS.append((river_offset(river_index(-60, -1050), river_index(165, 0), RIVER_HALF + 14), 20, 0.9, True))

# water and the river walls
cv2.polylines(kind, [map_poly(RIVER)], False, KIND_WATER, int(2 * RIVER_HALF / RES), cv2.LINE_8, 4)
water_map = kind == KIND_WATER
for p in PARKS:
    cv2.fillPoly(kind, [map_poly(p)], KIND_PARK, cv2.LINE_8, 4)
    cv2.fillPoly(blocked, [map_poly(p)], 1, cv2.LINE_8, 4)
cv2.fillPoly(kind, [map_poly(ST_JAMES_LAKE)], KIND_WATER, cv2.LINE_8, 4)
blocked[water_map] = 1
cv2.polylines(blocked, [map_poly(RIVER)], False, 1, int(2 * (RIVER_HALF + 30) / RES), cv2.LINE_8, 4)

ORANGE = C(1.0, 0.55, 0.18)
WHITE_LAMP = C(1.0, 0.9, 0.7)
for pts, width, lamp, _ in MAJOR_ROADS:
    mp = map_poly(pts)
    cv2.polylines(blocked, [mp], False, 1, int((width + 14) / RES), cv2.LINE_8, 4)
    cv2.polylines(kind, [mp], False, KIND_STREET, int(width / RES), cv2.LINE_8, 4)
cv2.polylines(kind, [map_poly(RIVER)], False, KIND_WATER, int(2 * RIVER_HALF / RES), cv2.LINE_8, 4)
water_map = kind == KIND_WATER


# ---------------------------------------------------------------- geometry helpers
def area(poly):
    x, y = poly[:, 0], poly[:, 1]
    return 0.5 * float(np.dot(x, np.roll(y, -1)) - np.dot(y, np.roll(x, -1)))


def ccw(poly):
    return poly if area(poly) > 0 else poly[::-1]


def clip(poly, n, c):
    """Keeps the part of a convex polygon where n.p >= c."""
    out = []
    k = len(poly)
    for i in range(k):
        a, b = poly[i], poly[(i + 1) % k]
        da, db = n @ a - c, n @ b - c
        if da >= 0:
            out.append(a)
        if (da >= 0) != (db >= 0):
            out.append(a + (b - a) * (da / (da - db)))
    return np.array(out) if len(out) >= 3 else None


def inset(poly, d):
    poly = ccw(poly)
    out = poly
    for i in range(len(poly)):
        a, b = poly[i], poly[(i + 1) % len(poly)]
        e = b - a
        L = np.linalg.norm(e)
        if L < 1e-6:
            continue
        n = np.array([-e[1], e[0]]) / L
        out = clip(out, n, n @ a + d)
        if out is None:
            return None
    return out


def split(poly, min_area, depth=0):
    """Splits a convex block into lots, across its longest way, until they're house-sized."""
    a = abs(area(poly))
    if a < min_area * (0.6 + 0.8 * rng.random()) or depth > 10:
        return [poly]
    c = poly.mean(0)
    cov = np.cov((poly - c).T)
    w, v = np.linalg.eigh(cov)
    axis = v[:, 1]
    proj = (poly - c) @ axis
    cut = c @ axis + (proj.max() + proj.min()) / 2 + (proj.max() - proj.min()) * rng.uniform(-0.15, 0.15)
    a1, a2 = clip(poly, axis, cut), clip(poly, -axis, -cut)
    out = []
    for p in (a1, a2):
        if p is not None and abs(area(p)) > 30:
            out += split(p, min_area, depth + 1)
    return out


def rect(cx, cy, w, h, ang=0.):
    a = math.radians(ang)
    ca, sa = math.cos(a), math.sin(a)
    pts = [(-w / 2, -h / 2), (w / 2, -h / 2), (w / 2, h / 2), (-w / 2, h / 2)]
    return np.array([(cx + x * ca - y * sa, cy + x * sa + y * ca) for x, y in pts])


def ngon(cx, cy, r, n=12, rot=0.):
    return np.array([(cx + r * math.cos(rot + 2 * math.pi * i / n), cy + r * math.sin(rot + 2 * math.pi * i / n))
                     for i in range(n)])


# ---------------------------------------------------------------- what gets drawn
img = np.zeros((H, W, 3), np.float32)
depthbuf = np.full((H, W), 1e9, np.float32)
facebuf = np.zeros((H, W), np.int32)                # 0 ground, else a face id
faces = {}                                          # id -> dict(windows..)
drawables = []                                      # (depth, order, fn)
points = []                                         # point lights: (xyz, colour, size, glow)
beacons = []                                        # red warning lights the game blinks: xyz
STEP = 0


def add_draw(depth, fn, order=0.):
    global STEP
    STEP += 1
    drawables.append((depth, order, STEP, fn))


def poly_px(pts2):
    return (np.asarray(pts2) * 16).round().astype(np.int32)


def fill_face(pts3, colour, depth, win=None):
    fid = len(faces) + 1
    faces[fid] = win
    sp, _ = project(pts3)
    pp = [poly_px(sp)]
    cv2.fillPoly(img, pp, colour.tolist(), cv2.LINE_8, 4)
    cv2.fillPoly(depthbuf, pp, float(depth), cv2.LINE_8, 4)
    cv2.fillPoly(facebuf, pp, fid, cv2.LINE_8, 4)
    return fid


VIEW_XY = -np.array([fwd[0], fwd[1]]) / np.hypot(fwd[0], fwd[1])
LIGHT = np.array([-0.6, -0.8])                      # the brighter side of things: the sky glow to the south-west


def prism(poly, z0, z1, wall, roof, top_scale=1., win=None, bands=1, flood=0., roof_win=None, glow=None):
    """A building, or part of one: a polygon footprint raised from z0 to z1 (tapering by top_scale)."""
    poly = ccw(np.asarray(poly, float))
    c = poly.mean(0)
    top = c + (poly - c) * top_scale
    d = depth_of(c[0], c[1])

    def draw():
        n = len(poly)
        for i in range(n):
            a, b = poly[i], poly[(i + 1) % n]
            e = b - a
            L = np.linalg.norm(e)
            if L < 1e-6:
                continue
            nrm = np.array([e[1], -e[0]]) / L          # outward, for a ccw polygon
            mid = (a + b) / 2
            to_cam = CAM[:2] - mid
            if nrm @ to_cam <= 0:
                continue
            k = 0.72 + 0.28 * max(0., nrm @ LIGHT) + 0.12 * (nrm @ VIEW_XY)
            ta, tb = top[i], top[(i + 1) % n]
            for j in range(bands):
                f0, f1 = j / bands, (j + 1) / bands
                za, zb = z0 + (z1 - z0) * f0, z0 + (z1 - z0) * f1
                pa0, pb0 = a + (ta - a) * f0, b + (tb - b) * f0
                pa1, pb1 = a + (ta - a) * f1, b + (tb - b) * f1
                lift = 1 + flood * (1 - f0) if bands > 1 else 1
                col = wall * k * lift + (glow * (1 - f0) if glow is not None else 0)
                fill_face([[*pa0, za], [*pb0, za], [*pb1, zb], [*pa1, zb]], col,
                          depth_of(mid[0], mid[1], (za + zb) / 2) - 0.01 * (za + zb), win)
        fill_face(np.c_[top, np.full(len(top), z1)], roof, d - z1 * 0.02, roof_win)

    add_draw(d, draw, z0)


# ---------------------------------------------------------------- landmarks (2010)
EXH = 1.9                                           # heights, so they stand out at this distance
EXW = 1.25                                          # and a little wider
STONE_FLOOD = C(0.55, 0.42, 0.24)                   # floodlit stone: sodium gold


def zone(poly, pad=20.):
    """Clears a landmark's ground of the city's blocks."""
    p = map_poly(poly)
    cv2.fillPoly(blocked, [p], 1, cv2.LINE_8, 4)
    cv2.polylines(blocked, [p], True, 1, int(pad * 2 / RES), cv2.LINE_8, 4)
    cv2.fillPoly(kind, [p], KIND_PLAZA, cv2.LINE_8, 4)


def lm_prism(cx, cy, poly_local, z0, z1, wall, roof=None, ex=EXH, exw=EXW, **kw):
    pl = np.asarray(poly_local, float) * exw + [cx, cy]
    prism(pl, z0 * ex, z1 * ex, wall, wall * 0.8 if roof is None else roof, **kw)
    return pl


def lm_rect(cx, cy, dx, dy, w, h, ang, z0, z1, wall, roof=None, ex=EXH, exw=EXW, **kw):
    a = math.radians(ang)
    ox, oy = dx * math.cos(a) - dy * math.sin(a), dx * math.sin(a) + dy * math.cos(a)
    return lm_prism(cx, cy, rect(ox, oy, w, h, ang), z0, z1, wall, roof, ex, exw, **kw)


def lm_point(cx, cy, dx, dy, z, ang, ex=EXH, exw=EXW):
    a = math.radians(ang)
    ox, oy = dx * math.cos(a) - dy * math.sin(a), dx * math.sin(a) + dy * math.cos(a)
    return np.array([cx + ox * exw, cy + oy * exw, z * ex])


# Palace of Westminster, Big Ben at its north end, along the river
PAL_ANG = 82
zone(rect(-10, -150, 110, 340, PAL_ANG - 90 + 2))
gold = STONE_FLOOD
lm_rect(-15, -140, 0, 0, 70, 250, PAL_ANG - 90 + 2, 0, 26, gold, C(0.16, 0.13, 0.10), bands=3, flood=0.35)
for side in (-35, 35):
    for yy in np.linspace(-118, 118, 9):
        lm_rect(-15, -140, side, yy, 5, 5, PAL_ANG - 90 + 2, 22, 36, gold * 1.1, top_scale=0.3)
lm_rect(-30, -275, 0, 0, 30, 30, 0, 0, 98, gold, C(0.20, 0.16, 0.12), bands=4, flood=0.4)          # Victoria Tower
lm_rect(-8, -130, 0, 0, 12, 12, 0, 26, 70, gold * 0.95, top_scale=0.2)                              # central spire
BB = (8, 0)
lm_rect(*BB, 0, 0, 12, 12, 0, 0, 55, gold, bands=4, flood=0.35)                                      # Big Ben's shaft
lm_rect(*BB, 0, 0, 14.5, 14.5, 0, 55, 70, gold * 1.15, bands=1)                                      # the clocks
lm_rect(*BB, 0, 0, 12, 12, 0, 70, 80, gold * 1.05, bands=1)                                          # belfry
lm_rect(*BB, 0, 0, 12, 12, 0, 80, 96, C(0.32, 0.25, 0.16), top_scale=0.08)                           # spire
points.append((lm_point(*BB, 0, -7.4, 62.5, 0), C(1.0, 0.95, 0.70), 0, 1.0))
points.append((lm_point(*BB, -7.4, 0, 62.5, 0), C(1.0, 0.95, 0.70), 0, 1.0))
points.append((lm_point(*BB, 0, 0, 97, 0), C(1.0, 0.25, 0.15), 0, 0.3))

# Westminster Abbey
zone(rect(-200, -150, 190, 90, 0))
stone = C(0.40, 0.33, 0.24)
lm_rect(-200, -150, 0, 0, 150, 30, 0, 0, 30, stone, C(0.14, 0.12, 0.11), ex=1.6, bands=2, flood=0.3)
lm_rect(-200, -150, 20, 0, 26, 80, 0, 0, 30, stone, C(0.14, 0.12, 0.11), ex=1.6, bands=2, flood=0.3)
for dy in (-10, 10):
    lm_rect(-200, -150, -72, dy, 12, 12, 0, 0, 68, stone * 1.1, ex=1.6, bands=3, flood=0.35)

# County Hall and the Shell Centre, the London Eye in front of them
zone(rect(355, 100, 230, 130, 15))
lm_rect(355, 100, 0, 0, 200, 110, 15, 0, 34, C(0.30, 0.24, 0.20), C(0.22, 0.10, 0.08), ex=1.5, exw=1.0,
        bands=2, flood=0.4, win=dict(p=0.18, cols='warm'))
zone(rect(570, 300, 70, 70, 0))
lm_rect(570, 300, 0, 0, 32, 32, 8, 0, 107, C(0.13, 0.13, 0.14), ex=1.35, exw=1.0, win=dict(p=0.25, cols='cool'))
zone(rect(555, 560, 110, 70, 20))
lm_rect(555, 560, 0, 0, 100, 55, 20, 0, 24, C(0.20, 0.19, 0.18), ex=1.3, exw=1.0, win=dict(p=0.5, cols='white'))

EYE_C = np.array([320., 285.])
EYE_R = 80.
EYE_ANG = math.radians(-22)                         # the wheel's plane, turned to the camera more than in life
zone(rect(*EYE_C, 90, 40, math.degrees(EYE_ANG)), 10)


def draw_eye():
    ax = np.array([math.cos(EYE_ANG), math.sin(EYE_ANG), 0.])
    hub = np.array([*EYE_C, EYE_R + 14])
    t = np.linspace(0, 2 * math.pi, 120)
    rim = hub + np.outer(np.cos(t), ax) * EYE_R + np.outer(np.sin(t), [0, 0, 1]) * EYE_R
    sp, _ = project(rim)
    hp = project(hub[None])[0][0]
    for k in range(0, 120, 8):
        cv2.line(img, tuple((hp * 16).astype(int)), tuple((sp[k] * 16).astype(int)), (0.16, 0.20, 0.27), 1,
                 cv2.LINE_8, 4)
    for side in (-1, 1):
        foot = hub + np.array([0, 0, -hub[2]]) + ax * side * 38
        a, b = project(np.array([hub, foot]))[0]
        cv2.line(img, tuple((a * 16).astype(int)), tuple((b * 16).astype(int)), (0.30, 0.32, 0.36), 1,
                 cv2.LINE_8, 4)
    cv2.polylines(img, [poly_px(sp)], True, (0.45, 0.60, 0.80), 1, cv2.LINE_8, 4)
    for k in range(0, 120, 4):
        points.append((rim[k], C(0.70, 0.85, 1.0), 0, 0.5))


add_draw(depth_of(*EYE_C), draw_eye, 0)

# Charing Cross station (Embankment Place) and Somerset House on the north bank
zone(rect(150, 840, 110, 140, 30))
lm_rect(150, 840, 0, 0, 100, 120, 30, 0, 40, C(0.20, 0.20, 0.22), C(0.18, 0.18, 0.22), ex=1.3, exw=1.0,
        win=dict(p=0.45, cols='white'))
zone(rect(515, 1150, 170, 120, 12))
for dx, dy, w, h in [(0, -50, 160, 20), (0, 50, 160, 20), (-70, 0, 20, 100), (70, 0, 20, 100)]:
    lm_rect(515, 1150, dx, dy, w, h, 12, 0, 25, C(0.42, 0.36, 0.28), C(0.16, 0.15, 0.15), ex=1.3, exw=1.0,
            bands=2, flood=0.3)

# Waterloo station's sheds
zone(rect(790, 270, 260, 200, 20))
for i in range(5):
    lm_rect(790, 270, 0, -80 + i * 40, 240, 34, 20, 0, 18, C(0.12, 0.13, 0.15), C(0.16, 0.19, 0.22), ex=1.2,
            exw=1.0, roof_win=dict(p=0.12, cols='cool'))

# St Paul's: floodlit dome
SP = (1820., 1460.)
zone(rect(*SP, 190, 120, 0), 25)
stone_sp = C(0.62, 0.55, 0.42)
lm_rect(*SP, 0, 0, 150, 34, 0, 0, 30, stone_sp, C(0.24, 0.24, 0.25), ex=1.6, exw=1.1, bands=2, flood=0.35)
lm_rect(*SP, 0, 0, 34, 80, 0, 0, 30, stone_sp, C(0.24, 0.24, 0.25), ex=1.6, exw=1.1, bands=2, flood=0.35)
for dy in (-12, 12):
    lm_rect(*SP, -68, dy, 12, 12, 0, 0, 62, stone_sp * 1.05, ex=1.6, exw=1.1, top_scale=0.5, bands=2, flood=0.3)
lm_prism(*SP, ngon(0, 0, 21, 16), 30, 58, stone_sp * 1.1, ex=1.6, exw=1.1, bands=2, flood=0.25)
for i in range(6):
    t0, t1 = i / 6, (i + 1) / 6
    r1 = 22 * math.cos(t1 * math.pi / 2) + 0.5
    r0 = 22 * math.cos(t0 * math.pi / 2)
    lm_prism(*SP, ngon(0, 0, r0, 16), 58 + 26 * math.sin(t0 * math.pi / 2), 58 + 26 * math.sin(t1 * math.pi / 2),
             C(0.50, 0.53, 0.55) * (1.15 - 0.08 * i), C(0.58, 0.60, 0.62) * (1.1 - 0.07 * i), ex=1.6, exw=1.1,
             top_scale=max(0.05, r1 / max(r0, 1)))
lm_prism(*SP, ngon(0, 0, 4, 8), 84, 108, C(0.70, 0.62, 0.45), ex=1.6, exw=1.1, top_scale=0.3)
points.append((lm_point(*SP, 0, 0, 109, 0, ex=1.6, exw=1.1), C(1.0, 0.85, 0.5), 0, 0.5))

# Tate Modern and its chimney
TM = (1745., 760.)
zone(rect(*TM, 170, 60, 0))
lm_rect(*TM, 0, 0, 160, 50, 0, 0, 35, C(0.16, 0.11, 0.09), C(0.13, 0.12, 0.13), ex=1.4, exw=1.0,
        win=dict(p=0.15, cols='warm'))
lm_rect(*TM, 0, 0, 16, 16, 0, 35, 99, C(0.19, 0.13, 0.10), ex=1.4, exw=1.0, bands=2, flood=0.2)
lm_rect(*TM, 0, 0, 16.5, 16.5, 0, 92, 99, C(0.85, 0.80, 0.55), ex=1.4, exw=1.0)

# Cannon Street station's towers, on the river
zone(rect(2370, 1050, 70, 260, 5))
lm_rect(2370, 1060, 0, 0, 60, 240, 5, 0, 22, C(0.12, 0.13, 0.15), C(0.16, 0.18, 0.21), ex=1.2, exw=1.0,
        roof_win=dict(p=0.15, cols='cool'))
for dx in (-30, 30):
    lm_rect(2370, 945, dx, 0, 12, 12, 5, 0, 37, C(0.35, 0.28, 0.20), ex=1.4, exw=1.0, bands=2, flood=0.4,
            top_scale=0.6)

# The City's towers: Tower 42, the Gherkin, Heron Tower, Lloyd's, Broadgate, the Barbican
TALL = 1.25
GLASS_DARK = C(0.07, 0.09, 0.12)
zone(rect(2810, 1620, 70, 70, 10))
for w, zt in [(52, 120), (44, 160), (34, 183)]:
    lm_rect(2810, 1620, 0, 0, w, w * 0.8, 10, 0, zt, GLASS_DARK, ex=TALL, exw=1.0, win=dict(p=0.32, cols='cool'))
beacons.append(lm_point(2810, 1620, 0, 0, 185, 0, ex=TALL, exw=1.0))

GK = (3070., 1530.)
zone(rect(*GK, 70, 70, 0))
prof = [(0, 25), (25, 27), (50, 28.5), (75, 28), (100, 26), (120, 23), (140, 18.5), (155, 13.5), (168, 8),
        (176, 3.5), (180, 0.5)]
for i in range(len(prof) - 1):
    (z0, r0), (z1, r1) = prof[i], prof[i + 1]
    shade = C(0.08, 0.13, 0.16) * (1 + 0.04 * i)
    lm_prism(*GK, ngon(0, 0, r0, 16, 0.2), z0, z1, shade, shade * 1.3, ex=TALL, exw=1.0,
             top_scale=r1 / r0, win=dict(p=0.28, cols='spiral', stripe=i))
beacons.append(lm_point(*GK, 0, 0, 181, 0, ex=TALL, exw=1.0))

zone(rect(3020, 1730, 60, 60, 10))
lm_rect(3020, 1730, 0, 0, 44, 40, 10, 0, 202, C(0.08, 0.09, 0.11), ex=TALL, exw=1.0,
        win=dict(p=0.22, cols='white'))
beacons.append(lm_point(3020, 1730, 0, 0, 204, 0, ex=TALL, exw=1.0))
zone(rect(2950, 1380, 70, 60, 20))
lm_rect(2950, 1380, 0, 0, 58, 44, 20, 0, 88, C(0.18, 0.20, 0.24), ex=1.3, exw=1.0,
        win=dict(p=0.4, cols='blue'))
zone(rect(3110, 2270, 60, 60, 10))
lm_rect(3110, 2270, 0, 0, 44, 40, 10, 0, 164, C(0.07, 0.08, 0.10), ex=TALL, exw=1.0,
        win=dict(p=0.25, cols='cool'))
beacons.append(lm_point(3110, 2270, 0, 0, 166, 0, ex=TALL, exw=1.0))
for bx, by in [(2050, 2260), (2150, 2180), (2240, 2250)]:
    zone(rect(bx, by, 50, 50, 30))
    lm_rect(bx, by, 0, 0, 40, 26, 30 + bx % 60, 0, 123, C(0.11, 0.11, 0.12), ex=TALL, exw=1.0,
            win=dict(p=0.3, cols='warm'))

# Centre Point and the BT Tower, by Great Portland Street
zone(rect(-380, 1730, 70, 40, 0))
lm_rect(-380, 1730, 0, 0, 60, 22, 0, 0, 117, C(0.13, 0.13, 0.14), ex=TALL, exw=1.0, win=dict(p=0.25, cols='cool'))
BT = (-990., 2310.)
zone(rect(*BT, 50, 50, 0))
lm_prism(*BT, ngon(0, 0, 13, 12), 0, 150, C(0.22, 0.22, 0.24), ex=TALL, exw=1.0, bands=3, flood=0.2)
for z0 in (150, 162):
    lm_prism(*BT, ngon(0, 0, 18, 12), z0, z0 + 7, C(0.25, 0.27, 0.32), ex=TALL, exw=1.0,
             win=dict(p=0.6, cols='white'))
lm_prism(*BT, ngon(0, 0, 9, 12), 169, 189, C(0.25, 0.25, 0.28), ex=TALL, exw=1.0)
beacons.append(lm_point(*BT, 0, 0, 191, 0, ex=TALL, exw=1.0))

# The Shard, half built, with its crane; Guy's tower beside it
SH = (2640., 420.)
zone(rect(*SH, 80, 80, 15))
lm_rect(*SH, 0, 0, 58, 58, 15, 0, 95, C(0.13, 0.14, 0.16), ex=TALL, exw=1.0, top_scale=0.72,
        win=dict(p=0.08, cols='white'))
lm_rect(*SH, 0, 0, 20, 20, 15, 95, 150, C(0.30, 0.29, 0.27), ex=TALL, exw=1.0)
SHARD_CRANE = lm_point(*SH, 0, 0, 150, 15, ex=TALL, exw=1.0)
zone(rect(2610, 250, 60, 60, 0))
lm_rect(2610, 250, -10, 0, 30, 24, 0, 0, 148, C(0.14, 0.12, 0.11), ex=TALL, exw=1.0, win=dict(p=0.3, cols='warm'))
lm_rect(2610, 250, 14, 0, 16, 16, 0, 0, 150, C(0.16, 0.14, 0.12), ex=TALL, exw=1.0)
beacons.append(lm_point(2610, 250, 0, 0, 152, 0, ex=TALL, exw=1.0))

# City Hall, HMS Belfast, the Tower of London
CH = (3190., 455.)
zone(rect(*CH, 60, 60, 0))
for i in range(6):
    z0, z1 = i * 7.5, (i + 1) * 7.5
    r0 = 22 * math.sin(math.pi * (0.25 + 0.7 * i / 6)) + 2
    r1 = 22 * math.sin(math.pi * (0.25 + 0.7 * (i + 1) / 6)) + 2
    lm_prism(*CH, ngon(-i * 1.6, 0, r0, 12), z0, z1, C(0.20, 0.30, 0.34), C(0.25, 0.35, 0.40), ex=1.5,
             exw=1.0, top_scale=r1 / r0, win=dict(p=0.55, cols='cool'))

BF_ANG = math.degrees(math.atan2(-145, 415))        # along the river there
zone(rect(3000, 650, 190, 30, BF_ANG), 0)
lm_rect(3000, 650, 0, 0, 187, 20, BF_ANG, 0, 6, C(0.20, 0.21, 0.23), ex=1.0, exw=1.0)
lm_rect(3000, 650, 15, 0, 60, 12, BF_ANG, 6, 14, C(0.24, 0.25, 0.27), ex=1.0, exw=1.0)
lm_rect(3000, 650, 0, 0, 14, 8, BF_ANG, 14, 26, C(0.26, 0.27, 0.29), ex=1.0, exw=1.0)
for dx in (-70, -20, 20, 70):
    points.append((lm_point(3000, 650, dx, 0, 8, BF_ANG, ex=1.0, exw=1.0), C(1.0, 0.9, 0.7), 0, 0.3))

TL = (3380., 840.)
zone(rect(*TL, 240, 230, 10), 10)
moat = rect(*TL, 240, 230, 10)
cv2.fillPoly(kind, [map_poly(moat)], KIND_PARK, cv2.LINE_8, 4)
inner = rect(*TL, 170, 160, 10)
cv2.fillPoly(kind, [map_poly(inner)], KIND_PLAZA, cv2.LINE_8, 4)
wallc = C(0.45, 0.38, 0.27)
for dx, dy, w, h in [(0, -82, 175, 10), (0, 82, 175, 10), (-85, 0, 10, 170), (85, 0, 10, 170)]:
    lm_rect(*TL, dx, dy, w, h, 10, 0, 12, wallc, ex=1.6, exw=1.0, bands=1)
for dx, dy in [(-85, -82), (85, -82), (-85, 82), (85, 82), (0, -82)]:
    lm_rect(*TL, dx, dy, 16, 16, 10, 0, 18, wallc * 1.1, ex=1.6, exw=1.0)
lm_rect(*TL, 0, 0, 36, 32, 10, 0, 27, C(0.62, 0.55, 0.40), C(0.26, 0.25, 0.25), ex=1.7, exw=1.2, bands=3,
        flood=0.4)
for dx, dy in [(-16, -14), (16, -14), (-16, 14), (16, 14)]:
    lm_rect(*TL, dx, dy, 7, 7, 10, 27, 35, C(0.62, 0.55, 0.40), C(0.40, 0.40, 0.42), ex=1.7, exw=1.2,
            top_scale=0.5)


# ---------------------------------------------------------------- bridges
def river_frame(x, y):
    i = river_index(x, y)
    c = RIVER[i]
    t = RIVER[min(i + 1, len(RIVER) - 1)] - RIVER[max(i - 1, 0)]
    t /= np.linalg.norm(t)
    return c, t, np.array([-t[1], t[0]])


TRAFFIC_ROADS = []


def bridge(x, y, width, z, kind_='road', skew=0., lamps=WHITE_LAMP, span=None):
    c, t, n = river_frame(x, y)
    a = math.radians(skew)
    n = np.array([n[0] * math.cos(a) - n[1] * math.sin(a), n[0] * math.sin(a) + n[1] * math.cos(a)])
    t = np.array([-n[1], n[0]])
    half = (span or RIVER_HALF + 45)
    ends = np.array([c - n * half, c + n * half])
    deck = np.array([ends[0] - t * width / 2, ends[1] - t * width / 2, ends[1] + t * width / 2,
                     ends[0] + t * width / 2])
    col = C(0.20, 0.20, 0.22) if kind_ != 'rail' else C(0.14, 0.13, 0.13)
    prism(deck, z - 4, z, col * 0.7, col)
    for s in (-1, 1):
        for f in np.linspace(0, 1, int(2 * half / 28) + 1):
            p = ends[0] + (ends[1] - ends[0]) * f + t * s * width / 2
            points.append((np.array([p[0], p[1], z + 1]), lamps, 0, 0.6))
    if kind_ == 'road':
        TRAFFIC_ROADS.append(np.array([[*(ends[0] - n * 40), z], [*ends[0], z], [*ends[1], z],
                                       [*(ends[1] + n * 40), z]]))
    cv2.fillPoly(blocked, [map_poly(deck)], 1, cv2.LINE_8, 4)
    return ends, t, n


bridge(75, -680, 20, 12, skew=-8)                                                      # Lambeth
bridge(165, 0, 26, 12, skew=-12, lamps=C(1.0, 0.85, 0.55))                            # Westminster
bridge(275, 600, 14, 13, 'rail', lamps=C(0.85, 0.92, 1.0))                            # Hungerford
bridge(640, 890, 24, 14, skew=4)                                                       # Waterloo
bridge(1390, 975, 26, 12, skew=-2, lamps=C(1.0, 0.8, 0.5))                             # Blackfriars
bridge(1440, 970, 18, 12, 'rail', skew=-2, lamps=C(0.9, 0.9, 1.0))                     # Blackfriars rail
bridge(1810, 925, 5, 10, 'foot', lamps=C(0.85, 0.95, 1.0))                             # Millennium
bridge(2125, 850, 20, 11)                                                              # Southwark
bridge(2370, 815, 22, 11, 'rail', lamps=C(0.9, 0.9, 1.0))                              # Cannon Street rail
bridge(2555, 790, 30, 12, lamps=C(1.0, 0.88, 0.6))                                     # London Bridge

# Tower Bridge
tb_c, tb_t, tb_n = river_frame(3415, 535)
TB_ANG = math.degrees(math.atan2(tb_n[1], tb_n[0]))
TBX = 1.5
tb_stone = C(0.66, 0.60, 0.48)
ends = np.array([tb_c - tb_n * (RIVER_HALF + 55), tb_c + tb_n * (RIVER_HALF + 55)])
deck = np.array([ends[0] - tb_t * 13, ends[1] - tb_t * 13, ends[1] + tb_t * 13, ends[0] + tb_t * 13])
prism(deck, 6, 11, C(0.18, 0.20, 0.25), C(0.22, 0.22, 0.25))
TRAFFIC_ROADS.append(np.array([[*(ends[0] - tb_n * 50), 11], [*ends[0], 11], [*ends[1], 11],
                               [*(ends[1] + tb_n * 50), 11]]))
cv2.fillPoly(blocked, [map_poly(deck)], 1, cv2.LINE_8, 4)
tower_tops = []
for s in (-1, 1):
    tc = tb_c + tb_n * s * 30 * TBX
    lm_prism(*tc, rect(0, 0, 18, 20, TB_ANG), 0, 43, tb_stone, C(0.30, 0.30, 0.32), ex=TBX, exw=TBX * 0.9,
             bands=3, flood=0.45)
    lm_prism(*tc, rect(0, 0, 13, 14, TB_ANG), 43, 60, tb_stone * 1.08, C(0.24, 0.26, 0.30), ex=TBX,
             exw=TBX * 0.9, top_scale=0.25)
    for dx, dy in [(-8, -9), (8, -9), (-8, 9), (8, 9)]:
        a = math.radians(TB_ANG)
        ox, oy = dx * math.cos(a) - dy * math.sin(a), dx * math.sin(a) + dy * math.cos(a)
        lm_prism(tc[0] + ox * TBX * 0.9, tc[1] + oy * TBX * 0.9, ngon(0, 0, 2.6, 6), 43, 58,
                 tb_stone * 1.12, ex=TBX, exw=TBX * 0.9, top_scale=0.2)
    tower_tops.append(np.array([*tc, 43 * TBX]))
for s in (-1, 1):
    mid = tb_c + tb_t * s * 5 * TBX
    walk = np.array([mid - tb_n * 30 * TBX - tb_t * 2.5, mid + tb_n * 30 * TBX - tb_t * 2.5,
                     mid + tb_n * 30 * TBX + tb_t * 2.5, mid - tb_n * 30 * TBX + tb_t * 2.5])
    prism(walk, 38 * TBX, 42 * TBX, C(0.30, 0.42, 0.62), C(0.38, 0.52, 0.72))


def draw_chains():
    for s in (-1, 1):
        top = tower_tops[0 if s < 0 else 1]
        land = np.array([*(tb_c + tb_n * s * (RIVER_HALF + 60)), 14])
        for o in (-1, 1):
            off = np.array([*(tb_t * o * 9), 0])
            pts = np.array([top + off + (land - top) * f + np.array([0, 0, -10 * math.sin(math.pi * f)])
                            for f in np.linspace(0, 1, 12)])
            sp, _ = project(pts)
            cv2.polylines(img, [poly_px(sp)], False, (0.36, 0.48, 0.66), 1, cv2.LINE_8, 4)
            for p in pts[1:-1:2]:
                points.append((p, C(0.9, 0.95, 1.0), 0, 0.4))


add_draw(depth_of(*tb_c) - 60, draw_chains, 200)


# ---------------------------------------------------------------- the city's blocks
def map_value(arr, pts):
    mp = to_map(pts).astype(int)
    ok = (mp[:, 0] >= 0) & (mp[:, 0] < MW) & (mp[:, 1] >= 0) & (mp[:, 1] < MH)
    out = np.ones(len(pts), arr.dtype)
    out[ok] = arr[mp[ok, 1], mp[ok, 0]]
    return out


def district_height(x, y):
    city = math.exp(-(((x - 2700) / 650) ** 2 + ((y - 1550) / 520) ** 2))
    west = math.exp(-(((x + 200) / 700) ** 2 + ((y - 600) / 700) ** 2))
    south = 1.0 if (y < 500 and x > 700) or y < -300 else 0.0
    base = 17 + 42 * city + 8 * west - 5 * south
    return base


def chord(poly, n, c):
    """Where the line n.p = c crosses a convex polygon: the street a cut leaves."""
    pts = []
    k = len(poly)
    for i in range(k):
        a, b = poly[i], poly[(i + 1) % k]
        da, db = n @ a - c, n @ b - c
        if (da >= 0) != (db >= 0):
            pts.append(a + (b - a) * (da / (da - db)))
    return np.array(pts[:2]) if len(pts) >= 2 else None


def streets(poly, max_area, out_blocks, out_streets, depth=0):
    """Cuts a district into blocks with straight streets between them."""
    a = abs(area(poly))
    if a < max_area * (0.6 + 0.8 * rng.random()) or depth > 8:
        out_blocks.append(poly)
        return
    c = poly.mean(0)
    w, v = np.linalg.eigh(np.cov((poly - c).T))
    axis = v[:, 1]
    proj = (poly - c) @ axis
    cut = c @ axis + (proj.max() + proj.min()) / 2 + (proj.max() - proj.min()) * rng.uniform(-0.18, 0.18)
    gap = 5.0
    seg = chord(poly, axis, cut)
    if seg is not None:
        out_streets.append(seg)
    for p in (clip(poly, axis, cut + gap), clip(poly, -axis, -(cut - gap))):
        if p is not None and abs(area(p)) > 200:
            streets(p, max_area, out_blocks, out_streets, depth + 1)


FOG_NEAR, FOG_SPAN = 5200., 3200.
def far(x, y):
    """Bigger lots further off, where they're only a pixel or two anyway."""
    return max(1., depth_of(x, y) / 3600) ** 2


def frontage(blk, hb):
    """Terraces round a block: a row of buildings along each street, the yards left behind them."""
    blk = ccw(blk)
    k = len(blk)
    depth = rng.uniform(12, 20) * (1.3 if hb > 30 else 1)
    out = []
    for i in range(k):
        a, b = blk[i], blk[(i + 1) % k]
        e = b - a
        L = np.linalg.norm(e)
        if L < 10:
            continue
        t = e / L
        n_in = np.array([-t[1], t[0]])
        strip = clip(blk, -n_in, -(n_in @ a + depth))
        if strip is None:
            continue
        run_h = hb * rng.lognormal(0, 0.18) * HX
        pos, end = t @ a, t @ b
        while pos < end - 3:
            w = min(rng.uniform(10, 34) * max(1, far(*a) ** 0.5), end - pos)
            piece = clip(strip, t, pos)
            piece = clip(piece, -t, -(pos + w)) if piece is not None else None
            if piece is not None and abs(area(piece)) > 40:
                out.append((piece, run_h * rng.uniform(0.85, 1.15)))
            pos += w
    return out


HX = 1.5                                            # every building taller than life, so their sides show
district_sp = 360.
gx, gy = np.meshgrid(np.arange(MX0 + 40, MX1 - 40, district_sp), np.arange(MY0 + 40, MY1 - 40, district_sp))
seeds = np.c_[gx.ravel(), gy.ravel()] + rng.uniform(-0.4, 0.4, (gx.size, 2)) * district_sp
sub = cv2.Subdiv2D((int(MX0) - 2000, int(MY0) - 2000, int(MX1 - MX0) + 4000, int(MY1 - MY0) + 4000))
for s in seeds:
    sub.insert((float(s[0]), float(s[1])))
facets, _ = sub.getVoronoiFacetList([])

WALLS = [C(0.07, 0.07, 0.09), C(0.06, 0.07, 0.10), C(0.08, 0.07, 0.08), C(0.055, 0.065, 0.09),
         C(0.08, 0.08, 0.10)]
ROOFS = [C(0.12, 0.13, 0.17), C(0.10, 0.11, 0.15), C(0.15, 0.15, 0.19), C(0.09, 0.10, 0.14),
         C(0.13, 0.13, 0.16), C(0.17, 0.17, 0.21), C(0.11, 0.11, 0.14)]
STREET_GLOW = C(0.07, 0.035, 0.012)
WIN_COLS = ['warm', 'warm', 'cool', 'white', 'warm']
street_lines = []
n_build = 0
for f in facets:
    f = np.asarray(f, float)
    if len(f) < 3:
        continue
    c = f.mean(0)
    if not (MX0 + 50 < c[0] < MX1 - 50 and MY0 + 50 < c[1] < MY1 - 50):
        continue
    street_lines.append(np.vstack([f, f[:1]]))
    dist = inset(f, 8.0)
    if dist is None:
        continue
    blocks = []
    streets(dist, rng.uniform(9000, 18000) * far(*c), blocks, street_lines)
    for blk in blocks:
        if map_value(water_map.astype(np.uint8), blk).any():
            continue
        cv2.fillPoly(kind, [map_poly(blk)], KIND_YARD, cv2.LINE_8, 4)
        hb = district_height(*blk.mean(0))
        city = hb > 40
        if rng.random() < (0.55 if city else 0.12):
            # offices: the block built over in a few big pieces
            lots = [(lot, hb * rng.lognormal(0.1, 0.3) * HX) for lot in split(blk, 2500 * far(*blk.mean(0)))]
        else:
            lots = [(lot, h) for lot, h in frontage(blk, hb)]
        for lot, h in lots:
            lot = inset(lot, 0.4)
            if lot is None or abs(area(lot)) < 60:
                continue
            test = np.vstack([lot, lot.mean(0)[None]])
            if map_value(blocked, test).any():
                continue
            if rng.random() < 0.04:
                h *= 2.2 + 1.5 * rng.random()          # a tower block
            wall = WALLS[rng.integers(len(WALLS))] * rng.uniform(0.85, 1.15)
            roof = ROOFS[rng.integers(len(ROOFS))] * rng.uniform(0.8, 1.2)
            occ = rng.uniform(0.02, 0.16) * (hb / 25) * (1.4 if h > 60 else 1.0)
            prism(lot, 0, h, wall, roof, win=dict(p=occ, cols=WIN_COLS[rng.integers(len(WIN_COLS))]),
                  roof_win=dict(p=0.02, cols='warm') if rng.random() < 0.3 else None, bands=2, glow=STREET_GLOW)
            n_build += 1

for f in street_lines:
    cv2.polylines(emis, [map_poly(f)], False, (ORANGE * 0.4).tolist(), 2, cv2.LINE_AA, 4)
for pts, width, lamp, _ in MAJOR_ROADS:
    cv2.polylines(kind, [map_poly(pts)], False, KIND_STREET, int(width / RES), cv2.LINE_8, 4)
    cv2.polylines(emis, [map_poly(pts)], False, (ORANGE * 0.3 * lamp).tolist(), int(width / RES * 0.8),
                  cv2.LINE_AA, 4)
    cv2.polylines(emis, [map_poly(pts)], False, (ORANGE * 0.55 * lamp).tolist(), 2, cv2.LINE_AA, 4)
cv2.polylines(kind, [map_poly(RIVER)], False, KIND_WATER, int(2 * RIVER_HALF / RES), cv2.LINE_8, 4)
cv2.fillPoly(kind, [map_poly(ST_JAMES_LAKE)], KIND_WATER, cv2.LINE_8, 4)
emis[kind == KIND_WATER] = 0
emis[kind == KIND_PARK] *= 0.25

# Cranes: 2010's building boom, each with a red light on its jib
CRANES = [SHARD_CRANE[:2], (2900, 1650), (2300, 1200), (1250, 600), (3250, 1900), (900, 1500), (-500, 1100),
          (2050, 450), (3700, 1300)]


def crane(x, y, z0, h, ang):
    base = np.array([x, y, z0])
    top = base + [0, 0, h]
    a = math.radians(ang)
    jib = top + np.array([math.cos(a), math.sin(a), 0]) * h * 0.7
    back = top - np.array([math.cos(a), math.sin(a), 0]) * h * 0.22

    def draw():
        sp, _ = project(np.array([base, top, jib, back]))
        p = (sp * 16).astype(int)
        cv2.line(img, tuple(p[0]), tuple(p[1]), (0.40, 0.36, 0.22), 1, cv2.LINE_8, 4)
        cv2.line(img, tuple(p[3]), tuple(p[2]), (0.40, 0.36, 0.22), 1, cv2.LINE_8, 4)

    add_draw(depth_of(x, y) - 5, draw, 300)
    beacons.append(jib)
    beacons.append(top + [0, 0, 6])


for i, (x, y) in enumerate(CRANES):
    if i == 0:
        crane(x, y, SHARD_CRANE[2], 70, 200)
    else:
        crane(x, y, 0, rng.uniform(80, 120) * 1.3, rng.uniform(0, 360))

print(f"{n_build} buildings", file=sys.stderr)


# ---------------------------------------------------------------- the ground, seen through the camera
def map_textures():
    tex = np.zeros((MH, MW, 3), np.float32)
    nz = cv2.GaussianBlur(rng.random((MH, MW)).astype(np.float32), (0, 0), 1.2)
    nz = (nz - nz.mean()) / (nz.std() + 1e-6)
    trees = cv2.GaussianBlur(rng.random((MH, MW)).astype(np.float32), (0, 0), 4)
    trees = (trees - trees.mean()) / (trees.std() + 1e-6)
    cols = {KIND_STREET: C(0.075, 0.07, 0.08), KIND_WATER: C(0.025, 0.04, 0.065), KIND_PARK: C(0.045, 0.075, 0.05),
            KIND_YARD: C(0.045, 0.045, 0.055), KIND_PLAZA: C(0.09, 0.085, 0.09)}
    for k, col in cols.items():
        tex[kind == k] = col
    park = kind == KIND_PARK
    tex[park] *= (1 + 0.6 * np.clip(trees[park], -1.5, 1.5))[:, None]
    tex *= (1 + 0.08 * nz)[..., None]
    return tex


tex = map_textures()
SS = 3
vv, uu = np.mgrid[0:H * SS, 0:W * SS].astype(np.float32)
uu, vv = (uu + 0.5) / SS, (vv + 0.5) / SS
dirs = (fwd[None, None, :] + ((uu - W / 2) / FOC)[..., None] * right[None, None, :]
        - ((vv - H / 2) / FOC)[..., None] * up[None, None, :])
t = -CAM[2] / dirs[..., 2]
gxw, gyw = CAM[0] + t * dirs[..., 0], CAM[1] + t * dirs[..., 1]
mapx = ((gxw - MX0) / RES).astype(np.float32)
mapy = ((MY1 - gyw) / RES).astype(np.float32)
ground = cv2.remap(tex, mapx, mapy, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
gemis = cv2.remap(emis, mapx, mapy, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
gkind = cv2.remap(kind, mapx, mapy, cv2.INTER_NEAREST, borderMode=cv2.BORDER_REPLICATE)
ground = cv2.resize(ground, (W, H), interpolation=cv2.INTER_AREA)
gemis = cv2.resize(gemis, (W, H), interpolation=cv2.INTER_AREA)
water_px = cv2.resize((gkind == KIND_WATER).astype(np.float32), (W, H), interpolation=cv2.INTER_AREA) > 0.5
gdepth = cv2.resize((t * (dirs @ fwd)).astype(np.float32), (W, H), interpolation=cv2.INTER_AREA)

img[:] = ground + gemis * 0.9
depthbuf[:] = gdepth

# ripples on the water
rip = rng.random((H, W)).astype(np.float32)
rip = cv2.GaussianBlur(rip, (0, 0), sigmaX=3, sigmaY=0.4)
rip = (rip - rip.mean()) / rip.std()
img[water_px] *= (1 + 0.22 * rip[water_px])[:, None]

# ---------------------------------------------------------------- the buildings, far to near
drawables.sort(key=lambda d: (-d[0], d[1], d[2]))
for _, _, _, fn in drawables:
    fn()

# windows
WIN_PALETTES = {
    'warm': [C(1.0, 0.72, 0.36), C(1.0, 0.82, 0.5), C(0.85, 0.55, 0.28)],
    'cool': [C(0.72, 0.86, 1.0), C(0.86, 0.92, 0.95), C(1.0, 0.82, 0.5)],
    'white': [C(0.95, 0.93, 0.85), C(0.80, 0.85, 0.90)],
    'blue': [C(0.35, 0.55, 1.0), C(0.55, 0.75, 1.0)],
    'spiral': [C(0.55, 0.80, 0.85), C(0.80, 0.95, 0.95)],
}
lights_out = []
light_emis = np.zeros((H, W, 3), np.float32)
hrand = rng.random((H, W))
win_p = np.zeros(len(faces) + 1, np.float32)
win_pal = np.zeros(len(faces) + 1, np.int32)
pal_names = list(WIN_PALETTES)
for fid, win in faces.items():
    if win:
        win_p[fid] = win['p']
        win_pal[fid] = pal_names.index(win['cols'])
P = win_p[facebuf]
lit = (hrand < P) & (facebuf > 0)
# floors: lit windows sit on alternate rows of a face more often than not
rows = (np.arange(H)[:, None] + facebuf) % 2 == 0
lit &= rows | (hrand < P * 0.35)
fog_f = np.clip((depthbuf - FOG_NEAR) / FOG_SPAN, 0, 0.75)
twinkle = lit & (rng.random((H, W)) < 0.05) & (fog_f < 0.5)
ys, xs = np.nonzero(lit)
choice = rng.random(len(ys))
for y, x, ch in zip(ys, xs, choice):
    pal = WIN_PALETTES[pal_names[win_pal[facebuf[y, x]]]]
    col = pal[int(ch * len(pal)) % len(pal)] * (0.7 + 0.3 * ch)
    if twinkle[y, x]:
        lights_out.append({'x': int(x) * 2, 'y': int(y) * 2, 'colour': '#%02x%02x%02x' % tuple(
            int(v) for v in np.clip(col * 255, 0, 255)), 'kind': 'window'})
        continue
    img[y, x] = col * (1 - fog_f[y, x])
    light_emis[y, x] = col * 0.6 * (1 - fog_f[y, x])

# point lights: bridges, the Eye, the river walks, Big Ben's clock
for s in (1, -1):
    bank = river_offset(river_index(75, -680), river_index(3360, 560), s * (RIVER_HALF + 3))
    d = np.r_[0, np.cumsum(np.hypot(*np.diff(bank, axis=0).T))]
    for L in np.arange(0, d[-1], 24):
        i = np.searchsorted(d, L)
        points.append((np.array([*bank[min(i, len(bank) - 1)], 6]), C(1.0, 0.92, 0.70), 0, 0.5))


def visible(p3, slack=25.):
    sp, z = project(p3[None])
    x, y = int(sp[0, 0]), int(sp[0, 1])
    if not (0 <= x < W and 0 <= y < H):
        return None
    return (x, y) if z[0] <= depthbuf[y, x] + slack else None


for p3, col, size, glow in points:
    v = visible(p3)
    if v is None:
        continue
    x, y = v
    f = 1 - fog_f[y, x]
    img[y, x] = np.maximum(img[y, x], col * f)
    light_emis[y, x] += col * glow * f
    if size:
        img[y, max(0, x - 1)] = np.maximum(img[y, max(0, x - 1)], col * f)
for p3 in beacons:
    v = visible(p3, 40)
    if v is None:
        continue
    x, y = v
    img[y, x] = C(0.35, 0.06, 0.05)
    lights_out.append({'x': x * 2, 'y': y * 2, 'colour': '#ff2a1a', 'kind': 'beacon'})

# reflections: the lights along the banks streak down the water towards us
E = light_emis + gemis * 0.5
refl = cv2.filter2D(E, -1, np.r_[np.zeros((9, 1)), np.linspace(1, 0.1, 10)[:, None]].astype(np.float32) / 4)
refl *= (0.6 + 0.4 * np.clip(rip, -1, 1.5))[..., None]
on_water = water_px & (facebuf == 0)
img[on_water] += refl[on_water] * 0.7

# bloom
img += cv2.GaussianBlur(light_emis + gemis * 0.3, (0, 0), 1.6) * 0.55
img += cv2.GaussianBlur(light_emis + gemis * 0.5, (0, 0), 6) * 0.45

# haze into the distance, a sodium glow under the cloud
FOG = C(0.17, 0.12, 0.13)
fog_f = np.clip((depthbuf - FOG_NEAR) / FOG_SPAN, 0, 0.75)
img = img * (1 - fog_f[..., None]) + FOG * fog_f[..., None]
yy = np.linspace(0, 1, H)[:, None, None]
img += C(0.10, 0.05, 0.025) * np.clip(0.5 - yy, 0, 1)
# grade: cold shadows, a dark vignette
img = img * C(0.92, 0.95, 1.08)
img = np.clip(img, 0, None) ** 0.92
xx = np.linspace(-1, 1, W)[None, :]
yv = np.linspace(-1, 1, H)[:, None]
vig = np.clip(1 - 0.38 * (xx ** 2 * 0.8 + yv ** 2 * 1.1), 0.45, 1)
img *= vig[..., None]
img = np.clip(img, 0, 1)

rgb = (img * 255).round().astype(np.uint8)
Image.fromarray(rgb).save(OUT.replace('.png', '.full.png'))
Image.fromarray(rgb).quantize(96, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).save(OUT, optimize=True)
big = Image.open(OUT).convert('RGB').resize((W * 2, H * 2), Image.NEAREST)
big.save(OUT.replace('.png', '.big.png'))

# ---------------------------------------------------------------- traffic
def road_runs(pts3, min_len=24):
    pts3 = np.asarray(pts3, float)
    d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(pts3, axis=0), axis=1))]
    samples = np.array([np.array([np.interp(L, d, pts3[:, k]) for k in range(3)]) for L in np.arange(0, d[-1], 4)])
    sp, z = project(samples)
    runs, cur = [], []
    for p, zz in zip(sp, z):
        x, y = int(p[0]), int(p[1])
        ok = 0 <= x < W and 0 <= y < H and zz <= depthbuf[y, x] + 20 and fog_f[y, x] < 0.55
        if ok:
            cur.append(p)
        elif cur:
            runs.append(cur)
            cur = []
    if cur:
        runs.append(cur)
    out = []
    for r in runs:
        r = np.array(r)
        L = np.sum(np.linalg.norm(np.diff(r, axis=0), axis=1)) if len(r) > 1 else 0
        if L >= min_len:
            out.append(r)
    return out


def path_d(r):
    r = np.clip(np.round(r * 2).astype(int), 0, [W * 2 - 1, H * 2 - 1])
    keep = [r[0]]
    for p in r[1:]:
        if np.abs(p - keep[-1]).max() >= 6:
            keep.append(p)
    if (keep[-1] != r[-1]).any():
        keep.append(r[-1])
    return 'M' + ' L'.join(f'{x} {y}' for x, y in keep), float(
        np.sum(np.linalg.norm(np.diff(np.array(keep), axis=0), axis=1)))


traffic = []
roads3 = [np.c_[np.asarray(pts, float), np.zeros(len(pts))] for pts, _, _, busy in MAJOR_ROADS if busy]
for road in roads3 + TRAFFIC_ROADS:
    for r in road_runs(road):
        tang = np.gradient(r, axis=0)
        tang /= np.linalg.norm(tang, axis=1, keepdims=True) + 1e-9
        nrm = np.stack([-tang[:, 1], tang[:, 0]], -1)
        for lane, colour in ((0.6, 'head'), (-0.6, 'tail')):
            rr = r + nrm * lane
            if colour == 'tail':
                rr = rr[::-1]
            d, length = path_d(rr)
            traffic.append({'path': d, 'length': round(length), 'lights': colour})

with open(TRAFFIC_OUT, 'w') as fh:
    json.dump(traffic, fh)
with open(LIGHTS_OUT, 'w') as fh:
    json.dump(lights_out, fh)
print(f"{len(lights_out)} twinkling lights, {len(traffic)} traffic lanes", file=sys.stderr)


# ---------------------------------------------------------------- drifting cloud, tiling both ways
def periodic_noise(h, w, sx, sy, seed):
    """Smooth noise that wraps at the edges, stretched along x by sx/sy."""
    r = np.random.default_rng(seed)
    f = np.fft.fft2(r.normal(size=(h, w)))
    ky = np.fft.fftfreq(h)[:, None]
    kx = np.fft.fftfreq(w)[None, :]
    k = np.sqrt(kx ** 2 + ky ** 2) + 1e-6
    out = np.real(np.fft.ifft2(f * np.exp(-((kx * sx) ** 2 + (ky * sy) ** 2)) * k ** -0.8))
    return (out - out.mean()) / out.std()


n = periodic_noise(H, W, 60, 14, 5) * 0.8 + periodic_noise(H, W, 14, 5, 6) * 0.2
dens = np.clip((n - 0.58) / 1.4, 0, 1)
alpha = np.select([dens > 0.5, dens > 0.25, dens > 0.06], [0.66, 0.45, 0.24], 0.0)
tone = np.clip(dens * 1.6, 0, 1)[..., None]
cloud_rgb = C(0.21, 0.17, 0.20) * (1 - tone) + C(0.38, 0.27, 0.22) * tone
cloud = np.dstack([np.clip(cloud_rgb * 255, 0, 255), alpha[..., None] * 255]).round().astype(np.uint8)
Image.fromarray(cloud).save(CLOUD_OUT, optimize=True)
