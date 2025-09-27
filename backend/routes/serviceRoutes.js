import express from "express";
import { Farm } from "../models/farmModel.js";
import axios from "axios";
import verifyToken from "../middleware/auth.js";

const router = express.Router();

/**
 * GET /service/weather
 * Requires authentication
 * Returns only necessary weather info for the farm's coordinates (not in JSON form)
 */
router.get("/weather", verifyToken, async (req, res) => {
  try {
    const firebaseUid = req.firebaseUid;

    // Get farm details for the user
    const farms = await Farm.getByFarmer(firebaseUid);

    if (!farms || farms.length === 0) {
      return res.status(404).json({ error: "No farm details found for this user." });
    }

    // For simplicity, use the first farm
    const farm = farms[0];

    // Accept both "lat"/"lng" and "latitude"/"longitude" for coordinates
    let latitude, longitude;
    if (farm.coordinates) {
      if (
        typeof farm.coordinates.latitude === "number" &&
        typeof farm.coordinates.longitude === "number"
      ) {
        latitude = farm.coordinates.latitude;
        longitude = farm.coordinates.longitude;
      } else if (
        typeof farm.coordinates.lat === "number" &&
        typeof farm.coordinates.lng === "number"
      ) {
        latitude = farm.coordinates.lat;
        longitude = farm.coordinates.lng;
      }
    }

    if (latitude === undefined || longitude === undefined) {
      return res.status(400).json({ error: "Farm coordinates are missing or invalid." });
    }

    // Fetch current weather and 7-day forecast from OpenWeatherMap
    const OPENWEATHER_API_KEY = process.env.OPENWEATHER_API_KEY;

    // 1. Current weather
    const weatherUrl = `https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&appid=${OPENWEATHER_API_KEY}&units=metric`;
    const weatherResponse = await axios.get(weatherUrl);
    const w = weatherResponse.data;

    // 2. 7-day forecast (One Call API)
    // Note: OpenWeatherMap One Call 3.0 API endpoint
    const forecastUrl = `https://api.openweathermap.org/data/3.0/onecall?lat=${latitude}&lon=${longitude}&exclude=minutely,hourly,alerts&appid=${OPENWEATHER_API_KEY}&units=metric`;
    const forecastResponse = await axios.get(forecastUrl);
    const forecast = forecastResponse.data;

    // Compose response: temp, sky scene, weekly temp
    const result = {
      location: {
        name: w.name,
        lat: w.coord.lat,
        lon: w.coord.lon,
        country: w.sys && w.sys.country ? w.sys.country : undefined,
      },
      current: {
        temp: w.main.temp,
        feels_like: w.main.feels_like,
        min: w.main.temp_min,
        max: w.main.temp_max,
        sky: w.weather && w.weather.length > 0 ? w.weather[0].main : "",
        sky_description: w.weather && w.weather.length > 0 ? w.weather[0].description : "",
      },
      weekly: Array.isArray(forecast.daily)
        ? forecast.daily.slice(0, 7).map(day => ({
            dt: day.dt,
            temp: {
              min: day.temp.min,
              max: day.temp.max,
              day: day.temp.day,
              night: day.temp.night,
            },
            sky: day.weather && day.weather.length > 0 ? day.weather[0].main : "",
            sky_description: day.weather && day.weather.length > 0 ? day.weather[0].description : "",
          }))
        : [],
    };

    res.json(result);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch farm details or weather.", details: error.message });
  }
});

/**
 * GET /service/news
 * Fetches and returns news related to Indian agriculture and PM Kisan
 */
router.get("/news", verifyToken, async (req, res) => {
  try {
    // Accept language from query params, default to 'en'
    const language = req.query.language || "ml";

    // Pass language to NewsAPI (if supported)
    // NewsAPI supports 'language' param: https://newsapi.org/docs/endpoints/everything
    const newsApiUrl =
      `https://newsapi.org/v2/everything?q=indian+agriculture+pm+kisan&language=${encodeURIComponent(language)}&apiKey=7ecd3f5530104f04b50aca7d85d447c2`;

    const response = await fetch(newsApiUrl);
    if (!response.ok) {
      return res.status(500).json({ error: "Failed to fetch news from NewsAPI." });
    }
    const data = await response.json();

    res.json({
      status: data.status,
      totalResults: data.totalResults,
      articles: data.articles,
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch news.", details: error.message });
  }
});

export default router;
