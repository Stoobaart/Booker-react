"""People walking along the residential street under umbrellas: lays PixelLab's walk frames (sources/pedestrians/<type>/,
drawn from Frank's front frame so they're his pixel size) out as one sheet per type.
The umbrella is drawn 10% bigger than PixelLab made it, and the body rises and falls with each step (PixelLab's walk
glides): everything above the coat's hem drops a pixel or two while the legs are apart, the feet staying put.
Each sheet has three rows of the walk's frames, stacked in the game: the body as drawn, then the coat and the umbrella
in grey, for the game to colour with CSS filters (a new colour each time someone sets off).
Usage: pedestrian-sprites.py <sources dir> <out dir> <type>...
Writes <out>/pedestrian-<type>.png and a preview of each with a few colours, <out>/pedestrian-<type>.big.png."""
import colorsys
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

SRC, OUT, TYPES = Path(sys.argv[1]), Path(sys.argv[2]), sys.argv[3:]
FRAME_W, FRAME_H = 60, 96
FEET = 118                                      # the soles' bottom row in PixelLab's 144px canvas

# hue ranges (degrees) of the colours they were drawn in, to cut out as layers
COAT_HUES, UMBRELLA_HUES = (90, 150), (195, 230)
UMBRELLA_GROWTH = 1.1
# rows the body above the hem drops by in each frame of the walk: lowest with the legs furthest apart (frames 2 and 6
# of PixelLab's walking-8-frames), highest as they pass
BOB = [0, 1, 2, 1, 0, 1, 2, 1]

# grey for the layers' brightest tone, so the game's filters can lighten as well as darken
GREY_TOP = 0.8


def load_frames(folder):
    return [np.asarray(Image.open(path).convert('RGBA')) for path in sorted(folder.glob('frame_*.png'))]


def crop(frame, feet_x):
    left = feet_x - FRAME_W // 2
    return frame[FEET - FRAME_H:FEET, left:left + FRAME_W]


def hem_row(coat):
    """The coat's lowest row, ignoring odd pixels."""
    return np.nonzero(coat.sum(1) >= 3)[0].max()


def layer_masks(frame):
    rgb = frame[..., :3].astype(np.float32) / 255
    hsv = np.array([colorsys.rgb_to_hsv(*p) for p in rgb.reshape(-1, 3)]).reshape(rgb.shape)
    hue, sat = hsv[..., 0] * 360, hsv[..., 1]
    seen = frame[..., 3] > 0
    # near-black is the tights and shoes, however green its tint
    coat = seen & (hue >= COAT_HUES[0]) & (hue <= COAT_HUES[1]) & (sat > 0.15) & (hsv[..., 2] > 0.1)
    # the trousers and shoes have a few greyish greens too: nothing below the hem is coat
    coat[hem_row(coat & (sat > 0.5)) + 1:] = False
    umbrella = seen & (hue >= UMBRELLA_HUES[0]) & (hue <= UMBRELLA_HUES[1]) & (sat > 0.25)
    # only the canopy, one patch: a face can be shaded in the same blue
    count, labels, stats, _ = cv2.connectedComponentsWithStats(umbrella.astype(np.uint8), connectivity=8)
    if count > 1:
        umbrella = labels == 1 + np.argmax(stats[1:, cv2.CC_STAT_AREA])
    return coat, umbrella, hsv[..., 2]


def over(base, top):
    out = base.copy()
    out[top[..., 3] > 0] = top[top[..., 3] > 0]
    return out


def grow_umbrella(frame):
    """Scales the canopy (and the ferrule and rib tips round it) about where the shaft meets it, nearest-neighbour so
    it stays crisp. Each column of a dome is one run, from its top to its rim; the ferrule is just above."""
    _, umbrella, _ = layer_masks(frame)
    seen = frame[..., 3] > 0
    group = np.zeros_like(umbrella)
    columns = np.nonzero(umbrella.any(0))[0]
    bottoms = []
    for x in columns:
        rows = np.nonzero(umbrella[:, x])[0]
        group[max(rows.min() - 2, 0):rows.max() + 1, x] = True
        bottoms.append(rows.max())
    group &= seen
    ax, ay = (columns.min() + columns.max()) / 2, float(np.median(bottoms))

    out = frame.copy()
    out[group] = 0
    grown = np.zeros_like(frame)
    ys, xs = np.mgrid[0:frame.shape[0], 0:frame.shape[1]]
    sx = np.floor(ax + (xs - ax) / UMBRELLA_GROWTH + 0.5).astype(int)
    sy = np.floor(ay + (ys - ay) / UMBRELLA_GROWTH + 0.5).astype(int)
    inside = (sx >= 0) & (sx < frame.shape[1]) & (sy >= 0) & (sy < frame.shape[0])
    take = inside.copy()
    take[inside] = group[sy[inside], sx[inside]]
    grown[take] = frame[sy[take], sx[take]]
    return over(out, grown)


def bob(frame, drop):
    """Lowers everything down to the coat's hem by `drop` rows, over the tops of the legs."""
    coat, _, _ = layer_masks(frame)
    hem = hem_row(coat)
    lower = frame.copy()
    lower[:hem + 1] = 0
    upper = np.zeros_like(frame)
    upper[drop:hem + 1 + drop] = frame[:hem + 1]
    return over(lower, upper)


def grey_layer(frame, mask, value, top):
    out = np.zeros_like(frame)
    grey = np.clip(value / top * GREY_TOP * 255, 0, 255).astype(np.uint8)
    out[..., 0] = out[..., 1] = out[..., 2] = grey
    out[..., 3] = np.where(mask, 255, 0)
    return out


