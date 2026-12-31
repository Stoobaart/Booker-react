"""Great Portland Street's ticket hall, built in 3D like the flat's rooms: laid out after the photo-based picture it
replaced, and dressed after a photo of the real hall from the street side (cream stone pillars banded in oxblood, a
beige terrazzo floor with an oxblood ring, globe lamps). Writes the front pillars' cut-outs and prints the layout numbers.

The real booking hall is round: an oval room with four square pillars standing round its middle, two in front of the
gate line and two behind it either side of the way out, a short level passage to the street door. The room is fitted to what
the game already places on it: the walk area, the front pillars' footprints, the ticket gate sprite's gap, Derek's
height where he stands and the street doorway's hole, which is left see-through (the street shows through it)."""
import sys
import json
import numpy as np
import cv2
from PIL import Image

OUT, CUT_DIR = sys.argv[1], sys.argv[2]
W, H = 1920, 980
F, CX, CY, EYE = 900.0, 960.0, 340.0, 1.6
CEIL = 3.9
WALLS = (3.0, 4.2, 6.25)                # the curved side walls: centre z and radii of the circle they're part of
WALL_END = 5.5                          # where they stop, short of the gate line; past them the hall opens out
RING = (-0.15, 9.17, 5.87)              # the red band on the floor, a circle (fitted to the photo's): centre x, z, radius;
                                        # its near side passes in front of the pillars and runs on under the walls
PILLAR_TURN = np.radians(22)            # the front pillars' outer faces follow the band, as in the photo
RECESS_X, RECESS_BACK = 5.0, 7.45       # the bays either side of the gate line: a ticket machine, and a window
BACK_Z = 8.8                            # the wall behind the gate line
OLD_GATE_Z = F * EYE / (547 - CY)       # where the old picture's gate line stood (floor y 547): the bays are laid out from it
GATE_Z = OLD_GATE_Z / 1.25              # the gates brought forward, just behind Derek
PASS_X0, PASS_X1 = -1.55, 0.55          # the way out, behind the gates
PASS_Z1 = 12.0                          # the street door
DOOR = (852, 236, 984, 460)             # the street doorway's hole (StreetDoorway in the scene's data)
GAP = (884, 988)                        # the ticket gate sprite's gap
assert abs(CY + F * EYE / PASS_Z1 - DOOR[3]) < 1, 'the doorway should stand on the level floor'


def project(x, y, z):
    return CX + x * F / z, CY - (y - EYE) * F / z


def unproject_x(sx, z):
    return (sx - CX) * z / F


def wall_x(z, side):
    wz, wx, wr = WALLS
    return side * wx * np.sqrt(max(0.0, 1 - ((z - wz) / wr) ** 2))


v, u = np.mgrid[0:H, 0:W].astype(np.float32)
dx, dy = (u - CX) / F, -(v - CY) / F
ORIGIN = np.array([0, EYE, 0], np.float32)
C = lambda *rgb: np.array(rgb, np.float32) / 255

img = np.zeros((H, W, 3), np.float32)
zbuf = np.full((H, W), np.float32(1e9))
idbuf = np.zeros((H, W), np.uint8)
nbuf = np.zeros((H, W, 3), np.float32)      # normals, for the corners between faces of one thing
OBJ = {}

# the globe lamps hanging round the ring (centre, radius), which light the hall, and a light over the way out
GLOBES = [((-0.3, 3.15, 4.7), 0.3), ((-2.9, 3.0, 5.2), 0.24), ((2.5, 3.0, 5.2), 0.24),
          ((-2.1, 2.95, 8.0), 0.2), ((1.5, 2.95, 8.0), 0.2), ((-4.3, 3.0, 6.5), 0.18), ((4.0, 3.0, 6.5), 0.18)]
DEAD = 1                                            # this globe's bulb has gone
LIGHTS = [(np.array(c, np.float32), 1.5 * r / 0.3) for i, (c, r) in enumerate(GLOBES) if i != DEAD] + [
    (np.array(p, np.float32), k) for p, k in
    [((-0.3, 1.4, 5.0), 0.9),           # the glow off the pale floor inside the ring
     ((-0.5, 3.2, 10.5), 2.2)]]
TINT = np.array([1.0, 0.84, 0.48], np.float32)      # the old lamps' warm yellow


def light(Pt, Nt):
    tot = 0
    for Lp, k in LIGHTS:
        L = Lp - Pt
        d2 = (L ** 2).sum(-1)
        lam = np.clip((Nt * (L / np.sqrt(d2)[..., None])).sum(-1), 0, 1)
        tot = tot + k * (0.25 + 0.75 * lam) / (1 + d2 * 0.35)
    return tot


_NOISE = {}


def fbm(a, b, seed, freq=1.0):
    """Smooth value noise in surface coordinates (metres)."""
    if seed not in _NOISE:
        _NOISE[seed] = cv2.GaussianBlur(np.random.default_rng(seed).random((256, 256)).astype(np.float32), (0, 0), 1.2)
    g = _NOISE[seed]
    out, amp = np.zeros(a.shape, np.float32), 1.0
    for o in range(4):
        fa, fb = np.mod(a * freq * 2 ** o * 8, 256), np.mod(b * freq * 2 ** o * 8, 256)
        ia, ib = fa.astype(np.int32) % 256, fb.astype(np.int32) % 256
        ta, tb = fa - ia, fb - ib
        ja, jb = (ia + 1) % 256, (ib + 1) % 256
        out += amp * ((g[ib, ia] * (1 - ta) + g[ib, ja] * ta) * (1 - tb) + (g[jb, ia] * (1 - ta) + g[jb, ja] * ta) * tb)
        amp *= 0.5
    return out / 1.875


def oid(name):
    return OBJ.setdefault(name, len(OBJ) + 1)


def put(name, ys, xs, t, Pt, Nt, colour, emissive=False):
    keep = t < zbuf[ys, xs]
    ys, xs, t, Pt, Nt = ys[keep], xs[keep], t[keep], Pt[keep], Nt[keep]
    if not len(ys):
        return
    zbuf[ys, xs] = t
    idbuf[ys, xs] = oid(name)
    nbuf[ys, xs] = Nt
    col = colour(Pt, Nt) if callable(colour) else np.broadcast_to(np.array(colour, np.float32), Pt.shape)
    img[ys, xs] = col if emissive else col * (light(Pt, Nt)[..., None] * TINT + 0.03)


