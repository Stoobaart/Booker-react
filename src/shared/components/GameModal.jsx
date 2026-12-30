import { useEffect } from "react";
import "./GameModal.scss";

// Escape closes it, unless someone's lines are up over it: they're dealt with first
const isSpeechUp = () => Boolean(document.querySelector(".talk-overlay"));

const GameModal = ({ onClose, className = "", children }) => {
  useEffect(() => {
    const handleKey = (e) => {
      if (e.key !== "Escape" || isSpeechUp()) return;
      onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onClose]);

  return (
    <div className="game-modal-overlay" onClick={onClose}>
      <div className={`game-modal ${className}`.trim()} onClick={(e) => e.stopPropagation()}>
        <button className="game-modal__close" onClick={onClose}>✕</button>
        {children}
      </div>
    </div>
  );
};

export default GameModal;
