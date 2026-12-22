import { useCallback, useSyncExternalStore } from 'react';
import {
  enterFullscreen,
  exitFullscreen,
  isFullscreen,
  isFullscreenSupported,
  onFullscreenChange,
} from '../utils/fullscreen';

// Whether the page is fullscreen (including after Esc), and a toggle for it
const useFullscreen = () => {
  const fullscreen = useSyncExternalStore(onFullscreenChange, isFullscreen);
  const toggle = useCallback(() => {
    (isFullscreen() ? exitFullscreen() : enterFullscreen()).catch(() => {});
  }, []);
  return { supported: isFullscreenSupported(), isFullscreen: fullscreen, toggle };
};

export default useFullscreen;
