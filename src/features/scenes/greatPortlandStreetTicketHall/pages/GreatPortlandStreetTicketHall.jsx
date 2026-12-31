import { useT } from "../../../i18n/hooks/useLanguage";
import { useLocation } from "react-router-dom";
import "./GreatPortlandStreetTicketHall.scss";
import WalkArea from "../../../../shared/components/WalkArea";
import Frank from "../../../player/components/Frank";
import GreatPortlandStreetTicketHallImage from "../../../../assets/images/backgrounds/great-portland-street-ticket-hall.png";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { setCurrentScene, setStoryProgress } from "../../../game/slices/gameSlice";
import useTalkActions from "../../../dialogue/hooks/useTalkActions";
import useInspect from "../../../investigation/hooks/useInspect";
import useMusic from "../../../../shared/hooks/useMusic";
import TalkOverlay from "../../../dialogue/components/TalkOverlay";
import NavigationItem from "../../../../shared/components/NavigationItem";
import NPC from "../../../../shared/components/NPC";
import NPCDialogueModal from "../../../../shared/components/NPCDialogueModal";
import StreetDoorway from "../components/StreetDoorway";
import TicketGate from "../components/TicketGate";
import Occluder from "../../../../shared/components/Occluder";
import undergroundAmbience from "../../../../assets/music/underground-ambience.mp3";
import rainAudio from "../../../../assets/music/rain-exterior.mp3";
import { barrierLocked, obstacles, occluders, platformExits, streetDoorway } from "../data/greatPortlandStreetTicketHallObjects";
import greatPortlandStreetTicketHallNPCs from "../data/greatPortlandStreetTicketHallNPCs";
import { reportTutorialAction } from "../../../tutorial/slices/tutorialSlice";

const derek = greatPortlandStreetTicketHallNPCs.find((npc) => npc.id === "station-worker");

function GreatPortlandStreetTicketHall() {
  const t = useT();
  const dispatch = useDispatch();
  const location = useLocation();
  const fromExterior =
    location.state?.from === "/great-portland-street-exterior";
  const barrierReleased = useSelector(
    (state) => state.game.storyProgress?.barrierReleased,
  );
  // Derek speaks once the gate he released has swung open
  const [showReleasedLines, setShowReleasedLines] = useState(false);
  useMusic(undergroundAmbience, { volume: 0.2 });
  useMusic(rainAudio, { volume: 0.12 });

  useEffect(() => {
    dispatch(setCurrentScene("great-portland-street-ticket-hall"));
  }, [dispatch]);

  const {
    showTalkOverlay,
    speech,
    isTyping,
    portrait,
    mood,
    runNextStep,
    setLinesAndSpeak,
  } = useTalkActions();
  const inspect = useInspect(setLinesAndSpeak);

  return (
    <div
      id="game-container"
      className="game-container"
    >
      <section className="great-portland-street-ticket-hall background">
        <StreetDoorway {...streetDoorway} />
        <img
          src={GreatPortlandStreetTicketHallImage}
          alt={t("ui.backgrounds.ticketHall")}
        />
      </section>

      <section className="foreground">
        <WalkArea scene="great-portland-street-ticket-hall" obstacles={obstacles} />
        <TicketGate open={Boolean(barrierReleased)} onOpened={() => setShowReleasedLines(true)} />
        {/* The photo is taken from far back, so Frank is larger than elsewhere */}
        <Frank
          scale={1.35}
          startPosition={
            fromExterior ? { x: "50.5rem", y: "12.75rem" } : { x: "76.161px", y: "482.817px" }
          }
          direction={fromExterior ? "down" : "up"}
        />
        {showTalkOverlay && (
          <TalkOverlay
            portrait={portrait}
            mood={mood}
            speech={speech}
            isTyping={isTyping}
            onNext={runNextStep}
          />
        )}
        {greatPortlandStreetTicketHallNPCs.map((npc) => (
          <NPC
            key={npc.id}
            npc={npc}
            onInspect={npc.inspectLines && (() => inspect({ lines: npc.inspectLines, noteId: npc.inspectNoteId }))}
          />
        ))}
        {/* after the NPCs, so the right pillar covers Derek */}
        {occluders.map((occluder) => (
          <Occluder key={occluder.id} {...occluder} />
        ))}
        {showReleasedLines && (
          <NPCDialogueModal
            npc={derek}
            script={derek.releasedLines}
            onClose={() => {
              setShowReleasedLines(false);
              dispatch(reportTutorialAction("released-lines-heard"));
            }}
          />
        )}
        <NavigationItem
          id="to-street"
          name="Great Portland Street exterior"
          description="Go through the ticket barriers to Great Portland Street"
          position={{ x: "50rem", y: "17rem" }}
          size={{ width: "13.5rem", height: "18rem" }}
          walkTo={{ x: "930px", y: "640px" }}
          to="/great-portland-street-exterior"
          onBlocked={barrierReleased ? undefined : () => {
            dispatch(setStoryProgress("triedBarrier"));
            inspect(barrierLocked);
          }}
        />
        {platformExits.map((exit) => (
          <NavigationItem
            key={exit.id}
            id={exit.id}
            name="Great Portland Street platform"
            description="Head back down to the platform"
            position={exit.position}
            size={exit.size}
            zIndex={2}
            walkToClick={exit.walkToClick}
            to="/great-portland-street"
          />
        ))}
      </section>
    </div>
  );
}

export default GreatPortlandStreetTicketHall;
