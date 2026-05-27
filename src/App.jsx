// App.jsx
// JALON 3 : Configuration du routage avec routes protégées
// Les routes /quiz et /resultats sont obligatoirement enveloppées
// par le composant <ProtectedRoute>.

import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { UserProvider } from './context/UserContext';
import ProtectedRoute from './components/ProtectedRoute';
import Accueil from './pages/Accueil';
import QuizEngine from './pages/QuizEngine';
import Resultats from './pages/Resultats';

function App() {
  return (
    // ── JALON 2 : Enveloppement avec UserProvider ─────────────────────────
    // Le Provider est placé à la racine pour que tous les composants
    // puissent accéder au contexte (pseudo, meilleurScore).
    <UserProvider>
      <BrowserRouter>
        <Routes>

          {/* ── Route publique : Accueil / Login ─────────────────────── */}
          <Route path="/" element={<Accueil />} />

          {/* ── Routes protégées ─────────────────────────────────────── */}
          {/* JALON 3 : /quiz est protégée — pseudo requis               */}
          <Route
            path="/quiz"
            element={
              <ProtectedRoute>
                <QuizEngine />
              </ProtectedRoute>
            }
          />

          {/* JALON 3 : /resultats est protégée — pseudo requis          */}
          <Route
            path="/resultats"
            element={
              <ProtectedRoute>
                <Resultats />
              </ProtectedRoute>
            }
          />

          {/* Route 404 : redirection vers l'accueil */}
          <Route path="*" element={<Accueil />} />

        </Routes>
      </BrowserRouter>
    </UserProvider>
  );
}

export default App;
