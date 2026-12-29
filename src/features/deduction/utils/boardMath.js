// Pointer positions from client coords, which already include the game's scale

// As fractions of the element's box: 0..1 inside it
export const toFraction = (clientX, clientY, rect) => ({
  x: (clientX - rect.left) / rect.width,
  y: (clientY - rect.top) / rect.height,
});

// In the element's own unscaled px, for placing something inside it
export const toLocal = (clientX, clientY, rect, layoutWidth) => {
  const scale = layoutWidth ? rect.width / layoutWidth : 1;
  return { x: (clientX - rect.left) / scale, y: (clientY - rect.top) / scale };
};

// The on-screen box inside an element's border, which absolutely placed children are measured from
export const innerBox = (rect, { offsetWidth, clientLeft, clientTop, clientWidth, clientHeight }) => {
  const scale = offsetWidth ? rect.width / offsetWidth : 1;
  return {
    left: rect.left + clientLeft * scale,
    top: rect.top + clientTop * scale,
    width: clientWidth * scale,
    height: clientHeight * scale,
  };
};

export const isInside = ({ x, y }) => x >= 0 && x <= 1 && y >= 0 && y <= 1;

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

// Keeps a node of nodeSize (px) wholly on a board of boardSize (px), its centre at pos
export const clampToBoard = (pos, nodeSize, boardSize) => {
  const marginX = Math.min(0.5, nodeSize.width / 2 / boardSize.width);
  const marginY = Math.min(0.5, nodeSize.height / 2 / boardSize.height);
  return { x: clamp(pos.x, marginX, 1 - marginX), y: clamp(pos.y, marginY, 1 - marginY) };
};

// Board px between cards, so pins and shadows don't touch; and between the spots tried
const CARD_GAP = 16;
const SEARCH_STEP = 8;

const overlapArea = (a, b) => {
  const w = Math.min(a.x + a.width / 2, b.x + b.width / 2) - Math.max(a.x - a.width / 2, b.x - b.width / 2);
  const h = Math.min(a.y + a.height / 2, b.y + b.height / 2) - Math.max(a.y - a.height / 2, b.y - b.height / 2);
  return w > 0 && h > 0 ? w * h : 0;
};

// The nearest spot to `wanted` (fractions) where a card of `size` (px) touches none of `cards`
// ({ x, y, width, height } in board px, x and y their centres); on a full board, the one it overlaps least
export const findFreeSpot = (wanted, size, cards, boardSize) => {
  if (!boardSize.width || !boardSize.height) return wanted;
  const padded = { width: size.width + CARD_GAP * 2, height: size.height + CARD_GAP * 2 };
  const start = clampToBoard(wanted, size, boardSize);
  const min = { x: Math.min(boardSize.width / 2, size.width / 2), y: Math.min(boardSize.height / 2, size.height / 2) };
  const max = { x: boardSize.width - min.x, y: boardSize.height - min.y };
  const from = { x: start.x * boardSize.width, y: start.y * boardSize.height };

  const spots = [];
  const stepsTo = (lo, hi, at) => [Math.floor((lo - at) / SEARCH_STEP), Math.ceil((hi - at) / SEARCH_STEP)];
  const [left, right] = stepsTo(min.x, max.x, from.x);
  const [up, down] = stepsTo(min.y, max.y, from.y);
  for (let i = left; i <= right; i += 1) {
    for (let j = up; j <= down; j += 1) {
      const x = clamp(from.x + i * SEARCH_STEP, min.x, max.x);
      const y = clamp(from.y + j * SEARCH_STEP, min.y, max.y);
      spots.push({ x, y, distance: Math.hypot(x - from.x, y - from.y) });
    }
  }
  spots.sort((a, b) => a.distance - b.distance);

  let best = null;
  for (const spot of spots) {
    const overlap = cards.reduce((sum, card) => sum + overlapArea({ ...spot, ...padded }, card), 0);
    if (overlap === 0) return { x: spot.x / boardSize.width, y: spot.y / boardSize.height };
    if (!best || overlap < best.overlap) best = { ...spot, overlap };
  }
  return best ? { x: best.x / boardSize.width, y: best.y / boardSize.height } : start;
};
