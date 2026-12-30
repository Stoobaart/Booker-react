import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { startNewGame } from "../../../game/slices/gameSlice";
import startPoints from "../../../game/data/startPoints";
import { loadGame, hasSaveGame } from "../../../../shared/utils/saveGame";
import {
  restoreSave,
  routeForScene,
} from "../../../../shared/utils/restoreSave";
import dickGif from "../../../../assets/images/sprites/dick.gif";
import rainGif from "../../../../assets/images/backgrounds/rain.gif";
import footstepsAudio from "../../../../assets/music/footsteps.mp3";
import introAudio from "../../../../assets/music/intro.mp3";
import { playSound, pauseSound } from "../../../../shared/utils/gameAudio";
import { enterFullscreen } from "../../../../shared/utils/fullscreen";
import LondonNight from "../components/LondonNight";
import LanguagePicker from "../../../i18n/components/LanguagePicker";
import { useT } from "../../../i18n/hooks/useLanguage";
import "./SplashScreen.scss";

// The menu takes no clicks until the start screen has had this long to appear
export const MENU_DELAY_MS = 2000;

function SplashScreen() {
  const t = useT();
  const [gameEntered, setGameEntered] = useState(false);
  const [showLogo, setShowLogo] = useState(true);
  const [fadeOut, setFadeOut] = useState(false);
  const [confirmingNewGame, setConfirmingNewGame] = useState(false);
  const [menuReady, setMenuReady] = useState(false);

  const navigate = useNavigate();
  const dispatch = useDispatch();
  const footstepsAudioRef = useRef(new Audio(footstepsAudio));
  const introAudioRef = useRef(new Audio(introAudio));
  const saveExists = hasSaveGame();

  const startScreenShown = gameEntered && !showLogo;
  useEffect(() => {
    if (!startScreenShown) return;
    const timer = setTimeout(() => setMenuReady(true), MENU_DELAY_MS);
    return () => clearTimeout(timer);
  }, [startScreenShown]);

  const handleEnterGame = () => {
    enterFullscreen().catch(() => {});
    playSound(footstepsAudioRef.current).catch(() => {});
    setGameEntered(true);
    showLogo &&
      setTimeout(() => {
        handleSkipLogo();
      }, 8000);
  };

  const handleSkipLogo = () => {
    pauseSound(footstepsAudioRef.current);
    introAudioRef.current.loop = true;
    playSound(introAudioRef.current).catch(() => {});
    setShowLogo(false);
  };

  const fadeOutIntro = () => {
    setFadeOut(true);
    const fadeAudio = setInterval(() => {
      const audio = introAudioRef.current;
      if (audio.volume > 0.05) {
        audio.volume -= 0.05;
      } else {
        audio.volume = 0;
        pauseSound(audio);
        clearInterval(fadeAudio);
      }
    }, 150);
  };

  const handleStartGame = () => {
    // A previous game can still be in the store if its save was deleted without a reload
    dispatch(startNewGame());
    fadeOutIntro();
    navigate("/great-portland-street");
  };

  const startFrom = (save) => {
    restoreSave(dispatch, save);
    fadeOutIntro();
    navigate(routeForScene(save.game.currentScene));
  };

  const handleContinueGame = () => {
    const save = loadGame();
    if (save) startFrom(save);
  };

  return (
    <>
      {!gameEntered && (
        <div className="public-service-announcement_container">
          <h1 className="text">{t("ui.splash.headphones")}</h1>
          <button className="menu-btn" onClick={handleEnterGame}>
            {t("ui.splash.enter")}
          </button>
        </div>
      )}
      {gameEntered && showLogo && (
        <>
          <div className="logo_container">
            <div className="dick_container">
              <img className="dick" src={dickGif} alt="" />
            </div>
            <div className="logo_title">STUBALLS GAMES</div>
          </div>
          <div className="logo_overlay" onClick={handleSkipLogo}></div>
        </>
      )}
      {gameEntered && !showLogo && (
        <div className={`start-screen ${fadeOut && "fade-out"}`}>
          <div className="title-and-btns">
            <div className="title">Booker</div>
            <div className="start-screen__menu" inert={!menuReady}>
              <div className="btns-container">
                {confirmingNewGame ? (
                  <div
                    className="new-game-confirm"
                    role="alertdialog"
                    aria-labelledby="new-game-confirm-text"
                  >
                    <p
                      id="new-game-confirm-text"
                      className="new-game-confirm__text"
                    >
                      {t("ui.splash.confirmNewGame")}
                    </p>
                    <div className="new-game-confirm__btns">
                      <button className="menu-btn" onClick={handleStartGame}>
                        {t("ui.splash.startNewGame")}
                      </button>
                      <button
                        className="menu-btn"
                        onClick={() => setConfirmingNewGame(false)}
                      >
                        {t("ui.splash.cancel")}
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    {saveExists && (
                      <button className="menu-btn" onClick={handleContinueGame}>
                        {t("ui.splash.continue")}
                      </button>
                    )}
                    <button
                      className="menu-btn"
                      onClick={
                        saveExists
                          ? () => setConfirmingNewGame(true)
                          : handleStartGame
                      }
                    >
                      {t("ui.splash.newGame")}
                    </button>
                  </>
                )}
              </div>
              {import.meta.env.DEV && (
                <div
                  className="dev-start-points"
                  title="Development only. Replaces your saved game."
                >
                  <div className="dev-start-points__heading">Start from…</div>
                  {startPoints.map((point) => (
                    <button
                      key={point.id}
                      className="menu-btn dev-start-points__btn"
                      onClick={() => startFrom(point.save)}
                    >
                      {point.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
          <LanguagePicker />
          <img className="rain" src={rainGif} alt="" />
          <LondonNight />
        </div>
      )}
    </>
  );
}

export default SplashScreen;
