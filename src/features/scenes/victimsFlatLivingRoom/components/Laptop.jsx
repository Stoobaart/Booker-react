import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import GameModal from "../../../../shared/components/GameModal";
import { setStoryProgress } from "../../../game/slices/gameSlice";
import { discoverNote } from "../../../investigation/slices/investigationSlice";
import { BROWSER_NAME, CLOCK, OS_NAME, ads, browserHistory, forecast, sites, ticker, visitById } from "../data/laptop";
import { canGoBack, canGoForward, currentPage, goBack, goForward, goTo, startNav } from "../utils/browserNav";
import { LAPTOP_PASSWORD, victim } from "../data/victim";
import { useT } from '../../../i18n/hooks/useLanguage';
import "./Laptop.scss";

export const HISTORY_NOTE_ID = "flat-living-room-browser-history";
// Frank can't guess at his password until the neighbour has let slip the son's name
export const PASSWORD_CLUE_FLAG = "samNameRevealed";

const isPassword = (guess) => guess.trim().toLowerCase() === LAPTOP_PASSWORD.toLowerCase();

const GateIcon = () => (
  <span className="laptop__gate-icon" aria-hidden="true">
    <span />
    <span />
    <span />
  </span>
);

const LockScreen = ({ canGuess, onUnlock }) => {
  const t = useT();
  const [guess, setGuess] = useState("");
  const [wrong, setWrong] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!canGuess || !guess) return;
    if (isPassword(guess)) return onUnlock();
    setWrong(true);
    setGuess("");
  };

  return (
    <div className="laptop__lock">
      <div className="laptop__lock-brand">
        <GateIcon />
        {OS_NAME}
      </div>
      <div className="laptop__user-tile" aria-hidden="true" />
      <div className="laptop__user-name">{victim.firstName}</div>
      <form className="laptop__login" onSubmit={handleSubmit}>
        <input
          className="laptop__password"
          type="password"
          aria-label={t("ui.laptop.password")}
          placeholder={t("ui.laptop.password")}
          value={guess}
          disabled={!canGuess}
          autoFocus={canGuess}
          onChange={(e) => {
            setGuess(e.target.value);
            setWrong(false);
          }}
        />
        <button className="laptop__login-button" type="submit" aria-label={t("ui.laptop.logIn")} disabled={!canGuess}>
          ▶
        </button>
      </form>
      {wrong && <div className="laptop__lock-error">{t("ui.laptop.wrongPassword")}</div>}
      {!canGuess && (
        <p className="laptop__frank-says">{t("ui.laptop.noClue")}</p>
      )}
    </div>
  );
};

const History = ({ onOpen }) => {
  const t = useT();
  return (
    <div className="laptop__history">
      <div className="laptop__history-header">{t("ui.laptop.history")}</div>
      <ol className="laptop__history-days">
        {browserHistory.map(({ day, visits }) => (
          <li key={day}>
            <h3 className="laptop__history-day">{t(day)}</h3>
            <ol className="laptop__history-visits">
              {visits.map((visit) => (
                <li key={visit.id}>
                  <button className="laptop__visit" data-visit-id={visit.id} onClick={() => onOpen(visit.id)}>
                    <span className="laptop__visit-time">{visit.time}</span>
                    <span className="laptop__visit-title">{t(visit.title)}</span>
                    <span className="laptop__visit-site">{visit.site}</span>
                  </button>
                </li>
              ))}
            </ol>
          </li>
        ))}
      </ol>
    </div>
  );
};

const S = "scenes.laptop.sites";
const indexes = (n) => Array.from({ length: n }, (_, i) => i);

const Ad = ({ id }) => {
  const t = useT();
  const { brand, picture, text } = ads[id];
  return (
    <div className={`laptop__ad laptop__ad--${id}`}>
      <span className="laptop__ad-label">{t("scenes.laptop.ads.label")}</span>
      <img className="laptop__ad-picture" src={picture} alt="" draggable={false} />
      <span className="laptop__ad-brand">{brand}</span>
      <span className="laptop__ad-text">{t(text)}</span>
    </div>
  );
};

