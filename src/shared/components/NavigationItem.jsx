import { useNavigate, useLocation } from "react-router-dom";
import { usePlayer } from "../../features/player/context/PlayerContext";
import { screenToGame } from "../../features/player/utils/playerMath";
import "./NavigationItem.scss";

// onBlocked runs instead of changing scene. zIndex 2 puts it over the walk area.
// walkToClick sends Frank to the point clicked, for an exit too wide to have one spot.
function NavigationItem({ id, name, position, size, to, onBlocked, zIndex, walkTo: standAt, walkToClick }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { walkTo } = usePlayer();

  const handleClick = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const spot = () => {
      if (walkToClick) return screenToGame(e.clientX, e.clientY);
      if (standAt) return [parseFloat(standAt.x), parseFloat(standAt.y)];
      return screenToGame(rect.left + rect.width / 2, rect.bottom);
    };
    const [x, y] = spot();

    walkTo(x, y, () => {
      if (onBlocked) {
        onBlocked();
        return;
      }
      navigate(to, { state: { from: location.pathname } });
    });
  };

  return (
    <div
      className="navigation-item"
      key={id}
      id={id}
      name={name}
      style={{
        position: "absolute",
        left: position.x,
        top: position.y,
        width: size.width,
        height: size.height,
        zIndex,
      }}
      onClick={handleClick}
    ></div>
  );
}

export default NavigationItem;
