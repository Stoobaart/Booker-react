import { getDepthScale, planPath } from "../../features/player/utils/playerMath";

// One pixel of Frank's sheet on screen at depth scale 1 (Frank.scss: a 60x100 frame drawn 2990/12 x 2717/6)
export const PIXEL_WIDTH = 2990 / 12 / 60;
export const PIXEL_HEIGHT = 2717 / 6 / 100;

const between = (random, [min, max]) => min + random() * (max - min);
const pick = (random, list) => list[Math.floor(random() * list.length)];

// weights: how often each is picked, relative to the others
const pickWeighted = (random, list, weights) => {
  let left = random() * weights.reduce((sum, w) => sum + w, 0);
  const i = weights.findIndex((w) => (left -= w) < 0);
  return list[i === -1 ? list.length - 1 : i];
};

// street: { width, offstage, lane: [top, bottom], bounds, obstacles, speed: [min, max] px/ms }.
// From off one end to off the other, round the obstacles, on a lane picked at each end.
export const planCrossing = (street, random = Math.random) => {
  const rightward = random() < 0.5;
  const ends = [-street.offstage, street.width + street.offstage];
  const [from, to] = rightward ? ends : ends.reverse();
  const start = [from, between(random, street.lane)];
  const end = [to, between(random, street.lane)];
  return {
    start,
    path: planPath(start, end, street.obstacles, street.bounds),
    speed: between(random, street.speed),
  };
};

// umbrellaWeights: how often each umbrella is picked; even if left out
export const pickLook = (types, coats, umbrellas, random = Math.random, umbrellaWeights = umbrellas.map(() => 1)) => ({
  type: pick(random, types),
  coat: pick(random, coats),
  umbrella: pickWeighted(random, umbrellas, umbrellaWeights),
});

// depth: { top, bottom, scale, backScale }, Frank's for the scene, so they're his size where he'd be
export const depthScaleAt = (y, depth) =>
  getDepthScale((y - depth.top) / (depth.bottom - depth.top), depth.scale, depth.backScale);

export const legTime = ([x1, y1], [x2, y2], speed) => Math.hypot(x2 - x1, y2 - y1) / speed;

// One walk cycle covers `stride` sheet pixels, so the feet keep pace with the ground
export const cycleTime = (stride, depthScale, speed) => (stride * PIXEL_WIDTH * depthScale) / speed;
