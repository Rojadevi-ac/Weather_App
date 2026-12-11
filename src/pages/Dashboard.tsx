import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  ArrowRight,
  Check,
  ChevronDown,
  Clock,
  Compass,
  Download,
  Droplets,
  Gauge,
  Globe2,
  MapPin,
  RefreshCw,
  Search,
  Sunrise,
  Sunset,
  Thermometer,
  Wind,
} from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { getBatchCityWeather, getWeather, searchCities } from '../api';
import { DuduBubuStage, moodFromWeather } from '../components/DuduBubuMascots';
import { TopBar } from '../components/TopBar';
import { WeatherIcon, weatherLabel } from '../components/WeatherIcon';
import {
  ALL_DIRECTORY_PLACES,
  DEFAULT_TIMEZONE_ID,
  TIMEZONES,
  findTimezoneByQuery,
  getCitiesForTimezone,
  groupCitiesByState,
} from '../data/timezonesAndStates';
import type { City, CityCurrentSummary, WeatherData } from '../types';

function localClock(timezone: string, withSeconds = false, hour12 = false) {
  return new Intl.DateTimeFormat('en', {
    timeZone: timezone,
    hour: '2-digit',
    minute: '2-digit',
    ...(withSeconds ? { second: '2-digit' } : {}),
    hour12,
  }).format(new Date());
}

function utcOffset(timezone: string) {
  const parts = new Intl.DateTimeFormat('en', { timeZone: timezone, timeZoneName: 'shortOffset' }).formatToParts(new Date());
  return parts.find((part) => part.type === 'timeZoneName')?.value.replace('GMT', 'UTC') ?? 'UTC';
}

function formatTime(value: string, timezone: string) {
  return new Intl.DateTimeFormat('en', { timeZone: timezone, hour: 'numeric', minute: '2-digit' }).format(new Date(value));
}

function shortDay(value: string) {
  return new Intl.DateTimeFormat('en', { weekday: 'short' }).format(new Date(`${value}T12:00:00`));
}

