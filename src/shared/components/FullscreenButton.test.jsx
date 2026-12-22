import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import FullscreenButton from './FullscreenButton';
import { fakeFullscreen } from '../../test/fakeFullscreen';

describe('FullscreenButton', () => {
  let fake;
  afterEach(() => {
    fake?.restore();
    fake = undefined;
  });

  it("isn't shown where the browser can't go fullscreen", () => {
    render(<FullscreenButton />);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('goes fullscreen, then offers to leave it', async () => {
    fake = fakeFullscreen();
    render(<FullscreenButton />);
    await userEvent.click(screen.getByRole('button', { name: 'Full screen' }));
    expect(fake.requestFullscreen).toHaveBeenCalled();
    await userEvent.click(await screen.findByRole('button', { name: 'Leave full screen' }));
    expect(fake.exitFullscreen).toHaveBeenCalled();
    expect(await screen.findByRole('button', { name: 'Full screen' })).toBeInTheDocument();
  });

  it('notices when Esc takes the page out of fullscreen', async () => {
    fake = fakeFullscreen();
    render(<FullscreenButton />);
    await userEvent.click(screen.getByRole('button', { name: 'Full screen' }));
    await screen.findByRole('button', { name: 'Leave full screen' });
    act(() => fake.leaveWithEsc());
    expect(screen.getByRole('button', { name: 'Full screen' })).toBeInTheDocument();
  });
});
