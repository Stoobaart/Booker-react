// The whole page fullscreen, with Safari's prefixed versions (iPad; iPhone has none)

export const isFullscreenSupported = () =>
  Boolean(document.fullscreenEnabled || document.webkitFullscreenEnabled);

export const isFullscreen = () => Boolean(document.fullscreenElement || document.webkitFullscreenElement);

// Must be called from a click. Resolves once fullscreen, or straight away if it can't be;
// rejects if the browser refuses
export const enterFullscreen = () => {
  const root = document.documentElement;
  const request = root.requestFullscreen ?? root.webkitRequestFullscreen;
  if (!request || isFullscreen()) return Promise.resolve();
  return new Promise((resolve) => resolve(request.call(root, { navigationUI: 'hide' }))).then(() => {
    // Phones can be held landscape while fullscreen (Android only; elsewhere it rejects)
    screen.orientation?.lock?.('landscape')?.catch(() => {});
  });
};

export const exitFullscreen = () => {
  const exit = document.exitFullscreen ?? document.webkitExitFullscreen;
  if (!exit || !isFullscreen()) return Promise.resolve();
  return new Promise((resolve) => resolve(exit.call(document)));
};

export const onFullscreenChange = (callback) => {
  document.addEventListener('fullscreenchange', callback);
  document.addEventListener('webkitfullscreenchange', callback);
  return () => {
    document.removeEventListener('fullscreenchange', callback);
    document.removeEventListener('webkitfullscreenchange', callback);
  };
};
