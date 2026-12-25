import { useT } from '../../../i18n/hooks/useLanguage';
import "./NewspaperContent.scss";

const NewspaperContent = ({ title, date, articles, onRead }) => {
  const t = useT();
  return (
    <div className="newspaper-content">
      <header className="newspaper-content__header">
        <div className="newspaper-content__title">{t(title)}</div>
        <div className="newspaper-content__date">{t(date)}</div>
        <div className="newspaper-content__rule" />
      </header>
      <div className="newspaper-content__columns">
        {articles.map((article) => (
          <button key={article.headline} className="newspaper-content__article" onClick={() => onRead(article)}>
            <span className="newspaper-content__headline">{t(article.headline)}</span>
            <span className="newspaper-content__body">{t(article.body)}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default NewspaperContent;
