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

    // Fetch weather from OpenWeatherMap using the provided API key
    const OPENWEATHER_API_KEY = process.env.OPENWEATHER_API_KEY;
    const weatherUrl = `https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&appid=${OPENWEATHER_API_KEY}&units=metric`;

    const weatherResponse = await axios.get(weatherUrl);
    const w = weatherResponse.data;

    // Compose a plain text response with only necessary info
    let text = `Weather for ${w.name} (${w.coord.lat}, ${w.coord.lon}):\n`;
    if (w.weather && w.weather.length > 0) {
      text += `- Condition: ${w.weather[0].main} (${w.weather[0].description})\n`;
    }
    text += `- Temperature: ${w.main.temp}°C (feels like ${w.main.feels_like}°C)\n`;
    text += `- Min/Max: ${w.main.temp_min}°C / ${w.main.temp_max}°C\n`;
    text += `- Humidity: ${w.main.humidity}%\n`;
    text += `- Pressure: ${w.main.pressure} hPa\n`;
    if (w.wind) {
      text += `- Wind: ${w.wind.speed} m/s at ${w.wind.deg}°`;
      if (w.wind.gust !== undefined) text += ` (gusts up to ${w.wind.gust} m/s)`;
      text += `\n`;
    }
    if (w.clouds && typeof w.clouds.all === "number") {
      text += `- Cloudiness: ${w.clouds.all}%\n`;
    }
    if (w.visibility !== undefined) {
      text += `- Visibility: ${w.visibility} meters\n`;
    }
    if (w.sys && w.sys.country) {
      text += `- Country: ${w.sys.country}\n`;
    }
    res.type("text/plain").send(text);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch farm details or weather.", details: error.message });
  }
});

/**
 * GET /service/news
 * Fetches and returns news related to Indian agriculture and PM Kisan
 */
router.get("/news",verifyToken, async (req, res) => {
  try {
    const newsApiUrl =
      "https://newsapi.org/v2/everything?q=indian+agriculture+pm+kisan&apiKey=7ecd3f5530104f04b50aca7d85d447c2";
    const response = await fetch(newsApiUrl);
    if (!response.ok) {
      return res.status(500).json({ error: "Failed to fetch news from NewsAPI." });
    }
    const data = await response.json();

    // Optionally, you can filter or format the news articles here
    // For now, just return the articles array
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