def poly3(name, pts3, colour, emissive=False):
    """A flat polygon in 3D; colour is an RGB or a function of the points (for tiles and grime)."""
    pts3 = np.array(pts3, np.float32)
    n = np.cross(pts3[1] - pts3[0], pts3[2] - pts3[0])
    if np.linalg.norm(n) < 1e-9 or (pts3[:, 2] <= 0.05).any():
        return
    n /= np.linalg.norm(n)
    if np.dot(n, pts3[0] - ORIGIN) > 0:
        n = -n
    pts2 = np.round(np.array([project(*q) for q in pts3])).astype(np.int32)
    x0, y0 = max(pts2[:, 0].min(), 0), max(pts2[:, 1].min(), 0)
    x1, y1 = min(pts2[:, 0].max() + 1, W), min(pts2[:, 1].max() + 1, H)
    if x0 >= x1 or y0 >= y1:
        return
    m = np.zeros((y1 - y0, x1 - x0), np.uint8)
    cv2.fillPoly(m, [pts2 - [x0, y0]], 1)
    ys, xs = np.nonzero(m)
    if not len(ys):
        return
    ys, xs = ys + y0, xs + x0
    r = np.stack([dx[ys, xs], dy[ys, xs], np.ones(len(ys), np.float32)], -1)
    denom = r @ n
    ok = np.abs(denom) > 1e-6
    ys, xs, r, denom = ys[ok], xs[ok], r[ok], denom[ok]
    t = np.dot(n, pts3[0] - ORIGIN) / denom
    Pt = ORIGIN + r * t[:, None]
    put(name, ys, xs, t, Pt, np.broadcast_to(n, Pt.shape).copy(), colour, emissive)


def box(name, x0, x1, z0, z1, y0, y1, colour, top=True):
    c = [(x0, z0), (x1, z0), (x1, z1), (x0, z1)]
    for i in range(4):
        (ax, az), (bx, bz) = c[i], c[(i + 1) % 4]
        poly3(name, [(ax, y0, az), (bx, y0, bz), (bx, y1, bz), (ax, y1, az)], colour)
    if top:
        poly3(name, [(cx, y1, cz) for cx, cz in c], colour)


# ---------------- surfaces: cream glazed tiles gone yellow, brown bands, grime ----------------
CREAM, DADO = C(196, 178, 132), C(170, 144, 84)
OXBLOOD, OX_DARK = C(124, 46, 34), C(84, 30, 24)
BROWN, BROWN_DARK = C(92, 50, 32), C(48, 28, 20)


def tiles(a, b, sa, sb, base, grout, wear=0.08, seed=1):
    ia, ib = np.floor(a / sa), np.floor(b / sb)
    h = np.sin(ia * 12.9898 + ib * 78.233 + seed) * 43758.5453
    col = base * (1 - wear + wear * 2 * (h - np.floor(h)))[..., None]
    line = (np.abs(a / sa - np.round(a / sa)) * sa < 0.006) | (np.abs(b / sb - np.round(b / sb)) * sb < 0.006)
    return np.where(line[..., None], grout, col)


def stone(a, y, base, seed=1):
    """Big smooth blocks, faintly veined."""
    col = tiles(a, y, 0.5, 0.42, base, base * 0.86, 0.05, seed)
    return col * (0.94 + 0.12 * fbm(a * 3, y * 3, seed + 40))[..., None]


def grime(col, a, y, seed, amount=0.3):
    """Dirt worked up from the floor and down from the ceiling, in blotches."""
    g = fbm(a, y, seed, 0.6)
    dirt = np.clip(g * 1.5 - 0.6 + np.clip(0.5 - y, 0, 1) * 0.6 + np.clip(y - 3.0, 0, 1) * 0.4, 0, 1)
    return col * (1 - amount * dirt[..., None])


MISSING = []            # points on walls and pillars whose tile has fallen off, leaving the cement behind


def chipped(col, Pt, along, a, y):
    for p in MISSING:
        p = np.array(p, np.float32)
        ap = along(p[None])[0]
        fa, fy = np.mod(a / 0.5, 1), np.mod(y / 0.42, 1)
        block = ((np.floor(a / 0.5) == np.floor(ap / 0.5)) & (np.floor(y / 0.42) == np.floor(p[1] / 0.42))
                 & (((Pt - p) ** 2).sum(-1) < 0.06))
        # broken away from the middle of the tile, leaving jagged bits round its edges
        rim = np.maximum(np.abs(fa - 0.5), np.abs(fy - 0.5)) * 2 + (fbm(a * 3, y * 3, 67) - 0.5) * 0.9
        gone = block & (rim < 0.8)
        cement = C(118, 114, 106) * (0.8 + 0.3 * fbm(a * 6, y * 6, 61))[..., None]
        lip = block & (rim >= 0.66) & (rim < 0.8) & (fy > 0.5)          # the broken edge above throws a shadow
        col = np.where(gone[..., None], cement, col)
        col = np.where(lip[..., None], cement * 0.55, col)
    return col


def banded(along, foot=0.7, bands=((1.12, 1.27), (2.0, 2.15))):
    """The pillars: cream stone above an oxblood foot, with oxblood bands and an oxblood capital up top."""
    def colour(Pt, Nt):
        a, y = along(Pt), Pt[..., 1]
        col = stone(a, y, CREAM)
        red = (y < foot) | (y > CEIL - 0.4)
        for lo, hi in bands:
            red |= (y > lo) & (y < hi)
        col = np.where(red[..., None], stone(a, y, OXBLOOD, 3), col)
        return chipped(grime(col, a, y, 13, 0.2), Pt, along, a, y)
    return colour


def walled(along):
    """The walls: a yellowed dado under cream, an oxblood skirting and an oxblood frieze up high."""
    def colour(Pt, Nt):
        a, y = along(Pt), Pt[..., 1]
        col = np.where((y < 1.15)[..., None], stone(a, y, DADO, 5), stone(a, y, CREAM, 7))
        red = (y < 0.15) | ((y > 1.15) & (y < 1.22)) | ((y > 2.75) & (y < 2.95))
        col = np.where(red[..., None], stone(a, y, OXBLOOD, 9), col)
        return chipped(grime(col, a, y, 13, 0.3), Pt, along, a, y)
    return colour


