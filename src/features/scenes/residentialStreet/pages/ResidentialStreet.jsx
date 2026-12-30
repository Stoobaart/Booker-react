import { useT } from "../../../i18n/hooks/useLanguage";
import { useEffect, useRef } from "react";
import { useDispatch } from "react-redux";
import { useLocation } from "react-router-dom";
import { setCurrentScene } from "../../../game/slices/gameSlice";
import WalkArea from "../../../../shared/components/WalkArea";
import Frank from "../../../player/components/Frank";
import NavigationItem from "../../../../shared/components/NavigationItem";
import Occluder from "../../../../shared/components/Occluder";
import NPC from "../../../../shared/components/NPC";
import Hotspot from "../../../../shared/components/Hotspot";
import TalkOverlay from "../../../dialogue/components/TalkOverlay";
import useTalkActions from "../../../dialogue/hooks/useTalkActions";
import useInspect from "../../../investigation/hooks/useInspect";
import DrivingCar from "../../../../shared/components/DrivingCar";
import Pedestrian from "../../../../shared/components/Pedestrian";
import RainOverlay from "../../../../shared/components/RainOverlay";
import RainSplashes from "../../../../shared/components/RainSplashes";
import useMusic from "../../../../shared/hooks/useMusic";
import useSideScroll from "../../../../shared/hooks/useSideScroll";
import ResidentialStreetImage from "../../../../assets/images/backgrounds/residential-street.png";
import rainAudio from "../../../../assets/music/rain-exterior.mp3";
import { STREET_WALK_SPEED } from "../../../player/utils/playerMath";
import { FRANK_SCALE, GROUND_TOP, STREET_WIDTH, arrivalFromFlat, arrivalFromStation, exits, hotspots, lampsOccluder, obstacles } from "../data/residentialStreetObjects";
import { trafficLanes } from "../data/residentialStreetTraffic";
import { pedestrianStreet, pedestrianTypes, pedestrians } from "../data/residentialStreetPedestrians";
import residentialStreetNPCs from "../data/residentialStreetNPCs";
import "./ResidentialStreet.scss";

function ResidentialStreet() {
  const t = useT();
  const dispatch = useDispatch();
  const worldRef = useRef(null);
  const location = useLocation();
  const fromFlat = location.state?.from === "/victims-flat-hallway";

  useMusic(rainAudio, { volume: 0.5 });
  useSideScroll(worldRef, STREET_WIDTH);

  const { showTalkOverlay, speech, isTyping, portrait, mood, runNextStep, setLinesAndSpeak } = useTalkActions();
  const inspect = useInspect(setLinesAndSpeak);

  useEffect(() => {
    dispatch(setCurrentScene("residential-street"));
  }, [dispatch]);

  return (
    <div
      id="game-container"
      className="game-container"
    >
      <div
        ref={worldRef}
        className="scene-world"
        style={{ width: `${STREET_WIDTH}px` }}
      >
        <section className="residential-street background">
          <img
            src={ResidentialStreetImage}
            alt={t("ui.backgrounds.residentialStreet")}
          />
        </section>

        <section className="foreground">
          <RainSplashes top={GROUND_TOP} width={STREET_WIDTH} />
          <WalkArea scene="residential-street" obstacles={obstacles} />
          <Frank
            scale={FRANK_SCALE.scale}
            backScale={FRANK_SCALE.backScale}
            speed={STREET_WALK_SPEED}
            startPosition={fromFlat ? arrivalFromFlat : arrivalFromStation}
            direction={fromFlat ? "down" : "left"}
          />
          {hotspots.map((hotspot) => (
            <Hotspot key={hotspot.id} {...hotspot} onInspect={() => inspect(hotspot)} />
          ))}
          {residentialStreetNPCs.map((npc) => (
            <NPC key={npc.id} npc={npc} onInspect={() => setLinesAndSpeak(npc.inspectLines)} />
          ))}
          {/* Before the lamps, which are always in front of them */}
          {pedestrians.map(({ id, delay }) => (
            <Pedestrian key={id} street={pedestrianStreet} types={pedestrianTypes} delay={delay} />
          ))}
          <Occluder {...lampsOccluder} />
          {exits.map(({ blockedLines, ...exit }) => (
            <NavigationItem key={exit.id} {...exit} onBlocked={blockedLines && (() => setLinesAndSpeak(blockedLines))} />
          ))}
        </section>
      </div>

      {/* Outside the scrolling world, so a car is only heard as it goes by */}
      {trafficLanes.map(({ id, ...lane }) => (
        <DrivingCar key={id} {...lane} />
      ))}
      <RainOverlay />
      {showTalkOverlay && (
        <TalkOverlay portrait={portrait} mood={mood} speech={speech} isTyping={isTyping} onNext={runNextStep} />
      )}
    </div>
  );
}

export default ResidentialStreet;
