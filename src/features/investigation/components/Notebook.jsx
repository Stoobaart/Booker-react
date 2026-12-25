import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { closeNotebook, selectNotebookTabs } from '../slices/investigationSlice';
import { useToggleSound } from '../../../shared/hooks/useToggleSound';
import pageTurnSfx from '../../../assets/sfx/notebook-page-turn.wav';
import { useT } from '../../i18n/hooks/useLanguage';
import './Notebook.scss';

const Notebook = () => {
  const isOpen = useSelector((state) => state.investigation.isNotebookOpen);
  useToggleSound(isOpen, pageTurnSfx);
  if (!isOpen) return null;
  return <OpenNotebook />;
};

// Remounted on each open, so it starts on the tab asked for, or else the one for Frank's scene, or else General
const OpenNotebook = () => {
  const dispatch = useDispatch();
  const t = useT();
  const tabs = useSelector(selectNotebookTabs);
  const askedFor = useSelector((state) => state.investigation.notebookTabId);
  const scene = useSelector((state) => state.game?.currentScene);
  const [tabId, setTabId] = useState(() =>
    (tabs.find((tb) => tb.id === askedFor) ?? tabs.find((tb) => tb.scenes?.includes(scene)) ?? tabs.at(-1)).id);
  const tab = tabs.find((tb) => tb.id === tabId) ?? tabs[0];

  const handleClose = () => dispatch(closeNotebook());

  return (
    <div className="notebook-overlay" onClick={handleClose}>
      <div className="notebook" role="dialog" aria-label={t("ui.hud.notebook")} onClick={(e) => e.stopPropagation()}>
        <div className="notebook__tabs" role="tablist">
          {tabs.map((tb) => (
            <button
              key={tb.id}
              role="tab"
              aria-selected={tb.id === tab.id}
              className={`notebook__tab${tb.id === tab.id ? ' notebook__tab--active' : ''}`}
              onClick={() => setTabId(tb.id)}
            >
              {t(tb.name)}
            </button>
          ))}
        </div>
        <div className="notebook__sheet">
          <button className="notebook__close" onClick={handleClose}>X</button>
          <div className="notebook__page" role="tabpanel" aria-label={t(tab.name)}>
            {tab.groups.length === 0 ? (
              <p className="notebook__empty">{t("ui.notebook.empty")}</p>
            ) : (
              tab.groups.map((group) => (
                <section key={group.room?.id ?? 'none'} className="notebook__room">
                  {group.room && <h3>{t(group.room.name)}</h3>}
                  <ul>
                    {group.notes.map((note) => (
                      <li key={note.id} className="notebook__note">
                        <span className="notebook__note-title">{t(note.title)}</span>
                        <p>{t(note.text)}</p>
                      </li>
                    ))}
                  </ul>
                </section>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Notebook;