// Each kind of site dresses its masthead its own way
const SiteHeader = ({ look, masthead, visit }) => {
  const t = useT();
  if (look === "herald") return (
    <header className="laptop__site-header">
      <div className="laptop__dateline">
        <span>{t(visit.day)} 2010</span>
        <span>{t(`${S}.herald.tagline`)}</span>
      </div>
      <div className="laptop__masthead">{masthead}</div>
      <nav className="laptop__sections">
        {indexes(4).map((i) => <span key={i}>{t(`${S}.herald.sections.${i}`)}</span>)}
      </nav>
    </header>
  );
  if (look === "courier") return (
    <header className="laptop__site-header">
      <div className="laptop__masthead">{masthead}</div>
      <div className="laptop__strap">{t(`${S}.courier.strap`)}</div>
    </header>
  );
  if (look === "capital") return (
    <header className="laptop__site-header">
      <div className="laptop__masthead">{masthead}</div>
      <div className="laptop__tagline">{t(`${S}.capital.tagline`)}</div>
      <ul className="laptop__ticker">
        {ticker.map(({ code, change }) => (
          <li key={code} className={change.startsWith("-") ? "laptop__ticker--down" : "laptop__ticker--up"}>
            {code} <b>{change}</b>
          </li>
        ))}
      </ul>
    </header>
  );
  if (look === "news-now") return (
    <header className="laptop__site-header">
      <div className="laptop__masthead">{masthead}</div>
      <nav className="laptop__tabs">
        {indexes(5).map((i) => <span key={i} className={i === 0 ? "laptop__tab--on" : undefined}>{t(`${S}.news-now.tabs.${i}`)}</span>)}
      </nav>
      <div className="laptop__breaking"><b>{t(`${S}.news-now.breaking`)}</b> {t(visit.day)}</div>
    </header>
  );
  return (
    <header className="laptop__site-header">
      <img className="laptop__site-logo" src={forecast.at(-1).icon} alt="" draggable={false} />
      <div className="laptop__masthead">{masthead}</div>
    </header>
  );
};

const Forecast = () => {
  const t = useT();
  return (
    <div className="laptop__forecast">
      <h3 className="laptop__forecast-title">{t(`${S}.weatherline.title`)}</h3>
      <ol className="laptop__forecast-days">
        {forecast.map(({ day, icon, high }) => (
          <li key={day} className="laptop__forecast-day">
            <span>{t(day)}</span>
            <img src={icon} alt="" draggable={false} />
            <b>{high}°C</b>
          </li>
        ))}
      </ol>
    </div>
  );
};

// UK News Now's other stories in his history, each one a link
const MostRead = ({ visit, onOpen }) => {
  const t = useT();
  const others = Object.values(visitById).filter((v) => v.site === visit.site && v.id !== visit.id);
  return (
    <div className="laptop__most-read">
      <h3>{t(`${S}.news-now.mostRead`)}</h3>
      <ol>
        {others.map((v) => (
          <li key={v.id}>
            <button className="laptop__most-read-link" data-visit-id={v.id} onClick={() => onOpen(v.id)}>{t(v.title)}</button>
          </li>
        ))}
      </ol>
    </div>
  );
};

// The first theft story he reads notes his interest in it, for the board; each adds what it says to the notebook
const SitePage = ({ visit, onOpen }) => {
  const t = useT();
  const dispatch = useDispatch();
  const site = sites[visit.site];

  useEffect(() => {
    if (!visit.noteId) return;
    dispatch(discoverNote(HISTORY_NOTE_ID));
    dispatch(discoverNote(visit.noteId));
  }, [dispatch, visit.noteId]);
  return (
    <article className={`laptop__site laptop__site--${site.look}`}>
      <SiteHeader look={site.look} masthead={site.masthead} visit={visit} />
      <div className="laptop__site-body">
        <div className="laptop__story">
          {visit.exclusive && <span className="laptop__kicker">{t(`${S}.courier.kicker`)}</span>}
          <h2 className="laptop__headline">{t(visit.title)}</h2>
          {visit.picture && <img className="laptop__photo" src={visit.picture} alt="" draggable={false} />}
          {site.look === "weatherline" && <Forecast />}
          <p className="laptop__article-body">{t(visit.body)}</p>
        </div>
        <aside className="laptop__sidebar">
          {site.look === "news-now" && <MostRead visit={visit} onOpen={onOpen} />}
          {site.ads.map((id) => <Ad key={id} id={id} />)}
        </aside>
      </div>
    </article>
  );
};

