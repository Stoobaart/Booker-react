import { useEffect, useRef, useState } from "react";
import { screenToGame } from "../utils/playerMath";

const feetY = (element) => screenToGame(0, element.getBoundingClientRect().bottom)[1];

// Checked every frame: a walk is a CSS transition, with no React state along the way.
// getBaseY gives the line Frank's feet are compared with, or null to leave it as it was.
const usePlayerBehindLine = (getBaseY) => {
  const [behind, setBehind] = useState(false);
  const baseY = useRef(getBaseY);
  useEffect(() => {
    baseY.current = getBaseY;
  });

  useEffect(() => {
    let frame;
    const check = () => {
      const playerFrame = document.querySelector("#player-container .player-frame");
      const line = baseY.current();
      if (playerFrame && line != null) setBehind(feetY(playerFrame) < line);
      frame = requestAnimationFrame(check);
    };
    check();
    return () => cancelAnimationFrame(frame);
  }, []);

  return behind;
};

// Whether Frank's feet are further up the screen than baseY
const usePlayerBehind = (baseY) => usePlayerBehindLine(() => baseY);

// The same against the bottom of an element on the move (a passer-by mid-transition), wherever it is this frame
export const usePlayerBehindElement = (ref) => usePlayerBehindLine(() => (ref.current ? feetY(ref.current) : null));

export default usePlayerBehind;
