import { renderHook } from '@testing-library/react';
import { Provider } from 'react-redux';
import { createTestStore } from '../../../test/renderWithProviders';
import useInspect from './useInspect';

const lines = [{ character: 'frank', mood: 'regular', line: 'Upcoming family commitments.' }];

const renderInspect = () => {
  const store = createTestStore();
  const setLinesAndSpeak = vi.fn();
  const wrapper = ({ children }) => <Provider store={store}>{children}</Provider>;
  const { result } = renderHook(() => useInspect(setLinesAndSpeak), { wrapper });
  return { inspect: result.current, store, setLinesAndSpeak };
};

describe('useInspect', () => {
  it("says the lines and notes the note", () => {
    const { inspect, store, setLinesAndSpeak } = renderInspect();
    inspect({ lines, noteId: 'flat-kitchen-calendar' });
    expect(setLinesAndSpeak).toHaveBeenCalledWith(lines);
    expect(store.getState().investigation.discoveredNoteIds).toEqual(['flat-kitchen-calendar']);
  });

  it('notes it only once however often he looks', () => {
    const { inspect, store } = renderInspect();
    inspect({ lines, noteId: 'flat-kitchen-calendar' });
    inspect({ lines, noteId: 'flat-kitchen-calendar' });
    expect(store.getState().investigation.discoveredNoteIds).toEqual(['flat-kitchen-calendar']);
  });

  it('notes it without lines, and says lines without a note', () => {
    const { inspect, store, setLinesAndSpeak } = renderInspect();
    inspect({ noteId: 'newspaper-sacked-tube-worker' });
    expect(setLinesAndSpeak).not.toHaveBeenCalled();
    inspect({ lines });
    expect(setLinesAndSpeak).toHaveBeenCalledOnce();
    expect(store.getState().investigation.discoveredNoteIds).toEqual(['newspaper-sacked-tube-worker']);
  });

  it('notes several things found at once', () => {
    const { inspect, store } = renderInspect();
    inspect({ lines, noteIds: ['flat-hallway-bills', 'flat-hallway-savings-account'] });
    expect(store.getState().investigation.discoveredNoteIds).toEqual(['flat-hallway-bills', 'flat-hallway-savings-account']);
  });
});
