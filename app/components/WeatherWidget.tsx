'use client';

import { useState, useEffect } from 'react';
import { Sun, Cloud, CloudRain, CloudSnow, Wind, Droplets, Thermometer, MapPin } from 'lucide-react';

interface WeatherData {
  current: {
    temperature: number;
    humidity: number;
    apparent_temperature: number;
    weather_code: number;
    wind_speed: number;
    precipitation: number;
  };
  daily: {
    time: string[];
    temperature_max: number[];
    temperature_min: number[];
    weather_code: number[];
    precipitation_sum: number[];
  };
}

function getWeatherIcon(code: number) {
  if (code === 0) return <Sun className="w-6 h-6 text-[#c29b5e]" />;
  if (code <= 3) return <Cloud className="w-6 h-6 text-[#8a7e6e]" />;
  if (code <= 48) return <Cloud className="w-6 h-6 text-[#a89a8a]" />;
  if (code <= 67) return <CloudRain className="w-6 h-6 text-[#5a9a8a]" />;
  if (code <= 77) return <CloudSnow className="w-6 h-6 text-[#7a9aaa]" />;
  if (code <= 82) return <CloudRain className="w-6 h-6 text-[#4a8a8a]" />;
  if (code <= 86) return <CloudSnow className="w-6 h-6 text-[#6a9aaa]" />;
  if (code <= 99) return <CloudRain className="w-6 h-6 text-[#6a5a9a]" />;
  return <Sun className="w-6 h-6 text-[#c29b5e]" />;
}

function getWeatherLabel(code: number) {
  if (code === 0) return 'Sonnig';
  if (code <= 3) return 'Teilweise bewölkt';
  if (code <= 48) return 'Nebel';
  if (code <= 67) return 'Regen';
  if (code <= 77) return 'Schnee';
  if (code <= 82) return 'Starker Regen';
  if (code <= 86) return 'Schneeschauer';
  if (code <= 99) return 'Gewitter';
  return 'Sonnig';
}

export default function WeatherWidget({ lat, lon, destinationName, startDate, numDays }: { lat: number; lon: number; destinationName: string; startDate?: string; numDays?: number }) {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchWeather = async () => {
      try {
        const response = await fetch(
          // request a longer forecast window (max 16 days typically)
          `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,precipitation&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum&timezone=auto&forecast_days=16`
        );
        const data = await response.json();
        // If startDate provided, compute slice indices to show that date range
        setWeather({
          current: {
            temperature: data.current.temperature_2m,
            humidity: data.current.relative_humidity_2m,
            apparent_temperature: data.current.apparent_temperature,
            weather_code: data.current.weather_code,
            wind_speed: data.current.wind_speed_10m,
            precipitation: data.current.precipitation,
          },
          daily: {
            time: data.daily.time,
            temperature_max: data.daily.temperature_2m_max,
            temperature_min: data.daily.temperature_2m_min,
            weather_code: data.daily.weather_code,
            precipitation_sum: data.daily.precipitation_sum,
          },
        });
      } catch (err) {
        setError('Wetterdaten nicht verfügbar');
      } finally {
        setLoading(false);
      }
    };
    fetchWeather();
  }, [lat, lon]);

  if (loading) {
    return (
      <div className="bg-white rounded-2xl border border-[#e8e0d4] p-6 animate-pulse">
        <div className="h-6 bg-[#e8e0d4] rounded w-1/3 mb-4" />
        <div className="h-16 bg-[#e8e0d4] rounded mb-4" />
        <div className="h-10 bg-[#e8e0d4] rounded" />
      </div>
    );
  }

  if (error || !weather) {
    return (
      <div className="bg-white rounded-2xl border border-[#e8e0d4] p-6">
        <p className="text-sm text-[#8a7e6e]">{error}</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-[#e8e0d4] p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold text-[#3d3630]">{destinationName}</h3>
          <p className="text-sm text-[#8a7e6e]">Aktuelles Wetter</p>
        </div>
        {getWeatherIcon(weather.current.weather_code)}
      </div>

      <div className="flex items-center gap-2 mb-6">
        <span className="text-5xl font-bold text-[#3d3630]">{Math.round(weather.current.temperature)}°</span>
        <div className="flex flex-col">
          <span className="text-sm font-medium text-[#6b5d4d]">{getWeatherLabel(weather.current.weather_code)}</span>
          <span className="text-sm text-[#8a7e6e]">Gefühlt {Math.round(weather.current.apparent_temperature)}°</span>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3 mb-6">
        <div className="flex items-center gap-2 text-sm text-[#6b5d4d]">
          <Droplets className="w-4 h-4 text-[#5a9a8a]" /> {weather.current.humidity}%
        </div>
        <div className="flex items-center gap-2 text-sm text-[#6b5d4d]">
          <Wind className="w-4 h-4 text-[#8a7e6e]" /> {weather.current.wind_speed} km/h
        </div>
        <div className="flex items-center gap-2 text-sm text-[#6b5d4d]">
          <Thermometer className="w-4 h-4 text-[#c29b5e]" /> {weather.current.precipitation > 0 ? `${weather.current.precipitation}mm` : '0mm'}
        </div>
      </div>

      <div className="border-t border-[#e8e0d4] pt-4">
        <p className="text-xs font-semibold text-[#a89a8a] uppercase tracking-wider mb-3">7-Tage Prognose</p>
        <div className="flex gap-2 overflow-x-auto pb-2">
          {(() => {
            // Determine which days to show: if startDate given, show that range; otherwise show first 7 days
            const times = weather.daily.time;
            let startIdx = 0;
            let showCount = Math.min(7, times.length);
            if (startDate) {
              const sd = new Date(startDate);
              startIdx = times.findIndex((t) => new Date(t).toDateString() === sd.toDateString());
              if (startIdx === -1) {
                // if startDate not in returned range, fall back to nearest
                startIdx = 0;
              }
              showCount = Math.min(numDays || 7, times.length - startIdx);
              if (showCount <= 0) showCount = Math.min(7, times.length);
            }
            return times.slice(startIdx, startIdx + showCount).map((date, i) => {
              const dayName = new Date(date).toLocaleDateString('de-DE', { weekday: 'short' });
            return (
              <div key={date} className="flex-shrink-0 flex flex-col items-center gap-1 p-2 rounded-lg bg-[#f5f0e8] min-w-[60px]">
                <span className="text-xs font-medium text-[#6b5d4d]">{dayName}</span>
                {getWeatherIcon(weather.daily.weather_code[startIdx + i])}
                <div className="flex flex-col items-center">
                  <span className="text-xs font-semibold text-[#3d3630]">{Math.round(weather.daily.temperature_max[startIdx + i])}°</span>
                  <span className="text-xs text-[#a89a8a]">{Math.round(weather.daily.temperature_min[startIdx + i])}°</span>
                </div>
              </div>
            );
            });
          })()}
        </div>
      </div>
    </div>
  );
}
