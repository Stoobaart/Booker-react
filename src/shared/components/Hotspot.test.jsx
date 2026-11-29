import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Hotspot from './Hotspot';
import PickupItem from './PickupItem';
import { renderWithProviders } from '../../test/renderWithProviders';

const sink = {
  id: 'sink',
  name: 'The sink',
  position: { x: '885px', y: '435px' },
  size: { width: '80px', height: '65px' },
  standAt: { x: '960px', y: '712px' },
  face: 'up',
};

const inspectButton = () => screen.queryByRole('button', { name: 'Inspect The sink' });

describe('Hotspot', () => {
  it('covers its part of the background, with nothing showing until clicked', () => {
    renderWithProviders(<Hotspot {...sink} />);
    const area = screen.getByRole('button', { name: 'The sink' });
    expect(area.parentElement).toHaveStyle({ left: '885px', top: '435px', width: '80px', height: '65px' });
    expect(inspectButton()).toBeNull();
  });

  it('offers inspect only', async () => {
    renderWithProviders(<Hotspot {...sink} />);
    await userEvent.click(screen.getByRole('button', { name: 'The sink' }));
    expect(inspectButton()).not.toBeNull();
    expect(screen.getAllByRole('button')).toHaveLength(2);
  });

  it('walks Frank to where he stands to look at it, turns him to face it, then calls onInspect', async () => {
    const onInspect = vi.fn();
    const { player } = renderWithProviders(<Hotspot {...sink} onInspect={onInspect} />);

    await userEvent.click(screen.getByRole('button', { name: 'The sink' }));
    await userEvent.click(inspectButton());

    expect(player.walkTo).toHaveBeenCalledWith(960, 712, expect.any(Function), { face: 'up' });
    expect(onInspect).toHaveBeenCalledOnce();
    expect(inspectButton()).toBeNull();
  });

  it('without standAt, walks to the bottom middle of the box', async () => {
    const { player } = renderWithProviders(<Hotspot {...sink} standAt={undefined} />);
    await userEvent.click(screen.getByRole('button', { name: 'The sink' }));
    await userEvent.click(inspectButton());
    expect(player.walkTo).toHaveBeenCalledWith(925, 500, expect.any(Function), { face: 'up' });
  });

  it('with onPickup, offers to pick it up: Frank goes and picks it up, then calls onPickup', async () => {
    const onPickup = vi.fn();
    const { player } = renderWithProviders(<Hotspot {...sink} onPickup={onPickup} />);
    await userEvent.click(screen.getByRole('button', { name: 'The sink' }));
    await userEvent.click(screen.getByRole('button', { name: 'Pick up The sink' }));
    expect(player.pickupItem).toHaveBeenCalledWith('885px', '435px', expect.any(Function), { x: '960px', y: '712px' });
    expect(onPickup).toHaveBeenCalledOnce();
  });

  it("doesn't call onInspect until Frank gets there", async () => {
    const onInspect = vi.fn();
    renderWithProviders(<Hotspot {...sink} onInspect={onInspect} />, { player: { walkTo: vi.fn() } });
    await userEvent.click(screen.getByRole('button', { name: 'The sink' }));
    await userEvent.click(inspectButton());
    expect(onInspect).not.toHaveBeenCalled();
  });

  it('closes the menu on an outside click', async () => {
    renderWithProviders(
      <>
        <Hotspot {...sink} />
        <div>elsewhere</div>
      </>
    );
    await userEvent.click(screen.getByRole('button', { name: 'The sink' }));
    await userEvent.click(screen.getByText('elsewhere'));
    expect(inspectButton()).toBeNull();
  });

  it('shows one menu at a time: opening another closes this one, item or hotspot', async () => {
    const bin = { ...sink, id: 'bin', name: 'The bin', position: { x: '1035px', y: '580px' } };
    renderWithProviders(
      <>
        <Hotspot {...sink} />
        <Hotspot {...bin} />
        <PickupItem id="banana" name="Banana" sprite="banana.png" position={{ x: '400px', y: '700px' }} />
      </>
    );
    const menus = () => document.querySelectorAll('.interaction-menu').length;
    await userEvent.click(screen.getByRole('button', { name: 'The sink' }));
    await userEvent.click(screen.getByRole('button', { name: 'The bin' }));
    expect(menus()).toBe(1);
    expect(inspectButton()).toBeNull();
    expect(screen.getByRole('button', { name: 'Inspect The bin' })).toBeInTheDocument();

    await userEvent.click(document.querySelector('.pickup-item'));
    expect(menus()).toBe(1);
    expect(screen.queryByRole('button', { name: 'Inspect The bin' })).toBeNull();

    await userEvent.click(screen.getByRole('button', { name: 'The sink' }));
    expect(menus()).toBe(1);
    expect(inspectButton()).not.toBeNull();
  });

  it('opens its menu just above where it was clicked, not above the whole box', async () => {
    renderWithProviders(<Hotspot {...sink} />);
    await userEvent.pointer({
      keys: '[MouseLeft]',
      target: screen.getByRole('button', { name: 'The sink' }),
      // Game point (905, 480): the canvas is centred in the window at scale 1
      coords: { clientX: 905 + (window.innerWidth - 1920) / 2, clientY: 480 + (window.innerHeight - 980) / 2 },
    });
    expect(inspectButton().parentElement).toHaveStyle({ left: '20px', top: '45px' });
  });
});
