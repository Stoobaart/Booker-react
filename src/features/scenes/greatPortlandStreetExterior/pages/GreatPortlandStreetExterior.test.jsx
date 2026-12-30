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

// Clicks through each of his lines once it has typed out, the first having typed already
const hearBriefing = (lines = firstExitLines) => {
  lines.forEach(({ line }, i) => {
    if (i > 0) act(() => vi.advanceTimersByTime(en(line).length * MS_PER_LETTER + 300));
    fireEvent.click(document.querySelector('.talk-overlay'));
  });
};

describe('GreatPortlandStreetExterior', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('has Frank say why he is here the first time he leaves the station', () => {
    renderStreet({ arrivedAtStation: true, barrierReleased: true });
    act(() => vi.advanceTimersByTime(firstLineTyped));
    expect(screen.getByText(en(firstExitLines[0].line))).toBeInTheDocument();
  });

  it('marks him out of the station, and notes where he is going, only once he has said it all', () => {
    const { store } = renderStreet({ arrivedAtStation: true, barrierReleased: true });
    act(() => vi.advanceTimersByTime(firstLineTyped));
    hearBriefing(firstExitLines.slice(0, -1));
    expect(store.getState().game.storyProgress.leftStation).toBeFalsy();
    expect(store.getState().investigation.discoveredNoteIds).not.toContain('head-to-victims-flat');

    act(() => vi.advanceTimersByTime(en(firstExitLines.at(-1).line).length * MS_PER_LETTER + 300));
    fireEvent.click(document.querySelector('.talk-overlay'));
    expect(store.getState().game.storyProgress.leftStation).toBe(true);
    expect(store.getState().investigation.discoveredNoteIds).toContain('head-to-victims-flat');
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

  it('offers no way out until Frank has said his first lines, so none can cut them off', () => {
    const { container } = renderStreet({ arrivedAtStation: true, barrierReleased: true });
    const exits = () => ['#to-underground', '#to-residential-street', '#to-regents-park'].map((id) => container.querySelector(id));
    expect(exits()).toEqual([null, null, null]);
    act(() => vi.advanceTimersByTime(firstLineTyped));
    expect(exits()).toEqual([null, null, null]);
    hearBriefing();
    exits().forEach((exit) => expect(exit).not.toBeNull());
  });
});
