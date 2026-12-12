import axios from "axios";

const baseUrl = "https://api.openweathermap.org/data/2.5/weather";
const apiKey = import.meta.env.VITE_WEATHER_KEY;

const getByCoordinates = (lat, lon) =>
  axios
    .get(baseUrl, {
      params: { lat, lon, units: "metric", appid: apiKey },
    })
    .then((response) => response.data);

const getIconUrl = (icon) => `https://openweathermap.org/img/wn/${icon}@2x.png`;

export default { getByCoordinates, getIconUrl };
