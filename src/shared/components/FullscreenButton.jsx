import useFullscreen from '../hooks/useFullscreen';
import { useT } from '../../features/i18n/hooks/useLanguage';
import enterIcon from '../../assets/images/ui/fullscreen-enter.png';
import exitIcon from '../../assets/images/ui/fullscreen-exit.png';
import './HudButton.scss';
import './FullscreenButton.scss';

// In the HUD; left out where the browser can't go fullscreen (iPhone)
const FullscreenButton = () => {
  const { supported, isFullscreen, toggle } = useFullscreen();
  const t = useT();
  if (!supported) return null;

  return (
    <button
      className="fullscreen-button hud-button"
      aria-label={t(isFullscreen ? 'ui.hud.leaveFullScreen' : 'ui.hud.fullScreen')}
      onClick={toggle}
    >
      <img className="hud-button__icon" src={isFullscreen ? exitIcon : enterIcon} alt="" />
    </button>
  );
};

export default FullscreenButton;
