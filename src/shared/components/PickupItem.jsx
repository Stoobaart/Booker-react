import { useRef } from 'react';
import useInteractionMenu from '../hooks/useInteractionMenu';
import InteractionMenu from './InteractionMenu';
import { useT } from '../../features/i18n/hooks/useLanguage';
import { useDispatch } from 'react-redux';
import { addItem } from '../../features/inventory/slices/inventorySlice';
import { reportTutorialAction } from '../../features/tutorial/slices/tutorialSlice';
import { usePlayer } from '../../features/player/context/PlayerContext';
import { itemStandSpot } from '../../features/player/utils/playerMath';
import inspectSprite from '../../assets/images/objects/inspect.png';
import pickupSprite from '../../assets/images/objects/pickup.png';
import './PickupItem.scss';

// standAt: where Frank stands for an item that isn't on the floor
const PickupItem = ({ id, name, description, sprite, spriteWidth, position, standAt, face, collectable, onInspect, onPickup }) => {
  const [showMenu, setShowMenu] = useInteractionMenu();
  const itemRef = useRef(null);
  const dispatch = useDispatch();
  const t = useT();
  const { walkTo, pickupItem } = usePlayer();

  const handleItemClick = (e) => {
    e.stopPropagation();
    if (!showMenu) dispatch(reportTutorialAction(`menu:${id}`));
    setShowMenu(!showMenu);
  };

  const handleInspect = (e) => {
    e.stopPropagation();
    setShowMenu(false);
    const [x, y] = standAt ? [parseFloat(standAt.x), parseFloat(standAt.y)] : itemStandSpot(position.x, position.y);
    walkTo(x, y, () => {
      if (onInspect) onInspect();
    }, { face });
  };

  const handleCollect = (e) => {
    e.stopPropagation();
    setShowMenu(false);
    pickupItem(position.x, position.y, () => {
      dispatch(addItem({ id, name, description, sprite }));
      if (onPickup) onPickup();
    }, standAt);
  };

  return (
    <div
      ref={itemRef}
      className="pickup-item"
      data-id={id}
      style={{ top: position.y, left: position.x }}
      onClick={handleItemClick}
    >
      {showMenu && (
        <InteractionMenu anchorRef={itemRef} menuFor={id}>
          <button className="interaction-btn" aria-label={t('ui.interaction.inspect', { name: t(name) })} onClick={handleInspect}>
            <div className="inspect-icon" style={{ backgroundImage: `url(${inspectSprite})` }} />
          </button>
          {collectable && (
            <button className="interaction-btn" aria-label={t('ui.interaction.pickUp', { name: t(name) })} onClick={handleCollect}>
              <div className="collect-icon" style={{ backgroundImage: `url(${pickupSprite})` }} />
            </button>
          )}
        </InteractionMenu>
      )}
      <img src={sprite} alt={t(name)} className="pickup-sprite" style={spriteWidth ? { width: spriteWidth } : undefined} />
    </div>
  );
};

export default PickupItem;
