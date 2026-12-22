import londonNight from "../../../../assets/images/backgrounds/london-night.png";
import londonCloud from "../../../../assets/images/backgrounds/london-night-cloud.png";
import lights from "../data/londonLights.json";
import traffic from "../data/londonTraffic.json";
import CityLights from "./CityLights";
import Traffic from "./Traffic";
import "./LondonNight.scss";

// The splash screen's backdrop: London from above at night (tools/backgrounds/london-night.py)
function LondonNight() {
  return (
    <div className="london-night" aria-hidden="true">
      <img className="london-night__city" src={londonNight} alt="" />
      <Traffic lanes={traffic} />
      <CityLights lights={lights} />
      <div className="london-night__cloud" style={{ "--cloud": `url(${londonCloud})` }} />
      <div
        className="london-night__cloud london-night__cloud--high"
        style={{ "--cloud": `url(${londonCloud})` }}
      />
    </div>
  );
}

export default LondonNight;
