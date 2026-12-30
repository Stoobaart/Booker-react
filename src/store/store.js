import { configureStore } from '@reduxjs/toolkit';
import inventoryReducer from '../features/inventory/slices/inventorySlice';
import gameReducer from '../features/game/slices/gameSlice';
import investigationReducer from '../features/investigation/slices/investigationSlice';
import dialogueReducer from '../features/dialogue/slices/dialogueSlice';
import deductionReducer from '../features/deduction/slices/deductionSlice';
import tutorialReducer from '../features/tutorial/slices/tutorialSlice';
import { loadGame, preloadFromSave } from '../shared/utils/saveGame';

const reducer = {
  inventory: inventoryReducer,
  game: gameReducer,
  investigation: investigationReducer,
  dialogue: dialogueReducer,
  deduction: deductionReducer,
  tutorial: tutorialReducer,
};

export const store = configureStore({
  reducer,
  preloadedState: preloadFromSave(reducer, loadGame()),
});
