import { useDispatch } from 'react-redux';
import { toggleInventory } from '../slices/inventorySlice';
import evidenceBoxIcon from '../../../assets/images/ui/evidence-box-icon.png';
import { useT } from '../../i18n/hooks/useLanguage';
import '../../../shared/components/HudButton.scss';
import './InventoryButton.scss';

const InventoryButton = () => {
  const dispatch = useDispatch();
  const t = useT();

  const handleToggle = () => {
    dispatch(toggleInventory());
  };

  return (
    <button className="inventory-button hud-button" aria-label={t("ui.hud.inventory")} onClick={handleToggle}>
      <img className="hud-button__icon" src={evidenceBoxIcon} alt="" />
    </button>
  );
};

export default InventoryButton;
