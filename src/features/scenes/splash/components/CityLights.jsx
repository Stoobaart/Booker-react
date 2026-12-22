import "./CityLights.scss";

// Windows going on and off, and the red warning lights on the towers and cranes blinking.
// Timings come from each light's index, so they stay out of step and the same each visit.
function CityLights({ lights }) {
  return (
    <div className="city-lights">
      {lights.map((light, i) => (
        <span
          key={i}
          className={`city-lights__light city-lights__light--${light.kind}`}
          style={{
            left: light.x,
            top: light.y,
            "--colour": light.colour,
            "--duration": light.kind === "beacon" ? `${2.2 + (i % 3) * 0.15}s` : `${5 + ((i * 37) % 23) / 2}s`,
            "--delay": `${-((i * 53) % 97) / 7}s`,
          }}
        />
      ))}
    </div>
  );
}

export default CityLights;
