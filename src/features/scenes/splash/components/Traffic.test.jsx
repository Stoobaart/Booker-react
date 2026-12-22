import { render } from '@testing-library/react';
import Traffic from './Traffic';

const lanes = [
  { path: 'M0 0 L300 0', length: 300, lights: 'head' },
  { path: 'M300 2 L0 2', length: 300, lights: 'tail' },
  { path: 'M10 10 L40 10', length: 30, lights: 'head' },
];

describe('Traffic', () => {
  it('sends cars along each lane, more on longer ones and at least one on each', () => {
    const { container } = render(<Traffic lanes={lanes} />);
    const cars = [...container.querySelectorAll('.traffic__car')];
    const onShort = cars.filter((c) => c.style.getPropertyValue('--path') === 'path("M10 10 L40 10")');
    const onLong = cars.filter((c) => c.style.getPropertyValue('--path') === 'path("M0 0 L300 0")');
    expect(onShort).toHaveLength(1);
    expect(onLong.length).toBeGreaterThan(1);
  });

  it('shows headlights one way and tail lights the other', () => {
    const { container } = render(<Traffic lanes={lanes} />);
    expect(container.querySelectorAll('.traffic__car--tail').length).toBeGreaterThan(0);
    expect(container.querySelectorAll('.traffic__car--head').length).toBeGreaterThan(0);
  });

  it('spaces the cars on a lane out along it', () => {
    const { container } = render(<Traffic lanes={[lanes[0]]} />);
    const delays = [...container.querySelectorAll('.traffic__car')].map((c) => c.style.getPropertyValue('--delay'));
    expect(new Set(delays).size).toBe(delays.length);
  });
});
