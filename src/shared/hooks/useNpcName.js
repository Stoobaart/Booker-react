import { useSelector } from 'react-redux';
import { useT } from '../../features/i18n/hooks/useLanguage';
import { selectHasDiscoveredNote } from '../../features/investigation/slices/investigationSlice';

// An NPC's name, or their unknownName until Frank has found their nameNoteId note
const useNpcName = (npc) => {
  const t = useT();
  const knowsName = useSelector((state) => !npc.nameNoteId || selectHasDiscoveredNote(state, npc.nameNoteId));
  return t(knowsName || !npc.unknownName ? npc.name : npc.unknownName);
};

export default useNpcName;
