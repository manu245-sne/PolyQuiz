# PolyQuiz 🏆
## Plateforme Interactive de Quiz — ENSPM

> **Travaux Pratiques Évalués — Ingénierie Front-End Avancée**
> Enseignant : MANAODA DEUHWE Yves Hermann | Niveau 3

---

## 📁 Structure du projet

```
polyquiz/
├── public/
│   └── questions.json          # [Jalon 1] Données des questions (API simulée)
├── src/
│   ├── hooks/
│   │   └── useFetch.js         # [Jalon 1] Custom Hook d'abstraction réseau
│   ├── context/
│   │   └── UserContext.jsx     # [Jalon 2] API Context — état global
│   ├── components/
│   │   └── ProtectedRoute.jsx  # [Jalon 3] Composant de sécurisation des routes
│   ├── reducers/
│   │   └── quizReducer.js      # [Jalon 4] Machine à état (useReducer)
│   ├── pages/
│   │   ├── Accueil.jsx         # Route '/' — Login
│   │   ├── QuizEngine.jsx      # Route '/quiz' — [Jalons 4 & 5]
│   │   └── Resultats.jsx       # Route '/resultats' — [Jalon 5 useMemo]
│   ├── App.jsx                 # [Jalon 3] Router + Routes protégées
│   ├── main.jsx                # Point d'entrée React
│   └── styles.css              # Design Racing/Compétition
├── index.html
├── package.json
└── vite.config.js
```

---

## 🚀 Installation et lancement

```bash
# 1. Installer les dépendances
npm install

# 2. Lancer le serveur de développement
npm run dev

# 3. Ouvrir http://localhost:5173
```

---

## ✅ Couverture des Jalons

### Jalon 1 — useFetch & API (3 pts)
- **`public/questions.json`** : 10 questions couvrant F1, MotoGP, NBA, Manga/Anime
  - Propriétés : `id`, `categorie`, `libelle`, `options[]`, `bonne_reponse`
- **`src/hooks/useFetch.js`** : Custom Hook avec gestion de `data`, `loading`, `error`
  - Utilise `AbortController` pour le nettoyage propre
  - S'exécute à nouveau si l'URL change

### Jalon 2 — Context API (4 pts)
- **`src/context/UserContext.jsx`** :
  - `createContext()` → `UserContext`
  - `<UserProvider>` avec état `pseudo` (null par défaut) et `meilleurScore`
  - Hook utilitaire `useUser()` pour la consommation
  - Enveloppement dans `App.jsx` (racine de l'application)

### Jalon 3 — Routes protégées (4 pts)
- **`src/App.jsx`** : 3 routes — `/`, `/quiz`, `/resultats`
- **`src/components/ProtectedRoute.jsx`** :
  - Interroge `UserContext` via `useUser()`
  - Si `pseudo === null` → `<Navigate to="/" replace />`
  - Routes `/quiz` et `/resultats` obligatoirement wrappées

### Jalon 4 — useReducer (5 pts)
- **`src/reducers/quizReducer.js`** : Fonction pure externe au composant
  - `START_QUIZ` : initialise le jeu avec `totalQuestions`
  - `ANSWER_QUESTION` : vérifie automatiquement, incrémente le score, passe à la suivante
  - `FINISH_QUIZ` : termine le jeu (déclenché aussi par le chrono)
- **`src/pages/QuizEngine.jsx`** : `useReducer(quizReducer, etatInitial)`

### Jalon 5 — useRef & useMemo (4 pts)
- **Chronomètre (useRef)** dans `QuizEngine.jsx` :
  - `intervalRef = useRef(null)` stocke l'ID de `setInterval`
  - Zéro re-rendu parasite lié au stockage de l'ID
  - Cleanup : `clearInterval(intervalRef.current)` dans le return du `useEffect`
  - Contrainte : à 0 seconde → `clearInterval` + `dispatch({ type: 'FINISH_QUIZ' })`
- **Ratio useMemo** dans `Resultats.jsx` :
  - `useMemo(() => calcul..., [score, total])`
  - Bouton de thème clair/sombre démontre l'absence de recalcul (vérifiable en console)

---

## 🎨 Design

Thème **Racing / Compétition** :
- Palette sombre (noir profond + rouge vif + or)
- Typographie : Barlow Condensed (titres) + Rajdhani (corps)
- Chronomètre pulsant en rouge quand ≤ 10 secondes
- Feedback visuel immédiat sur les réponses (vert/rouge)
- Responsive mobile

---

## 📝 Technologies

| Technologie | Version | Usage |
|---|---|---|
| React | 18.x | UI Components |
| React Router DOM | 6.x | Routing SPA |
| Vite | 5.x | Build tool |

---

*Réalisé dans le cadre du TD PolyQuiz — ENSPM 2025-2026*
