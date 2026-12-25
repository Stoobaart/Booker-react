import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux'
import { store } from './store/store'
import { saveGame, buildSaveData } from './shared/utils/saveGame'
import { hudButtonScale, hudIconScale } from './shared/utils/hudScale'
import { gameOffset } from './features/player/utils/playerMath'
import './index.scss'
import App from './App.jsx'
import LanguageProvider from './features/i18n/context/LanguageProvider'

const touchScreen = window.matchMedia('(pointer: coarse)');

const updateGameScale = () => {
  const scale = Math.min(window.innerWidth / 1920, window.innerHeight / 980);
  const offset = gameOffset(scale);
  const style = document.documentElement.style;
  style.setProperty('--game-scale', scale);
  style.setProperty('--game-left', `${offset.x}px`);
  style.setProperty('--game-top', `${offset.y}px`);
  style.setProperty('--hud-icon-scale', hudIconScale(scale));
  style.setProperty('--hud-button-scale', hudButtonScale(scale, touchScreen.matches));
};
updateGameScale();
window.addEventListener('resize', updateGameScale);
touchScreen.addEventListener('change', updateGameScale);

store.subscribe(() => {
  const state = store.getState();
  if (!state.game.currentScene) return;

  saveGame(buildSaveData(state, {
    containerEl: document.getElementById('player-container'),
    spriteEl: document.getElementById('player-sprite'),
  }));
});

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Provider store={store}>
      <LanguageProvider>
        <App />
      </LanguageProvider>
    </Provider>
  </StrictMode>,
)
