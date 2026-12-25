import { useDispatch } from 'react-redux';
import { toggleNotebook } from '../slices/investigationSlice';
import notebookIcon from '../../../assets/images/ui/notebook.png';
import { useT } from '../../i18n/hooks/useLanguage';
import '../../../shared/components/HudButton.scss';
import './NotebookButton.scss';

const NotebookButton = () => {
  const dispatch = useDispatch();
  const t = useT();

  return (
    <button className="notebook-button hud-button" aria-label={t("ui.hud.notebook")} onClick={() => dispatch(toggleNotebook())}>
      <img className="hud-button__icon" src={notebookIcon} alt="" />
    </button>
  );
};

export default NotebookButton;
