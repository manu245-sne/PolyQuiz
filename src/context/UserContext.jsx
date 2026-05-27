// context/UserContext.jsx
// JALON 2 : API Context — Bus de données global
// Permet d'accéder au pseudonyme et au score depuis n'importe quel
// composant de l'arbre, sans Props Drilling.

import { createContext, useContext, useState } from 'react';

// ─── 1. Création du contexte ───────────────────────────────────────────────
// createContext() retourne un objet avec deux propriétés :
//   • Provider : composant enveloppant qui fournit les données
//   • Consumer : (non utilisé ici, on préfère useContext)
const UserContext = createContext(null);

// ─── 2. Composant Provider ────────────────────────────────────────────────
/**
 * <UserProvider> : Enveloppe l'application entière et met à disposition
 * l'état global (pseudo, meilleurScore) ainsi que les fonctions
 * pour les mettre à jour.
 */
export function UserProvider({ children }) {
  // État global : pseudonyme du joueur (null par défaut = non connecté)
  const [pseudo, setPseudo] = useState(null);

  // État global : meilleur score enregistré
  const [meilleurScore, setMeilleurScore] = useState(0);

  /**
   * Enregistre un nouveau score si il est supérieur au meilleur score actuel.
   * @param {number} score - Le score obtenu à la fin d'une partie
   */
  const enregistrerScore = (score) => {
    if (score > meilleurScore) {
      setMeilleurScore(score);
    }
  };

  /**
   * Déconnecte le joueur en réinitialisant son pseudonyme.
   */
  const deconnecter = () => {
    setPseudo(null);
  };

  // Objet valeur partagé avec tous les composants enfants
  const valeurContexte = {
    pseudo,
    setPseudo,
    meilleurScore,
    enregistrerScore,
    deconnecter,
  };

  return (
    <UserContext.Provider value={valeurContexte}>
      {children}
    </UserContext.Provider>
  );
}

// ─── 3. Hook utilitaire ───────────────────────────────────────────────────
/**
 * useUser() : Hook personnalisé pour consommer le UserContext facilement.
 * Lève une erreur si utilisé en dehors du Provider (erreur de développeur).
 *
 * Usage : const { pseudo, setPseudo } = useUser();
 */
export function useUser() {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUser() doit être utilisé à l\'intérieur d\'un <UserProvider>');
  }
  return context;
}

export default UserContext;