def floor_colour(Pt, Nt):
    """Beige terrazzo; the ring an oxblood stripe between brown lines, with outlined panels outside it."""
    x, zz = Pt[..., 0], Pt[..., 2]
    cx_, cz_, r_ = RING
    d = np.hypot(x - cx_, zz - cz_) - r_
    ang = np.arctan2(x - cx_, cz_ - zz) * r_                # metres round the ring
    speck = fbm(x * 9, zz * 9, 51) * 0.18 + 0.91
    col = C(176, 156, 108) * speck[..., None]
    col = np.where((np.abs(d) < 0.07)[..., None], OXBLOOD * speck[..., None], col)
    col = np.where(((np.abs(d) > 0.13) & (np.abs(d) < 0.16))[..., None], BROWN, col)
    # panels outside: rectangles a metre deep, outlined in brown with an oxblood line inside
    pd, pa = d - 0.35, np.mod(ang, 1.4)
    inside = (pd > 0) & (pd < 0.9)
    edge_dist = np.minimum(np.minimum(pd, 0.9 - pd), np.minimum(pa, 1.4 - pa))
    col = np.where((inside & (edge_dist < 0.05))[..., None], BROWN, col)
    col = np.where((inside & (edge_dist > 0.1) & (edge_dist < 0.13))[..., None], OXBLOOD, col)
    col = np.where((inside & (edge_dist >= 0.13))[..., None], C(150, 128, 86) * speck[..., None], col)
    return grime(col, x * 2, zz * 0.5, 17, 0.2)


ceiling_colour = lambda Pt, Nt: CREAM * (0.85 + 0.2 * fbm(Pt[..., 0], Pt[..., 2], 19, 0.5))[..., None]

poly3('floor', [(-RECESS_X, 0, 1.5), (RECESS_X, 0, 1.5), (RECESS_X, 0, BACK_Z), (-RECESS_X, 0, BACK_Z)], floor_colour)
poly3('ceiling', [(-RECESS_X, CEIL, 1.5), (RECESS_X, CEIL, 1.5), (RECESS_X, CEIL, BACK_Z), (-RECESS_X, CEIL, BACK_Z)], ceiling_colour)

# the curved side walls, in strips, from past the screen's edges back to where they stop short of the gates
wall_paint = walled(lambda P: P[..., 2] * 1.05)
MISSING.append((wall_x(4.6, -1), 0.65, 4.6))
zs = np.linspace(1.5, WALL_END, 40)
for side in (-1, 1):
    for z0, z1 in zip(zs[:-1], zs[1:]):
        x0, x1 = wall_x(z0, side), wall_x(z1, side)
        poly3('wall', [(x0, 0, z0), (x1, 0, z1), (x1, CEIL, z1), (x0, CEIL, z0)], wall_paint)
    # beyond its end, the bay: its side wall and back wall, darker
    poly3('wall', [(side * RECESS_X, 0, WALL_END), (side * RECESS_X, 0, RECESS_BACK), (side * RECESS_X, CEIL, RECESS_BACK), (side * RECESS_X, CEIL, WALL_END)], wall_paint)
BAY_EDGE = (-2.6, 2.4)                  # where the bays' back walls step back to the wall behind the gates
along_x = walled(lambda P: P[..., 0])
for x0, x1 in ((-RECESS_X, BAY_EDGE[0]), (BAY_EDGE[1], RECESS_X)):
    poly3('wall', [(x0, 0, RECESS_BACK), (x1, 0, RECESS_BACK), (x1, CEIL, RECESS_BACK), (x0, CEIL, RECESS_BACK)], along_x)
for bx in BAY_EDGE:
    poly3('wall', [(bx, 0, RECESS_BACK), (bx, 0, BACK_Z), (bx, CEIL, BACK_Z), (bx, CEIL, RECESS_BACK)], walled(lambda P: P[..., 2]))
for x0, x1 in ((BAY_EDGE[0], PASS_X0), (PASS_X1, BAY_EDGE[1])):
    poly3('wall', [(x0, 0, BACK_Z), (x1, 0, BACK_Z), (x1, CEIL, BACK_Z), (x0, CEIL, BACK_Z)], along_x)

# the way out: a level passage to the street door, a lit ceiling and the name boards over its mouth
PASS_Z0 = BACK_Z
PASS_TOP = 3.3
pass_floor = lambda Pt, Nt: grime(tiles(Pt[..., 0], Pt[..., 2], 0.3, 0.3, C(170, 150, 104), C(130, 112, 76), 0.05, 23), Pt[..., 0], Pt[..., 2], 29)
poly3('passage', [(PASS_X0, 0, PASS_Z0), (PASS_X1, 0, PASS_Z0), (PASS_X1, 0, PASS_Z1), (PASS_X0, 0, PASS_Z1)], pass_floor)
for sx in (PASS_X0, PASS_X1):
    poly3('passage', [(sx, 0, PASS_Z0), (sx, 0, PASS_Z1), (sx, PASS_TOP, PASS_Z1), (sx, PASS_TOP, PASS_Z0)], walled(lambda P: P[..., 2]))
poly3('passage', [(PASS_X0, PASS_TOP, PASS_Z0), (PASS_X1, PASS_TOP, PASS_Z0), (PASS_X1, PASS_TOP, PASS_Z1), (PASS_X0, PASS_TOP, PASS_Z1)], CREAM * 0.8)
poly3('passage', [(PASS_X0, 0, PASS_Z1), (PASS_X1, 0, PASS_Z1), (PASS_X1, PASS_TOP, PASS_Z1), (PASS_X0, PASS_TOP, PASS_Z1)], C(150, 132, 96))
door_xy = lambda sx, sy: (unproject_x(sx, PASS_Z1 - 0.01), EYE + (CY - sy) * (PASS_Z1 - 0.01) / F, PASS_Z1 - 0.01)
poly3('door', [door_xy(DOOR[0], DOOR[3]), door_xy(DOOR[2], DOOR[3]), door_xy(DOOR[2], DOOR[1]), door_xy(DOOR[0], DOOR[1])], C(20, 24, 40))
# the wall over the passage's mouth, with the station's name boards either side
poly3('wall', [(PASS_X0, PASS_TOP, PASS_Z0), (PASS_X1, PASS_TOP, PASS_Z0), (PASS_X1, CEIL, PASS_Z0), (PASS_X0, CEIL, PASS_Z0)], CREAM)
for bx0, bx1 in ((PASS_X0 + 0.08, PASS_X0 + 0.55), (PASS_X1 - 0.55, PASS_X1 - 0.08)):
    poly3('boards', [(bx0, PASS_TOP + 0.08, PASS_Z0 - 0.01), (bx1, PASS_TOP + 0.08, PASS_Z0 - 0.01),
                     (bx1, PASS_TOP + 0.34, PASS_Z0 - 0.01), (bx0, PASS_TOP + 0.34, PASS_Z0 - 0.01)], C(220, 130, 56), emissive=True)

