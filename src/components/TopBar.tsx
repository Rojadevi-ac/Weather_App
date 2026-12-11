import { ArrowLeft, Moon, Sun } from 'lucide-react';
import { Link } from 'react-router-dom';

interface TopBarProps {
  section: 'weather' | 'reports' | 'gate';
  darkMode?: boolean;
  onToggleTheme?: () => void;
  unlocked?: boolean;
  selectedCityId?: string;
}

export function TopBar({
  section,
  darkMode = false,
  onToggleTheme,
  unlocked = false,
  selectedCityId = 'in-mumbai',
}: TopBarProps) {
  const weatherPath = `/weather?city=${encodeURIComponent(selectedCityId)}`;
  const reportsPath = `/reports?city=${encodeURIComponent(selectedCityId)}`;

  return (
    <header className="topbar">
      <Link to={section === 'gate' || !unlocked ? '/' : weatherPath} className="wordmark" aria-label="Dudu & Bubu Sky Club home">
        <span className="wordmark-bears" aria-hidden="true">
          <span className="mini-bear mini-dudu" />
          <span className="mini-bear mini-bubu" />
        </span>
        <span className="wordmark-text">
          dudu<span className="wordmark-amp">&amp;</span>bubu<span className="wordmark-period">.sky</span>
        </span>
      </Link>
      <div className="topbar-right">
        {unlocked && (
          <nav className="topnav" aria-label="Main navigation">
            <Link className={section === 'weather' ? 'active' : ''} to={weatherPath}>
              Weather World
            </Link>
            <Link className={section === 'reports' ? 'active' : ''} to={reportsPath}>
              Reports
            </Link>
          </nav>
        )}
        {onToggleTheme && (
          <button
            type="button"
            className="theme-toggle"
            onClick={onToggleTheme}
            aria-label={`Switch to ${darkMode ? 'light' : 'dark'} mode`}
            title={darkMode ? 'Sunny Day Mode' : 'Cozy Night Mode'}
          >
            {darkMode ? <Sun size={16} /> : <Moon size={16} />}
          </button>
        )}
        {section === 'reports' && (
          <Link className="back-link" to={weatherPath}>
            <ArrowLeft size={15} /> Back to Weather
          </Link>
        )}
      </div>
    </header>
  );
}
