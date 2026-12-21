import "./NewspaperContent.scss";

const NewspaperContent = ({ title, date, articles, onRead }) => {
  return (
    <div className="newspaper-content">
      <header className="newspaper-content__header">
        <div className="newspaper-content__title">{title}</div>
        <div className="newspaper-content__date">{date}</div>
        <div className="newspaper-content__rule" />
      </header>
      <div className="newspaper-content__columns">
        {articles.map((article) => (
          <button key={article.headline} className="newspaper-content__article" onClick={() => onRead(article)}>
            <span className="newspaper-content__headline">{article.headline}</span>
            <span className="newspaper-content__body">{article.body}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default NewspaperContent;
