// The icons sit inside the scaled game, so they use the smallest whole multiple (min 2x) that
// reaches this size on screen
export const HUD_ICON_PX = 32;
export const MIN_HUD_TAP_PX = 56;

export const hudIconScale = (gameScale) =>
  Math.max(2, Math.ceil(MIN_HUD_TAP_PX / (HUD_ICON_PX * gameScale)));

// With a mouse the buttons are drawn half as big again as that, still a whole multiple so the pixels
// stay even; on a touch screen they stay at the icon scale, already big enough to tap
export const hudButtonScale = (gameScale, touch = false) =>
  touch ? hudIconScale(gameScale) : Math.round(hudIconScale(gameScale) * 1.5);
