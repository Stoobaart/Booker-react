import { describe, it, expect } from 'vitest';
import { hudButtonScale, hudIconScale, HUD_ICON_PX, MIN_HUD_TAP_PX } from './hudScale';

describe('hudIconScale', () => {
  it('shows the icons at 2x on a full-size screen', () => {
    expect(hudIconScale(1)).toBe(2);
  });

  it('never goes under 2x, even when the game is drawn larger than 1920px', () => {
    expect(hudIconScale(1.5)).toBe(2);
  });

  it('scales them up by a whole number on a phone, so they are big enough to tap', () => {
    const phoneLandscape = Math.min(844 / 1920, 390 / 980);
    const scale = hudIconScale(phoneLandscape);
    expect(Number.isInteger(scale)).toBe(true);
    expect(HUD_ICON_PX * scale * phoneLandscape).toBeGreaterThanOrEqual(MIN_HUD_TAP_PX);
    expect(HUD_ICON_PX * (scale - 1) * phoneLandscape).toBeLessThan(MIN_HUD_TAP_PX);
  });
});

describe('hudButtonScale', () => {
  it('draws the buttons half as big again as the icon scale: 3x on a full-size screen', () => {
    expect(hudButtonScale(1)).toBe(3);
  });

  it('keeps to a whole number with a mouse on a small window', () => {
    const smallWindow = Math.min(844 / 1920, 390 / 980);
    expect(Number.isInteger(hudButtonScale(smallWindow))).toBe(true);
    expect(hudButtonScale(smallWindow)).toBeGreaterThan(hudIconScale(smallWindow));
  });

  it("doesn't make them any bigger on a touch screen, where the icon scale is big enough to tap", () => {
    const phoneLandscape = Math.min(844 / 1920, 390 / 980);
    expect(hudButtonScale(phoneLandscape, true)).toBe(hudIconScale(phoneLandscape));
    expect(hudButtonScale(1, true)).toBe(2);
  });
});
