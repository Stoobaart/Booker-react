import { cycleTime, depthScaleAt, legTime, pickLook, planCrossing, PIXEL_WIDTH } from "./pedestrianWalk";

const street = {
  width: 2000,
  offstage: 100,
  lane: [600, 660],
  bounds: { top: 590, bottom: 680 },
  obstacles: [],
  speed: [0.2, 0.3],
};

// Hands out the given numbers in turn
const sequence = (...values) => {
  let i = 0;
  return () => values[i++];
};

describe("planCrossing", () => {
  it("walks rightwards from off the left end to off the right", () => {
    const { start, path, speed } = planCrossing(street, sequence(0.1, 0, 1, 0.5));
    expect(start).toEqual([-100, 600]);
    expect(path).toEqual([[2100, 660]]);
    expect(speed).toBeCloseTo(0.25);
  });

  it("walks leftwards from off the right end", () => {
    const { start, path } = planCrossing(street, sequence(0.9, 0.5, 0.5, 0));
    expect(start).toEqual([2100, 630]);
    expect(path).toEqual([[-100, 630]]);
  });

  it("goes round an obstacle on its lane, below it when there's no floor above", () => {
    const obstacles = [{ left: 900, right: 1000, top: 580, bottom: 640 }];
    const { path } = planCrossing({ ...street, obstacles }, sequence(0.1, 0.5, 0.5, 0));
    expect(path.length).toBeGreaterThan(1);
    expect(path.slice(0, -1).every(([, y]) => y > 640)).toBe(true);
    expect(path.at(-1)).toEqual([2100, 630]);
  });
});

describe("pickLook", () => {
  it("picks a type, a coat and an umbrella", () => {
    const look = pickLook(["man", "woman"], ["black", "beige"], ["red", "blue"], sequence(0.99, 0, 0.6));
    expect(look).toEqual({ type: "woman", coat: "black", umbrella: "blue" });
  });

  it("picks umbrellas by their weights", () => {
    const umbrellas = ["black", "red", "blue"];
    const weights = [65, 20, 15];
    const umbrellaAt = (r) => pickLook(["man"], ["beige"], umbrellas, sequence(0, 0, r), weights).umbrella;
    expect(umbrellaAt(0)).toBe("black");
    expect(umbrellaAt(0.64)).toBe("black");
    expect(umbrellaAt(0.66)).toBe("red");
    expect(umbrellaAt(0.86)).toBe("blue");
    expect(umbrellaAt(0.999)).toBe("blue");
  });

});

describe("timing", () => {
  it("scales like Frank between the back and front of the walk area", () => {
    const depth = { top: 500, bottom: 700, scale: 1, backScale: 0.7 };
    expect(depthScaleAt(500, depth)).toBeCloseTo(0.7);
    expect(depthScaleAt(700, depth)).toBeCloseTo(1.4);
  });

  it("takes a leg's length at its speed", () => {
    expect(legTime([0, 0], [300, 400], 0.25)).toBe(2000);
  });

  it("cycles in the time it takes to walk one stride", () => {
    expect(cycleTime(60, 1, 0.25)).toBeCloseTo((60 * PIXEL_WIDTH) / 0.25);
    expect(cycleTime(60, 0.5, 0.25)).toBeCloseTo(cycleTime(60, 1, 0.25) / 2);
  });
});
