import { act, render } from "@testing-library/react";
import Pedestrian from "./Pedestrian";
import { coatColors, umbrellaColors, umbrellaWeights } from "../data/pedestrianColors";
import { usePlayerBehindElement } from "../../features/player/hooks/usePlayerBehind";
import { cycleTime } from "../utils/pedestrianWalk";

// It watches Frank's frame every animation frame; here the tests say where he is
vi.mock("../../features/player/hooks/usePlayerBehind", () => ({ usePlayerBehindElement: vi.fn(() => false) }));

const types = [
  { id: "man", sprite: "man.png", frames: 8, frameWidth: 60, frameHeight: 96, stride: 64, scale: 1 },
  { id: "woman", sprite: "woman.png", frames: 8, frameWidth: 60, frameHeight: 96, stride: 56, scale: 0.9 },
];

const street = {
  width: 2000,
  offstage: 100,
  lane: [600, 660],
  bounds: { top: 590, bottom: 680 },
  obstacles: [],
  speed: [0.2, 0.3],
  rest: [1000, 3000],
  depth: { top: 560, bottom: 700, scale: 1, backScale: 0.7 },
};

const walker = (container) => container.querySelector(".pedestrian");

// jsdom has no Web Animations: each leg's finishes on the fake clock
const animate = vi.fn((keyframes, { duration }) => {
  let cancel;
  const finished = new Promise((resolve, reject) => {
    const timeout = setTimeout(resolve, duration);
    cancel = () => {
      clearTimeout(timeout);
      reject(new Error("cancelled"));
    };
  });
  return { finished, cancel };
});

const lastLeg = () => animate.mock.lastCall;

// Runs timers and the promises they settle
const wait = (ms) => act(() => vi.advanceTimersByTimeAsync(ms));

describe("Pedestrian", () => {
  let random;

  beforeEach(() => {
    vi.useFakeTimers();
    animate.mockClear();
    Element.prototype.animate = animate;
    random = vi.spyOn(Math, "random").mockReturnValue(0);
  });

  afterEach(() => {
    vi.useRealTimers();
    random.mockRestore();
    delete Element.prototype.animate;
  });

  it("sets off after its delay, from off the start of the street", async () => {
    const { container } = render(<Pedestrian street={street} types={types} delay={500} />);
    expect(walker(container)).toBeNull();
    await wait(500);
    const [[start]] = lastLeg();
    expect(start).toMatchObject({ left: "-100px", top: "600px" });
  });

  it("walks to the far end at its speed, facing the way it goes", async () => {
    const { container } = render(<Pedestrian street={street} types={types} />);
    await wait(0);
    expect(walker(container)).toHaveClass("pedestrian--right");
    expect(walker(container).style.left).toBe("2100px");
    const [[, end], { duration }] = lastLeg();
    expect(end).toMatchObject({ left: "2100px", top: "600px" });
    // 2200px at 0.2px/ms
    expect(duration).toBe(11000);
  });

  it("is dressed in the colours it picked, on the type's sheet", async () => {
    random.mockReturnValue(0.99);
    const { container } = render(<Pedestrian street={street} types={types} />);
    await wait(0);
    expect(walker(container)).toHaveClass("pedestrian--left");
    expect(walker(container).dataset.type).toBe("woman");
    const layer = (name) => container.querySelector(`.pedestrian__layer--${name}`);
    expect(layer("body").style.backgroundImage).toContain("woman.png");
    expect(layer("coat").style.filter).toBe(coatColors.at(-1));
    expect(layer("umbrella").style.filter).toBe(umbrellaColors.at(-1));
  });

  it("mostly carries a black umbrella", () => {
    expect(umbrellaColors[0]).toBe("brightness(0.25)");
    expect(umbrellaWeights[0] / umbrellaWeights.reduce((sum, w) => sum + w, 0)).toBeCloseTo(0.65);
    expect(umbrellaWeights).toHaveLength(umbrellaColors.length);
  });

  it("is drawn at its type's scale, its walk cycle keeping pace", async () => {
    random.mockReturnValue(0.99);
    const { container } = render(<Pedestrian street={street} types={types} />);
    await wait(0);
    // At y 659.4 of the walk area's 560-700: Frank's depth scale there, times the woman's 0.9
    const size = (0.7 + 0.7 * (99.4 / 140)) * 0.9;
    expect(parseFloat(walker(container).style.getPropertyValue("--depth-scale"))).toBeCloseTo(size);
    const [[, end]] = lastLeg();
    expect(end["--depth-scale"]).toBeCloseTo(size);
    expect(parseFloat(walker(container).style.getPropertyValue("--cycle"))).toBeCloseTo(cycleTime(56, size, 0.299), 1);
  });

  it("goes once its walk has finished at the far end, and comes back after a rest", async () => {
    const { container } = render(<Pedestrian street={street} types={types} />);
    await wait(0);
    await wait(10999);
    expect(walker(container)).not.toBeNull();
    await wait(1);
    expect(walker(container)).toBeNull();
    await wait(1000);
    expect(walker(container)).not.toBeNull();
  });

  it("stops walking when it's taken off the street", async () => {
    const { unmount } = render(<Pedestrian street={street} types={types} />);
    await wait(0);
    const walk = animate.mock.results.at(-1).value;
    const cancel = vi.spyOn(walk, "cancel");
    unmount();
    expect(cancel).toHaveBeenCalled();
  });

  it("is in front of Frank while he's further up the pavement", async () => {
    usePlayerBehindElement.mockReturnValue(true);
    const { container } = render(<Pedestrian street={street} types={types} />);
    await wait(0);
    expect(walker(container)).toHaveClass("pedestrian--over-player");
    // compared by its own element, wherever its walk has got to
    expect(usePlayerBehindElement.mock.lastCall[0].current).toBe(walker(container));
  });
});
