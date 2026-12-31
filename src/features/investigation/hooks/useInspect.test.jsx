import { renderHook } from '@testing-library/react';
import { Provider } from 'react-redux';
import { createTestStore } from '../../../test/renderWithProviders';
import useInspect from './useInspect';

const lines = [{ character: 'frank', mood: 'regular', line: 'Upcoming family commitments.' }];

// Frank says the lines when the test calls `finishSpeaking`, as the last one is dismissed
const renderInspect = () => {
  const store = createTestStore();
  let onSpoken = null;
  const setLinesAndSpeak = vi.fn((_, done) => { onSpoken = done; });
  const wrapper = ({ children }) => <Provider store={store}>{children}</Provider>;
  const { result } = renderHook(() => useInspect(setLinesAndSpeak), { wrapper });
  const notes = () => store.getState().investigation.discoveredNoteIds;
  return { inspect: result.current, notes, setLinesAndSpeak, finishSpeaking: () => onSpoken?.() };
};

describe('useInspect', () => {
  it('says the lines, and notes the note once he has said them, not before', () => {
    const { inspect, notes, setLinesAndSpeak, finishSpeaking } = renderInspect();
    inspect({ lines, noteId: 'flat-kitchen-calendar' });
    expect(setLinesAndSpeak).toHaveBeenCalledWith(lines, expect.any(Function));
    expect(notes()).toEqual([]);
    finishSpeaking();
    expect(notes()).toEqual(['flat-kitchen-calendar']);
  });

  it('notes it only once however often he looks', () => {
    const { inspect, notes, finishSpeaking } = renderInspect();
    inspect({ lines, noteId: 'flat-kitchen-calendar' });
    finishSpeaking();
    inspect({ lines, noteId: 'flat-kitchen-calendar' });
    finishSpeaking();
    expect(notes()).toEqual(['flat-kitchen-calendar']);
  });

  it('notes it straight away without lines, and says lines without a note', () => {
    const { inspect, notes, setLinesAndSpeak, finishSpeaking } = renderInspect();
    inspect({ noteId: 'newspaper-sacked-tube-worker' });
    expect(setLinesAndSpeak).not.toHaveBeenCalled();
    expect(notes()).toEqual(['newspaper-sacked-tube-worker']);
    inspect({ lines });
    finishSpeaking();
    expect(setLinesAndSpeak).toHaveBeenCalledOnce();
    expect(notes()).toEqual(['newspaper-sacked-tube-worker']);
  });

  it('notes several things found at once, in turn, once he has said the lines', () => {
    const { inspect, notes, finishSpeaking } = renderInspect();
    inspect({ lines, noteIds: ['flat-hallway-bills', 'flat-hallway-savings-account'] });
    expect(notes()).toEqual([]);
    finishSpeaking();
    expect(notes()).toEqual(['flat-hallway-bills', 'flat-hallway-savings-account']);
  });
});
