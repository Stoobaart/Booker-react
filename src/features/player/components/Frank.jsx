import { useEffect, useRef } from "react";
import { useSelector, useDispatch } from "react-redux";
import { selectPlayerPosition, setPlayerPosition, setPlayerDirection } from "../../game/slices/gameSlice";
import useFrankIdle from "../hooks/useFrankIdle";
import { pauseFootsteps } from "../hooks/usePlayerActions";
import { DEPTH_SCALE_BACK, getDepthScale } from "../utils/playerMath";
import frankSprite from "../../../assets/images/sprites/frank.png";
import "./Frank.scss";

// backScale: his size at the back of the walk area, relative to scale
// speed: how much faster than usual he crosses the floor, for the long streets; his walk cycle stays the same
const Frank = ({ scale = 1, backScale = DEPTH_SCALE_BACK, speed = 1, startPosition, direction = "" }) => {
  const initialized = useRef(false);
  const savedPosition = useSelector(selectPlayerPosition);
  const savedDirection = useSelector((state) => state.game.playerDirection);
  const dispatch = useDispatch();
  useFrankIdle();

  // Leaving a scene mid-walk mustn't leave his footsteps going in the next one
  useEffect(() => pauseFootsteps, []);

  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;

    const container = document.getElementById("player-container");
    const walkArea = document.getElementById("walk-area");
    if (!container) return;

    const position = savedPosition || startPosition;
    if (position) {
      container.style.top = position.y;
      container.style.left = position.x;
    }

    if (savedPosition) {
      dispatch(setPlayerPosition(null));
    }
    if (savedDirection) {
      dispatch(setPlayerDirection(null));
    }

    if (walkArea) {
      const walkRect = walkArea.getBoundingClientRect();
      const containerRect = container.getBoundingClientRect();
      const feetY = containerRect.bottom;
      const depthScale = getDepthScale(
        (feetY - walkRect.top) / walkRect.height,
        scale,
        backScale,
      );
      container.style.setProperty("--depth-scale", depthScale);
    } else {
      container.style.setProperty("--depth-scale", scale);
    }
  });

  return (
    <div
      id="player-container"
      data-base-scale={scale}
      data-back-scale={backScale}
      data-speed={speed}
    >
      <div className="player-frame">
        <div
          id="player-sprite"
          className={`standing ${savedDirection ?? direction}`}
          style={{ backgroundImage: `url(${frankSprite})` }}
        />
      </div>
    </div>
  );
};

export default Frank;
