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

    // Fetch current weather and 7-day forecast from Open-Meteo
    // Docs: https://open-meteo.com/en/docs
    // We'll use the "current_weather" and "daily" forecast endpoints

    // 1. Current weather
    const currentWeatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true`;

    // 2. 7-day forecast (daily)
    // We'll request daily temperature min/max and weathercode
    const dailyWeatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&daily=temperature_2m_min,temperature_2m_max,weathercode&forecast_days=7&timezone=auto`;

    // Fetch both in parallel
    const [currentWeatherResponse, dailyWeatherResponse] = await Promise.all([
      axios.get(currentWeatherUrl),
      axios.get(dailyWeatherUrl)
    ]);

    const currentWeather = currentWeatherResponse.data.current_weather;
    const dailyWeather = dailyWeatherResponse.data.daily;

    // Compose response: temp, sky scene, weekly temp
    // Open-Meteo does not provide city name/country, so we just return coordinates
    // Weathercode mapping: https://open-meteo.com/en/docs#api_form
    // We'll provide weathercode as-is, and optionally a simple mapping

    // Simple weathercode to description mapping
    const weatherCodeMap = {
      0: { main: "Clear", description: "Clear sky" },
      1: { main: "Mainly clear", description: "Mainly clear" },
      2: { main: "Partly cloudy", description: "Partly cloudy" },
      3: { main: "Overcast", description: "Overcast" },
      45: { main: "Fog", description: "Fog" },
      48: { main: "Depositing rime fog", description: "Depositing rime fog" },
      51: { main: "Drizzle", description: "Light drizzle" },
      53: { main: "Drizzle", description: "Moderate drizzle" },
      55: { main: "Drizzle", description: "Dense drizzle" },
      56: { main: "Freezing Drizzle", description: "Light freezing drizzle" },
      57: { main: "Freezing Drizzle", description: "Dense freezing drizzle" },
      61: { main: "Rain", description: "Slight rain" },
      63: { main: "Rain", description: "Moderate rain" },
      65: { main: "Rain", description: "Heavy rain" },
      66: { main: "Freezing Rain", description: "Light freezing rain" },
      67: { main: "Freezing Rain", description: "Heavy freezing rain" },
      71: { main: "Snow fall", description: "Slight snow fall" },
      73: { main: "Snow fall", description: "Moderate snow fall" },
      75: { main: "Snow fall", description: "Heavy snow fall" },
      77: { main: "Snow grains", description: "Snow grains" },
      80: { main: "Rain showers", description: "Slight rain showers" },
      81: { main: "Rain showers", description: "Moderate rain showers" },
      82: { main: "Rain showers", description: "Violent rain showers" },
      85: { main: "Snow showers", description: "Slight snow showers" },
      86: { main: "Snow showers", description: "Heavy snow showers" },
      95: { main: "Thunderstorm", description: "Thunderstorm" },
      96: { main: "Thunderstorm", description: "Thunderstorm with slight hail" },
      99: { main: "Thunderstorm", description: "Thunderstorm with heavy hail" }
    };

    // Compose result
    const result = {
      location: {
        lat: latitude,
        lon: longitude
      },
      current: currentWeather
        ? {
            temp: currentWeather.temperature,
            windspeed: currentWeather.windspeed,
            winddirection: currentWeather.winddirection,
            weathercode: currentWeather.weathercode,
            sky: weatherCodeMap[currentWeather.weathercode]?.main || "",
            sky_description: weatherCodeMap[currentWeather.weathercode]?.description || ""
          }
        : {},
      weekly: dailyWeather && dailyWeather.time && Array.isArray(dailyWeather.time)
        ? dailyWeather.time.map((date, idx) => ({
            date,
            temp: {
              min: dailyWeather.temperature_2m_min[idx],
              max: dailyWeather.temperature_2m_max[idx]
            },
            weathercode: dailyWeather.weathercode[idx],
            sky: weatherCodeMap[dailyWeather.weathercode[idx]]?.main || "",
            sky_description: weatherCodeMap[dailyWeather.weathercode[idx]]?.description || ""
          }))
        : []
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
// Route: GET /service/prices
// Fetches mandi prices from Data.gov.in API with filters and pagination

router.get("/prices", async (req, res) => {
  try {
    // Extract query params
    const {
      commodity,
      state,
      district,
      market,
      page = 1,
      limit = 20
    } = req.query;

    // Build Data.gov.in API URL and query params
    const apiBaseUrl = "https://api.data.gov.in/resource/9ef84268-d588-465a-a308-a864a43d0070";
    const apiKey = "579b464db66ec23bdd000001adf485be85c14eb67343269c7fd995ee";
    const offset = (parseInt(page) - 1) * parseInt(limit);

    // Build filters as per Data.gov.in API
    const params = {
      "api-key": apiKey,
      format: "json",
      limit: parseInt(limit),
      offset: offset
    };

    // Add filters if present
    if (commodity) params["filters[commodity]"] = commodity;
    if (state) params["filters[state.keyword]"] = state;
    if (district) params["filters[district]"] = district;
    if (market) params["filters[market]"] = market;
    // Use axios for HTTP request (ESM import, not require)
    const response = await axios.get(apiBaseUrl, { params });

    // Data.gov.in API returns { records: [], total: n, ... }
    const apiData = response.data;

    res.json({
      page: parseInt(page),
      limit: parseInt(limit),
      total: parseInt(apiData.total || 0),
      data: Array.isArray(apiData.records) ? apiData.records : []
    });
  } catch (error) {
    let message = "Failed to fetch mandi prices.";
    if (
      error.message &&
      error.message.includes("require is not defined")
    ) {
      // Custom error for require is not defined
      return res.status(500).json({ success: false, error: "require is not defined" });
    }
    if (error.response && error.response.data) {
      message = error.response.data.message || message;
    } else if (error.message) {
      message = error.message;
    }
    res.status(500).json({ success: false, error: message });
  }
});

export default router;
