import { enterFullscreen, exitFullscreen, isFullscreen, isFullscreenSupported } from './fullscreen';
import { fakeFullscreen } from '../../test/fakeFullscreen';

describe('fullscreen', () => {
  let fake;
  afterEach(() => {
    fake?.restore();
    fake = undefined;
  });

  it('does nothing, and says so, where the browser has no fullscreen', async () => {
    expect(isFullscreenSupported()).toBe(false);
    await expect(enterFullscreen()).resolves.toBeUndefined();
    expect(isFullscreen()).toBe(false);
  });

  it('puts the whole page fullscreen and takes it out again', async () => {
    fake = fakeFullscreen();
    expect(isFullscreenSupported()).toBe(true);
    await enterFullscreen();
    expect(fake.requestFullscreen).toHaveBeenCalledTimes(1);
    expect(isFullscreen()).toBe(true);
    await exitFullscreen();
    expect(isFullscreen()).toBe(false);
  });

  it("doesn't ask again when already fullscreen", async () => {
    fake = fakeFullscreen();
    await enterFullscreen();
    await enterFullscreen();
    expect(fake.requestFullscreen).toHaveBeenCalledTimes(1);
  });

  it('rejects when the browser refuses, even by throwing', async () => {
    fake = fakeFullscreen();
    document.documentElement.requestFullscreen = () => {
      throw new TypeError('not allowed');
    };
    await expect(enterFullscreen()).rejects.toThrow('not allowed');
  });
});
