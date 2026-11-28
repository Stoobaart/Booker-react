import { useCallback, useEffect, useState } from 'react';

const MENU_OPENED = 'interaction-menu-opened';

// An item's or NPC's menu of icons. Opening one closes any other, since clicks on them stop
// before reaching the document. `closed` is its value while shut (false, or null for one holding a position).
const useInteractionMenu = (closed = false) => {
  const [menu, setMenuState] = useState(closed);
  const [token] = useState(() => ({}));
  const isOpen = menu !== closed;

  const setMenu = useCallback(
    (next) => {
      if (next !== closed) document.dispatchEvent(new CustomEvent(MENU_OPENED, { detail: token }));
      setMenuState(next);
    },
    [closed, token],
  );

  useEffect(() => {
    if (!isOpen) return undefined;
    const close = () => setMenuState(closed);
    const closeIfAnother = (e) => {
      if (e.detail !== token) close();
    };
    document.addEventListener('click', close);
    document.addEventListener(MENU_OPENED, closeIfAnother);
    return () => {
      document.removeEventListener('click', close);
      document.removeEventListener(MENU_OPENED, closeIfAnother);
    };
  }, [isOpen, closed, token]);

  return [menu, setMenu];
};

export default useInteractionMenu;
