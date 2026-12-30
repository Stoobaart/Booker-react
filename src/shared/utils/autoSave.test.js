import { startAutoSave } from './autoSave';
import { loadGame } from './saveGame';

const makeStore = (game = { currentScene: 'residential-street', playerPosition: null, playerDirection: null, storyProgress: {} }) => {
  const listeners = [];
  let state = { game, inventory: { items: [] }, investigation: {}, dialogue: {}, deduction: {}, tutorial: {} };
  return {
    getState: () => state,
    subscribe: (fn) => {
      listeners.push(fn);
      return () => listeners.splice(listeners.indexOf(fn), 1);
    },
    change: (next = state) => {
      state = next;
      listeners.forEach((fn) => fn());
    },
  };
};

const transitionEnd = (target, propertyName) => {
  const event = new Event('transitionend', { bubbles: true });
  Object.defineProperty(event, 'propertyName', { value: propertyName });
  target.dispatchEvent(event);
};

describe('startAutoSave', () => {
  let frank;
  let stop;

  beforeEach(() => {
    localStorage.clear();
    frank = document.createElement('div');
    frank.id = 'player-container';
    frank.style.left = '100px';
    frank.style.top = '200px';
    document.body.appendChild(frank);
  });

  afterEach(() => {
    stop?.();
    frank.remove();
  });

  it("saves whenever the store changes, with Frank's position from his container", () => {
    const store = makeStore();
    stop = startAutoSave(store);
    store.change();
    expect(loadGame().game.playerPosition).toEqual({ x: '100px', y: '200px' });
  });

  it('saves where he has walked to as each leg of a walk ends, though no state changed', () => {
    const store = makeStore();
    stop = startAutoSave(store);
    store.change();
    frank.style.left = '3000px';
    frank.style.top = '180px';
    expect(loadGame().game.playerPosition).toEqual({ x: '100px', y: '200px' });

    transitionEnd(frank, 'top');
    expect(loadGame().game.playerPosition).toEqual({ x: '3000px', y: '180px' });
  });

  it("ignores other transitions, and the rest of his own", () => {
    const store = makeStore();
    stop = startAutoSave(store);
    store.change();
    frank.style.left = '3000px';
    transitionEnd(frank, 'left');
    transitionEnd(document.body, 'top');
    expect(loadGame().game.playerPosition).toEqual({ x: '100px', y: '200px' });
  });

  it('saves nothing before a scene has started', () => {
    const store = makeStore({ currentScene: null, storyProgress: {} });
    stop = startAutoSave(store);
    store.change();
    transitionEnd(frank, 'top');
    expect(loadGame()).toBeNull();
  });

  it('stops saving once stopped', () => {
    const store = makeStore();
    startAutoSave(store)();
    store.change();
    transitionEnd(frank, 'top');
    expect(loadGame()).toBeNull();
  });
});
