import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders } from '../../../test/renderWithProviders';
import LanguageProvider from '../context/LanguageProvider';
import LanguagePicker from './LanguagePicker';
import { useT } from '../hooks/useLanguage';
import { SETTINGS_KEY } from '../utils/languageSetting';

const NewGameLabel = () => <span>{useT()('ui.splash.newGame')}</span>;

const renderPicker = (language) =>
  renderWithProviders(
    <LanguageProvider language={language}>
      <LanguagePicker />
      <NewGameLabel />
    </LanguageProvider>,
    { preloadedState: { game: { currentScene: 'great-portland-street', playerPosition: null, playerDirection: null, storyProgress: { barrierReleased: true } } } },
  );

describe('LanguagePicker', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('names each language in its own words, marking the one in use', () => {
    renderPicker('en');
    expect(screen.getByRole('button', { name: 'English' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'Italiano' })).toHaveAttribute('aria-pressed', 'false');
  });

  it('switches every text at once, and remembers the choice', async () => {
    renderPicker('en');
    expect(screen.getByText('New Game')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Italiano' }));
    expect(screen.getByText('Nuova partita')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Italiano' })).toHaveAttribute('aria-pressed', 'true');
    expect(JSON.parse(localStorage.getItem(SETTINGS_KEY))).toEqual({ language: 'it' });
    expect(document.documentElement.lang).toBe('it');
  });

  it("leaves the game's state exactly as it was", async () => {
    const { store } = renderPicker('en');
    const before = store.getState();
    await userEvent.click(screen.getByRole('button', { name: 'Italiano' }));
    await userEvent.click(screen.getByRole('button', { name: 'English' }));
    expect(store.getState()).toBe(before);
  });
});
