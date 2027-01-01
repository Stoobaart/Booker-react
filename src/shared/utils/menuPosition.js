const CANVAS_WIDTH = 1920;

// Where an icon menu goes on the canvas, from where its anchor is on screen (it may be in a scrolled layer, and the
// canvas is scaled): over the anchor's top middle, or at `at`, a point in it in game px
export const menuPosition = (anchorRect, canvasRect, at) => {
  const scale = canvasRect.width / CANVAS_WIDTH || 1;
  const left = (anchorRect.left - canvasRect.left) / scale;
  const top = (anchorRect.top - canvasRect.top) / scale;
  return at ? { left: left + at.x, top: top + at.y } : { left: left + anchorRect.width / scale / 2, top };
};