# ---------------- the gate line: tall cabinets, black paddles on the gates either side ----------------
gx0, gx1 = unproject_x(GAP[0], OLD_GATE_Z), unproject_x(GAP[1], OLD_GATE_Z)
CAB_W, CAB_D = 0.4, 1.25
CAB_H = 1.3                             # as in the old picture: the paddles stand well above the cabinets
STEEL, STEEL_DARK, SILVER = C(124, 136, 152), C(50, 54, 62), C(170, 184, 200)      # cool, so they stay grey under the yellow lamps
PADDLE_LO, PADDLE_HI, PADDLE_Z = 0.3, 1.65, GATE_Z + 0.15     # as in the old picture: from near the floor to well over the cabinets, set back
PADDLE = C(52, 54, 62)
steel = lambda P, N: grime(np.broadcast_to(STEEL, P.shape).copy(), P[..., 0] * 3 + P[..., 2], P[..., 1], 31)


def cabinet(name, x0):
    """A slim metal cabinet: a dark kick plate, a silver reader on its front with a screen, a card slot, and a green
    arrow on a post at the back."""
    x1 = x0 + CAB_W
    z0, z1 = GATE_Z - CAB_D / 2, GATE_Z + CAB_D / 2
    box(name, x0, x1, z0, z1, 0.12, CAB_H, steel)
    box(name, x0 + 0.03, x1 - 0.03, z0 + 0.04, z1 - 0.04, 0, 0.12, STEEL_DARK)                        # kick plate
    poly3(name, [(x0, CAB_H, z0 + 0.3), (x1, CAB_H, z0 + 0.3), (x1, CAB_H, z1), (x0, CAB_H, z1)], SILVER)   # the lid
    # the reader, its face leaning back
    hy = CAB_H + 0.18
    for xa in (x0, x1):
        poly3(name, [(xa, CAB_H, z0), (xa, CAB_H, z0 + 0.32), (xa, hy, z0 + 0.32), (xa, hy, z0 + 0.1)], SILVER * 0.85)
    poly3(name, [(x0, CAB_H, z0), (x1, CAB_H, z0), (x1, hy, z0 + 0.1), (x0, hy, z0 + 0.1)], SILVER)
    poly3(name, [(x0, hy, z0 + 0.1), (x1, hy, z0 + 0.1), (x1, hy, z0 + 0.32), (x0, hy, z0 + 0.32)], SILVER)
    poly3(name, [(x0 + 0.07, CAB_H + 0.03, z0 + 0.012), (x1 - 0.07, CAB_H + 0.03, z0 + 0.012),
                 (x1 - 0.07, hy - 0.03, z0 + 0.088), (x0 + 0.07, hy - 0.03, z0 + 0.088)], C(30, 34, 40))      # its screen
    box(name, x0 + 0.06, x0 + 0.15, z0 - 0.006, z0, CAB_H - 0.2, CAB_H - 0.1, C(200, 180, 120))       # a label
    box(name, x0 + 0.2, x1 - 0.08, z0 - 0.006, z0, CAB_H - 0.18, CAB_H - 0.13, STEEL_DARK)          # the card slot
    # the green arrow at the back
    box(name, x0 + 0.15, x1 - 0.15, z1 - 0.2, z1 - 0.12, CAB_H, CAB_H + 0.3, STEEL_DARK)
    box(name, x0 + 0.1, x1 - 0.1, z1 - 0.22, z1 - 0.1, CAB_H + 0.3, CAB_H + 0.5, STEEL_DARK)
    poly3(name, [(x0 + 0.13, CAB_H + 0.33, z1 - 0.223), (x1 - 0.13, CAB_H + 0.33, z1 - 0.223),
                 (x1 - 0.13, CAB_H + 0.47, z1 - 0.223), (x0 + 0.13, CAB_H + 0.47, z1 - 0.223)], C(70, 190, 80), emissive=True)
    return x1


def paddle_outline(length):
    """A paddle's edge in its own plane (out from the hinge, up): a tall slab with its top corners well rounded."""
    pts = []
    for cs, ct, rad, a0 in ((length - 0.05, PADDLE_LO + 0.05, 0.05, -90), (length - 0.16, PADDLE_HI - 0.16, 0.16, 0),
                            (0.1, PADDLE_HI - 0.1, 0.1, 90), (0.0, PADDLE_LO, 0.0, 180)):
        for a in np.radians(np.linspace(a0, a0 + 90, 7)):
            pts.append((cs + rad * np.cos(a), ct + rad * np.sin(a)))
    return pts


def paddle(name, hinge_x, side, angle, length):
    """One paddle, hinged on a cabinet and reaching across the gap (side +1 to the right), swung back angle degrees."""
    c, s_ = np.cos(np.radians(angle)), np.sin(np.radians(angle))
    world = lambda a, t, off: (hinge_x + side * a * c - s_ * off * side, t, PADDLE_Z + a * s_ + c * off)
    out = paddle_outline(length)
    sheen = lambda P, N: PADDLE * (0.85 + 0.35 * np.clip((P[..., 1] - PADDLE_HI + 0.25) * 4, 0, 1))[..., None]
    for off in (-0.015, 0.015):
        poly3(name, [world(a, t, off) for a, t in out], sheen)
    for (a0, t0), (a1, t1) in zip(out, out[1:] + out[:1]):
        poly3(name, [world(a0, t0, -0.015), world(a1, t1, -0.015), world(a1, t1, 0.015), world(a0, t0, 0.015)], PADDLE * 1.2)


