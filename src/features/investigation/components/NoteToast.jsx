import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  dismissAllNewNotes,
  dismissNewInvestigation,
  dismissNewNote,
  openNotebook,
  selectNewInvestigation,
  selectNewNote,
} from '../slices/investigationSlice';
import { selectTutorialHoldsToast } from '../../tutorial/slices/tutorialSlice';
import { useT } from '../../i18n/hooks/useLanguage';
import './NoteToast.scss';

export const NOTE_TOAST_MS = 4000;

// A new note first; a newly opened investigation's turn comes after
const toastFor = (note, investigation) => {
  if (note) {
    // clicking opens the notebook, where all of them are
    return { key: `note:${note.id}`, label: 'ui.toast.noteAdded', title: note.title, dismiss: dismissNewNote, clear: dismissAllNewNotes };
  }
  if (investigation) {
    return {
      key: `investigation:${investigation.id}`,
      label: 'ui.toast.newCaseNotes',
      title: investigation.name,
      dismiss: dismissNewInvestigation,
      tabId: investigation.id,
    };
  }
  return null;
};

const NoteToast = () => {
  const dispatch = useDispatch();
  const t = useT();
  const note = useSelector(selectNewNote);
  const investigation = useSelector(selectNewInvestigation);
  // The tutorial keeps it up while it points at it
  const held = useSelector(selectTutorialHoldsToast);
  const toast = toastFor(note, investigation);
  const key = toast?.key;
  const dismiss = toast?.dismiss;

  useEffect(() => {
    if (!dismiss || held) return undefined;
    const timer = setTimeout(() => dispatch(dismiss()), NOTE_TOAST_MS);
    return () => clearTimeout(timer);
  }, [dispatch, key, dismiss, held]);

  if (!toast) return null;

  const handleClick = (e) => {
    e.stopPropagation();
    dispatch((toast.clear ?? toast.dismiss)());
    dispatch(openNotebook(toast.tabId));
  };

  return (
    <div role="status">
      <button key={toast.key} className="note-toast" onClick={handleClick}>
        <span className="note-toast__label">{t(toast.label)}</span>
        <span className="note-toast__title">{t(toast.title)}</span>
      </button>
    </div>
  );
};

export default NoteToast;
