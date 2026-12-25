import { act, fireEvent, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { renderWithProviders } from '../../../../test/renderWithProviders';
import GreatPortlandStreetExterior from './GreatPortlandStreetExterior';
import { firstExitLines, wrongWayLines } from '../data/greatPortlandStreetExteriorLines';
import { MS_PER_LETTER } from '../../../dialogue/hooks/useTalkActions';
import { en } from '../../../../test/english';

vi.mock('../../../../shared/hooks/useMusic', () => ({ default: vi.fn() }));
vi.mock('../../../player/components/Frank', () => ({ default: () => null }));

const renderStreet = (storyProgress) =>
  renderWithProviders(
    <MemoryRouter>
      <GreatPortlandStreetExterior />
    </MemoryRouter>,
    { preloadedState: { game: { currentScene: null, playerPosition: null, playerDirection: null, storyProgress } } },
  );

// Long enough for the pause before Frank speaks and for his first line to type out
const firstLineTyped = 600 + en(firstExitLines[0].line).length * MS_PER_LETTER + 300;

describe('GreatPortlandStreetExterior', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('has Frank say why he is here the first time he leaves the station', () => {
    const { store } = renderStreet({ arrivedAtStation: true, barrierReleased: true });
    act(() => vi.advanceTimersByTime(firstLineTyped));
    expect(screen.getByText(en(firstExitLines[0].line))).toBeInTheDocument();
    expect(store.getState().game.storyProgress.leftStation).toBe(true);
  });

  it('stays quiet when he has been out before', () => {
    renderStreet({ arrivedAtStation: true, barrierReleased: true, leftStation: true });
    act(() => vi.advanceTimersByTime(firstLineTyped));
    expect(screen.queryByText(en(firstExitLines[0].line))).not.toBeInTheDocument();
  });

  it('has Frank turn back from the right-hand side of the street', () => {
    const { container, player } = renderStreet({ arrivedAtStation: true, barrierReleased: true, leftStation: true });
    fireEvent.click(container.querySelector('#to-regents-park'));
    act(() => vi.advanceTimersByTime(en(wrongWayLines[0].line).length * MS_PER_LETTER + 300));
    expect(player.walkTo).toHaveBeenCalled();
    expect(screen.getByText(en(wrongWayLines[0].line))).toBeInTheDocument();
  });

  it("keeps the wrong way out of reach until Frank's first lines have begun", () => {
    const { container } = renderStreet({ arrivedAtStation: true, barrierReleased: true });
    expect(container.querySelector('#to-regents-park')).toBeNull();
    act(() => vi.advanceTimersByTime(600));
    expect(container.querySelector('#to-regents-park')).not.toBeNull();
  });
});