def paddles(name, x0, x1, angle=0):
    half = (x1 - x0) / 2 - 0.015
    paddle(name, x0, 1, angle, half)
    paddle(name, x1, -1, angle, half)


w_gap = gx1 - gx0
cabinet('gates', gx0 - CAB_W)
cabinet('gates', gx1)
lx, rxx = gx0 - CAB_W, gx1 + CAB_W
for _ in range(1):
    paddles('gates', lx - w_gap, lx)
    lx -= w_gap + CAB_W
    cabinet('gates', lx)
    paddles('gates', rxx, rxx + w_gap)
    rxx = cabinet('gates', rxx + w_gap)
# ---------------- in the bays: a ticket machine facing us on the left, a window over one on the right ----------------
MACHINES = ((-4.46, -3.73), (3.2, 3.96))      # the old picture's, x 375-470 and 1380-1480 where they stand
M_FRONT = OLD_GATE_Z - 0.01
for x0, x1 in MACHINES:
    box('machines', x0, x1, M_FRONT, M_FRONT + 0.45, 0, 1.75, STEEL * 0.8)
    poly3('machines', [(x0 + 0.12, 1.15, M_FRONT - 0.002), (x1 - 0.12, 1.15, M_FRONT - 0.002),
                       (x1 - 0.12, 1.5, M_FRONT - 0.002), (x0 + 0.12, 1.5, M_FRONT - 0.002)], C(90, 160, 150), emissive=True)
    box('machines', x0 + 0.15, x1 - 0.15, M_FRONT - 0.12, M_FRONT, 0.85, 0.95, STEEL_DARK)
# the railing from the gate line to the ends of the round walls
for x0, x1 in ((wall_x(WALL_END, -1), lx), (rxx, wall_x(WALL_END, 1))):
    box('gates', x0, x1, GATE_Z - 0.03, GATE_Z + 0.03, 1.0, 1.05, STEEL)
    for px in np.linspace(x0, x1, max(2, int((x1 - x0) / 0.9) + 1)):
        box('gates', px - 0.03, px + 0.03, GATE_Z - 0.03, GATE_Z + 0.03, 0, 1.05, STEEL_DARK)
# lit timetable boards over the left machine; a window, daylight through dirty glass, over the right one
for i, (y0, y1) in enumerate(((2.0, 2.4), (2.5, 2.9), (3.0, 3.35))):
    poly3('boards', [(-4.9, y0, RECESS_BACK - 0.01), (-3.6, y0, RECESS_BACK - 0.01), (-3.6, y1, RECESS_BACK - 0.01), (-4.9, y1, RECESS_BACK - 0.01)],
          C(150, 160, 170) if i != 1 else C(180, 150, 90), emissive=True)
WIN = (3.25, 4.55, 1.8, 3.45)
poly3('window', [(WIN[0], WIN[2], RECESS_BACK - 0.01), (WIN[1], WIN[2], RECESS_BACK - 0.01), (WIN[1], WIN[3], RECESS_BACK - 0.01), (WIN[0], WIN[3], RECESS_BACK - 0.01)],
      lambda P, N: np.where(((np.mod(P[..., 0] - WIN[0], 0.43) < 0.05) | (np.mod(P[..., 1] - WIN[2], 0.55) < 0.05))[..., None],
                            C(26, 26, 30), C(104, 112, 112) * (0.6 + 0.5 * fbm(P[..., 0], P[..., 1], 37, 2))[..., None]), emissive=True)

# ---------------- litter: what the cleaners missed ----------------
def litter(cx, cz, w, d, ang, colour, y=0.004):
    """A flat thing on the floor, w by d metres, turned ang degrees; colour can use its own (u, v) from -0.5 to 0.5."""
    c, s_ = np.cos(np.radians(ang)), np.sin(np.radians(ang))
    local = lambda P: (((P[..., 0] - cx) * c + (P[..., 2] - cz) * s_) / w, (-(P[..., 0] - cx) * s_ + (P[..., 2] - cz) * c) / d)
    pts = [(cx + a * w / 2 * c - b * d / 2 * s_, y, cz + a * w / 2 * s_ + b * d / 2 * c) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    poly3('litter', pts, (lambda P, N: colour(*local(P))) if callable(colour) else colour)


def newspaper(u, v_):
    paper = C(190, 186, 168) * (0.85 + 0.15 * np.cos(u * 9))[..., None]                 # creased
    cols = (np.mod(u * 5, 1) < 0.8) & (np.mod(v_ * 22, 1) < 0.45) & (v_ > -0.3)
    paper = np.where(cols[..., None], paper * 0.72, paper)
    return np.where((v_ < -0.32)[..., None], C(40, 40, 46), paper)                     # the masthead


crisps = lambda u, v_: np.where((np.abs(v_) < 0.15)[..., None], C(220, 180, 50), C(170, 40, 36))
for args in [(-1.9, 3.0, 0.5, 0.36, 20, newspaper), (-0.45, 9.7, 0.4, 0.3, -50, newspaper),
             (1.25, 2.75, 0.14, 0.2, -35, crisps), (-2.6, 5.2, 0.14, 0.2, 60, crisps),
             (0.9, 4.45, 0.085, 0.055, 15, C(220, 150, 60)),                               # a used ticket
             (-1.0, 2.6, 0.2, 0.14, 70, C(200, 200, 196))]:                                # a receipt
    litter(*args)
for cx, cz, ang in ((0.3, 3.2, 10), (0.45, 3.05, 80), (-0.7, 4.7, 40), (1.9, 4.9, -20), (-2.2, 2.7, 60)):
    litter(cx, cz, 0.06, 0.018, ang, lambda u, v_: np.where((u > 0.2)[..., None], C(200, 120, 50), C(220, 216, 206)), 0.006)   # fag ends
for cx, cz, r_ in ((0.6, 2.9, 0.05), (-1.4, 3.6, 0.04), (1.6, 3.4, 0.05), (-0.2, 5.0, 0.04), (2.2, 2.5, 0.05)):
    litter(cx, cz, r_, r_, 0, lambda u, v_: np.where((u * u + v_ * v_ < 0.25)[..., None], C(70, 64, 54), C(150, 134, 96)), 0.002)    # old gum
# a can on its side and a coffee cup, rolled against the walls
box('litter', 2.55, 2.67, 3.3, 3.37, 0.0, 0.066, lambda P, N: np.where((np.mod(P[..., 0] * 40, 1) < 0.3)[..., None], C(180, 180, 186), C(176, 30, 30)))
box('litter', -3.25, -3.17, 4.5, 4.62, 0.0, 0.08, C(214, 210, 200))

def pillar_corners(fp):
    """A square pillar on the band, turned to follow it, filling its footprint (the scene's obstacle) front to back."""
    z_near, z_far = F * EYE / (fp['bottom'] - CY), F * EYE / (fp['top'] - CY)
    zc = (z_near + z_far) / 2
    xc = unproject_x((fp['left'] + fp['right']) / 2, zc)
    th = (PILLAR_TURN if xc > 0 else -PILLAR_TURN) % (np.pi / 2)
    half = (z_far - z_near) / 2 / (abs(np.cos(th)) + abs(np.sin(th)))
    c, s_ = np.cos(th), np.sin(th)
    return [(xc + half * (c * a - s_ * b), zc + half * (s_ * a + c * b)) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))]


