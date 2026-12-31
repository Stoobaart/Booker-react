import { useCallback } from 'react';
import { useDispatch } from 'react-redux';
import { discoverNote } from '../slices/investigationSlice';

// Takes anything with { lines, noteId } or several notes, { lines, noteIds }; notes them once he's said the lines
const useInspect = (setLinesAndSpeak) => {
  const dispatch = useDispatch();

  return useCallback(({ lines, noteId, noteIds = [] } = {}) => {
    const note = () => [noteId, ...noteIds].filter(Boolean).forEach((id) => dispatch(discoverNote(id)));
    if (lines?.length) setLinesAndSpeak(lines, note);
    else note();
  }, [dispatch, setLinesAndSpeak]);
};

export default useInspect;
