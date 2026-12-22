import lights from './londonLights.json';
import traffic from './londonTraffic.json';

// Both are written by tools/backgrounds/london-night.py, in canvas px
const onCanvas = (x, y) => x >= 0 && x < 1920 && y >= 0 && y < 980;

describe('London at night data', () => {
  it('places every light on the canvas', () => {
    expect(lights.length).toBeGreaterThan(0);
    for (const light of lights) {
      expect(onCanvas(light.x, light.y)).toBe(true);
      expect(['window', 'beacon']).toContain(light.kind);
      expect(light.colour).toMatch(/^#[0-9a-f]{6}$/);
    }
  });

  it('gives every traffic lane a path on the canvas and its length', () => {
    expect(traffic.length).toBeGreaterThan(0);
    for (const lane of traffic) {
      expect(lane.path).toMatch(/^M\d+ \d+( L\d+ \d+)+$/);
      const points = [...lane.path.matchAll(/(\d+) (\d+)/g)].map((m) => [Number(m[1]), Number(m[2])]);
      for (const [x, y] of points) expect(onCanvas(x, y)).toBe(true);
      expect(lane.length).toBeGreaterThan(0);
      expect(['head', 'tail']).toContain(lane.lights);
    }
  });
});