def prism(name, corners, y0, y1, colour):
    for i in range(len(corners)):
        (ax, az), (bx, bz) = corners[i], corners[(i + 1) % len(corners)]
        poly3(name, [(ax, y0, az), (bx, y0, bz), (bx, y1, bz), (ax, y1, az)], colour)


FRONT = {
    'left-pillar': {'left': 488, 'right': 692, 'top': 680, 'bottom': 756},
    'right-pillar': {'left': 1164, 'right': 1370, 'top': 685, 'bottom': 762},
}
def column(name, corners):
    """A pillar with its flared oxblood capital."""
    prism(name, corners, 0, CEIL, pillar_paint)
    mx, mz = np.mean(corners, 0)
    flare = [(mx + (x - mx) * 1.18, mz + (zz - mz) * 1.18) for x, zz in corners]
    prism(name, flare, CEIL - 0.28, CEIL, lambda P, N: stone(P[..., 0] + P[..., 2], P[..., 1], OXBLOOD, 3))
    prism(name, [(mx + (x - mx) * 1.09, mz + (zz - mz) * 1.09) for x, zz in corners], CEIL - 0.4, CEIL - 0.28,
          lambda P, N: stone(P[..., 0] + P[..., 2], P[..., 1], OX_DARK, 3))


def square(xc, zc, half, th):
    c, s_ = np.cos(th), np.sin(th)
    return [(xc + half * (c * a - s_ * b), zc + half * (s_ * a + c * b)) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))]


pillar_paint = banded(lambda P: P[..., 0] + P[..., 2])
for (name, fp), (along_face, y) in zip(FRONT.items(), ((0.3, 2.5), (0.3, 1.5))):
    corners = pillar_corners(fp)
    faces = [(corners[i], corners[(i + 1) % 4]) for i in range(4)]
    (ax, az), (bx, bz) = min(faces, key=lambda f: abs(f[0][0] + f[1][0]) + (f[0][1] + f[1][1]) * 0.2)
    MISSING.append((ax + (bx - ax) * along_face, y, az + (bz - az) * along_face))
for name, fp in FRONT.items():
    column(name, pillar_corners(fp))
# behind the gates, framing the way out (the doorway shows between them), turned to the ring like the front ones
for xc, turn in ((-1.2, PILLAR_TURN), (0.7, -PILLAR_TURN)):
    column('back-pillars', square(xc, OLD_GATE_Z + 1.2, 0.27, turn))

# the globe lamps, each on a rod from the ceiling
def globe(c, r, lit=True):
    cx_, cy_, cz_ = c
    box('rods', cx_ - 0.015, cx_ + 0.015, cz_ - 0.015, cz_ + 0.015, cy_ + r * 0.9, CEIL, BROWN_DARK)
    box('rods', cx_ - 0.07, cx_ + 0.07, cz_ - 0.07, cz_ + 0.07, cy_ + r * 0.85, cy_ + r * 1.05, OX_DARK)
    sx, sy = project(cx_, cy_, cz_)
    rr = r * F / cz_ + 2
    x0, x1 = int(max(sx - rr, 0)), int(min(sx + rr, W))
    y0, y1 = int(max(sy - rr, 0)), int(min(sy + rr, H))
    if x0 >= x1 or y0 >= y1:
        return
    yy, xx = np.mgrid[y0:y1, x0:x1]
    ys, xs = yy.ravel(), xx.ravel()
    rd = np.stack([dx[ys, xs], dy[ys, xs], np.ones(len(ys), np.float32)], -1)
    oc = ORIGIN - np.array(c, np.float32)
    a_, b_ = (rd ** 2).sum(-1), 2 * (rd @ oc)
    disc = b_ ** 2 - 4 * a_ * (oc @ oc - r * r)
    hit = disc > 0
    ys, xs, rd, a_, b_, disc = ys[hit], xs[hit], rd[hit], a_[hit], b_[hit], disc[hit]
    t = (-b_ - np.sqrt(disc)) / (2 * a_)
    Pt = ORIGIN + rd * t[:, None]
    Nt = (Pt - np.array(c, np.float32)) / r
    glow = lambda P, N: (np.array([3.2, 3.0, 2.4], np.float32) * (0.75 + 0.35 * np.clip(-N[..., 2], 0, 1))[..., None]
                         * (0.85 + 0.15 * np.clip(-N[..., 1] * 0.5 + 0.5, 0, 1))[..., None])
    if lit:
        put('globes', ys, xs, t, Pt, Nt, glow, emissive=True)
    else:             # dull glass, lit only by the others
        put('globes', ys, xs, t, Pt, Nt, lambda P, N: C(150, 146, 132) * (0.8 + 0.2 * np.clip(-N[..., 1], 0, 1))[..., None])


for i, (c, r) in enumerate(GLOBES):
    globe(c, r, i != DEAD)