def sheet_for(frames):
    # centred on the soles, averaged over the cycle
    soles = [np.nonzero(f[FEET - 3, :, 3])[0] for f in frames]
    feet_x = int(round(np.mean([s.mean() for s in soles if len(s)])))
    cropped = [bob(grow_umbrella(crop(f, feet_x)), drop) for f, drop in zip(frames, BOB)]
    masks = [layer_masks(f) for f in cropped]
    coat_top = max(v[c].max() for c, _, v in masks)
    umbrella_top = max(v[u].max() for _, u, v in masks)

    rows = [[], [], []]
    for frame, (coat, umbrella, value) in zip(cropped, masks):
        body = frame.copy()
        body[coat | umbrella, 3] = 0
        rows[0].append(body)
        rows[1].append(grey_layer(frame, coat, value, coat_top))
        rows[2].append(grey_layer(frame, umbrella, value, umbrella_top))
    return np.concatenate([np.concatenate(row, axis=1) for row in rows], axis=0)


# --- preview: CSS filter functions as the browser applies them (Filter Effects spec matrices) ---

def css_filter(rgb, steps):
    rgb = rgb.copy()
    for name, amount in steps:
        if name == 'brightness':
            rgb = rgb * amount
        elif name == 'sepia':
            a = 1 - amount
            m = np.array([
                [0.393 + 0.607 * a, 0.769 - 0.769 * a, 0.189 - 0.189 * a],
                [0.349 - 0.349 * a, 0.686 + 0.314 * a, 0.168 - 0.168 * a],
                [0.272 - 0.272 * a, 0.534 - 0.534 * a, 0.131 + 0.869 * a]])
            rgb = rgb @ m.T
        elif name == 'saturate':
            s = amount
            m = np.array([
                [0.213 + 0.787 * s, 0.715 - 0.715 * s, 0.072 - 0.072 * s],
                [0.213 - 0.213 * s, 0.715 + 0.285 * s, 0.072 - 0.072 * s],
                [0.213 - 0.213 * s, 0.715 - 0.715 * s, 0.072 + 0.928 * s]])
            rgb = rgb @ m.T
        elif name == 'hue-rotate':
            c, s = np.cos(np.radians(amount)), np.sin(np.radians(amount))
            m = np.array([
                [0.213 + c * 0.787 - s * 0.213, 0.715 - c * 0.715 - s * 0.715, 0.072 - c * 0.072 + s * 0.928],
                [0.213 - c * 0.213 + s * 0.143, 0.715 + c * 0.285 + s * 0.140, 0.072 - c * 0.072 - s * 0.283],
                [0.213 - c * 0.213 - s * 0.787, 0.715 - c * 0.715 + s * 0.715, 0.072 + c * 0.928 + s * 0.072]])
            rgb = rgb @ m.T
        rgb = np.clip(rgb, 0, 1)
    return rgb


def parse_filter(text):
    steps = []
    for part in text.split(')'):
        part = part.strip()
        if not part:
            continue
        name, value = part.split('(')
        value = value.strip()
        amount = float(value.rstrip('deg')) if value.endswith('deg') else float(value)
        steps.append((name.strip(), amount))
    return steps


def tinted(layer, css):
    out = layer.astype(np.float32) / 255
    out[..., :3] = css_filter(out[..., :3], parse_filter(css))
    return (out * 255).astype(np.uint8)


def composite(*layers):
    out = Image.new('RGBA', (layers[0].shape[1], layers[0].shape[0]))
    for layer in layers:
        out.alpha_composite(Image.fromarray(layer))
    return out


# the colours the game picks from (src/shared/data/pedestrianColors.js), kept in step by hand
PREVIEW_COATS = [
    'brightness(0.3)',
    'sepia(1) hue-rotate(185deg) saturate(3) brightness(0.4)',
    'sepia(1) saturate(0.8) brightness(0.95)',
    'brightness(0.75)',
    'sepia(1) hue-rotate(-55deg) saturate(3) brightness(0.45)',
    'sepia(1) hue-rotate(35deg) saturate(1.2) brightness(0.6)',
]
PREVIEW_UMBRELLAS = [
    'brightness(0.25)',
    'sepia(1) hue-rotate(-50deg) saturate(6) brightness(0.6)',
    'sepia(1) hue-rotate(190deg) saturate(4) brightness(0.45)',
    'sepia(1) saturate(3) brightness(1.1)',
    'brightness(1)',
    'sepia(1) hue-rotate(80deg) saturate(2) brightness(0.6)',
]


def preview(sheet):
    frame = lambda row: sheet[row * FRAME_H:(row + 1) * FRAME_H, :FRAME_W]
    body, coat, umbrella = frame(0), frame(1), frame(2)
    tiles = [composite(body, tinted(coat, c), tinted(umbrella, u)) for c, u in zip(PREVIEW_COATS, PREVIEW_UMBRELLAS)]
    walk = [composite(*[sheet[r * FRAME_H:(r + 1) * FRAME_H, i * FRAME_W:(i + 1) * FRAME_W] for r in range(3)])
            for i in range(sheet.shape[1] // FRAME_W)]
    tiles += walk
    out = Image.new('RGBA', (FRAME_W * len(tiles), FRAME_H), (70, 74, 84, 255))
    for i, tile in enumerate(tiles):
        out.alpha_composite(tile, (i * FRAME_W, 0))
    return out.resize((out.width * 4, out.height * 4), Image.NEAREST)


OUT.mkdir(parents=True, exist_ok=True)
for kind in TYPES:
    sheet = sheet_for(load_frames(SRC / kind))
    Image.fromarray(sheet).save(OUT / f'pedestrian-{kind}.png')
    preview(sheet).save(OUT / f'pedestrian-{kind}.big.png')
    print(f'pedestrian-{kind}: {sheet.shape[1] // FRAME_W} frames of {FRAME_W}x{FRAME_H}')
