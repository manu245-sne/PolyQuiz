// pages/Accueil.jsx
// Page d'accueil et de connexion (route '/')
// L'utilisateur saisit son pseudonyme pour accéder au quiz.

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUser } from '../context/UserContext';

function Accueil() {
  const { setPseudo, meilleurScore } = useUser();
  const navigate = useNavigate();

  // État local pour le champ de saisie
  const [inputPseudo, setInputPseudo] = useState('');
  const [erreur, setErreur] = useState('');

  const handleDemarrer = () => {
    const pseudoNettoye = inputPseudo.trim();

    // Validation : le pseudo ne doit pas être vide
    if (!pseudoNettoye) {
      setErreur('Veuillez entrer un pseudonyme pour continuer.');
      return;
    }

    // Enregistrement du pseudo dans le contexte global
    setPseudo(pseudoNettoye);

    // Redirection vers le quiz
    navigate('/quiz');
  };

  // Permettre la validation avec la touche Entrée
  const handleKeyDown = (e) => {
    if (e.key === 'Enter') handleDemarrer();
  };

  return (
    <div className="page-accueil">
      <div className="accueil-container">
        {/* En-tête et logo */}
        <div className="accueil-header">
          <div className="logo-badge">PQ</div>
          <h1 className="titre-principal">PolyQuiz</h1>
          <p className="sous-titre">La plateforme de compétition intellectuelle de l'ENSPM</p>
        </div>

        {/* Catégories disponibles */}
        <div className="categories-grid">
          <div className="categorie-card">
            <span className="categorie-emoji">🏎️</span>
            <span>Formule 1</span>
          </div>
          <div className="categorie-card">
            <span className="categorie-emoji">🏍️</span>
            <span>MotoGP</span>
          </div>
          <div className="categorie-card">
            <span className="categorie-emoji">🏀</span>
            <span>NBA</span>
          </div>
          <div className="categorie-card">
            <span className="categorie-emoji">⛩️</span>
            <span>Manga/Anime</span>
          </div>
        </div>

        {/* Formulaire de connexion */}
        <div className="login-form">
          <h2>Entrez votre pseudonyme</h2>

          {meilleurScore > 0 && (
            <div className="meilleur-score-badge">
              🏆 Meilleur score précédent : {meilleurScore} / 10
            </div>
          )}

          <div className="input-group">
            <input
              type="text"
              placeholder="Votre pseudo..."
              value={inputPseudo}
              onChange={(e) => {
                setInputPseudo(e.target.value);
                setErreur(''); // Effacer l'erreur à la frappe
              }}
              onKeyDown={handleKeyDown}
              className="pseudo-input"
              maxLength={20}
              autoFocus
            />
            {erreur && <p className="erreur-message">{erreur}</p>}
          </div>

          <button
            className="btn-demarrer"
            onClick={handleDemarrer}
            disabled={!inputPseudo.trim()}
          >
            Commencer le Quiz →
          </button>
        </div>

        {/* Infos du quiz */}
        <div className="quiz-infos">
          <span>⏱️ 60 secondes</span>
          <span>❓ 10 questions</span>
          <span>🎯 Score instantané</span>
        </div>
      </div>
    </div>
  );
}

export default Accueil;
