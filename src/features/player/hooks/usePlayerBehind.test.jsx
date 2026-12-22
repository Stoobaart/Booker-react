import { act, render } from "@testing-library/react";
import { useRef } from "react";
import usePlayerBehind, { usePlayerBehindElement } from "./usePlayerBehind";

// The page at scale 1 with no offset: screen y is game y
vi.mock("../utils/playerMath", () => ({ screenToGame: (x, y) => [x, y] }));

const bottomAt = (element, bottom) => {
  element.getBoundingClientRect = () => ({ top: bottom - 100, bottom, left: 0, right: 50 });
};

const frankAt = (container, feet) => bottomAt(container.querySelector(".player-frame"), feet);

const Frank = () => (
  <div id="player-container">
    <div className="player-frame" />
  </div>
);

const Line = ({ baseY }) => <div data-behind={usePlayerBehind(baseY)} />;

const Walker = () => {
  const ref = useRef(null);
  return <div ref={ref} className="walker" data-behind={usePlayerBehindElement(ref)} />;
};

// Runs one animation frame's check
const nextFrame = () => act(() => vi.advanceTimersToNextFrame());

describe("usePlayerBehind", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("says when Frank's feet are further up the screen than a line", () => {
    const { container } = render(<><Frank /><Line baseY={600} /></>);
    frankAt(container, 590);
    nextFrame();
    expect(container.querySelector("[data-behind]").dataset.behind).toBe("true");
    frankAt(container, 610);
    nextFrame();
    expect(container.querySelector("[data-behind]").dataset.behind).toBe("false");
  });

  it("follows an element's feet as it moves, not where it's going", () => {
    const { container } = render(<><Frank /><Walker /></>);
    const walker = container.querySelector(".walker");
    frankAt(container, 620);
    bottomAt(walker, 640);
    nextFrame();
    expect(walker.dataset.behind).toBe("true");
    // partway up the pavement, now behind him
    bottomAt(walker, 610);
    nextFrame();
    expect(walker.dataset.behind).toBe("false");
  });
});
