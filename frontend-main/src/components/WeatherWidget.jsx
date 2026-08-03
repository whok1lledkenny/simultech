import React, { useEffect, useState } from "react";
import { WEATHER_API_KEY } from "../config/api";

const WeatherWidget = () => {
  const [weather, setWeather] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!WEATHER_API_KEY) {
      setError("Виджет погоды не настроен");
      return;
    }

    if (!navigator.geolocation) {
      setError("Геолокация не поддерживается браузером");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        try {
          const response = await fetch(
            `https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&units=metric&lang=ru&appid=${WEATHER_API_KEY}`
          );
          const data = await response.json();

          if (data.cod === 200) {
            setWeather({
              temp: Math.round(data.main.temp),
              description: data.weather[0].description,
              city: data.name,
              icon: `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`,
            });
          } else {
            setError(data.message);
          }
        } catch (err) {
          setError("Ошибка при получении погоды");
        }
      },
      () => setError("Не удалось определить местоположение")
    );
  }, []);

  if (error) return <p className="weather-error">{error}</p>;
  if (!weather) return <p className="weather-loading">Загрузка погоды...</p>;

  return (
    <div className="weather-widget">
      <img src={weather.icon} alt={weather.description} className="weather-icon" />
      <div className="weather-info">
        <p className="weather-city">{weather.city}</p>
        <p className="weather-temp">{weather.temp}°C</p>
        <p className="weather-desc">{weather.description}</p>
      </div>
    </div>
  );
};

export default WeatherWidget;
