import { act, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import SplashScreen, { MENU_DELAY_MS } from './SplashScreen';
import { renderWithProviders } from '../../../../test/renderWithProviders';
import { saveGame, loadGame } from '../../../../shared/utils/saveGame';
import { fakeFullscreen } from '../../../../test/fakeFullscreen';

const savedGame = {
  game: {
    currentScene: 'great-portland-street',
    playerPosition: { x: '100px', y: '200px' },
    playerDirection: 'left',
    storyProgress: { arrivedAtStation: true },
  },
  inventory: { items: [{ id: 'banana-1', name: 'Banana', quantity: 1 }] },
  dialogue: { heardTalkOptions: { 'station-worker': ['barriers'] } },
  deduction: {
    boards: {
      'great-portland-street': {
        nodes: [{ id: 'note:derek-station-worker', kind: 'note', refId: 'derek-station-worker', x: 0.4, y: 0.6 }],
        connections: [],
      },
    },
  },
};

const renderSplash = () => {
  // Mirrors store.js, which preloads the save on app start
  const preloadedState = loadGame();
  return renderWithProviders(
    <MemoryRouter initialEntries={['/']}>
      <Routes>
        <Route path="/" element={<SplashScreen />} />
        <Route path="/great-portland-street" element={<p>Underground</p>} />
      </Routes>
    </MemoryRouter>,
    { preloadedState: preloadedState ?? undefined }
  );
};

const reachStartScreen = async (container, { waitForMenu = true } = {}) => {
  await userEvent.click(screen.getByRole('button', { name: 'CONTINUE' }));
  await userEvent.click(container.querySelector('.logo_overlay'));
  if (waitForMenu) act(() => vi.advanceTimersByTime(MENU_DELAY_MS));
};

describe('SplashScreen', () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('takes no clicks on the menu until the start screen has had time to appear', async () => {
    saveGame(savedGame);
    const { container } = renderSplash();
    await reachStartScreen(container, { waitForMenu: false });
    const menu = container.querySelector('.start-screen__menu');
    expect(menu).toHaveAttribute('inert');

    act(() => vi.advanceTimersByTime(MENU_DELAY_MS - 100));
    expect(menu).toHaveAttribute('inert');
    act(() => vi.advanceTimersByTime(100));
    expect(menu).not.toHaveAttribute('inert');
  });

  it('goes fullscreen when the player clicks CONTINUE', async () => {
    const fake = fakeFullscreen();
    try {
      renderSplash();
      expect(fake.requestFullscreen).not.toHaveBeenCalled();
      await userEvent.click(screen.getByRole('button', { name: 'CONTINUE' }));
      expect(fake.requestFullscreen).toHaveBeenCalledTimes(1);
    } finally {
      fake.restore();
    }
  });

  it('offers New Game when there is no save', async () => {
    const { container } = renderSplash();
    await reachStartScreen(container);
    expect(screen.getByRole('button', { name: 'New Game' })).toBeInTheDocument();
  });

  it('New Game wipes a previous game still held in the store', async () => {
    const { container, store } = renderWithProviders(
      <MemoryRouter initialEntries={['/']}>
        <Routes>
          <Route path="/" element={<SplashScreen />} />
          <Route path="/great-portland-street" element={<p>Underground</p>} />
        </Routes>
      </MemoryRouter>,
      { preloadedState: savedGame }
    );
    await reachStartScreen(container);
    await userEvent.click(screen.getByRole('button', { name: 'New Game' }));

    expect(store.getState().game.storyProgress.arrivedAtStation).toBe(false);
    expect(store.getState().inventory.items).toEqual([]);
    expect(store.getState().deduction.boards).toEqual({});
    expect(store.getState().dialogue.heardTalkOptions).toEqual({});
    expect(screen.getByText('Underground')).toBeInTheDocument();
  });

  describe('New Game with a save', () => {
    beforeEach(() => {
      saveGame(savedGame);
    });

    it('offers New Game beside Continue', async () => {
      const { container } = renderSplash();
      await reachStartScreen(container);
      expect(screen.getByRole('button', { name: 'Continue' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'New Game' })).toBeInTheDocument();
    });

    it('asks first, and Cancel leaves the save alone', async () => {
      const { container, store } = renderSplash();
      await reachStartScreen(container);
      await userEvent.click(screen.getByRole('button', { name: 'New Game' }));

      expect(screen.getByRole('alertdialog')).toHaveTextContent('Your saved game will be lost.');
      expect(screen.queryByRole('button', { name: 'Continue' })).not.toBeInTheDocument();
      await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));

      expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Continue' })).toBeInTheDocument();
      expect(loadGame().game).toEqual(savedGame.game);
      expect(store.getState().game.storyProgress.arrivedAtStation).toBe(true);
    });

    it('starts afresh once confirmed', async () => {
      const { container, store } = renderSplash();
      await reachStartScreen(container);
      await userEvent.click(screen.getByRole('button', { name: 'New Game' }));
      await userEvent.click(screen.getByRole('button', { name: 'Start new game' }));

      expect(store.getState().game.storyProgress.arrivedAtStation).toBe(false);
      expect(store.getState().inventory.items).toEqual([]);
      expect(store.getState().deduction.boards).toEqual({});
      expect(screen.getByText('Underground')).toBeInTheDocument();
    });
  });

  describe('Continue', () => {
    beforeEach(() => saveGame(savedGame));

    it('restores the saved inventory without duplicating items', async () => {
      const { container, store } = renderSplash();
      await reachStartScreen(container);
      await userEvent.click(screen.getByRole('button', { name: 'Continue' }));

      expect(store.getState().inventory.items).toEqual(savedGame.inventory.items);
    });

    it('restores story progress and the talk options heard, then enters the saved scene', async () => {
      const { container, store } = renderSplash();
      await reachStartScreen(container);
      await userEvent.click(screen.getByRole('button', { name: 'Continue' }));

      expect(store.getState().game.storyProgress.arrivedAtStation).toBe(true);
      expect(store.getState().dialogue.heardTalkOptions).toEqual(savedGame.dialogue.heardTalkOptions);
      expect(await screen.findByText('Underground')).toBeInTheDocument();
    });

    it('restores the deductions board, shut', async () => {
      const { container, store } = renderSplash();
      await reachStartScreen(container);
      await userEvent.click(screen.getByRole('button', { name: 'Continue' }));

      expect(store.getState().deduction.boards).toEqual(savedGame.deduction.boards);
      expect(store.getState().deduction.isBoardOpen).toBeFalsy();
    });

    it('enters the ticket hall when the game was saved there', async () => {
      saveGame({ ...savedGame, game: { ...savedGame.game, currentScene: 'great-portland-street-ticket-hall' } });
      const { container } = renderWithProviders(
        <MemoryRouter initialEntries={['/']}>
          <Routes>
            <Route path="/" element={<SplashScreen />} />
            <Route path="/great-portland-street-ticket-hall" element={<p>Ticket hall</p>} />
          </Routes>
        </MemoryRouter>,
        { preloadedState: loadGame() }
      );
      await reachStartScreen(container);
      await userEvent.click(screen.getByRole('button', { name: 'Continue' }));

      expect(await screen.findByText('Ticket hall')).toBeInTheDocument();
    });
  });

  it('starts from a start point, replacing the game in the store (in development)', async () => {
    saveGame(savedGame);
    const { container, store } = renderWithProviders(
      <MemoryRouter initialEntries={['/']}>
        <Routes>
          <Route path="/" element={<SplashScreen />} />
          <Route path="/victims-flat-hallway" element={<p>Hallway</p>} />
        </Routes>
      </MemoryRouter>,
      { preloadedState: loadGame() }
    );
    await reachStartScreen(container);
    await userEvent.click(screen.getByRole('button', { name: 'Flat hallway, first arrival' }));

    expect(await screen.findByText('Hallway')).toBeInTheDocument();
    expect(store.getState().game.storyProgress.leftStation).toBe(true);
    expect(store.getState().inventory.items).toEqual([]);
  });
});