# the middle gate's paddles, swinging open in six frames: each drawn into the finished room, so they're lit and hidden
# like everything else, and kept as the ticket gate sprite (TicketGate) rather than painted in
GATE_FRAMES = []
room = img, zbuf, idbuf, nbuf
for angle in np.linspace(0, 90, 6):
    img, zbuf, idbuf, nbuf = (a.copy() for a in room)
    paddles('gate-anim', gx0, gx1, angle)
    GATE_FRAMES.append((img.copy(), idbuf == OBJ['gate-anim']))
img, zbuf, idbuf, nbuf = room

# ---------------- finish: light pools, shadows, edges, vignette ----------------
for i, ((gx_, gy_, gz_), r) in enumerate(GLOBES):       # each lit globe's halo
    if i == DEAD:
        continue
    sx, sy = project(gx_, gy_, gz_)
    rr = r * F / gz_
    img += (np.exp(-(((u - sx) ** 2 + (v - sy) ** 2) / (rr * 2.2) ** 2)) * 0.35)[..., None] * TINT
gx, gy = project(-0.5, PASS_TOP + 0.1, PASS_Z0 + 0.3)
img += (np.exp(-(((u - gx) / 150) ** 2 + ((v - gy) / 120) ** 2)) * 0.5)[..., None] * TINT
sh = np.zeros((H, W), np.float32)
for fp in FRONT.values():
    corners = pillar_corners(fp)
    mx, mz = np.mean(corners, 0)
    cv2.fillPoly(sh, [np.array([project(mx + (x - mx) * 1.5, 0, mz + (zz - mz) * 1.5) for x, zz in corners], np.int32)], 1)
