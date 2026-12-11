import { Cloud, CloudDrizzle, CloudFog, CloudLightning, CloudRain, CloudSnow, Sun, CloudSun } from 'lucide-react';

export function weatherLabel(code: number): string {
  if (code === 0) return 'Clear sky';
  if (code <= 2) return 'Partly cloudy';
  if (code === 3) return 'Overcast';
  if (code <= 48) return 'Misty';
  if (code <= 57) return 'Drizzle';
  if (code <= 67) return 'Rain';
  if (code <= 77) return 'Snow';
  if (code <= 82) return 'Rain showers';
  if (code <= 86) return 'Snow showers';
  if (code <= 99) return 'Thunderstorm';
  return 'Changing skies';
}

export function WeatherIcon({ code, size = 22 }: { code: number; size?: number }) {
  const Icon = code === 0 ? Sun
    : code <= 2 ? CloudSun
      : code === 3 ? Cloud
        : code <= 48 ? CloudFog
          : code <= 57 ? CloudDrizzle
            : code <= 67 || code <= 82 ? CloudRain
              : code <= 77 || code <= 86 ? CloudSnow
                : CloudLightning;
  return <Icon size={size} strokeWidth={1.6} />;
}
