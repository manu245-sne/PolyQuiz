// pages/QuizEngine.jsx
// JALON 4 : Machine à état avec useReducer
// JALON 5 : Chronomètre avec useRef (sans re-rendu intempestif)

import { useEffect, useRef, useReducer, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUser } from '../context/UserContext';
import useFetch from '../hooks/useFetch';
import { quizReducer, etatInitial } from '../reducers/quizReducer';

// Durée du chronomètre en secondes
const DUREE_CHRONO = 60;

function QuizEngine() {
  const { pseudo, enregistrerScore } = useUser();
  const navigate = useNavigate();

  // ── JALON 1 : Récupération des questions via le Custom Hook ────────────
  const { data: questions, loading, error } = useFetch('/questions.json');

  // ── JALON 4 : État du quiz via useReducer ─────────────────────────────
  const [etat, dispatch] = useReducer(quizReducer, etatInitial);

  // ── JALON 5 : Chronomètre via useRef ──────────────────────────────────
  // useRef stocke l'ID du setInterval SANS déclencher de re-rendu
  const intervalRef = useRef(null);

  // Le temps restant EST dans le state car il doit déclencher un re-rendu
  // (on veut que l'affichage se mette à jour chaque seconde)
  const [tempsRestant, setTempsRestant] = useState(DUREE_CHRONO);

  // État local pour animer la réponse sélectionnée
  const [reponseChoisie, setReponseChoisie] = useState(null);

  // ── Démarrage du quiz une fois les questions chargées ──────────────────
  useEffect(() => {
    if (questions && questions.length > 0 && etat.statut === 'attente') {
      dispatch({
        type: 'START_QUIZ',
        payload: { totalQuestions: questions.length },
      });
    }
  }, [questions, etat.statut]);

  // ── Démarrage/Arrêt du chronomètre ────────────────────────────────────
  useEffect(() => {
    // On démarre le chrono uniquement quand le quiz est en cours
    if (etat.statut === 'en_cours') {
      // Nettoyage d'un éventuel interval précédent
      if (intervalRef.current) clearInterval(intervalRef.current);

      // Stockage de l'ID dans la REF (pas dans le state → pas de re-rendu)
      intervalRef.current = setInterval(() => {
        setTempsRestant((prev) => {
          if (prev <= 1) {
            // ── CONTRAINTE JALON 5 : Le temps est écoulé ──────────────
            // 1. Nettoyage de l'interval via la référence
            clearInterval(intervalRef.current);
            // 2. Dispatch de FINISH_QUIZ au reducer
            dispatch({ type: 'FINISH_QUIZ' });
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    // ── Fonction de nettoyage (cleanup) ────────────────────────────────
    // Appelée quand le composant se démonte OU quand statut change
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [etat.statut]);

  // ── Redirection vers /resultats quand le quiz est terminé ─────────────
  // On utilise une ref pour mémoriser les dernières données valides du quiz.
  // Cela évite le crash quand etat.indexQuestion dépasse la longueur du tableau.
  const donneesFinRef = useRef(null);

  // Mise à jour continue des données de fin (score, réponses) pendant le quiz
  useEffect(() => {
    if (etat.statut === 'en_cours' || etat.statut === 'termine') {
      donneesFinRef.current = {
        score: etat.score,
        total: etat.totalQuestions,
        reponses: etat.reponsesSelectionnees,
        questions: questions,
      };
    }
  }, [etat.score, etat.reponsesSelectionnees, etat.statut, etat.totalQuestions, questions]);

  useEffect(() => {
    if (etat.statut === 'termine') {
      // Stopper le chrono proprement
      if (intervalRef.current) clearInterval(intervalRef.current);

      // Enregistrement du score dans le contexte global
      enregistrerScore(etat.score);

      // Utiliser les données mémorisées pour la navigation
      const donnees = donneesFinRef.current || {
        score: etat.score,
        total: etat.totalQuestions,
        reponses: etat.reponsesSelectionnees,
        questions: questions,
      };

      // Redirection avec le score en paramètre d'état
      navigate('/resultats', { state: donnees });
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [etat.statut]);

  // ── Gestionnaire de réponse ────────────────────────────────────────────
  const handleReponse = (reponse) => {
    if (reponseChoisie) return; // Empêcher les double-clics

    const questionCourante = questions[etat.indexQuestion];
    setReponseChoisie(reponse);

    // Délai visuel pour montrer la bonne/mauvaise réponse avant de passer
    setTimeout(() => {
      dispatch({
        type: 'ANSWER_QUESTION',
        payload: {
          questionId: questionCourante.id,
          reponse: reponse,
          bonneReponse: questionCourante.bonne_reponse,
        },
      });
      setReponseChoisie(null); // Réinitialiser pour la prochaine question
    }, 800);
  };

  // ── Rendu conditionnel ────────────────────────────────────────────────

  if (loading) {
    return (
      <div className="page-chargement">
        <div className="spinner"></div>
        <p>Chargement des questions...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-erreur">
        <span>⚠️</span>
        <h2>Erreur de chargement</h2>
        <p>{error}</p>
        <button onClick={() => navigate('/')}>Retour à l'accueil</button>
      </div>
    );
  }

  if (etat.statut === 'attente' || !questions) {
    return (
      <div className="page-chargement">
        <div className="spinner"></div>
        <p>Initialisation du quiz...</p>
      </div>
    );
  }

  // GUARD CRITIQUE : quand statut = 'termine', indexQuestion vaut questions.length
  // questions[indexQuestion] serait undefined → rendu cassé (page noire).
  // On affiche un écran de transition pendant que useEffect navigue vers /resultats.
  if (etat.statut === 'termine') {
    return (
      <div className="page-chargement">
        <div className="spinner"></div>
        <p>Calcul des résultats...</p>
      </div>
    );
  }

  const questionCourante = questions[etat.indexQuestion];
  const progression = ((etat.indexQuestion) / questions.length) * 100;
  const estChronometre = tempsRestant <= 10;

  return (
    <div className="page-quiz">
      <div className="quiz-container">

        {/* ── En-tête du quiz ────────────────────────────────────────── */}
        <div className="quiz-header">
          <div className="quiz-meta">
            <span className="pseudo-badge">👤 {pseudo}</span>
            <span className="score-badge">⭐ Score : {etat.score}</span>
          </div>

          {/* Chronomètre */}
          <div className={`chronometre ${estChronometre ? 'chronometre-urgent' : ''}`}>
            <span className="chrono-icone">⏱️</span>
            <span className="chrono-valeur">{tempsRestant}s</span>
          </div>

          {/* Barre de progression */}
          <div className="barre-progression-container">
            <div
              className="barre-progression-remplissage"
              style={{ width: `${progression}%` }}
            ></div>
          </div>
          <div className="progression-texte">
            Question {etat.indexQuestion + 1} / {questions.length}
          </div>
        </div>

        {/* ── Question ──────────────────────────────────────────────── */}
        <div className="question-card">
          <span className="question-categorie">{questionCourante.categorie}</span>
          <h2 className="question-libelle">{questionCourante.libelle}</h2>
        </div>

        {/* ── Options de réponse ────────────────────────────────────── */}
        <div className="options-grid">
          {questionCourante.options.map((option, index) => {
            let classeOption = 'option-btn';

            if (reponseChoisie) {
              if (option === questionCourante.bonne_reponse) {
                classeOption += ' option-correcte';
              } else if (option === reponseChoisie) {
                classeOption += ' option-incorrecte';
              }
            }

            return (
              <button
                key={index}
                className={classeOption}
                onClick={() => handleReponse(option)}
                disabled={!!reponseChoisie}
              >
                <span className="option-lettre">
                  {String.fromCharCode(65 + index)}
                </span>
                {option}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default QuizEngine;
