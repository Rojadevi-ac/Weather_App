import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { ArrowDownRight, ArrowUpRight, CalendarDays, CloudRain, Download, Thermometer } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { Area, Bar, CartesianGrid, ComposedChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { getReport } from '../api';
import { DuduBubuStage, type MascotSceneMood } from '../components/DuduBubuMascots';
import { TopBar } from '../components/TopBar';
import { ALL_DIRECTORY_PLACES } from '../data/timezonesAndStates';
import type { City, ReportData } from '../types';

const periods = [
  { id: 'hourly', label: 'Hourly', caption: 'NEXT 24 HOURS' },
  { id: 'daily', label: 'Daily', caption: 'TODAY, HOUR BY HOUR' },
  { id: 'weekly', label: 'Weekly', caption: 'NEXT 7 DAYS' },
  { id: 'annual', label: 'Annual', caption: 'THE LAST 12 MONTHS' },
] as const;
type Period = (typeof periods)[number]['id'];

export default function Reports({
  cities,
  darkMode,
  onToggleTheme,
  activeCity,
  onSelectCity,
}: {
  cities: City[];
  darkMode: boolean;
  onToggleTheme: () => void;
  activeCity: City;
  onSelectCity: (city: City) => void;
}) {
  const [params, setParams] = useSearchParams();
  const cityId = params.get('city') ?? activeCity.id;
  const period = (periods.some((item) => item.id === params.get('period')) ? params.get('period') : 'weekly') as Period;
  const [report, setReport] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [chartReaction, setChartReaction] = useState('');

  const city = useMemo(() => {
    if (activeCity.id === cityId) return activeCity;
    return (
      cities.find((item) => item.id === cityId) ??
      ALL_DIRECTORY_PLACES.find((item) => item.id === cityId) ??
      activeCity
    );
  }, [cities, cityId, activeCity]);

  const activePeriod = periods.find((item) => item.id === period)!;
  const setPeriod = (value: Period) => {
    setParams({ city: cityId, period: value });
    setChartReaction(`🐻🐼 Viewing ${city.name}’s ${value} sky pattern!`);
  };

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    getReport(cityId, period, city)
      .then((data) => {
        if (active) {
          setReport(data);
          onSelectCity(data.city);
        }
      })
      .catch((cause: unknown) => {
        if (active) setError(cause instanceof Error ? cause.message : 'The report could not be loaded.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [cityId, period]);

  const chartData = useMemo(() => report?.points.map((point) => ({ ...point, shortLabel: point.label })) ?? [], [report]);
  const chartColor = darkMode ? '#ff9db3' : '#ef6f88';
  const rainColor = darkMode ? '#7bc1f5' : '#58a6df';

  const reportMood: MascotSceneMood = useMemo(() => {
    if (!report) return 'sunny';
    if (report.summary.precipitation_total > 12) return 'rain';
    if (report.summary.average_temperature <= 8) return 'snow';
    if (report.summary.average_temperature >= 24) return 'sunny';
    return 'cloudy';
  }, [report]);

  return (
    <div className="page-shell db-weather-shell">
      <TopBar
        section="reports"
        darkMode={darkMode}
        onToggleTheme={onToggleTheme}
        unlocked
        selectedCityId={city.id}
      />
      <main className="reports-main">
        <div className="report-title-row">
          <div>
            <p className="eyebrow">
              <span className="eyebrow-dot" /> DUDU &amp; BUBU SKY CHARTS · {city.timezone_code ?? 'LOCAL'}
            </p>
            <h1>
              Patterns in <em>{city.name}.</em>
            </h1>
            <p className="report-intro">
              Cozy temperature curves &amp; raindrop bars for{' '}
              <strong>{[city.name, city.state, city.country].filter(Boolean).join(', ')}</strong>.
            </p>
          </div>

          <div className="report-header-right">
            <DuduBubuStage
              mood={reportMood}
              compact
              badgeText={`TAP US! · ${city.name.toUpperCase()}`}
              reactionMessage={chartReaction}
            />
            <Link className="report-location" to={`/weather?city=${encodeURIComponent(city.id)}`}>
              <span className="report-location-label">OBSERVING ({city.timezone_code ?? 'LOCAL'})</span>
              <strong>{city.name}</strong>
              <span>{[city.state, city.country].filter(Boolean).join(', ')}</span>
            </Link>
          </div>
        </div>

        <section className="report-panel db-chart-panel">
          <div className="report-panel-heading">
            <div>
              <p className="eyebrow">DUDU TEMPERATURE CURVE &amp; BUBU RAINDROPS</p>
              <h2>
                {city.name} — {activePeriod.label} outlook
              </h2>
              <p className="report-range">
                <CalendarDays size={14} /> {activePeriod.caption}
              </p>
            </div>
            <div className="chart-legend">
              <span className="legend-pill legend-pill-temp">
                🐻 <i className="legend-temp" /> Temperature
              </span>
              <span className="legend-pill legend-pill-rain">
                🐼 <i className="legend-rain" /> Rainfall
              </span>
              <button type="button" className="export-button" onClick={() => downloadCsv(report)} disabled={!report}>
                <Download size={15} /> Export
              </button>
            </div>
          </div>

          <div className="period-tabs" role="tablist" aria-label="Report period">
            {periods.map((item) => (
              <button
                type="button"
                role="tab"
                aria-selected={period === item.id}
                key={item.id}
                className={period === item.id ? 'active' : ''}
                onClick={() => setPeriod(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>

          {error && (
            <div className="error-banner" role="alert">
              Unable to load report. {error}
            </div>
          )}

          <div className={`report-chart db-report-chart ${loading ? 'chart-loading' : ''}`}>
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={chartData} margin={{ top: 22, right: 16, left: -16, bottom: 6 }}>
                  <defs>
                    <linearGradient id="duduTempArea" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={chartColor} stopOpacity={0.42} />
                      <stop offset="65%" stopColor="#ffd7a8" stopOpacity={0.18} />
                      <stop offset="100%" stopColor={chartColor} stopOpacity={0.02} />
                    </linearGradient>
                    <linearGradient id="bubuRainBar" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={rainColor} stopOpacity={0.82} />
                      <stop offset="100%" stopColor={rainColor} stopOpacity={0.22} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid vertical={false} stroke="var(--chart-grid)" strokeDasharray="4 6" />
                  <XAxis
                    dataKey="shortLabel"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: 'var(--muted)', fontSize: 11, fontFamily: 'Space Mono' }}
                    tickMargin={12}
                    minTickGap={18}
                  />
                  <YAxis
                    yAxisId="temp"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: 'var(--muted)', fontSize: 11, fontFamily: 'Space Mono' }}
                    tickFormatter={(value: number) => `${value}°`}
                  />
                  <YAxis yAxisId="rain" orientation="right" hide domain={[0, (max: number) => Math.max(max * 1.4, 5)]} />
                  <Tooltip content={<ReportTooltip />} cursor={{ stroke: chartColor, strokeOpacity: 0.3, strokeDasharray: '4 4' }} />
                  <Bar
                    yAxisId="rain"
                    dataKey="precipitation"
                    name="Rainfall"
                    fill="url(#bubuRainBar)"
                    barSize={18}
                    radius={[10, 10, 4, 4]}
                  />
                  <Area
                    yAxisId="temp"
                    type="monotone"
                    dataKey="temperature"
                    name="Temperature"
                    stroke={chartColor}
                    strokeWidth={3.5}
                    fill="url(#duduTempArea)"
                    dot={{ r: 4.5, strokeWidth: 2.5, stroke: '#ffffff', fill: chartColor }}
                    activeDot={{ r: 7, strokeWidth: 3, stroke: '#ffffff', fill: chartColor }}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            ) : (
              <div className="chart-empty">{loading ? 'Dudu & Bubu are drawing the sky chart…' : 'No report data available.'}</div>
            )}
          </div>
          {report && (
            <div className="chart-axis-notes">
              <span>
                Temperature <b>°C</b>
              </span>
              <span>
                Precipitation <b>mm</b>
              </span>
              <span className="chart-source">SOURCE: OPEN-METEO · {city.name.toUpperCase()}</span>
            </div>
          )}
        </section>

        <div className="report-summary">
          <Summary
            icon={<Thermometer size={18} />}
            label="Average temperature"
            value={report ? `${report.summary.average_temperature.toFixed(1)}°` : '—'}
            note={`Across ${city.name}`}
          />
          <Summary
            icon={<ArrowUpRight size={18} />}
            label="Highest reading"
            value={report ? `${report.summary.high.toFixed(1)}°` : '—'}
            note="Peak temperature"
          />
          <Summary
            icon={<ArrowDownRight size={18} />}
            label="Lowest reading"
            value={report ? `${report.summary.low.toFixed(1)}°` : '—'}
            note="Coolest moment"
          />
          <Summary
            icon={<CloudRain size={18} />}
            label="Total precipitation"
            value={report ? `${report.summary.precipitation_total.toFixed(1)} mm` : '—'}
            note="Recorded rainfall"
          />
        </div>
        <p className="report-footnote">
          Forecasts are estimates, not promises. Annual view uses observed historical data; shorter views use current forecast data.
        </p>
      </main>
      <footer className="page-footer">
        <span>DUDU &amp; BUBU 3D WEATHER OBSERVATORY</span>
        <span>OBSERVING {city.name.toUpperCase()}</span>
      </footer>
    </div>
  );
}

function Summary({ icon, label, value, note }: { icon: ReactNode; label: string; value: string; note: string }) {
  return (
    <article className="summary-card">
      <div className="summary-icon">{icon}</div>
      <span className="summary-label">{label}</span>
      <strong>{value}</strong>
      <small>{note}</small>
    </article>
  );
}

function ReportTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{ name: string; value: number; color: string }>;
  label?: string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="chart-tooltip db-chart-tooltip">
      <strong>☁️ {label}</strong>
      {payload.map((item) => (
        <span key={item.name} style={{ color: item.color }}>
          {item.name === 'Temperature' ? '🐻' : '🐼'} {item.name}: {item.value.toFixed(1)}
          {item.name === 'Temperature' ? '°C' : ' mm'}
        </span>
      ))}
    </div>
  );
}

function downloadCsv(report: ReportData | null) {
  if (!report) return;
  const rows = [
    ['label', 'temperature_c', 'precipitation_mm'],
    ...report.points.map((point) => [point.label, point.temperature.toString(), point.precipitation.toString()]),
  ];
  const content = rows.map((row) => row.map((field) => `"${field.replace(/"/g, '""')}"`).join(',')).join('\r\n');
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([content], { type: 'text/csv;charset=utf-8' }));
  link.download = `dudu-bubu-${report.city.id}-${report.period}.csv`;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
