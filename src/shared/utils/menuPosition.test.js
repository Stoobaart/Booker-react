import { describe, expect, it } from 'vitest';
import { menuPosition } from './menuPosition';

const canvas = (scale, left = 0, top = 0) => ({ left, top, width: 1920 * scale });

describe('menuPosition', () => {
  it('puts the menu over the top middle of its anchor', () => {
    expect(menuPosition({ left: 100, top: 300, width: 80 }, canvas(1))).toEqual({ left: 140, top: 300 });
  });

  it('undoes the canvas being scaled and moved on the page', () => {
    expect(menuPosition({ left: 60, top: 160, width: 40 }, canvas(0.5, 10, 10))).toEqual({ left: 140, top: 300 });
  });

  it('puts it at a point in the anchor, in game px', () => {
    expect(menuPosition({ left: 60, top: 160, width: 40 }, canvas(0.5, 10, 10), { x: 12, y: 30 }))
      .toEqual({ left: 112, top: 330 });
  });

  it('follows an anchor in a scrolled layer: only where it is on screen counts', () => {
    expect(menuPosition({ left: -200, top: 300, width: 80 }, canvas(1))).toEqual({ left: -160, top: 300 });
  });
});