const StartPage = ({ onSearch }) => {
  const t = useT();
  const [query, setQuery] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (query.trim()) onSearch(query.trim());
  };

  return (
    <div className="laptop__start-page">
      <div className="laptop__start-logo">{BROWSER_NAME}</div>
      <form className="laptop__search-form" onSubmit={handleSubmit}>
        <input
          className="laptop__search"
          type="text"
          aria-label={t("ui.laptop.search")}
          placeholder={t("ui.laptop.search")}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <button className="laptop__search-button" type="submit">{t("ui.laptop.searchButton")}</button>
      </form>
    </div>
  );
};

// No internet in the flat: every search ends here, pointing at what he did read
const NoConnection = ({ query, onOpenHistory }) => {
  const t = useT();
  return (
    <div className="laptop__no-connection">
      <h2 className="laptop__no-connection-title">{t("ui.laptop.noConnection")}</h2>
      <p>{t("ui.laptop.searchFailed", { query })}</p>
      <p>{t("ui.laptop.historyHint")}</p>
      <button className="laptop__history-button" onClick={onOpenHistory}>{t("ui.laptop.openHistory")}</button>
    </div>
  );
};

const addressOf = (page) => {
  if (page.kind === "article") {
    const { site } = visitById[page.visitId];
    return `${site}/${sites[site].section}/${page.visitId}`;
  }
  if (page.kind === "search") return `wayfarer://search?q=${encodeURIComponent(page.query)}`;
  return `wayfarer://${page.kind}`;
};

const Browser = ({ onClose }) => {
  const t = useT();
  const [nav, setNav] = useState(startNav);
  const page = currentPage(nav);

  const show = (next) => setNav((current) => goTo(current, next));
  const openHistory = () => show({ kind: "history" });

  return (
    <div className="laptop__window" role="dialog" aria-label={BROWSER_NAME}>
      <div className="laptop__title-bar">
        <span>{BROWSER_NAME}</span>
        <button className="laptop__window-close" aria-label={t("ui.laptop.close", { name: BROWSER_NAME })} onClick={onClose}>
          ✕
        </button>
      </div>
      <div className="laptop__toolbar">
        <button className="laptop__nav" disabled={!canGoBack(nav)} aria-label={t("ui.laptop.back")} onClick={() => setNav(goBack)}>◀</button>
        <button className="laptop__nav" disabled={!canGoForward(nav)} aria-label={t("ui.laptop.forward")} onClick={() => setNav(goForward)}>▶</button>
        <div className="laptop__address">{addressOf(page)}</div>
        <button className="laptop__history-button" onClick={openHistory}>
          {t("ui.laptop.history")}
        </button>
      </div>
      <div className="laptop__page">
        {page.kind === "start" && <StartPage onSearch={(query) => show({ kind: "search", query })} />}
        {page.kind === "search" && <NoConnection query={page.query} onOpenHistory={openHistory} />}
        {page.kind === "history" && <History onOpen={(visitId) => show({ kind: "article", visitId })} />}
        {page.kind === "article" && <SitePage key={page.visitId} visit={visitById[page.visitId]} onOpen={(visitId) => show({ kind: "article", visitId })} />}
      </div>
    </div>
  );
};

const Desktop = () => {
  const [browserOpen, setBrowserOpen] = useState(false);

  return (
    <div className="laptop__desktop">
      <button className="laptop__icon" onClick={() => setBrowserOpen(true)}>
        <span className="laptop__browser-icon" aria-hidden="true" />
        {BROWSER_NAME}
      </button>
      {browserOpen && <Browser onClose={() => setBrowserOpen(false)} />}
      <div className="laptop__taskbar">
        <span className="laptop__start">
          <GateIcon />
          {OS_NAME}
        </span>
        {browserOpen && <span className="laptop__task">{BROWSER_NAME}</span>}
        <span className="laptop__clock">{CLOCK}</span>
      </div>
    </div>
  );
};

// The victim's laptop: locked until Frank guesses the password, then a desktop with a browser, its history and the pages in it
const Laptop = ({ onClose }) => {
  const dispatch = useDispatch();
  const unlocked = useSelector((state) => Boolean(state.game.storyProgress?.laptopUnlocked));
  const canGuess = useSelector((state) => Boolean(state.game.storyProgress?.[PASSWORD_CLUE_FLAG]));

  return (
    <GameModal className="laptop" onClose={onClose}>
      <div className="laptop__screen">
        {unlocked ? (
          <Desktop />
        ) : (
          <LockScreen canGuess={canGuess} onUnlock={() => dispatch(setStoryProgress("laptopUnlocked"))} />
        )}
      </div>
      <div className="laptop__base" aria-hidden="true" />
    </GameModal>
  );
};

export default Laptop;
