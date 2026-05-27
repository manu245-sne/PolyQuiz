// components/ProtectedRoute.jsx
// JALON 3 : Composant de sécurisation des routes
// Ce composant agit comme un garde-barrière :
// il vérifie si l'utilisateur est authentifié (a un pseudo)
// avant d'autoriser l'accès à une route protégée.

import { Navigate } from 'react-router-dom';
import { useUser } from '../context/UserContext';

/**
 * <ProtectedRoute> : Composant d'architecture pour la sécurisation des routes.
 *
 * Fonctionnement :
 *  - Interroge le UserContext pour récupérer le pseudo.
 *  - Si le pseudo est null (utilisateur non connecté) →
 *      bloque le rendu et redirige immédiatement vers '/' (page de connexion).
 *  - Si le pseudo existe → autorise le rendu du contenu enfant.
 *
 * Usage dans App.jsx :
 *   <Route path="/quiz" element={<ProtectedRoute><QuizEngine /></ProtectedRoute>} />
 *
 * @param {React.ReactNode} children - Le contenu à afficher si autorisé
 */
function ProtectedRoute({ children }) {
  const { pseudo } = useUser();

  // ── Vérification de l'authentification ────────────────────────────────
  // Si aucun pseudo n'est défini, on bloque l'accès
  if (!pseudo) {
    // <Navigate> de React Router effectue une redirection déclarative.
    // `replace` remplace l'entrée dans l'historique (pas de retour arrière possible)
    return <Navigate to="/" replace />;
  }

  // ── Accès autorisé : rendu du contenu protégé ─────────────────────────
  return children;
}

export default ProtectedRoute;
