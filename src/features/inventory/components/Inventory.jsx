import { useEffect, useMemo, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { closeInventory } from '../slices/inventorySlice';
import { inventoryItems } from '../data/items';
import { useT } from '../../i18n/hooks/useLanguage';
import boxImage from '../../../assets/images/ui/evidence-box.png';
import lidImage from '../../../assets/images/ui/evidence-box-lid.png';
import lidOpenImage from '../../../assets/images/ui/evidence-box-lid-open.png';
import arrowImage from '../../../assets/images/ui/evidence-box-arrow.png';
import { useToggleSound } from '../../../shared/hooks/useToggleSound';
import cardboardBoxSfx from '../../../assets/sfx/cardboard-box.wav';
import './Inventory.scss';

// Open and close (the same animation reversed)
export const INVENTORY_ANIMATION_MS = 1500;

export const ITEMS_PER_ROW = 4;
export const ROW_SWAP_MS = 250;

// Lines the sound's thump (0.25s in) up with the lid lifting off (1s into opening) and dropping back on (0.5s into closing)
const SOUND_OPEN_DELAY_MS = 750;
const SOUND_CLOSE_DELAY_MS = 250;

const prefersReducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

// Stays mounted while it closes; reopening meanwhile waits until it's gone. Hidden (on the title screen),
// it shows nothing and closes without the animation
const Inventory = ({ hidden = false }) => {
  const isOpen = useSelector((state) => state.inventory.isOpen);
  const [wasOpen, setWasOpen] = useState(isOpen);
  const [closing, setClosing] = useState(false);
  const motion = !prefersReducedMotion();
  useToggleSound(isOpen, cardboardBoxSfx, {
    openDelayMs: motion ? SOUND_OPEN_DELAY_MS : 0,
    closeDelayMs: motion ? SOUND_CLOSE_DELAY_MS : 0,
  });

  if (isOpen !== wasOpen) {
    setWasOpen(isOpen);
    if (!isOpen && !hidden) setClosing(true);
  }

  useEffect(() => {
    if (!closing) return undefined;
    const timer = setTimeout(() => setClosing(false), prefersReducedMotion() ? 0 : INVENTORY_ANIMATION_MS);
    return () => clearTimeout(timer);
  }, [closing]);

  if (hidden) return null;
  if (closing) return <EvidenceBox closing />;
  if (isOpen) return <EvidenceBox />;
  return null;
};

const EvidenceBox = ({ closing = false }) => {
  const dispatch = useDispatch();
  const t = useT();
  const carried = useSelector((state) => state.inventory.items);
  // Name, description and sprite from the definitions, so a save can't keep an old sprite
  const items = useMemo(
    () => carried.map((item) => ({ ...item, ...inventoryItems[item.id], quantity: item.quantity })),
    [carried],
  );
  const [row, setRow] = useState(0);
  // { to, phase: 'sinking' | 'rising' }
  const [swap, setSwap] = useState(null);
  const rowCount = Math.max(1, Math.ceil(items.length / ITEMS_PER_ROW));
  const shownRow = Math.min(row, rowCount - 1);
  const rowItems = items.slice(shownRow * ITEMS_PER_ROW, (shownRow + 1) * ITEMS_PER_ROW);
  const [selectedId, setSelectedId] = useState(() => items[0]?.id);
  const selected = items.find((item) => item.id === selectedId) ?? rowItems[0];

  useEffect(() => {
    if (!swap) return undefined;
    const timer = setTimeout(() => {
      if (swap.phase === 'sinking') {
        setRow(swap.to);
        setSelectedId(items[swap.to * ITEMS_PER_ROW]?.id);
        setSwap({ ...swap, phase: 'rising' });
      } else {
        setSwap(null);
      }
    }, prefersReducedMotion() ? 0 : ROW_SWAP_MS);
    return () => clearTimeout(timer);
  }, [swap, items]);

  const turnTo = (to) => {
    if (!swap) setSwap({ to, phase: 'sinking' });
  };

  const handleClose = () => {
    if (!closing) dispatch(closeInventory());
  };

  return (
    <div
      className={`inventory-overlay${closing ? ' inventory-overlay--closing' : ''}`}
      style={{ '--inventory-ms': `${INVENTORY_ANIMATION_MS}ms`, '--row-swap-ms': `${ROW_SWAP_MS}ms` }}
      onClick={handleClose}
    >
      <div className="evidence-box" role="dialog" aria-label={t("ui.hud.inventory")} onClick={(e) => e.stopPropagation()}>
        <div className="evidence-box__stage">
          <img className="evidence-box__lid-open" src={lidOpenImage} alt="" />
          <img className="evidence-box__box" src={boxImage} alt="" />
          <div className="evidence-box__contents">
            <div className="evidence-box__rise">
              <div className={`evidence-box__items${swap ? ` evidence-box__items--${swap.phase}` : ''}`}>
                {rowItems.map((item) => (
                  <button
                    key={item.id}
                    className={`inventory-item${item.id === selected?.id ? ' inventory-item--selected' : ''}`}
                    aria-label={t(item.name)}
                    aria-pressed={item.id === selected?.id}
                    onClick={() => setSelectedId(item.id)}
                  >
                    {item.sprite ? (
                      <img className="inventory-item__sprite" src={item.sprite} alt="" />
                    ) : (
                      <span className="inventory-item__name">{t(item.name)}</span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          </div>
          {/* Hidden rather than unmounted at the ends, so they don't replay the fade-in */}
          {rowCount > 1 && (
            <>
              <button
                className="evidence-box__arrow evidence-box__arrow--back"
                aria-label={t("ui.inventory.previous")}
                hidden={shownRow === 0}
                onClick={() => turnTo(shownRow - 1)}
              >
                <img src={arrowImage} alt="" />
              </button>
              <button
                className="evidence-box__arrow evidence-box__arrow--next"
                aria-label={t("ui.inventory.next")}
                hidden={shownRow === rowCount - 1}
                onClick={() => turnTo(shownRow + 1)}
              >
                <img src={arrowImage} alt="" />
              </button>
            </>
          )}
          <img className="evidence-box__lid" src={lidImage} alt="" />
        </div>
        <div className="evidence-box__side">
          <button className="evidence-box__close" onClick={handleClose}>X</button>
          <div className="evidence-box__tag">
            {selected ? (
              <>
                <p className="evidence-box__tag-name">
                  {t(selected.name)} <span className="evidence-box__tag-quantity">x{selected.quantity}</span>
                </p>
                {selected.description && <p>{t(selected.description)}</p>}
              </>
            ) : (
              <p className="evidence-box__tag-empty">{t("ui.inventory.empty")}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Inventory;
