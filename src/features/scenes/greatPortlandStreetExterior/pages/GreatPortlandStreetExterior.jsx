import { useT } from "../../../i18n/hooks/useLanguage";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useLocation } from "react-router-dom";
import { setCurrentScene, setStoryProgress } from "../../../game/slices/gameSlice";
import { discoverNote } from "../../../investigation/slices/investigationSlice";
import WalkArea from "../../../../shared/components/WalkArea";
import Frank from "../../../player/components/Frank";
import NavigationItem from "../../../../shared/components/NavigationItem";
import DrivingCar from "../../../../shared/components/DrivingCar";
import RainOverlay from "../../../../shared/components/RainOverlay";
import RainSplashes from "../../../../shared/components/RainSplashes";
import { STREET_WALK_SPEED } from "../../../player/utils/playerMath";
import { trafficLanes } from "../data/greatPortlandStreetExteriorTraffic";
import { firstExitLines, wrongWayLines } from "../data/greatPortlandStreetExteriorLines";
import useMusic from "../../../../shared/hooks/useMusic";
import useTalkActions from "../../../dialogue/hooks/useTalkActions";
import TalkOverlay from "../../../dialogue/components/TalkOverlay";
import GreatPortlandStreetExteriorImage from "../../../../assets/images/backgrounds/great-portland-street-exterior.png";
import rainAudio from "../../../../assets/music/rain-exterior.mp3";

function GreatPortlandStreetExterior() {
  const t = useT();
  const dispatch = useDispatch();
  const location = useLocation();
  const fromStreet = location.state?.from === "/residential-street";

  const leftStation = useSelector((state) => state.game.storyProgress?.leftStation);
  const [firstExit] = useState(() => !leftStation);
  useMusic(rainAudio, { volume: 0.5 });

  const {
    showTalkOverlay,
    speech,
    isTyping,
    portrait,
    mood,
    runNextStep,
    setLinesAndSpeak,
  } = useTalkActions();

  useEffect(() => {
    dispatch(setCurrentScene("great-portland-street-exterior"));
  }, [dispatch]);

  // The timer also stops StrictMode's second effect run speaking twice.
  // Not marked until he's said it all, so a reload half-way through hears it again.
  useEffect(() => {
    if (!firstExit) return undefined;
    const timer = setTimeout(() => {
      setLinesAndSpeak(firstExitLines, () => {
        dispatch(setStoryProgress("leftStation"));
        dispatch(discoverNote("head-to-victims-flat"));
      });
    }, 600);
    return () => clearTimeout(timer);
  }, [dispatch, firstExit, setLinesAndSpeak]);

  const navItems = [
    {
      id: "to-underground",
      name: "Great Portland Street Underground",
      description: "Enter the underground station",
      position: { x: "57rem", y: "23rem" },
      size: { width: "7rem", height: "11rem" },
      to: "/great-portland-street-ticket-hall",
    },
    {
      id: "to-residential-street",
      name: "Residential street",
      description: "Walk along the street",
      position: { x: "0rem", y: "0rem" },
      size: { width: "6rem", height: "980px" },
      zIndex: 2,
      walkTo: { x: "48px", y: "640px" },
      to: "/residential-street",
    },
  ];

  return (
    <div
      id="game-container"
      className="game-container"
    >
      <section className="great-portland-street-exterior background">
        <img
          src={GreatPortlandStreetExteriorImage}
          alt={t("ui.backgrounds.exterior")}
        />
      </section>

      <section className="foreground">
        <RainSplashes top={572} />
        <WalkArea scene="great-portland-street-exterior" />
        <Frank
          scale={0.65}
          backScale={0.9}
          speed={STREET_WALK_SPEED}
          startPosition={fromStreet ? { x: "0rem", y: "12rem" } : { x: "44.5%", y: "12rem" }}
          direction={fromStreet ? "right" : ""}
        />
        {trafficLanes.map(({ id, ...lane }) => (
          <DrivingCar key={id} {...lane} />
        ))}
        {/* No way out until he's said his first lines: one taken in the pause before them would cut them off */}
        {leftStation && (
          <>
            {navItems.map((nav) => (
              <NavigationItem
                key={nav.id}
                id={nav.id}
                name={nav.name}
                description={nav.description}
                position={nav.position}
                size={nav.size}
                zIndex={nav.zIndex}
                walkTo={nav.walkTo}
                to={nav.to}
              />
            ))}
            <NavigationItem
              id="to-regents-park"
              name="Regent's Park"
              position={{ x: "1472px", y: "0px" }}
              size={{ width: "448px", height: "980px" }}
              zIndex={2}
              walkToClick
              onBlocked={() => setLinesAndSpeak(wrongWayLines)}
            />
          </>
        )}
        {showTalkOverlay && (
          <TalkOverlay
            portrait={portrait}
            mood={mood}
            speech={speech}
            isTyping={isTyping}
            onNext={runNextStep}
          />
        )}
      </section>

      <RainOverlay />
    </div>
  );
}

export default GreatPortlandStreetExterior;
