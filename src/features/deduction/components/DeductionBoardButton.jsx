import { useDispatch } from 'react-redux';
import { toggleBoard } from '../slices/deductionSlice';
import corkBoardIcon from '../../../assets/images/ui/cork-board.png';
import { useT } from '../../i18n/hooks/useLanguage';
import '../../../shared/components/HudButton.scss';
import './DeductionBoardButton.scss';

const DeductionBoardButton = () => {
  const dispatch = useDispatch();
  const t = useT();

  return (
    <button className="deduction-board-button hud-button" aria-label={t("ui.hud.deductions")} onClick={() => dispatch(toggleBoard())}>
      <img className="hud-button__icon" src={corkBoardIcon} alt="" />
    </button>
  );
};

export default DeductionBoardButton;
