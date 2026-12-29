import { useState } from 'react';
import { useT } from '../../i18n/hooks/useLanguage';
import './BoardSidebar.scss';

const TABS = [
  { id: 'notes', name: 'ui.board.notes' },
  { id: 'evidence', name: 'ui.board.evidence' },
];

// What's found but not yet on the board, and post-its taken off it; dragging an entry out pins it
const BoardSidebar = ({ sections, postIts = [], items, hasNotes, hasItems, onStartDrag }) => {
  const t = useT();
  const [tabId, setTabId] = useState('notes');

  const entry = (kind, content, key, extra) => {
    const label = t(key);
    return (
    <li
      key={content.id}
      className={`board-sidebar__entry board-sidebar__entry--${kind}`}
      aria-label={label}
      data-ref-id={`${kind}:${content.id}`}
      onPointerDown={(e) => onStartDrag(e, kind, content.id)}
    >
      {extra}
      <span className="board-sidebar__entry-title">{label}</span>
    </li>
    );
  };

  const notesPanel = () => {
    if (!hasNotes) return <p className="board-sidebar__empty">{t("ui.board.nothingNoted")}</p>;
    if (sections.length === 0 && postIts.length === 0) {
      return <p className="board-sidebar__empty">{t("ui.board.everyNoteOnBoard")}</p>;
    }
    return (
      <>
        {sections.map((section) => (
          <section key={section.id} className="board-sidebar__section">
            <h3>{t(section.name)}</h3>
            <ul>{section.notes.map((note) => entry('note', note, note.title))}</ul>
          </section>
        ))}
        {postIts.length > 0 && (
          <section className="board-sidebar__section">
            <h3>{t('ui.board.postIts')}</h3>
            <ul>{postIts.map((deduction) => entry('deduction', deduction, deduction.text))}</ul>
          </section>
        )}
      </>
    );
  };

  const evidencePanel = () => {
    if (!hasItems) return <p className="board-sidebar__empty">{t("ui.board.noEvidence")}</p>;
    if (items.length === 0) return <p className="board-sidebar__empty">{t("ui.board.everythingOnBoard")}</p>;
    return (
      <ul>
        {items.map((item) =>
          entry('item', item, item.name, <img className="board-sidebar__sprite" src={item.sprite} alt="" draggable={false} />))}
      </ul>
    );
  };

  return (
    <aside className="board-sidebar">
      <div className="board-sidebar__tabs" role="tablist">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            role="tab"
            aria-selected={tab.id === tabId}
            className={`board-sidebar__tab${tab.id === tabId ? ' board-sidebar__tab--active' : ''}`}
            onClick={() => setTabId(tab.id)}
          >
            {t(tab.name)}
          </button>
        ))}
      </div>
      <div className="board-sidebar__panel" role="tabpanel" aria-label={t(TABS.find((tab) => tab.id === tabId).name)}>
        {tabId === 'notes' ? notesPanel() : evidencePanel()}
      </div>
    </aside>
  );
};

export default BoardSidebar;
