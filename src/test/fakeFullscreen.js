import { vi } from 'vitest';

// jsdom has no Fullscreen API: this gives the page one that works, until the returned restore is called
export const fakeFullscreen = () => {
  let element = null;
  const set = (value) => {
    element = value;
    document.dispatchEvent(new Event('fullscreenchange'));
  };
  const root = document.documentElement;
  Object.defineProperty(document, 'fullscreenEnabled', { configurable: true, get: () => true });
  Object.defineProperty(document, 'fullscreenElement', { configurable: true, get: () => element });
  root.requestFullscreen = vi.fn(() => {
    set(root);
    return Promise.resolve();
  });
  document.exitFullscreen = vi.fn(() => {
    set(null);
    return Promise.resolve();
  });
  return {
    requestFullscreen: root.requestFullscreen,
    exitFullscreen: document.exitFullscreen,
    leaveWithEsc: () => set(null),
    restore: () => {
      delete document.fullscreenEnabled;
      delete document.fullscreenElement;
      delete root.requestFullscreen;
      delete document.exitFullscreen;
    },
  };
};
