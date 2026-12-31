import { act, fireEvent, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import NPC from "./NPC";
import LanguageProvider from "../../features/i18n/context/LanguageProvider";
import {
  renderWithProviders,
  createMockPlayer,
} from "../../test/renderWithProviders";
import { isSpriteHit } from "../utils/spriteHitTest";

// jsdom can't read image pixels, so tests decide whether the pointer is on the sprite
vi.mock("../utils/spriteHitTest", () => ({ isSpriteHit: vi.fn(() => true) }));

const staticNpc = {
  id: "busker",
  name: "Busker",
  sprite: "busker.png",
  position: { x: "300px", y: "700px" },
};

const animatedNpc = {
  id: "station-worker",
  name: "Station Worker",
  sprite: "derek.png",
  spriteSheet: {
    columns: 16,
    rows: 3,
    width: "12.5rem",
    height: "22.625rem",
    idle: { name: "breathe", row: 0, frames: 8, duration: 1000 },
    actions: [
      { name: "check-watch", row: 1, frames: 16, duration: 2000 },
      { name: "scratch-chin", row: 2, frames: 16, duration: 2000 },
    ],
    idleLoops: [2, 5],
  },
  position: { x: "1125px", y: "773px" },
  talkPosition: { x: "930px", y: "700px" },
};

const getSprite = (name) => screen.getByAltText(name);

// Never arrives, so the dialogue modal stays closed
const walkingPlayer = () => createMockPlayer({ walkTo: vi.fn() });

describe("NPC", () => {
  it("renders a plain image when there is no sprite sheet", () => {
    renderWithProviders(<NPC npc={staticNpc} />);
    expect(getSprite("Busker")).toHaveAttribute("src", "busker.png");
    expect(getSprite("Busker")).not.toHaveClass("npc__sprite--sheet");
  });

  it("with interactive: false, is scenery: clicking it offers nothing", async () => {
    const { container } = renderWithProviders(<NPC npc={{ ...animatedNpc, interactive: false }} />);
    await userEvent.click(getSprite("Station Worker"));
    expect(screen.queryByRole("button")).toBeNull();
    expect(container.querySelector(".npc")).toHaveClass("npc--scenery");
  });

  it("clicking an NPC offers a talk interaction, shown as a talking mouth", async () => {
    const { container } = renderWithProviders(<NPC npc={staticNpc} />, {
      player: walkingPlayer(),
    });
    await userEvent.click(getSprite("Busker"));
    const icon = screen.getByRole("button").firstChild;
    expect(icon).toHaveClass("talk-icon");
    expect(icon.style.backgroundImage).toContain("talk.png");
    expect(container.querySelector(".inspect-icon")).toBeNull();
  });

  it("with onInspect, offers inspecting as well as talking", async () => {
    const onInspect = vi.fn();
    const { player } = renderWithProviders(<NPC npc={animatedNpc} onInspect={onInspect} />);
    await userEvent.click(getSprite("Station Worker"));
    const [inspect, talk] = screen.getAllByRole("button");
    expect(inspect.firstChild).toHaveClass("inspect-icon");
    expect(talk.firstChild).toHaveClass("talk-icon");

    await userEvent.click(inspect);
    expect(player.walkTo).toHaveBeenCalledWith("930px", "700px", expect.any(Function), { face: "right" });
    expect(onInspect).toHaveBeenCalledTimes(1);
    expect(document.querySelector(".npc-dialogue")).toBeNull();
  });

  it("names its buttons after the NPC, for screen readers and voice control", async () => {
    renderWithProviders(<NPC npc={animatedNpc} onInspect={() => {}} />);
    await userEvent.click(getSprite("Station Worker"));
    expect(screen.getByRole("button", { name: "Inspect Station Worker" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Talk to Station Worker" })).toBeInTheDocument();
  });

  it("names itself and its buttons by its unknownName until Frank has found its nameNoteId, like the chat", async () => {
    const stranger = { ...animatedNpc, name: "Derek", unknownName: "Station worker", nameNoteId: "derek-station-worker" };
    const { unmount } = renderWithProviders(<NPC npc={stranger} />);
    await userEvent.click(getSprite("Station worker"));
    expect(screen.getByRole("button", { name: "Talk to Station worker" })).toBeInTheDocument();
    unmount();

    renderWithProviders(<NPC npc={stranger} />, {
      preloadedState: { investigation: { discoveredNoteIds: ["derek-station-worker"], isNotebookOpen: false, newNoteIds: [] } },
    });
    await userEvent.click(getSprite("Derek"));
    expect(screen.getByRole("button", { name: "Talk to Derek" })).toBeInTheDocument();
  });

  it("names its buttons in the player's language", async () => {
    renderWithProviders(
      <LanguageProvider language="it">
        <NPC npc={{ ...animatedNpc, name: "npcs.neighbour.name" }} onInspect={() => {}} />
      </LanguageProvider>
    );
    await userEvent.click(screen.getByAltText("Vicina"));
    expect(screen.getByRole("button", { name: "Esamina: Vicina" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Parla: Vicina" })).toBeInTheDocument();
  });

  it("with talks: false, only offers inspecting", async () => {
    const onInspect = vi.fn();
    renderWithProviders(<NPC npc={{ ...animatedNpc, talks: false }} onInspect={onInspect} />);
    await userEvent.click(getSprite("Station Worker"));
    const [inspect, ...others] = screen.getAllByRole("button");
    expect(inspect.firstChild).toHaveClass("inspect-icon");
    expect(others).toEqual([]);
  });

  it("without onInspect, only offers talking", async () => {
    renderWithProviders(<NPC npc={staticNpc} />, { player: walkingPlayer() });
    await userEvent.click(getSprite("Busker"));
    expect(screen.getAllByRole("button")).toHaveLength(1);
    expect(document.querySelector(".inspect-icon")).toBeNull();
  });

  it("talk walks to the NPC position by default, keeping the way Frank walked in", async () => {
    const { player } = renderWithProviders(<NPC npc={staticNpc} />, {
      player: walkingPlayer(),
    });
    await userEvent.click(getSprite("Busker"));
    await userEvent.click(screen.getByRole("button"));
    expect(player.walkTo).toHaveBeenCalledWith(
      "300px",
      "700px",
      expect.any(Function),
      { face: undefined },
    );
  });

  it("talk walks to talkPosition and turns Frank to face the NPC", async () => {
    const { player } = renderWithProviders(<NPC npc={animatedNpc} />, {
      player: walkingPlayer(),
    });
    await userEvent.click(getSprite("Station Worker"));
    await userEvent.click(screen.getByRole("button"));
    expect(player.walkTo).toHaveBeenCalledWith(
      "930px",
      "700px",
      expect.any(Function),
      { face: "right" },
    );
  });

  it("faces left when the NPC is to the left of talkPosition", async () => {
    const npc = { ...animatedNpc, talkPosition: { x: "1300px", y: "700px" } };
    const { player } = renderWithProviders(<NPC npc={npc} />, {
      player: walkingPlayer(),
    });
    await userEvent.click(getSprite("Station Worker"));
    await userEvent.click(screen.getByRole("button"));
    expect(player.walkTo).toHaveBeenCalledWith(
      "1300px",
      "700px",
      expect.any(Function),
      { face: "left" },
    );
  });

  describe("clicking the transparent part of the sprite", () => {
    let below;
    let onBelowClick;

    beforeEach(() => {
      isSpriteHit.mockReturnValue(false);
      below = document.createElement("div");
      onBelowClick = vi.fn();
      below.addEventListener("click", onBelowClick);
      below.addEventListener("dblclick", onBelowClick);
      document.body.appendChild(below);
      // jsdom has no layout, so say what is stacked under the pointer
      document.elementsFromPoint = vi.fn(() => [getSprite("Busker"), below]);
    });

    afterEach(() => {
      isSpriteHit.mockReturnValue(true);
      below.remove();
      delete document.elementsFromPoint;
    });

    it("passes the click to whatever is underneath instead of opening the menu", () => {
      renderWithProviders(<NPC npc={staticNpc} />);
      fireEvent.click(getSprite("Busker"), { clientX: 320, clientY: 640 });

      expect(screen.queryByRole("button")).not.toBeInTheDocument();
      expect(onBelowClick).toHaveBeenCalledOnce();
      expect(onBelowClick.mock.calls[0][0]).toMatchObject({
        type: "click",
        clientX: 320,
        clientY: 640,
      });
    });

    it("passes double clicks through too", () => {
      renderWithProviders(<NPC npc={staticNpc} />);
      fireEvent.doubleClick(getSprite("Busker"), { clientX: 320, clientY: 640 });
      expect(onBelowClick.mock.calls[0][0]).toMatchObject({
        type: "dblclick",
        clientX: 320,
        clientY: 640,
      });
    });

    it("closes an open menu", () => {
      isSpriteHit.mockReturnValue(true);
      renderWithProviders(<NPC npc={staticNpc} />);
      fireEvent.click(getSprite("Busker"));
      expect(screen.getByRole("button")).toBeInTheDocument();

      isSpriteHit.mockReturnValue(false);
      fireEvent.click(getSprite("Busker"));
      expect(screen.queryByRole("button")).not.toBeInTheDocument();
    });

    it("gives a click on the drawn sprite to a hotspot under it, and shows no pointer there", () => {
      isSpriteHit.mockReturnValue(true);
      const hotspot = document.createElement("div");
      hotspot.className = "hotspot__area";
      const onHotspotClick = vi.fn();
      hotspot.addEventListener("click", onHotspotClick);
      document.body.appendChild(hotspot);
      document.elementsFromPoint = vi.fn(() => [getSprite("Busker"), below, hotspot]);

      renderWithProviders(<NPC npc={staticNpc} />);
      const npc = getSprite("Busker").closest(".npc");
      fireEvent.mouseMove(npc, { clientX: 320, clientY: 640 });
      expect(npc).not.toHaveClass("npc--hovered");
      fireEvent.click(getSprite("Busker"), { clientX: 320, clientY: 640 });

      expect(screen.queryByRole("button")).not.toBeInTheDocument();
      expect(onHotspotClick).toHaveBeenCalledOnce();
      expect(onBelowClick).not.toHaveBeenCalled();
      hotspot.remove();
    });

    it("only shows the pointer cursor over the drawn sprite", () => {
      renderWithProviders(<NPC npc={staticNpc} />);
      const npc = getSprite("Busker").closest(".npc");

      fireEvent.mouseMove(npc);
      expect(npc).not.toHaveClass("npc--hovered");

      isSpriteHit.mockReturnValue(true);
      fireEvent.mouseMove(npc);
      expect(npc).toHaveClass("npc--hovered");

      fireEvent.mouseLeave(npc);
      expect(npc).not.toHaveClass("npc--hovered");
    });
  });

  describe("sprite sheet animation", () => {
    beforeEach(() => {
      vi.useFakeTimers();
    });

    afterEach(() => {
      vi.useRealTimers();
      vi.restoreAllMocks();
    });

    it("starts on the idle row, sized to one frame", () => {
      renderWithProviders(<NPC npc={animatedNpc} />);
      const sprite = getSprite("Station Worker");
      expect(sprite).toHaveAttribute("data-animation", "breathe");
      expect(sprite.style.getPropertyValue("--row")).toBe("0");
      expect(sprite.style.getPropertyValue("--frames")).toBe("8");
      expect(sprite.style.getPropertyValue("--duration")).toBe("1000ms");
      expect(sprite.parentElement).toHaveStyle({
        width: "12.5rem",
        height: "22.625rem",
      });
    });

    it("cuts to an action after a few idle loops, then returns to idle", () => {
      vi.spyOn(Math, "random").mockReturnValue(0);
      renderWithProviders(<NPC npc={animatedNpc} />);

      act(() => vi.advanceTimersByTime(1999));
      expect(getSprite("Station Worker")).toHaveAttribute(
        "data-animation",
        "breathe",
      );

      act(() => vi.advanceTimersByTime(1));
      expect(getSprite("Station Worker")).toHaveAttribute(
        "data-animation",
        "check-watch",
      );
      expect(getSprite("Station Worker").style.getPropertyValue("--row")).toBe(
        "1",
      );

      act(() => vi.advanceTimersByTime(2000));
      expect(getSprite("Station Worker")).toHaveAttribute(
        "data-animation",
        "breathe",
      );
    });

    it("picks between the actions at random", () => {
      vi.spyOn(Math, "random").mockReturnValue(0.999);
      renderWithProviders(<NPC npc={animatedNpc} />);

      act(() => vi.advanceTimersByTime(5000));
      expect(getSprite("Station Worker")).toHaveAttribute(
        "data-animation",
        "scratch-chin",
      );
    });
  });
});

describe("NPC depth", () => {
  // The window is the canvas size, so screen and game coords match
  let feetY;
  let frank;
  beforeEach(() => {
    window.innerWidth = 1920;
    window.innerHeight = 980;
    frank = document.createElement("div");
    frank.id = "player-container";
    const frame = document.createElement("div");
    frame.className = "player-frame";
    frame.getBoundingClientRect = () => ({ bottom: feetY });
    frank.appendChild(frame);
    document.body.appendChild(frank);
  });
  afterEach(() => {
    frank.remove();
  });

  const npcBox = (container) => container.querySelector(".npc");

  it("is drawn over Frank while he stands further back than the NPC's feet", async () => {
    feetY = 650;
    const { container } = renderWithProviders(<NPC npc={staticNpc} />);
    await waitFor(() => expect(npcBox(container)).toHaveClass("npc--over-player"));
  });

  it("stays under Frank once he walks in front of the NPC", async () => {
    feetY = 650;
    const { container } = renderWithProviders(<NPC npc={staticNpc} />);
    await waitFor(() => expect(npcBox(container)).toHaveClass("npc--over-player"));

    feetY = 760;
    await waitFor(() => expect(npcBox(container)).not.toHaveClass("npc--over-player"));
  });

  it("reads feet given in rem", async () => {
    feetY = 650;
    const { container } = renderWithProviders(
      <NPC npc={{ ...staticNpc, position: { x: "10rem", y: "40rem" } }} />,
    );
    await new Promise((r) => setTimeout(r, 50));
    expect(npcBox(container)).not.toHaveClass("npc--over-player");
  });

  describe("on a patrol", () => {
    const photographer = {
      id: "soco",
      name: "SOCO",
      sprite: "soco.png",
      spriteSheet: {
        columns: 14,
        rows: 3,
        width: "10rem",
        height: "20rem",
        idle: { name: "still", row: 2, frames: 1, duration: 1000 },
        photograph: { name: "photograph", row: 0, frames: 14, duration: 2000, flashAt: 1000 },
        walk: { name: "walk", row: 1, frames: 8, duration: 800 },
        lens: { x: 20, y: -280 },
      },
      position: { x: "100px", y: "700px" },
      talkOptions: [{ id: "hello", line: "Hello", replies: ["Busy"] }],
      patrol: {
        interval: 20000,
        spots: [
          { x: "100px", y: "700px", face: "right", subjects: [{ x: "400px", y: "600px" }], talkPosition: { x: "0px", y: "720px" } },
          { x: "500px", y: "700px", face: "left", subjects: [{ x: "200px", y: "600px" }], talkPosition: { x: "600px", y: "720px" } },
        ],
      },
    };
    const npcEl = (container) => container.querySelector(".npc");

    beforeEach(() => {
      vi.useFakeTimers({ shouldAdvanceTime: true });
      // one photo per stop
      vi.spyOn(Math, "random").mockReturnValue(0);
    });

    afterEach(() => {
      vi.useRealTimers();
      vi.restoreAllMocks();
    });

    it("stands still at its spot, then takes a photo with a flash, then stands still again", () => {
      const { container } = renderWithProviders(<NPC npc={photographer} />);
      expect(npcEl(container)).toHaveStyle({ left: "100px", top: "700px" });
      expect(getSprite("SOCO")).toHaveAttribute("data-animation", "still");
      expect(screen.queryByTestId("camera-flash")).toBeNull();

      act(() => vi.advanceTimersByTime(3000));
      expect(getSprite("SOCO")).toHaveAttribute("data-animation", "photograph");
      expect(screen.getByTestId("camera-flash")).toHaveStyle({ left: "120px", top: "420px", animationDelay: "1000ms" });

      act(() => vi.advanceTimersByTime(2000));
      expect(getSprite("SOCO")).toHaveAttribute("data-animation", "still");
      expect(screen.queryByTestId("camera-flash")).toBeNull();
    });

    it("walks to the next spot after the interval, facing the way it goes, then faces that spot's way", () => {
      const { container } = renderWithProviders(<NPC npc={photographer} />);
      act(() => vi.advanceTimersByTime(20000));
      expect(getSprite("SOCO")).toHaveAttribute("data-animation", "walk");
      expect(npcEl(container)).toHaveStyle({ left: "500px" });
      expect(npcEl(container)).not.toHaveClass("npc--facing-left");

      act(() => vi.advanceTimersByTime(5000));
      expect(getSprite("SOCO")).toHaveAttribute("data-animation", "still");
      expect(npcEl(container)).toHaveClass("npc--facing-left");
    });

    it("with a depth, is drawn bigger further forward, growing as it walks, its camera flash with it", () => {
      const spots = [photographer.patrol.spots[0], { ...photographer.patrol.spots[1], y: "850px" }];
      // Frank's scale here runs from 0.5 at the back (600) to 1.4 at the front (900): 0.8 at 700, 1.25 at 850
      const npc = {
        ...photographer,
        depth: { top: 600, bottom: 900, scale: 1, backScale: 0.5, sizedAt: 700 },
        patrol: { ...photographer.patrol, spots },
      };
      const { container } = renderWithProviders(<NPC npc={npc} />);
      const frame = () => container.querySelector(".npc__sprite-frame");
      expect(frame().style.width).toBe("10rem");
      expect(frame().style.transition).toBe("none");

      act(() => vi.advanceTimersByTime(20000));
      // jsdom works the calc out
      expect(frame().style.width).toBe("calc(15.625rem)");
      expect(frame().style.height).toBe("calc(31.25rem)");
      expect(frame().style.transition).toMatch(/^width \d+ms linear, height \d+ms linear$/);

      act(() => vi.advanceTimersByTime(5000));
      expect(getSprite("SOCO")).toHaveAttribute("data-animation", "still");
      act(() => vi.advanceTimersByTime(3000));
      const flash = screen.getByTestId("camera-flash");
      expect(parseFloat(flash.style.left)).toBeCloseTo(468.75);
      expect(parseFloat(flash.style.top)).toBeCloseTo(412.5);
    });

    it("with a footprint, has Frank walk round it wherever it is", () => {
      const npc = { ...photographer, patrol: { ...photographer.patrol, footprint: { width: 60, depth: 40 } } };
      const { player, unmount } = renderWithProviders(<NPC npc={npc} />);
      expect(player.setMovingObstacle).toHaveBeenLastCalledWith("soco", { left: 70, right: 130, top: 660, bottom: 710 });

      act(() => vi.advanceTimersByTime(20000));
      expect(player.setMovingObstacle).toHaveBeenLastCalledWith("soco", { left: 470, right: 530, top: 660, bottom: 710 });

      unmount();
      expect(player.setMovingObstacle).toHaveBeenLastCalledWith("soco", null);
    });

    it("stands still, without photos, while Frank comes over and they talk, and Frank goes to that spot's talk position", async () => {
      const { container, player } = renderWithProviders(<NPC npc={photographer} />);
      fireEvent.click(getSprite("SOCO"));
      fireEvent.click(screen.getByRole("button"));
      expect(player.walkTo).toHaveBeenCalledWith("0px", "720px", expect.any(Function), { face: "right" });
      expect(screen.getByText("Hello")).toBeInTheDocument();

      act(() => vi.advanceTimersByTime(30000));
      expect(npcEl(container)).toHaveStyle({ left: "100px" });
      expect(getSprite("SOCO")).toHaveAttribute("data-animation", "still");
      expect(screen.queryByTestId("camera-flash")).toBeNull();
    });
  });
});
