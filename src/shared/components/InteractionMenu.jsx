import { useLayoutEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { menuPosition } from '../utils/menuPosition';
import './PickupItem.scss';

// An icon menu, in the layer over the whole scene (in Layout) so nothing in the scene can cover the icons, over the
// top middle of `anchorRef` (or `at`, a point in it in game px), following it while it moves or the scene scrolls.
const InteractionMenu = ({ anchorRef, at, menuFor, children }) => {
  const menuRef = useRef(null);
  const layer = document.getElementById('interaction-menus') ?? document.body;

  useLayoutEffect(() => {
    let frame;
    const place = () => {
      const anchor = anchorRef.current;
      const menu = menuRef.current;
      if (anchor && menu) {
        const { left, top } = menuPosition(anchor.getBoundingClientRect(), layer.getBoundingClientRect(), at);
        menu.style.left = `${left}px`;
        menu.style.top = `${top}px`;
      }
      frame = requestAnimationFrame(place);
    };
    place();
    return () => cancelAnimationFrame(frame);
  }, [anchorRef, at, layer]);

  return createPortal(
    <div ref={menuRef} className="interaction-menu" data-menu-for={menuFor} onClick={(e) => e.stopPropagation()}>
      {children}
    </div>,
    layer,
  );
};

export default InteractionMenu;
