import { lazy, Suspense, useEffect, useState } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { getCities } from './api';
import { ALL_DIRECTORY_PLACES } from './data/timezonesAndStates';
import { Dashboard } from './pages/Dashboard';
import { Gate } from './pages/Gate';
import type { City } from './types';

const Reports = lazy(() => import('./pages/Reports'));

export default function App() {
  const [cities, setCities] = useState<City[]>(ALL_DIRECTORY_PLACES);
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem('isobar-theme') === 'dark');
  // Resets on every browser refresh so kids earn fresh stars and unlock the weather app
  const [unlocked, setUnlocked] = useState(false);
  const [selectedCity, setSelectedCity] = useState<City>(
    () => ALL_DIRECTORY_PLACES.find((c) => c.id === 'in-mumbai') ?? ALL_DIRECTORY_PLACES[0]
  );
  const location = useLocation();

  useEffect(() => {
    localStorage.removeItem('isobar-unlocked');
    getCities()
      .then(setCities)
      .catch((error: unknown) => {
        console.error('Could not load city directory:', error);
      });
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = darkMode ? 'dark' : 'light';
    localStorage.setItem('isobar-theme', darkMode ? 'dark' : 'light');
  }, [darkMode]);

  const handleUnlock = () => {
    setUnlocked(true);
  };

  const toggleTheme = () => setDarkMode((value) => !value);

  return (
    <Routes>
      <Route
        path="/"
        element={
          <Gate
            unlocked={unlocked}
            onUnlock={handleUnlock}
            darkMode={darkMode}
            onToggleTheme={toggleTheme}
            selectedCityId={selectedCity.id}
          />
        }
      />
      <Route
        path="/weather"
        element={
          unlocked ? (
            <Dashboard
              cities={cities}
              darkMode={darkMode}
              onToggleTheme={toggleTheme}
              selectedCity={selectedCity}
              onSelectCity={setSelectedCity}
            />
          ) : (
            <Navigate to="/" state={{ from: location }} replace />
          )
        }
      />
      <Route
        path="/reports"
        element={
          unlocked ? (
            <Suspense fallback={<div className="route-loading">Dudu &amp; Bubu are preparing your report…</div>}>
              <Reports
                cities={cities}
                darkMode={darkMode}
                onToggleTheme={toggleTheme}
                activeCity={selectedCity}
                onSelectCity={setSelectedCity}
              />
            </Suspense>
          ) : (
            <Navigate to="/" state={{ from: location }} replace />
          )
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
