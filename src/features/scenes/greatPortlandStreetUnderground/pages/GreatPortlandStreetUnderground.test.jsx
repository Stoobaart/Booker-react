import { act, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { renderWithProviders } from '../../../../test/renderWithProviders';
import GreatPortlandStreetUnderground from './GreatPortlandStreetUnderground';
import { openNotebook } from '../../../investigation/slices/investigationSlice';
import { hotspots } from '../data/greatPortlandStreetUndergroundObjects';
import { en } from '../../../../test/english';

vi.mock('../../../../shared/hooks/useMusic', () => ({ default: vi.fn() }));
vi.mock('../../../player/components/Frank', () => ({ default: () => null }));

const renderPlatform = () =>
  renderWithProviders(
    <MemoryRouter>
      <GreatPortlandStreetUnderground />
    </MemoryRouter>,
    { preloadedState: { game: { currentScene: null, playerPosition: null, playerDirection: null, storyProgress: { arrivedAtStation: true } } } },
  );

const pageTurnPlays = (play) =>
  play.mock.contexts.filter((audio) => audio.src.includes('page-turn')).length;

describe('GreatPortlandStreetUnderground', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('turns a page as the newspaper opens and again as it closes', async () => {
    const play = vi.spyOn(window.HTMLMediaElement.prototype, 'play');
    renderPlatform();

    await userEvent.click(screen.getByAltText('Newspaper'));
    await userEvent.click(document.querySelector('.inspect-icon'));
    expect(screen.getByText('The Evening Standard')).toBeInTheDocument();
    expect(pageTurnPlays(play)).toBe(1);

    await userEvent.click(screen.getByRole('button', { name: '✕' }));
    expect(screen.queryByText('The Evening Standard')).not.toBeInTheDocument();
    expect(pageTurnPlays(play)).toBe(2);
  });

  const openPaper = async () => {
    await userEvent.click(screen.getByAltText('Newspaper'));
    await userEvent.click(document.querySelector('.inspect-icon'));
  };

  // One click finishes the line, the next puts it away
  const hearLine = async (line) => {
    const overlay = document.querySelector('.talk-overlay');
    await userEvent.click(overlay);
    expect(overlay).toHaveTextContent(line);
    await userEvent.click(overlay);
    expect(document.querySelector('.talk-overlay')).toBeNull();
  };

  it('has Frank pass over the other two articles, and note the sacked Tube worker once he has remarked on it', async () => {
    const { store } = renderPlatform();
    const notes = () => store.getState().investigation.discoveredNoteIds;
    await openPaper();
    expect(document.querySelectorAll('.newspaper-content__article')).toHaveLength(3);

    for (const headline of [/mayor promises/i, /cyber security/i]) {
      await userEvent.click(screen.getByRole('button', { name: headline }));
      await hearLine('Interesting, but not particularly relevant.');
    }
    expect(notes()).toEqual([]);

    await userEvent.click(screen.getByRole('button', { name: /tube worker sacked/i }));
    expect(notes()).toEqual([]);
    await hearLine('That happened in this station.');
    expect(notes()).toEqual(['newspaper-sacked-tube-worker']);
  });

  it('puts the paper aside while the notebook is open', async () => {
    const { store } = renderPlatform();
    await openPaper();
    act(() => {
      store.dispatch(openNotebook());
    });
    expect(screen.queryByText('The Evening Standard')).not.toBeInTheDocument();
  });

  it('has Frank say the broken camera on the ceiling is out of action', async () => {
    renderPlatform();
    await userEvent.click(screen.getByRole('button', { name: 'Broken security camera' }));
    await userEvent.click(screen.getByRole('button', { name: 'Inspect Broken security camera' }));
    const brokenCamera = hotspots.find((hotspot) => hotspot.id === 'broken-camera');
    expect(await screen.findByText(en(brokenCamera.lines[0].line), {}, { timeout: 5000 })).toBeInTheDocument();
  });

  it.each([
    ['Litter poster', 'I guess no one looks at these.'],
    ['Mind the gap poster', 'Mind the gap.'],
    ['Posters', 'Nothing interesting.'],
  ])('has Frank comment on the %s', async (name, line) => {
    renderPlatform();
    await userEvent.click(screen.getByRole('button', { name }));
    await userEvent.click(screen.getByRole('button', { name: `Inspect ${name}` }));
    expect(await screen.findByText(line, {}, { timeout: 5000 })).toBeInTheDocument();
  });
});
