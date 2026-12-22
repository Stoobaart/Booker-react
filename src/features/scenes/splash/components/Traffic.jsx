import "./Traffic.scss";

const SPEED = 9; // canvas px a second
const SPACING = 90; // canvas px between cars, on average

// Cars' lights along the busy roads' stretches that can be seen from above (paths in canvas px):
// headlights one way, tail lights the other
function Traffic({ lanes }) {
  return (
    <div className="traffic">
      {lanes.flatMap((lane, l) => {
        const duration = lane.length / SPEED;
        const cars = Math.max(1, Math.round(lane.length / SPACING));
        return Array.from({ length: cars }, (_, c) => (
          <span
            key={`${l}-${c}`}
            className={`traffic__car traffic__car--${lane.lights}`}
            style={{
              "--path": `path("${lane.path}")`,
              "--duration": `${duration}s`,
              "--delay": `${-duration * ((c + ((l * 7) % 10) / 10) / cars)}s`,
            }}
          />
        ));
      })}
    </div>
  );
}

export default Traffic;
