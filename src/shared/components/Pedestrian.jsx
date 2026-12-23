import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { usePlayerBehindElement } from "../../features/player/hooks/usePlayerBehind";
import { coatColors, umbrellaColors, umbrellaWeights } from "../data/pedestrianColors";
import {
  PIXEL_HEIGHT,
  PIXEL_WIDTH,
  cycleTime,
  depthScaleAt,
  legTime,
  pickLook,
  planCrossing,
} from "../utils/pedestrianWalk";
import "./Pedestrian.scss";

const LAYERS = ["body", "coat", "umbrella"];

const between = ([min, max]) => min + Math.random() * (max - min);

// A type's scale makes them a little smaller than Frank
const sizeAt = (point, street, type) => depthScaleAt(point[1], street.depth) * type.scale;

// Someone walking the length of the street and back again, now and then, each time in a new look.
const Pedestrian = ({ street, types, delay = 0 }) => {
  const [crossing, setCrossing] = useState(null);
  const [wait, setWait] = useState(delay);
  const ref = useRef(null);

  useEffect(() => {
    if (crossing) return;
    const timeout = setTimeout(() => {
      setCrossing({ ...planCrossing(street), look: pickLook(types, coatColors, umbrellaColors, Math.random, umbrellaWeights), leg: 0 });
    }, wait);
    return () => clearTimeout(timeout);
  }, [crossing, wait, street, types]);

  const leg = crossing?.leg ?? 0;
  const from = crossing && (leg === 0 ? crossing.start : crossing.path[leg - 1]);
  const to = crossing?.path[leg];
  const legMs = crossing ? legTime(from, to, crossing.speed) : 0;

  // An animation, not a transition and a timer: the next leg starts when this one has really ended,
  // as a timer held back in a background tab would leave them walking on the spot at the leg's end
  useLayoutEffect(() => {
    if (!crossing) return;
    const { type } = crossing.look;
    const keyframe = (point) => ({ left: `${point[0]}px`, top: `${point[1]}px`, "--depth-scale": sizeAt(point, street, type) });
    const walk = ref.current.animate([keyframe(from), keyframe(to)], { duration: legMs, easing: "linear" });
    walk.finished
      .then(() => {
        if (leg + 1 < crossing.path.length) {
          setCrossing((c) => ({ ...c, leg: c.leg + 1 }));
        } else {
          setCrossing(null);
          setWait(between(street.rest));
        }
      })
      .catch(() => {});
    return () => walk.cancel();
  }, [crossing, leg, from, to, legMs, street]);

  // Their feet where they are now, partway along the leg, not where it ends
  const playerBehind = usePlayerBehindElement(ref);
  if (!crossing) return null;

  const { look, speed } = crossing;
  const { type } = look;
  const heading = to[0] < from[0] ? "left" : "right";
  const size = sizeAt(to, street, type);
  const filters = { coat: look.coat, umbrella: look.umbrella };

  return (
    <div
      ref={ref}
      className={`pedestrian pedestrian--${heading}${playerBehind ? " pedestrian--over-player" : ""}`}
      data-type={type.id}
      style={{
        left: `${to[0]}px`,
        top: `${to[1]}px`,
        "--depth-scale": size,
        "--frame-width": `${type.frameWidth * PIXEL_WIDTH}px`,
        "--frame-height": `${type.frameHeight * PIXEL_HEIGHT}px`,
        "--frames": type.frames,
        "--cycle": `${cycleTime(type.stride, size, speed)}ms`,
      }}
    >
      <div className="pedestrian__shadow">
        <div className="pedestrian__frame">
          {LAYERS.map((layer) => (
            <div
              key={layer}
              className={`pedestrian__layer pedestrian__layer--${layer}`}
              style={{ backgroundImage: `url(${type.sprite})`, filter: filters[layer] }}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default Pedestrian;
