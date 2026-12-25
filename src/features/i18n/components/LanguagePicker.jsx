import { LANGUAGES } from '../data/languages';
import { useLanguage } from '../hooks/useLanguage';
import './LanguagePicker.scss';

// On the start screen: each language by its own name, the one in use marked. Choosing one keeps it from then on.
const LanguagePicker = () => {
  const { language, t, chooseLanguage } = useLanguage();

  return (
    <div className="language-picker" role="group" aria-label={t('ui.splash.language')}>
      {LANGUAGES.map(({ id, name }) => (
        <button
          key={id}
          lang={id}
          className={`language-picker__option${id === language ? ' language-picker__option--current' : ''}`}
          aria-pressed={id === language}
          onClick={() => chooseLanguage(id)}
        >
          {name}
        </button>
      ))}
    </div>
  );
};

export default LanguagePicker;
