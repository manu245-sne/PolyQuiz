// pages/Resultats.jsx
// JALON 5 : Calcul optimisé avec useMemo
// Le ratio de bonnes réponses est enveloppé dans useMemo pour
// éviter tout recalcul inutile lors des re-rendus (ex: changement de thème).

import { useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useUser } from '../context/UserContext';

function Resultats() {
  const location = useLocation();
  const navigate = useNavigate();
  const { pseudo, meilleurScore, deconnecter } = useUser();

  // Récupération des données de fin de partie depuis la navigation
  const { score = 0, total = 10, reponses = [], questions = [] } = location.state || {};

  // État local pour le thème (démontre l'utilité de useMemo)
  const [themeSombre, setThemeSombre] = useState(false);

  // ── JALON 5 : useMemo ────────────────────────────────────────────────
  // Le calcul du ratio est "coûteux" (simulation) et ne doit s'exécuter
  // qu'une seule fois, même si l'utilisateur bascule le thème clair/sombre.
  // useMemo retourne la valeur mémorisée et ne recalcule que si [score, total] changent.
  const ratioResultats = useMemo(() => {
    console.log('[useMemo] Recalcul du ratio — uniquement si score/total changent');

    if (total === 0) return { pourcentage: 0, mention: 'Aucune question', couleur: '#94a3b8' };

    const pourcentage = Math.round((score / total) * 100);

    // Calcul de la mention selon le score
    let mention, couleur;
    if (pourcentage >= 90) {
      mention = '🏆 Champion absolu !';
      couleur = '#f59e0b';
    } else if (pourcentage >= 70) {
      mention = '🥇 Excellent !';
      couleur = '#10b981';
    } else if (pourcentage >= 50) {
      mention = '🥈 Bien joué !';
      couleur = '#3b82f6';
    } else if (pourcentage >= 30) {
      mention = '🥉 Peut mieux faire';
      couleur = '#f97316';
    } else {
      mention = '📚 Révisez encore !';
      couleur = '#ef4444';
    }

    return { pourcentage, mention, couleur };
  }, [score, total]); // Dépendances : ne recalcule QUE si score ou total changent

  // ── Gestionnaires ────────────────────────────────────────────────────
  const handleRejouer = () => {
    navigate('/quiz');
  };

  const handleDeconnecter = () => {
    deconnecter();
    navigate('/');
  };

  return (
    <div className={`page-resultats ${themeSombre ? 'theme-sombre' : ''}`}>
      <div className="resultats-container">

        {/* ── En-tête ─────────────────────────────────────────────────── */}
        <div className="resultats-header">
          <h1>Résultats finaux</h1>
          <p className="joueur-nom">👤 {pseudo}</p>

          {/* Bouton de thème — démontre que useMemo ne recalcule pas */}
          <button
            className="btn-theme"
            onClick={() => setThemeSombre(!themeSombre)}
            title="Changer de thème (useMemo ne recalcule pas le ratio)"
          >
            {themeSombre ? '☀️ Thème clair' : '🌙 Thème sombre'}
          </button>
        </div>

        {/* ── Score principal ──────────────────────────────────────────── */}
        <div className="score-principal" style={{ borderColor: ratioResultats.couleur }}>
          <div className="score-grand" style={{ color: ratioResultats.couleur }}>
            {score} <span className="score-sur">/ {total}</span>
          </div>
          <div className="score-pourcentage" style={{ color: ratioResultats.couleur }}>
            {ratioResultats.pourcentage}%
          </div>
          <div className="score-mention">{ratioResultats.mention}</div>
        </div>

        {/* ── Meilleur score ───────────────────────────────────────────── */}
        <div className="meilleur-score-section">
          <span>🏅 Meilleur score personnel : </span>
          <strong>{meilleurScore} / {total}</strong>
        </div>

        {/* ── Détail des réponses ──────────────────────────────────────── */}
        {questions.length > 0 && (
          <div className="detail-reponses">
            <h3>Détail des réponses</h3>
            <div className="reponses-liste">
              {questions.map((question, index) => {
                const reponseJoueur = reponses.find(r => r.questionId === question.id);
                const estCorrecte = reponseJoueur?.estCorrecte;
                const aRepondu = !!reponseJoueur;

                return (
                  <div
                    key={question.id}
                    className={`reponse-item ${
                      !aRepondu ? 'reponse-ignoree' :
                      estCorrecte ? 'reponse-correcte' : 'reponse-incorrecte'
                    }`}
                  >
                    <div className="reponse-numero">
                      <span className="reponse-icone">
                        {!aRepondu ? '⏭️' : estCorrecte ? '✅' : '❌'}
                      </span>
                      Q{index + 1}
                    </div>
                    <div className="reponse-detail">
                      <p className="reponse-libelle">{question.libelle}</p>
                      {aRepondu && (
                        <p className="reponse-texte">
                          Votre réponse : <strong>{reponseJoueur.reponse}</strong>
                          {!estCorrecte && (
                            <span className="bonne-reponse-hint">
                              {' '}→ Bonne réponse : <strong>{question.bonne_reponse}</strong>
                            </span>
                          )}
                        </p>
                      )}
                      {!aRepondu && (
                        <p className="reponse-texte reponse-non-jouee">
                          Non répondue — Bonne réponse : <strong>{question.bonne_reponse}</strong>
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ── Actions ─────────────────────────────────────────────────── */}
        <div className="resultats-actions">
          <button className="btn-rejouer" onClick={handleRejouer}>
            🔄 Rejouer
          </button>
          <button className="btn-deconnecter" onClick={handleDeconnecter}>
            🚪 Changer de joueur
          </button>
        </div>

        {/* ── Note développeur sur useMemo ─────────────────────────────── */}
        <div className="note-technique">
          💡 <strong>Astuce technique :</strong> Le ratio ({ratioResultats.pourcentage}%) est calculé
          avec <code>useMemo</code>. Basculer le thème ci-dessus ne déclenche <em>aucun recalcul</em>
          — vérifiez la console !
        </div>

      </div>
    </div>
  );
}

export default Resultats;
