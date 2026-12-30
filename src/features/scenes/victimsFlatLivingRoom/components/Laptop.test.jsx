import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createTestStore, renderWithProviders } from '../../../../test/renderWithProviders';
import { setStoryProgress } from '../../../game/slices/gameSlice';
import Laptop, { HISTORY_NOTE_ID, PASSWORD_CLUE_FLAG } from './Laptop';
import { en } from '../../../../test/english';
import { ads, sites, visitById } from '../data/laptop';

const renderLaptop = (store) => renderWithProviders(<Laptop onClose={() => {}} />, store && { store });

const knowingSam = () => {
  const store = createTestStore();
  store.dispatch(setStoryProgress(PASSWORD_CLUE_FLAG));
  return store;
};

const logIn = async (password) => {
  await userEvent.type(screen.getByLabelText('Password'), password);
  await userEvent.click(screen.getByRole('button', { name: 'Log in' }));
};

describe('Laptop', () => {
  it("won't take a password until Frank knows the son's name", () => {
    renderLaptop();
    expect(screen.getByLabelText('Password')).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Log in' })).toBeDisabled();
  });

  it('turns away a wrong password', async () => {
    const { store } = renderLaptop(knowingSam());
    await logIn('password');
    expect(screen.getByText('The password is incorrect.')).toBeInTheDocument();
    expect(store.getState().game.storyProgress.laptopUnlocked).toBe(false);
  });

  it("unlocks with the son's name, whatever the case", async () => {
    const { store } = renderLaptop(knowingSam());
    await logIn(' sam ');
    expect(store.getState().game.storyProgress.laptopUnlocked).toBe(true);
    expect(screen.getByRole('button', { name: 'Wayfarer' })).toBeInTheDocument();
  });

  it('skips the password once unlocked', async () => {
    const store = knowingSam();
    store.dispatch(setStoryProgress('laptopUnlocked'));
    renderLaptop(store);
    expect(screen.queryByLabelText('Password')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Wayfarer' })).toBeInTheDocument();
  });

  describe('the browser', () => {
    const openBrowser = async () => {
      const store = knowingSam();
      store.dispatch(setStoryProgress('laptopUnlocked'));
      renderLaptop(store);
      await userEvent.click(screen.getByRole('button', { name: 'Wayfarer' }));
      return store;
    };
    const address = () => document.querySelector('.laptop__address').textContent;

    it('searches, finds no connection, and points at the history', async () => {
      const store = await openBrowser();
      await userEvent.type(screen.getByLabelText('Search the web'), 'halden group{Enter}');
      expect(screen.getByText('No connection')).toBeInTheDocument();
      expect(screen.getByText(/couldn't search for “halden group”/)).toBeInTheDocument();
      expect(address()).toBe('wayfarer://search?q=halden%20group');

      await userEvent.click(screen.getByRole('button', { name: 'Open History' }));
      expect(screen.getByText(en('scenes.laptop.3-march.day'))).toBeInTheDocument();
      expect(store.getState().investigation.discoveredNoteIds).toEqual([]);
    });

    const read = async (id) => {
      await userEvent.click(screen.getByRole('button', { name: 'History' }));
      await userEvent.click(document.querySelector(`[data-visit-id="${id}"]`));
    };
    const notes = (store) => store.getState().investigation.discoveredNoteIds;

    it('notes his interest in the theft, for the board, from the first story about it he reads, and what each says for the notebook', async () => {
      const store = await openBrowser();
      await read('weather');
      expect(notes(store)).toEqual([]);

      await read('what-we-know');
      expect(notes(store)).toEqual([HISTORY_NOTE_ID, 'flat-laptop-theft-no-hack']);
      await read('how-was-it-taken');
      await read('click-of-a-mouse');
      await read('what-we-know');
      expect(notes(store)).toEqual([HISTORY_NOTE_ID, 'flat-laptop-theft-no-hack', 'flat-laptop-theft-transfers']);
    });

    it('gives a note for every theft story, and only for them', () => {
      const theft = Object.values(visitById).filter((v) => v.noteId).map((v) => v.id);
      expect(theft.sort()).toEqual([
        'click-of-a-mouse', 'gone-overnight', 'how-was-it-taken', 'insurers', 'no-arrests', 'police-appeal',
        'staff-questioned', 'theft-reported', 'what-we-know',
      ]);
      expect(new Set(Object.values(visitById).map((v) => v.noteId).filter(Boolean)).size).toBe(4);
    });

    it("won't search for nothing", async () => {
      await openBrowser();
      await userEvent.type(screen.getByLabelText('Search the web'), '   {Enter}');
      expect(screen.queryByText('No connection')).not.toBeInTheDocument();
    });

    it('opens a page from the history, on its own site', async () => {
      await openBrowser();
      await userEvent.click(screen.getByRole('button', { name: 'History' }));
      await userEvent.click(document.querySelector('[data-visit-id="what-we-know"]'));
      expect(screen.getByRole('heading', { name: /what we know so far/ })).toBeInTheDocument();
      expect(screen.getByText(/genuine log-in/)).toBeInTheDocument();
      expect(screen.getByText('The London Herald')).toBeInTheDocument();
      expect(address()).toBe('londonherald.co.uk/news/what-we-know');
    });

    it.each(Object.values(visitById).map((v) => [v.id, v]))('dresses %s as its own site, with its ads', async (id, visit) => {
      await openBrowser();
      await userEvent.click(screen.getByRole('button', { name: 'History' }));
      await userEvent.click(document.querySelector(`[data-visit-id="${id}"]`));
      const site = sites[visit.site];
      expect(document.querySelector('.laptop__site')).toHaveClass(`laptop__site--${site.look}`);
      expect(screen.getByText(site.masthead)).toBeInTheDocument();
      for (const ad of site.ads) expect(screen.getByText(ads[ad].brand)).toBeInTheDocument();
      expect(screen.getByText(en(visit.body))).toBeInTheDocument();
    });

    it("links UK News Now's most read stories", async () => {
      await openBrowser();
      await userEvent.click(screen.getByRole('button', { name: 'History' }));
      await userEvent.click(document.querySelector('[data-visit-id="staff-questioned"]'));
      await userEvent.click(document.querySelector('.laptop__most-read [data-visit-id="tv-listings"]'));
      expect(address()).toBe('uknewsnow.com/uk/tv-listings');
      await userEvent.click(screen.getByRole('button', { name: 'Back' }));
      expect(address()).toBe('uknewsnow.com/uk/staff-questioned');
    });

    it('goes back and forward through the pages it has shown', async () => {
      await openBrowser();
      const back = screen.getByRole('button', { name: 'Back' });
      const forward = screen.getByRole('button', { name: 'Forward' });
      expect(back).toBeDisabled();
      expect(forward).toBeDisabled();

      await userEvent.click(screen.getByRole('button', { name: 'History' }));
      await userEvent.click(document.querySelector('[data-visit-id="weather"]'));
      await userEvent.click(back);
      expect(address()).toBe('wayfarer://history');
      await userEvent.click(back);
      expect(address()).toBe('wayfarer://start');
      expect(back).toBeDisabled();
      await userEvent.click(forward);
      await userEvent.click(forward);
      expect(address()).toBe('weatherline.co.uk/forecast/weather');
      expect(forward).toBeDisabled();
    });
  });

  it("has a site for every page in the history, and every site's ads", () => {
    for (const visit of Object.values(visitById)) {
      expect(sites[visit.site]).toBeDefined();
      expect(visit.picture || sites[visit.site].look === 'weatherline').toBeTruthy();
    }
    for (const site of Object.values(sites)) for (const ad of site.ads) expect(ads[ad]).toBeDefined();
  });
});
