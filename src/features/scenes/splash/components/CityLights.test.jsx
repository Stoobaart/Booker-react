import { render } from '@testing-library/react';
import CityLights from './CityLights';

const lights = [
  { x: 104, y: 48, colour: '#c68e47', kind: 'window' },
  { x: 1398, y: 48, colour: '#cca766', kind: 'window' },
  { x: 620, y: 300, colour: '#ff2a1a', kind: 'beacon' },
];

describe('CityLights', () => {
  it('puts each light where the background left it dark', () => {
    const { container } = render(<CityLights lights={lights} />);
    const shown = container.querySelectorAll('.city-lights__light');
    expect(shown).toHaveLength(3);
    expect(shown[2].style.left).toBe('620px');
    expect(shown[2].style.top).toBe('300px');
    expect(shown[2].style.getPropertyValue('--colour')).toBe('#ff2a1a');
  });

  it('blinks the warning lights and switches windows on and off', () => {
    const { container } = render(<CityLights lights={lights} />);
    expect(container.querySelectorAll('.city-lights__light--beacon')).toHaveLength(1);
    expect(container.querySelectorAll('.city-lights__light--window')).toHaveLength(2);
  });

  it('keeps the windows out of step with each other', () => {
    const { container } = render(<CityLights lights={lights} />);
    const timings = [...container.querySelectorAll('.city-lights__light--window')].map(
      (l) => `${l.style.getPropertyValue('--duration')} ${l.style.getPropertyValue('--delay')}`
    );
    expect(new Set(timings).size).toBe(2);
  });
});
