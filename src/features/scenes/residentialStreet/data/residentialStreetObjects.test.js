import { hotspots, obstacles } from "./residentialStreetObjects";
import { en } from "../../../../test/english";

describe("residential street hotspots", () => {
  it("has Frank stand on clear pavement for each, facing it", () => {
    for (const { standAt } of hotspots) {
      const [x, y] = [parseFloat(standAt.x), parseFloat(standAt.y)];
      const blocked = obstacles.some((r) => x > r.left && x < r.right && y > r.top && y < r.bottom);
      expect(blocked, `${x},${y}`).toBe(false);
    }
  });

  it("has every front door but the boarded-up one say it's the wrong address", () => {
    const said = (id) => hotspots.find((h) => h.id === id).lines.map(({ line }) => en(line));
    const doors = hotspots.filter(({ id }) => id.startsWith("front-door-"));
    expect(doors).toHaveLength(9);
    expect(said("front-door-1")).toEqual(["Dereliction. Another cancer in London."]);
    doors.slice(1).forEach(({ id }) => expect(said(id)).toEqual(["This isn't the right address."]));
    expect(said("to-let-board")).toHaveLength(2);
  });
});
