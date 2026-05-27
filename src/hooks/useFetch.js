// hooks/useFetch.js
// JALON 1 : Custom Hook d'abstraction réseau
// Ce hook isole toute la logique de récupération de données (fetch)
// afin que les composants graphiques n'aient pas à s'en préoccuper.

import { useState, useEffect } from 'react';

/**
 * useFetch - Hook personnalisé pour récupérer des données depuis une URL.
 *
 * @param {string} url - L'URL à interroger (ex: '/questions.json')
 * @returns {{ data: any, loading: boolean, error: string|null }}
 */
function useFetch(url) {
  // État interne 1 : la donnée récupérée
  const [data, setData] = useState(null);

  // État interne 2 : indicateur de chargement (true pendant la requête)
  const [loading, setLoading] = useState(true);

  // État interne 3 : message d'erreur éventuel
  const [error, setError] = useState(null);

  useEffect(() => {
    // Si aucune URL n'est fournie, on ne fait rien
    if (!url) return;

    // Réinitialisation des états à chaque nouvelle URL
    setLoading(true);
    setData(null);
    setError(null);

    // AbortController pour annuler la requête si le composant se démonte
    // (bonne pratique pour éviter les fuites mémoire)
    const controller = new AbortController();

    const fetchData = async () => {
      try {
        const response = await fetch(url, { signal: controller.signal });

        // Vérification du statut HTTP
        if (!response.ok) {
          throw new Error(`Erreur HTTP : statut ${response.status}`);
        }

        const json = await response.json();
        setData(json);
      } catch (err) {
        // On ignore l'erreur d'annulation intentionnelle
        if (err.name !== 'AbortError') {
          setError(err.message || 'Une erreur inconnue est survenue.');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchData();

    // Fonction de nettoyage : annule la requête si le composant se démonte
    return () => {
      controller.abort();
    };
  }, [url]); // Se ré-exécute uniquement si l'URL change

  // Retourne les trois états sous forme d'objet
  return { data, loading, error };
}

export default useFetch;
