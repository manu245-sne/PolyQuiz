// reducers/quizReducer.js
// JALON 4 : Machine à état complexe avec useReducer
// Le reducer centralise toute la logique métier du quiz.
// Il est défini EN DEHORS du composant pour être une fonction pure
// (sans effets de bord, sans dépendance externe).

// ─── État initial ──────────────────────────────────────────────────────────
export const etatInitial = {
  statut: 'attente',      // 'attente' | 'en_cours' | 'termine'
  indexQuestion: 0,        // Index de la question courante
  score: 0,                // Score temporaire de la partie
  reponsesSelectionnees: [], // Historique des réponses { questionId, reponse, estCorrecte }
  totalQuestions: 0,       // Nombre total de questions (défini au START)
};

// ─── Reducer ──────────────────────────────────────────────────────────────
/**
 * quizReducer - Fonction pure de gestion d'état du quiz.
 *
 * @param {object} state  - L'état actuel
 * @param {object} action - L'action dispatchée { type, payload }
 * @returns {object}      - Le nouvel état
 */
export function quizReducer(state, action) {
  switch (action.type) {

    // ── Action : Démarrer le quiz ───────────────────────────────────────
    case 'START_QUIZ':
      return {
        ...etatInitial,
        statut: 'en_cours',
        totalQuestions: action.payload.totalQuestions,
      };

    // ── Action : Répondre à une question ──────────────────────────────
    case 'ANSWER_QUESTION': {
      const { questionId, reponse, bonneReponse } = action.payload;

      // Vérification automatique de la réponse
      const estCorrecte = reponse === bonneReponse;

      // Calcul du nouveau score : +1 si bonne réponse
      const nouveauScore = estCorrecte ? state.score + 1 : state.score;

      // Enregistrement de la réponse dans l'historique
      const nouvelleReponse = { questionId, reponse, estCorrecte };

      // Passage à la question suivante
      const prochainIndex = state.indexQuestion + 1;

      // Si c'était la dernière question → on termine automatiquement
      const estTermine = prochainIndex >= state.totalQuestions;

      return {
        ...state,
        score: nouveauScore,
        reponsesSelectionnees: [...state.reponsesSelectionnees, nouvelleReponse],
        indexQuestion: prochainIndex,
        statut: estTermine ? 'termine' : 'en_cours',
      };
    }

    // ── Action : Terminer le quiz (ex: fin du chronomètre) ────────────
    case 'FINISH_QUIZ':
      return {
        ...state,
        statut: 'termine',
      };

    // ── Cas par défaut : état inchangé ────────────────────────────────
    default:
      return state;
  }
}