export function Dashboard({
  cities,
  darkMode,
  onToggleTheme,
  selectedCity: appSelectedCity,
  onSelectCity,
}: {
  cities: City[];
  darkMode: boolean;
  onToggleTheme: () => void;
  selectedCity: City;
  onSelectCity: (city: City) => void;
}) {
  const [searchParams, setSearchParams] = useSearchParams();
  const urlCityParam = searchParams.get('city');

  const initialCity = useMemo(() => {
    if (urlCityParam) {
      return (
        ALL_DIRECTORY_PLACES.find((c) => c.id === urlCityParam) ??
        cities.find((c) => c.id === urlCityParam) ??
        (appSelectedCity.id === urlCityParam ? appSelectedCity : undefined)
      );
    }
    return appSelectedCity;
  }, [urlCityParam, cities, appSelectedCity]);

  const [activeTimezoneId, setActiveTimezoneId] = useState<string>(() => {
    if (initialCity?.timezone_code) {
      const tz = TIMEZONES.find((t) => t.code.toLowerCase() === initialCity.timezone_code?.toLowerCase());
      if (tz) return tz.id;
    }
    return DEFAULT_TIMEZONE_ID;
  });

  const [selectedId, setSelectedId] = useState<string>(() => initialCity?.id ?? appSelectedCity.id ?? 'in-mumbai');
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);
  const [mascotNote, setMascotNote] = useState<string>('');

  // Time Zone Explorer dropdown
  const [tzDropdownOpen, setTzDropdownOpen] = useState(false);
  const tzDropdownRef = useRef<HTMLDivElement>(null);

  // State & Cities/Districts Report dropdowns
  const [selectedReportState, setSelectedReportState] = useState<string>(
    () => initialCity?.state ?? 'Maharashtra'
  );
  const [stateDropdownOpen, setStateDropdownOpen] = useState(false);
  const [placeDropdownOpen, setPlaceDropdownOpen] = useState(false);
  const [placeKindFilter, setPlaceKindFilter] = useState<'all' | 'city' | 'district'>('all');
  const [stateReportFilter, setStateReportFilter] = useState('');
  const stateDropdownRef = useRef<HTMLDivElement>(null);
  const placeDropdownRef = useRef<HTMLDivElement>(null);

  // Search bar for time zones, states, districts & cities
  const [query, setQuery] = useState('');
  const [searchedCities, setSearchedCities] = useState<City[]>([]);
  const [searching, setSearching] = useState(false);

  // 12-hour / 24-hour clock format toggle
  const [use12Hour, setUse12Hour] = useState(false);

  // Live weather summaries cache
  const [batchSummaries, setBatchSummaries] = useState<Record<string, CityCurrentSummary>>({});
  const [batchLoading, setBatchLoading] = useState(false);
  const [batchRefreshKey, setBatchRefreshKey] = useState(0);

  // Close dropdowns on outside click or Escape
  useEffect(() => {
    function onDocClick(e: MouseEvent) {
      const target = e.target as Node;
      if (tzDropdownRef.current && !tzDropdownRef.current.contains(target)) setTzDropdownOpen(false);
      if (stateDropdownRef.current && !stateDropdownRef.current.contains(target)) setStateDropdownOpen(false);
      if (placeDropdownRef.current && !placeDropdownRef.current.contains(target)) setPlaceDropdownOpen(false);
    }
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setTzDropdownOpen(false);
        setStateDropdownOpen(false);
        setPlaceDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', onDocClick);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  // Live ticking clock
  const [, setTick] = useState(0);
  useEffect(() => {
    const id = window.setInterval(() => setTick((t) => t + 1), 1000);
    return () => window.clearInterval(id);
  }, []);

  const activeTimezone = useMemo(
    () => TIMEZONES.find((tz) => tz.id === activeTimezoneId) ?? TIMEZONES[0],
    [activeTimezoneId]
  );

  const timezonePlaces = useMemo(() => getCitiesForTimezone(activeTimezone.id), [activeTimezone.id]);
  const stateGroups = useMemo(() => groupCitiesByState(timezonePlaces), [timezonePlaces]);

  // Keep selectedReportState valid when switching timezones
  useEffect(() => {
    if (selectedReportState === 'ALL_STATES') return;
    const exists = stateGroups.some((g) => g.state === selectedReportState);
    if (!exists && stateGroups.length > 0) {
      setSelectedReportState(stateGroups[0].state);
    }
  }, [stateGroups, selectedReportState]);

  const allKnownCities = useMemo(() => {
    const map = new Map<string, City>();
    map.set(appSelectedCity.id, appSelectedCity);
    for (const c of ALL_DIRECTORY_PLACES) map.set(c.id, c);
    for (const c of cities) if (!map.has(c.id)) map.set(c.id, c);
    for (const c of searchedCities) map.set(c.id, c);
    return Array.from(map.values());
  }, [cities, searchedCities, appSelectedCity]);

  const selectedCityObj = useMemo(
    () => allKnownCities.find((item) => item.id === selectedId) ?? appSelectedCity,
    [allKnownCities, selectedId, appSelectedCity]
  );

  // Matching timezones in sidebar search bar
  const matchingTimezones = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return TIMEZONES.filter(
      (tz) =>
        tz.code.toLowerCase().includes(q) ||
        tz.label.toLowerCase().includes(q) ||
        tz.offset.toLowerCase().includes(q) ||
        tz.iana.toLowerCase().includes(q) ||
        tz.aliases.some((a) => a.includes(q))
    );
  }, [query]);

  // Sidebar directory list (caps at 80 when unfiltered to keep sidebar snappy, searches all 800+ places)
  const directoryListCities = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      const majorFirst = timezonePlaces.filter((p) => p.placeType !== 'district');
      const sampleDistricts = timezonePlaces.filter((p) => p.placeType === 'district').slice(0, 30);
      return [...majorFirst, ...sampleDistricts];
    }
    const matchedTz = findTimezoneByQuery(q);
    return allKnownCities
      .filter((item) => {
        const hay = `${item.name} ${item.state ?? ''} ${item.country} ${item.timezone} ${item.timezone_code ?? ''}`.toLowerCase();
        if (hay.includes(q)) return true;
        if (matchedTz && item.timezone_code?.toLowerCase() === matchedTz.code.toLowerCase()) return true;
        return false;
      })
      .slice(0, 60);
  }, [query, timezonePlaces, allKnownCities]);

  useEffect(() => {
    if (query.trim().length < 2) {
      setSearchedCities([]);
      setSearching(false);
      return;
    }
    let active = true;
    setSearching(true);
    const timer = window.setTimeout(() => {
      searchCities(query.trim())
        .then((found) => {
          if (active) setSearchedCities(found);
        })
        .catch(() => {
          if (active) setSearchedCities([]);
        })
        .finally(() => {
          if (active) setSearching(false);
        });
    }, 300);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [query]);

  // Fetch main hero city/district weather
  useEffect(() => {
    if (!selectedId) return;
    let active = true;
    setLoading(true);
    setError('');
    getWeather(selectedId, selectedCityObj)
      .then((data) => {
        if (active) {
          setWeather(data);
          onSelectCity(data.city);
        }
      })
      .catch((cause: unknown) => {
        if (active) setError(cause instanceof Error ? cause.message : 'Weather data could not be loaded.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [selectedId, refreshKey]);

  // Places currently shown in the State/Districts Report
  const activeReportPlaces = useMemo(() => {
    if (selectedReportState === 'ALL_STATES') {
      // 1 representative city/district per state for compact All-States overview
      return stateGroups.map((g) => g.cities[0]).filter(Boolean);
    }
    const group = stateGroups.find((g) => g.state === selectedReportState);
    return group ? group.cities : [];
  }, [stateGroups, selectedReportState]);

  const filteredReportPlaces = useMemo(() => {
    const q = stateReportFilter.trim().toLowerCase();
    return activeReportPlaces.filter((item) => {
      if (placeKindFilter === 'city' && item.placeType === 'district') return false;
      if (placeKindFilter === 'district' && item.placeType !== 'district' && !item.alsoDistrict) return false;
      if (!q) return true;
      return `${item.name} ${item.state ?? ''}`.toLowerCase().includes(q);
    });
  }, [activeReportPlaces, placeKindFilter, stateReportFilter]);

  // Fetch live weather only for the active state's places + sidebar visible places (fast & rate-limit friendly!)
  useEffect(() => {
    const targetsMap = new Map<string, City>();
    for (const p of activeReportPlaces) targetsMap.set(p.id, p);
    for (const p of directoryListCities.slice(0, 20)) targetsMap.set(p.id, p);
    const targets = Array.from(targetsMap.values());
    if (targets.length === 0) return;

    let active = true;
    setBatchLoading(true);
    getBatchCityWeather(targets)
      .then((summaries) => {
        if (active) {
          setBatchSummaries((prev) => ({ ...prev, ...summaries }));
        }
      })
      .catch(() => {
        // Keep cached summaries
      })
      .finally(() => {
        if (active) setBatchLoading(false);
      });
    return () => {
      active = false;
    };
  }, [activeReportPlaces, batchRefreshKey]);

  function handleSelectTimezone(tzId: string) {
    const tz = TIMEZONES.find((item) => item.id === tzId);
    if (!tz) return;
    setActiveTimezoneId(tz.id);
    setStateReportFilter('');
    setTzDropdownOpen(false);
    const defaultCity = ALL_DIRECTORY_PLACES.find((c) => c.id === tz.defaultCityId);
    if (defaultCity) {
      setSelectedId(defaultCity.id);
      onSelectCity(defaultCity);
      if (defaultCity.state) setSelectedReportState(defaultCity.state);
      setSearchParams({ city: defaultCity.id }, { replace: true });
      setMascotNote(`✈️ Dudu & Bubu switched to ${tz.code} (${defaultCity.name})!`);
    }
  }

  function handleSelectCity(cityItem: City) {
    setSelectedId(cityItem.id);
    onSelectCity(cityItem);
    setSearchParams({ city: cityItem.id }, { replace: true });
    setMascotNote(`🐻🐼 Flying to ${cityItem.name}!`);
    if (cityItem.state) {
      setSelectedReportState(cityItem.state);
    }
    if (cityItem.timezone_code) {
      const tz = TIMEZONES.find((t) => t.code.toLowerCase() === cityItem.timezone_code?.toLowerCase());
      if (tz && tz.id !== activeTimezoneId) {
        setActiveTimezoneId(tz.id);
      }
    }
    setQuery('');
    setPlaceDropdownOpen(false);
  }

  const reportStats = useMemo(() => {
    const loaded = activeReportPlaces
      .map((cityItem) => ({ city: cityItem, summary: batchSummaries[cityItem.id] }))
      .filter((entry): entry is { city: City; summary: CityCurrentSummary } => Boolean(entry.summary));
    if (loaded.length === 0) return null;
    let warmest = loaded[0];
    let coolest = loaded[0];
    let rainyCount = 0;
    for (const entry of loaded) {
      if (entry.summary.temperature > warmest.summary.temperature) warmest = entry;
      if (entry.summary.temperature < coolest.summary.temperature) coolest = entry;
      if (entry.summary.weatherCode >= 51) rainyCount += 1;
    }
    return { warmest, coolest, rainyCount };
  }, [activeReportPlaces, batchSummaries]);

  const totalDistrictCount = useMemo(
    () => timezonePlaces.filter((p) => p.placeType === 'district' || p.alsoDistrict).length,
    [timezonePlaces]
  );

  const current = weather?.current;
  const selectedCity = weather?.city ?? selectedCityObj;
  const heroMood = moodFromWeather(current?.weather_code, current?.is_day);
  const zoneClockText = localClock(activeTimezone.iana, true, use12Hour);
  const cityClockText = selectedCity ? localClock(selectedCity.timezone, false, use12Hour) : '--:--';
  const currentDate = selectedCity
    ? new Intl.DateTimeFormat('en', { timeZone: selectedCity.timezone, weekday: 'long', month: 'long', day: 'numeric' }).format(new Date())
    : 'Live Weather Forecast';

  function exportStatesCsv() {
    const rows = [
      ['timezone', 'state', 'name', 'type', 'temperature_c', 'condition', 'humidity_pct', 'wind_kmh'],
      ...filteredReportPlaces.map((c) => {
        const s = batchSummaries[c.id];
        const kindLabel = c.alsoDistrict ? 'City & District' : c.placeType === 'district' ? 'District' : 'City';
        return [
          `${activeTimezone.code} (${activeTimezone.offset})`,
          c.state ?? c.country,
          c.name,
          kindLabel,
          s ? s.temperature.toFixed(1) : '',
          s ? weatherLabel(s.weatherCode) : '',
          s ? String(s.humidity) : '',
          s ? s.windSpeed.toFixed(1) : '',
        ];
      }),
    ];
    const csv = rows.map((r) => r.map((f) => `"${String(f).replace(/"/g, '""')}"`).join(',')).join('\r\n');
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    link.download = `dudu-bubu-weather-${activeTimezone.id}-${selectedReportState.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.csv`;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }

  return (
    <div className="page-shell db-weather-shell">
      <TopBar
        section="weather"
        darkMode={darkMode}
        onToggleTheme={onToggleTheme}
        unlocked
        selectedCityId={selectedCity?.id ?? selectedId}
      />

      <main className="dashboard-main">
        {/* Top Heading + Active Default IMT Clock */}
        <div className="section-heading">
          <div>
            <p className="eyebrow">
              <span className="eyebrow-dot" /> 3D DUDU &amp; BUBU WORLD WEATHER · DEFAULT {activeTimezone.code}
            </p>
            <h1>
              Sunny skies, <em>cozy bears.</em>
            </h1>
          </div>

          <div className="tz-live-pill">
            <Clock size={17} />
            <strong className="mono">{zoneClockText}</strong>
            <div className="clock-format-toggle" role="group" aria-label="Clock format">
              <button
                type="button"
                className={use12Hour ? 'active' : ''}
                onClick={() => setUse12Hour(true)}
                aria-pressed={use12Hour}
              >
                12H
              </button>
              <button
                type="button"
                className={!use12Hour ? 'active' : ''}
                onClick={() => setUse12Hour(false)}
                aria-pressed={!use12Hour}
              >
                24H
              </button>
            </div>
          </div>
        </div>

        {/* Timezone Explorer Dropdown Panel */}
        <section className="tz-switcher-panel" aria-label="Time Zone Explorer">
          <div className="tz-explorer-row">
            <div className="tz-explorer-left">
              <span className="tz-switcher-title">
                <Globe2 size={17} /> Time Zone Explorer
              </span>
              <div className="tz-dropdown-wrap" ref={tzDropdownRef}>
                <button
                  type="button"
                  className={`tz-dropdown-trigger ${tzDropdownOpen ? 'open' : ''}`}
                  aria-haspopup="listbox"
                  aria-expanded={tzDropdownOpen}
                  onClick={() => setTzDropdownOpen((open) => !open)}
                >
                  <span className="tz-trigger-badge">{activeTimezone.code}</span>
                  <span className="tz-trigger-text">
                    <strong>{activeTimezone.label}</strong>
                    <small>
                      {activeTimezone.offset} · {activeTimezone.regionLabel}
                    </small>
                  </span>
                  <ChevronDown size={18} className="tz-trigger-chevron" />
                </button>

                {tzDropdownOpen && (
                  <ul className="tz-dropdown-menu" role="listbox" aria-label="Select a time zone">
                    {TIMEZONES.map((tz) => {
                      const isSelected = tz.id === activeTimezoneId;
                      return (
                        <li key={tz.id} role="option" aria-selected={isSelected}>
                          <button
                            type="button"
                            className={`tz-dropdown-option ${isSelected ? 'selected' : ''}`}
                            onClick={() => handleSelectTimezone(tz.id)}
                          >
                            <span className="tz-option-code">{tz.code}</span>
                            <span className="tz-option-info">
                              <strong>{tz.label}</strong>
                              <small>
                                {tz.offset} · {tz.regionLabel}
                              </small>
                            </span>
                            <span className="tz-option-time">{localClock(tz.iana, false, use12Hour)}</span>
                            {isSelected && <Check size={16} className="tz-option-check" />}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </div>

            <span className="tz-city-time-chip">
              Selected: <b>{selectedCity?.name}</b> ({cityClockText}) · {currentDate}
            </span>
          </div>
        </section>

        <div className="dashboard-layout">
          {/* Primary Column: 3D Dudu & Bubu Hero + Conditions + 7-Day Forecast */}
          <section className="primary-column">
            {error && (
              <div className="error-banner" role="alert">
                Dudu &amp; Bubu couldn&apos;t catch that forecast. {error}{' '}
                <button type="button" onClick={() => setRefreshKey((key) => key + 1)}>
                  Try again
                </button>
              </div>
            )}

            <article className={`weather-hero db-hero-card ${loading ? 'is-loading' : ''}`}>
              <div className="hero-heading">
                <div>
                  <p className="hero-kicker">
                    <MapPin size={13} />{' '}
                    {[selectedCity?.state, selectedCity?.country].filter(Boolean).join(', ').toUpperCase() || 'WEATHER STATION'}
                    <span className="hero-tz-tag">{selectedCity?.timezone_code ?? activeTimezone.code}</span>
                    {selectedCity?.placeType === 'district' && <span className="hero-tz-tag">DISTRICT</span>}
                  </p>
                  <h2>{selectedCity?.name ?? 'Loading forecast…'}</h2>
                </div>
                <span className="live-indicator">
                  <i /> LIVE · {cityClockText}
                </span>
              </div>

              <div className="hero-weather db-hero-grid">
                <div className="hero-temp-group">
                  <span className="hero-temperature">
                    {current ? Math.round(current.temperature) : '—'}
                    <sup>°C</sup>
                  </span>
                  <span className="hero-condition">
                    {current ? weatherLabel(current.weather_code) : 'Reading the sky…'}
                  </span>
                  <span className="hero-feels">
                    Feels like {current ? `${Math.round(current.apparent_temperature)}°` : '—'} ·{' '}
                    {current?.is_day === 0 ? 'Nighttime cozy' : 'Daylight sky'}
                  </span>
                </div>

                {/* Interactive 3D Animated Dudu & Bubu Weather Scene */}
                <div className="hero-mascot-box">
                  <DuduBubuStage
                    mood={heroMood}
                    compact
                    badgeText={current ? `TAP US! · ${weatherLabel(current.weather_code).toUpperCase()}` : 'TAP DUDU & BUBU!'}
                    reactionMessage={mascotNote}
                  />
                </div>
              </div>

              <div className="hero-bottom">
                <span>
                  <span className="hero-bottom-label">HIGH / LOW</span>
                  {weather
                    ? `${Math.round(weather.daily.temperature_max[0])}° / ${Math.round(weather.daily.temperature_min[0])}°`
                    : '— / —'}
                </span>
                <span>
                  <span className="hero-bottom-label">WIND</span>
                  {current ? `${Math.round(current.wind_speed)} km/h` : '—'}
                </span>
                <span>
                  <span className="hero-bottom-label">SUNRISE</span>
                  {weather ? formatTime(weather.daily.sunrise[0], weather.city.timezone) : '—'}
                </span>
                <Link to={`/reports?city=${encodeURIComponent(selectedCity?.id ?? selectedId)}`} className="hero-report-link">
                  Detailed Chart <ArrowRight size={14} />
                </Link>
              </div>
            </article>

            <div className="metrics-heading">
              <div>
                <p className="eyebrow">COZY STATION METRICS</p>
                <h2>Current Conditions</h2>
              </div>
              <span className="subtle-copy">
                {selectedCity?.name ?? '—'} ({selectedCity?.state ?? selectedCity?.country ?? ''})
              </span>
            </div>

            <div className="metrics-grid">
              <Metric
                icon={<Droplets size={18} />}
                label="Humidity"
                value={current ? `${current.relative_humidity}%` : '—'}
                note={current ? `Dew point ${Math.round(current.dew_point)}°` : 'Relative humidity'}
              />
              <Metric
                icon={<Wind size={18} />}
                label="Wind"
                value={
                  current ? (
                    <>
                      {Math.round(current.wind_speed)} <small>km/h</small>
                    </>
                  ) : (
                    '—'
                  )
                }
                note={current ? `From ${windDirection(current.wind_direction)}` : 'Speed & direction'}
              />
              <Metric
                icon={<Gauge size={18} />}
                label="Pressure"
                value={
                  current ? (
                    <>
                      {Math.round(current.pressure)} <small>hPa</small>
                    </>
                  ) : (
                    '—'
                  )
                }
                note="Sea-level pressure"
              />
              <Metric
                icon={<Thermometer size={18} />}
                label="Rain today"
                value={
                  current ? (
                    <>
                      {current.precipitation.toFixed(1)} <small>mm</small>
                    </>
                  ) : (
                    '—'
                  )
                }
                note={current ? `${current.cloud_cover}% cloud cover` : 'Precipitation'}
              />
            </div>

            <section className="forecast-strip">
              <div className="forecast-heading">
                <div>
                  <p className="eyebrow">7-DAY SKY OUTLOOK</p>
                  <h2>The week ahead</h2>
                </div>
                <Link to={`/reports?city=${encodeURIComponent(selectedCity?.id ?? selectedId)}`}>
                  Open Reports <ArrowRight size={14} />
                </Link>
              </div>
              <div className="week-forecast">
                {weather?.daily.time.slice(0, 7).map((day, index) => (
                  <div className={`day-forecast ${index === 0 ? 'today' : ''}`} key={day}>
                    <span className="day-name">{index === 0 ? 'Today' : shortDay(day)}</span>
                    <WeatherIcon code={weather.daily.weather_code[index]} size={22} />
                    <span className="day-temps">
                      <b>{Math.round(weather.daily.temperature_max[index])}°</b>
                      <span>{Math.round(weather.daily.temperature_min[index])}°</span>
                    </span>
                    <span className="day-rain">
                      <Droplets size={11} /> {Math.round(weather.daily.precipitation_probability_max[index])}%
                    </span>
                  </div>
                )) ?? <p className="forecast-empty">{loading ? 'Gathering the forecast…' : 'Forecast is waiting to load.'}</p>}
              </div>
              {weather && (
                <div className="sun-times">
                  <span>
                    <Sunrise size={15} /> Sunrise <b>{formatTime(weather.daily.sunrise[0], weather.city.timezone)}</b>
                  </span>
                  <i />
                  <span>
                    <Sunset size={15} /> Sunset <b>{formatTime(weather.daily.sunset[0], weather.city.timezone)}</b>
                  </span>
                </div>
              )}
            </section>
          </section>

          {/* Right Sidebar: Search Bar for Time Zones, States, Districts & Cities */}
          <aside className="world-column">
            <div className="world-heading">
              <div>
                <p className="eyebrow">TIMEZONE, DISTRICT &amp; CITY FINDER</p>
                <h2>{activeTimezone.code} Places</h2>
              </div>
              <span className="world-count">{timezonePlaces.length} TOTAL</span>
            </div>

            <label className="city-search">
              <Search size={16} />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search timezone (IMT, EST...), district or city"
              />
            </label>

            {matchingTimezones.length > 0 && (
              <div className="tz-search-matches">
                <span className="tz-matches-label">MATCHING TIME ZONES</span>
                <div className="tz-matches-list">
                  {matchingTimezones.map((tz) => (
                    <button
                      type="button"
                      key={tz.id}
                      className={`tz-match-chip ${tz.id === activeTimezoneId ? 'active' : ''}`}
                      onClick={() => {
                        handleSelectTimezone(tz.id);
                        setQuery('');
                      }}
                    >
                      <strong>{tz.code}</strong>
                      <span>{tz.offset}</span>
                      <small>{tz.regionLabel}</small>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="city-list">
              {directoryListCities.map((item) => {
                const active = selectedId === item.id;
                const summary = batchSummaries[item.id];
                return (
                  <button
                    type="button"
                    className={`city-row ${active ? 'selected' : ''}`}
                    key={item.id}
                    onClick={() => handleSelectCity(item)}
                  >
                    <span className="city-country-code">{item.country_code}</span>
                    <span className="city-details">
                      <strong>
                        {item.name}
                        {item.placeType === 'district' && <em className="place-mini-tag">District</em>}
                      </strong>
                      <small>
                        {item.state ? `${item.state} · ` : ''}
                        {item.timezone_code ?? utcOffset(item.timezone)}
                      </small>
                    </span>
                    <span className="city-row-right">
                      {summary && <b className="city-mini-temp">{Math.round(summary.temperature)}°</b>}
                      <span className="city-clock">{localClock(item.timezone, false, use12Hour)}</span>
                    </span>
                    {active && <span className="city-selected-marker" aria-label="Selected location" />}
                  </button>
                );
              })}
              {directoryListCities.length === 0 && (
                <p className="no-cities">
                  {searching ? 'Dudu & Bubu are searching the globe…' : 'No matching timezones, districts, or cities found.'}
                </p>
              )}
            </div>

            <div className="world-note">
              <Compass size={17} />
              <p>
                Defaulted to <strong>IMT (UTC+05:30)</strong> with <strong>{totalDistrictCount} Indian districts</strong>.
                <br />
                <span>Use the dropdowns below to inspect any State, District &amp; City report!</span>
              </p>
            </div>
            <div className="data-credit">
              <span>OPEN-METEO LIVE</span>
              <span>3D DUDU &amp; BUBU THEME</span>
            </div>
          </aside>
        </div>

        {/* COMPACT DROPDOWN-BASED STATES, DISTRICTS & CITIES WEATHER REPORT */}
        <section className="states-report-section" aria-labelledby="states-report-heading">
          <div className="states-report-header">
            <div>
              <p className="eyebrow">
                <span className="eyebrow-dot" /> STATES, DISTRICTS &amp; CITIES WEATHER REPORT · {activeTimezone.code} ({activeTimezone.offset})
              </p>
              <h2 id="states-report-heading">
                States &amp; Districts Weather Report{' '}
                <span>
                  ({stateGroups.length} States/UTs{totalDistrictCount > 0 ? ` · ${totalDistrictCount} Districts` : ''})
                </span>
              </h2>
            </div>

            <div className="states-report-actions">
              <button
                type="button"
                className="pill-action-btn"
                onClick={() => setBatchRefreshKey((k) => k + 1)}
                disabled={batchLoading}
              >
                <RefreshCw size={14} className={batchLoading ? 'spin-icon' : ''} />
                {batchLoading ? 'Updating…' : 'Refresh State'}
              </button>
              <button type="button" className="pill-action-btn" onClick={exportStatesCsv}>
                <Download size={14} /> Export CSV
              </button>
            </div>
          </div>

          {/* Two Clean 3D Dropdowns: State Selector + District/City Selector */}
          <div className="report-dropdowns-bar">
            {/* Dropdown 1: State / UT */}
            <div className="tz-dropdown-wrap report-dropdown" ref={stateDropdownRef}>
              <span className="dropdown-field-label">1. Select State / Union Territory</span>
              <button
                type="button"
                className={`tz-dropdown-trigger ${stateDropdownOpen ? 'open' : ''}`}
                aria-haspopup="listbox"
                aria-expanded={stateDropdownOpen}
                onClick={() => {
                  setStateDropdownOpen((o) => !o);
                  setPlaceDropdownOpen(false);
                }}
              >
                <span className="tz-trigger-badge">STATE</span>
                <span className="tz-trigger-text">
                  <strong>
                    {selectedReportState === 'ALL_STATES'
                      ? `All States Overview (${stateGroups.length})`
                      : selectedReportState}
                  </strong>
                  <small>
                    {activeReportPlaces.length} places in this view
                  </small>
                </span>
                <ChevronDown size={18} className="tz-trigger-chevron" />
              </button>

              {stateDropdownOpen && (
                <ul className="tz-dropdown-menu" role="listbox" aria-label="Select state or region">
                  <li role="option" aria-selected={selectedReportState === 'ALL_STATES'}>
                    <button
                      type="button"
                      className={`tz-dropdown-option ${selectedReportState === 'ALL_STATES' ? 'selected' : ''}`}
                      onClick={() => {
                        setSelectedReportState('ALL_STATES');
                        setStateDropdownOpen(false);
                      }}
                    >
                      <span className="tz-option-code">ALL</span>
                      <span className="tz-option-info">
                        <strong>All States Overview</strong>
                        <small>{stateGroups.length} states &amp; territories</small>
                      </span>
                      {selectedReportState === 'ALL_STATES' && <Check size={16} className="tz-option-check" />}
                    </button>
                  </li>
                  {stateGroups.map((group) => {
                    const isSelected = group.state === selectedReportState;
                    return (
                      <li key={group.state} role="option" aria-selected={isSelected}>
                        <button
                          type="button"
                          className={`tz-dropdown-option ${isSelected ? 'selected' : ''}`}
                          onClick={() => {
                            setSelectedReportState(group.state);
                            setStateDropdownOpen(false);
                          }}
                        >
                          <span className="tz-option-code">{group.cities.length}</span>
                          <span className="tz-option-info">
                            <strong>{group.state}</strong>
                            <small>
                              {group.cities.filter((c) => c.placeType !== 'district').length} cities ·{' '}
                              {group.cities.filter((c) => c.placeType === 'district' || c.alsoDistrict).length} districts
                            </small>
                          </span>
                          {isSelected && <Check size={16} className="tz-option-check" />}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {/* Dropdown 2: District / City in Selected State */}
            <div className="tz-dropdown-wrap report-dropdown" ref={placeDropdownRef}>
              <span className="dropdown-field-label">2. Jump to City or District</span>
              <button
                type="button"
                className={`tz-dropdown-trigger ${placeDropdownOpen ? 'open' : ''}`}
                aria-haspopup="listbox"
                aria-expanded={placeDropdownOpen}
                onClick={() => {
                  setPlaceDropdownOpen((o) => !o);
                  setStateDropdownOpen(false);
                }}
              >
                <span className="tz-trigger-badge tz-badge-blue">PLACE</span>
                <span className="tz-trigger-text">
                  <strong>{selectedCity?.name ?? 'Pick a city or district'}</strong>
                  <small>
                    {selectedCity?.state ?? ''} · {current ? `${Math.round(current.temperature)}°C` : 'Live'}
                  </small>
                </span>
                <ChevronDown size={18} className="tz-trigger-chevron" />
              </button>

              {placeDropdownOpen && (
                <ul className="tz-dropdown-menu" role="listbox" aria-label="Select city or district">
                  {filteredReportPlaces.map((place) => {
                    const s = batchSummaries[place.id];
                    const isSelected = place.id === selectedId;
                    const kindLabel = place.alsoDistrict
                      ? 'City & District'
                      : place.placeType === 'district'
                        ? 'District'
                        : 'City';
                    return (
                      <li key={place.id} role="option" aria-selected={isSelected}>
                        <button
                          type="button"
                          className={`tz-dropdown-option ${isSelected ? 'selected' : ''}`}
                          onClick={() => {
                            handleSelectCity(place);
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                        >
                          <span className="tz-option-code">{s ? `${Math.round(s.temperature)}°` : '—'}</span>
                          <span className="tz-option-info">
                            <strong>{place.name}</strong>
                            <small>
                              {kindLabel} · {place.state}
                            </small>
                          </span>
                          <span className="tz-option-time">{s ? weatherLabel(s.weatherCode) : 'Loading'}</span>
                          {isSelected && <Check size={16} className="tz-option-check" />}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </div>

          {/* Compact Filter & Kind Tabs */}
          <div className="report-filter-bar">
            <div className="kind-tabs" role="tablist" aria-label="Filter place type">
              <button
                type="button"
                className={placeKindFilter === 'all' ? 'active' : ''}
                onClick={() => setPlaceKindFilter('all')}
              >
                All ({activeReportPlaces.length})
              </button>
              <button
                type="button"
                className={placeKindFilter === 'district' ? 'active' : ''}
                onClick={() => setPlaceKindFilter('district')}
              >
                Districts ({activeReportPlaces.filter((p) => p.placeType === 'district' || p.alsoDistrict).length})
              </button>
              <button
                type="button"
                className={placeKindFilter === 'city' ? 'active' : ''}
                onClick={() => setPlaceKindFilter('city')}
              >
                Major Cities ({activeReportPlaces.filter((p) => p.placeType !== 'district').length})
              </button>
            </div>

            <label className="state-filter-input">
              <Search size={14} />
              <input
                value={stateReportFilter}
                onChange={(e) => setStateReportFilter(e.target.value)}
                placeholder="Filter districts or cities…"
              />
            </label>
          </div>

          {reportStats && (
            <div className="states-summary-strip">
              <div className="state-stat-chip">
                <span>Selected View</span>
                <strong>{selectedReportState === 'ALL_STATES' ? 'All States' : selectedReportState}</strong>
              </div>
              <div className="state-stat-chip">
                <span>Cities &amp; Districts</span>
                <strong>{filteredReportPlaces.length}</strong>
              </div>
              <div className="state-stat-chip">
                <span>Warmest</span>
                <strong>
                  {reportStats.warmest.city.name} ({Math.round(reportStats.warmest.summary.temperature)}°C)
                </strong>
              </div>
              <div className="state-stat-chip">
                <span>Coolest</span>
                <strong>
                  {reportStats.coolest.city.name} ({Math.round(reportStats.coolest.summary.temperature)}°C)
                </strong>
              </div>
              <div className="state-stat-chip">
                <span>Rain / Showers</span>
                <strong>{reportStats.rainyCount} places</strong>
              </div>
            </div>
          )}

          {/* Compact Scrollable Grid for the Selected State's Cities & Districts */}
          <div className="compact-places-grid">
            {filteredReportPlaces.map((cityItem) => {
              const summary = batchSummaries[cityItem.id];
              const isSelected = selectedId === cityItem.id;
              const kindBadge = cityItem.alsoDistrict
                ? 'City & District'
                : cityItem.placeType === 'district'
                  ? 'District'
                  : 'City';
              return (
                <button
                  type="button"
                  key={cityItem.id}
                  className={`state-city-row compact-place-card ${isSelected ? 'selected' : ''}`}
                  onClick={() => {
                    handleSelectCity(cityItem);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                >
                  <div className="state-city-info">
                    <strong>
                      {cityItem.name}
                      <span className="place-kind-badge">{kindBadge}</span>
                    </strong>
                    <small>
                      {selectedReportState === 'ALL_STATES' ? `${cityItem.state} · ` : ''}
                      {summary ? weatherLabel(summary.weatherCode) : 'Loading…'} · {localClock(cityItem.timezone, false, use12Hour)}
                    </small>
                  </div>
                  <div className="state-city-metrics">
                    {summary ? (
                      <>
                        <span className="state-city-icon">
                          <WeatherIcon code={summary.weatherCode} size={18} />
                          <span className="state-city-temp">{Math.round(summary.temperature)}°C</span>
                        </span>
                        <span className="state-city-extra">
                          💧{summary.humidity}% · 💨{Math.round(summary.windSpeed)}
                        </span>
                      </>
                    ) : (
                      <span className="state-city-loading">···</span>
                    )}
                  </div>
                </button>
              );
            })}
            {filteredReportPlaces.length === 0 && (
              <p className="no-cities">No cities or districts match your filter in {selectedReportState}.</p>
            )}
          </div>
        </section>
      </main>

      <footer className="page-footer">
        <span>DUDU &amp; BUBU 3D WEATHER OBSERVATORY</span>
        <span>DEFAULT TIMEZONE: IMT (UTC+05:30) · ALL STATES, DISTRICTS &amp; CITIES LIVE</span>
      </footer>
    </div>
  );
}

function Metric({ icon, label, value, note }: { icon: ReactNode; label: string; value: ReactNode; note: string }) {
  return (
    <article className="metric-card">
      <div className="metric-top">
        {icon}
        <span>{label}</span>
      </div>
      <div className="metric-value">{value}</div>
      <p>{note}</p>
    </article>
  );
}

function windDirection(degrees: number) {
  return ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'][Math.round(degrees / 45) % 8];
}
