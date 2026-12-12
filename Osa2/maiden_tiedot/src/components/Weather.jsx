import { useState, useEffect } from "react";
import WeatherService from "../services/WeatherService";

const Weather = ({ capital, coordinates }) => {
  const [weather, setWeather] = useState(null);
  const [lat, lon] = coordinates;

  useEffect(() => {
    setWeather(null);
    WeatherService.getByCoordinates(lat, lon).then(setWeather).catch((error) => console.log("Weather fetch failed", error));
  }, [lat, lon]);

  if (!weather) return null;

  return (
    <div className="weather">
      <h3>Weather in {capital}</h3>
      <p>Temperature {weather.main.temp} Celsius</p>
      <img
        src={WeatherService.getIconUrl(weather.weather[0].icon)}
        alt={weather.weather[0].description}
      />
      <p>Wind {weather.wind.speed} m/s</p>
    </div>
  );
};

export default Weather;