cv2.fillPoly(sh, [np.array([project(x, 0, zz) for x, zz in [(-5, GATE_Z - 0.8), (5, GATE_Z - 0.8), (5, GATE_Z + 0.8), (-5, GATE_Z + 0.8)]], np.int32)], 0.7)
sh = cv2.GaussianBlur(sh, (0, 0), 10) * (idbuf == OBJ['floor'])
img *= (1 - 0.5 * sh)[..., None]
ids = idbuf.astype(np.int32)
edge = np.zeros((H, W), bool)
edge[:, 1:] |= ids[:, 1:] != ids[:, :-1]
edge[1:, :] |= ids[1:, :] != ids[:-1, :]
edge[:, 1:] |= (nbuf[:, 1:] * nbuf[:, :-1]).sum(-1) < 0.9
edge = cv2.dilate(edge.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0
img = np.where(edge[..., None], img * 0.6, img)
vig = np.clip(1 - (np.hypot((u - CX) / 1250, (v - 400) / 820)) ** 2.0, 0.3, 1)
img *= vig[..., None]
img = 1 - np.exp(-np.clip(img, 0, None) * 1.25)
full = (np.clip(img, 0, 1)[..., ::-1] * 255).astype(np.uint8)
cv2.imwrite(OUT + '.full.png', full)

# ---------------- pixelate like the flat's rooms ----------------
LW, LH = W // 4, H // 4
sharp = cv2.addWeighted(full, 1.5, cv2.GaussianBlur(full, (0, 0), 2), -0.5, 0)
low = cv2.resize(sharp, (LW, LH), interpolation=cv2.INTER_AREA)
cv2.setRNGSeed(3)
_, labels, centres = cv2.kmeans(low.reshape(-1, 3).astype(np.float32), 48, None,
                                (cv2.TERM_CRITERIA_EPS + cv2.TERM_CRITERIA_MAX_ITER, 30, 0.5), 4, cv2.KMEANS_PP_CENTERS)
low = centres.astype(np.uint8)[labels.ravel()].reshape(low.shape)

# ---------------- signs: drawn in pixels, then laid on the wall in its perspective (painted signs stay English) ----------------
GLYPHS = {
    'T': ["11111", "00100", "00100", "00100", "00100", "00100", "00100"],
    'R': ["11110", "10001", "10001", "11110", "10100", "10010", "10001"],
    'A': ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
    'I': ["111", "010", "010", "010", "010", "010", "111"],
    'N': ["10001", "11001", "10101", "10011", "10001", "10001", "10001"],
    'S': ["01111", "10000", "10000", "01110", "00001", "00001", "11110"],
    'W': ["1000001", "1000001", "1000001", "1001001", "1010101", "1100011", "1000001"],
    'Y': ["10001", "10001", "01010", "00100", "00100", "00100", "00100"],
    'O': ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
    'U': ["10001", "10001", "10001", "10001", "10001", "10001", "01110"],
    ' ': ["000", "000", "000", "000", "000", "000", "000"],
}
BGR = lambda r, g, b: (b, g, r)


def text(img_, x, y, s, colour, scale=1):
    for ch in s:
        g = GLYPHS[ch]
        for gy_, row in enumerate(g):
            for gx_, bit in enumerate(row):
                if bit == '1':
                    img_[y + gy_ * scale:y + (gy_ + 1) * scale, x + gx_ * scale:x + (gx_ + 1) * scale] = colour
        x += (len(g[0]) + 1) * scale


def text_width(s, scale=1):
    return (sum(len(GLYPHS[ch][0]) + 1 for ch in s) - 1) * scale


def trains_sign():
    """The roundel over TRAINS in a dark frame, drawn flat at twice the size it's laid on the wall at."""
    sw, sh_ = 96, 72
    s = np.zeros((sh_, sw, 3), np.uint8)
    s[:] = BGR(36, 26, 20)
    s[3:-3, 3:-3] = BGR(186, 178, 158)
    yy, xx = np.mgrid[0:sh_, 0:sw]
    d = np.hypot(xx - sw / 2, yy - 24)
    s[(d <= 15) & (d > 9)] = BGR(150, 34, 30)
    s[(np.abs(yy - 24) <= 3) & (np.abs(xx - sw / 2) <= 22)] = BGR(26, 40, 120)
    text(s, sw // 2 - text_width('TRAINS', 2) // 2, 46, 'TRAINS', BGR(24, 22, 26), 2)
    return s


def on_wall(img_, sign_img, side, z0, z1, y0, y1):
    """Lays a sign flat on the round wall, from depth z0 to z1 and height y0 to y1, reading left to right."""
    near, far = (z0, z1)
    pts = lambda zz, yy: [c / 4 for c in project(wall_x(zz, side) - side * 0.02, yy, zz)]
    if side < 0:      # the left wall: the sign's left edge is nearest
        dst = [pts(near, y1), pts(far, y1), pts(far, y0), pts(near, y0)]
    else:             # the right wall: its left edge is furthest
        dst = [pts(far, y1), pts(near, y1), pts(near, y0), pts(far, y0)]
    h_, w_ = sign_img.shape[:2]
    M = cv2.getPerspectiveTransform(np.array([[0, 0], [w_, 0], [w_, h_], [0, h_]], np.float32), np.array(dst, np.float32))
    warped = cv2.warpPerspective(sign_img, M, (LW, LH), flags=cv2.INTER_NEAREST)
    mask = cv2.warpPerspective(np.full((h_, w_), 255, np.uint8), M, (LW, LH), flags=cv2.INTER_NEAREST) > 0
    img_[mask] = warped[mask]


# TRAINS on the round wall each side, towards the stairs down to the platforms
sign = trains_sign()
on_wall(low, sign, -1, 3.95, 4.9, 1.55, 2.6)
on_wall(low, sign, 1, 3.95, 4.9, 1.55, 2.6)
# WAY OUT over the passage, above the doorway's hole
ww = text_width('WAY OUT') + 6
wx0 = int(project((PASS_X0 + PASS_X1) / 2, 0, PASS_Z0)[0] // 4) - ww // 2
wy0 = int(project(0, CEIL - 0.1, PASS_Z0)[1] // 4) + 1
assert (wy0 + 11) * 4 <= DOOR[1], 'the WAY OUT sign would run into the doorway'
low[wy0:wy0 + 11, wx0:wx0 + ww] = BGR(214, 166, 30)
text(low, wx0 + 3, wy0 + 2, 'WAY OUT', BGR(20, 20, 24))

big = cv2.resize(low, (W, H), interpolation=cv2.INTER_NEAREST)
cv2.imwrite(OUT + '.big.png', big)

# ---------------- the street doorway: see-through ----------------
# only where the door shows: the gates in front of it stay
door = cv2.resize((idbuf == OBJ['door']).astype(np.float32), (W // 4, H // 4), interpolation=cv2.INTER_AREA) > 0.5
alpha = np.where(cv2.resize(door.astype(np.uint8), (W, H), interpolation=cv2.INTER_NEAREST) > 0, 0, 255).astype(np.uint8)
half = cv2.resize(np.dstack([big, alpha]), (W // 2, H // 2), interpolation=cv2.INTER_NEAREST)
Image.fromarray(half[..., [2, 1, 0, 3]]).save(OUT, optimize=True)

# ---------------- the ticket gate's frames: graded and pixelated like the room, in its colours ----------------
lows = []
for fimg, fmask in GATE_FRAMES:
    rim = cv2.dilate(fmask.astype(np.uint8), np.ones((3, 3), np.uint8)) - cv2.erode(fmask.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0
    f = np.where(rim[..., None], fimg * 0.6, fimg) * vig[..., None]
    f = (np.clip(1 - np.exp(-np.clip(f, 0, None) * 1.25), 0, 1)[..., ::-1] * 255) * fmask[..., None]
    area = cv2.resize(fmask.astype(np.float32), (LW, LH), interpolation=cv2.INTER_AREA)
    col = cv2.resize(f.astype(np.float32), (LW, LH), interpolation=cv2.INTER_AREA) / np.maximum(area, 1e-6)[..., None]
    near = np.argmin(((col[..., None, :] - centres[None, None]) ** 2).sum(-1), -1)
    lows.append((centres[near].astype(np.uint8), area > 0.5))
ys, xs = np.nonzero(np.any([m for _, m in lows], 0))
gy0, gy1, gx0_, gx1_ = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
sheet = np.zeros(((gy1 - gy0) * 4, (gx1_ - gx0_) * 4 * len(lows), 4), np.uint8)
for i, (col, m) in enumerate(lows):
    cell = np.dstack([col, m * 255])[gy0:gy1, gx0_:gx1_].astype(np.uint8)
    cell[cell[..., 3] == 0] = 0
    cell = cv2.resize(cell, ((gx1_ - gx0_) * 4, (gy1 - gy0) * 4), interpolation=cv2.INTER_NEAREST)
    sheet[:, i * cell.shape[1]:(i + 1) * cell.shape[1]] = cell
Image.fromarray(sheet[..., [2, 1, 0, 3]]).save(f'{CUT_DIR}/ticket-gate.png', optimize=True)
gate_sprite = {'x': int(gx0_ * 4), 'y': int(gy0 * 4), 'width': int((gx1_ - gx0_) * 4), 'height': int((gy1 - gy0) * 4), 'frames': len(lows)}

# ---------------- front pillar cut-outs: exactly the pixels each owns ----------------
info = {}
for name, fp in FRONT.items():
    m = (idbuf == OBJ[name]).astype(np.float32)
    m = cv2.resize(cv2.resize(m, (LW, LH), interpolation=cv2.INTER_AREA), (W, H), interpolation=cv2.INTER_NEAREST) > 0.5
    ys, xs = np.nonzero(m)
    y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    cut = np.dstack([big, m * 255]).astype(np.uint8)[y0:y1, x0:x1]
    cut[cut[..., 3] == 0] = 0
    Image.fromarray(cut[..., [2, 1, 0, 3]]).save(f'{CUT_DIR}/{name}.png', optimize=True)
    info[name] = {'x': int(x0), 'y': int(y0), 'width': int(x1 - x0), 'height': int(y1 - y0), 'footprint': fp}
# the ticket gate sprite (drawn for the old gate line at 884,293, 104x168), brought forward with the gates
info['gate_sprite'] = gate_sprite
# the front of the gate line on the floor, which Frank can't pass
info['gate_front'] = {'left': int(project(lx, 0, GATE_Z - CAB_D / 2)[0]), 'right': int(project(rxx, 0, GATE_Z - CAB_D / 2)[0]),
                      'y': int(project(0, 0, GATE_Z - CAB_D / 2)[1])}
info['derek_height_px'] = int(1.8 * (672 - CY) / EYE)
# where the round wall meets the floor, against the walk area's sides
info['wall_foot'] = {name: [[int(t) for t in project(wall_x(zz, s), 0, zz)] for zz in (3.87, 4.6, 5.41)] for name, s in (('left', -1), ('right', 1))}
print(json.dumps(info))
