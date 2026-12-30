import { saveGame, buildSaveData } from './saveGame';

// Saves the game whenever the store changes. Walking changes no state, so it also saves as each leg of Frank's walk
// ends (his container's transition).
export const startAutoSave = (store, doc = document) => {
  const save = () => {
    const state = store.getState();
    if (!state.game.currentScene) return;
    saveGame(buildSaveData(state, {
      containerEl: doc.getElementById('player-container'),
      spriteEl: doc.getElementById('player-sprite'),
    }));
  };
  const onWalked = (e) => {
    if (e.target.id === 'player-container' && e.propertyName === 'top') save();
  };

  const unsubscribe = store.subscribe(save);
  doc.addEventListener('transitionend', onWalked);
  return () => {
    unsubscribe();
    doc.removeEventListener('transitionend', onWalked);
  };
};
