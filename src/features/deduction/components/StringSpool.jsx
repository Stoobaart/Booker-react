import { useT } from '../../i18n/hooks/useLanguage';
import spoolImage from '../../../assets/images/ui/string-spool.png';
import spoolHeldImage from '../../../assets/images/ui/string-spool-held.png';
import './StringSpool.scss';

// The spool of red string on the board's ledge: pressing it takes a loose end, or puts one held back
const StringSpool = ({ held, onPress }) => {
  const t = useT();
  return (
    <button
      className="string-spool"
      aria-label={t('ui.board.redString')}
      aria-pressed={held}
      onPointerDown={(e) => {
        e.stopPropagation();
        onPress(e);
      }}
    >
      <img className="string-spool__art" src={held ? spoolHeldImage : spoolImage} alt="" draggable={false} />
    </button>
  );
};

export default StringSpool;
