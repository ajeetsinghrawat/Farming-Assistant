import { useRef, useEffect, useState } from "react"
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  TextInput,
  StatusBar,
  Dimensions,
  Animated,
  RefreshControl,
  Platform,
  ImageBackground,
  ActivityIndicator,
  Linking,
  Modal,
  Pressable,
} from "react-native"
import {useAuth} from "../AuthContext"
const { width, height } = Dimensions.get("window")

// Modern Agricultural Color Palette
const COLORS = {
  // Primary Colors
  deepForest: "#0A4D3C",      // Deep green for primary actions
  leafGreen: "#16A34A",       // Vibrant green for success states
  mintFresh: "#86EFAC",       // Light green for accents
  
  // Neutral Colors
  charcoal: "#1F2937",        // Dark text
  slate: "#64748B",           // Secondary text
  cloud: "#F1F5F9",           // Light backgrounds
  white: "#FFFFFF",
  
  // Accent Colors
  goldHarvest: "#FCD34D",     // Yellow for highlights
  skyBlue: "#38BDF8",         // Blue for weather
  coral: "#FB7185",           // Red for alerts
  lavender: "#C084FC",        // Purple for special features
  
  // Background Gradients
  bgGradientStart: "#FAFAFA",
  bgGradientEnd: "#F3F4F6",
}

// Helper: get relative time string from ISO date
function getRelativeTime(isoDate) {
  if (!isoDate) return ""
  const now = new Date()
  const date = new Date(isoDate)
  const diffMs = now - date
  const diffSec = Math.floor(diffMs / 1000)
  const diffMin = Math.floor(diffSec / 60)
  const diffHour = Math.floor(diffMin / 60)
  const diffDay = Math.floor(diffHour / 24)
  if (diffDay > 0) return `${diffDay} day${diffDay > 1 ? "s" : ""} ago`
  if (diffHour > 0) return `${diffHour} hour${diffHour > 1 ? "s" : ""} ago`
  if (diffMin > 0) return `${diffMin} min ago`
  return "Just now"
}

// Helper: guess category from article
function guessCategory(article) {
  if (!article) return "General"
  const title = (article.title || "").toLowerCase()
  const desc = (article.description || "").toLowerCase()
  if (title.includes("tech") || desc.includes("tech")) return "Technology"
  if (title.includes("sustainab") || desc.includes("sustainab") || title.includes("organic")) return "Sustainability"
  if (title.includes("weather") || desc.includes("weather") || title.includes("rain") || title.includes("flood")) return "Weather"
  if (title.includes("finance") || desc.includes("finance") || title.includes("money") || title.includes("digit")) return "Finance"
  if (title.includes("crop") || desc.includes("crop")) return "Crops"
  if (title.includes("agri") || desc.includes("agri")) return "Agriculture"
  return "General"
}

// Language options for dropdown
const LANGUAGE_OPTIONS = [
  { label: "English", value: "en" },
  { label: "Hindi", value: "hi" },
  { label: "Marathi", value: "mr" },
  { label: "Gujarati", value: "gu" },
  { label: "Bengali", value: "bn" },
  { label: "Telugu", value: "te" },
  { label: "Tamil", value: "ta" },
  { label: "Kannada", value: "kn" },
  { label: "Punjabi", value: "pa" },
  { label: "Urdu", value: "ur" },
]

const DashboardScreen = () => {
  const { user } = useAuth()
  const [refreshing, setRefreshing] = useState(false)
  const [selectedMarketIndex, setSelectedMarketIndex] = useState(0)
  const [newsItems, setNewsItems] = useState([])
  const [newsLoading, setNewsLoading] = useState(true)
  const [newsError, setNewsError] = useState(null)
  const [newsLanguage, setNewsLanguage] = useState("en")
  const [langModalVisible, setLangModalVisible] = useState(false)

  // Weather state
  const [weather, setWeather] = useState(null)
  const [weatherLoading, setWeatherLoading] = useState(true)
  const [weatherError, setWeatherError] = useState(null)

  const commodities = [
    { name: "Premium Rice", icon: "🌾", price: "$4.2", unit: "per kg", change: 2.5, trend: [4.0, 4.1, 4.0, 4.2], volume: "2.3k tons" },
    { name: "Organic Corn", icon: "🌽", price: "$3.8", unit: "per kg", change: 1.8, trend: [3.5, 3.6, 3.7, 3.8], volume: "1.8k tons" },
    { name: "Wheat Grade A", icon: "🌾", price: "$5.1", unit: "per kg", change: -0.5, trend: [5.3, 5.2, 5.2, 5.1], volume: "3.1k tons" },
    { name: "Soybeans", icon: "🫘", price: "$6.3", unit: "per kg", change: 3.2, trend: [6.0, 6.1, 6.2, 6.3], volume: "1.5k tons" },
  ]

  const quickActions = [
    { icon: "📊", label: "Analytics", color: COLORS.leafGreen },
    { icon: "🚜", label: "Equipment", color: COLORS.skyBlue },
    { icon: "💰", label: "Finance", color: COLORS.goldHarvest },
    { icon: "🌱", label: "Crops", color: COLORS.coral },
  ]

  // Animation values
  const animatedValues = useRef({
    header: new Animated.Value(0),
    welcome: new Animated.Value(0),
    weather: new Animated.Value(0),
    actions: new Animated.Value(0),
    market: new Animated.Value(0),
    news: new Animated.Value(0),
    pulse: new Animated.Value(1),
    slide: new Animated.Value(0),
  }).current

  // Fetch news from /api/services/news
  const fetchNews = async (lang = newsLanguage) => {
    setNewsLoading(true)
    setNewsError(null)
    try {
      // Get Firebase ID token for authenticated requests
      if (!user) throw new Error("User not authenticated")
      const token = await user.getIdToken(true)
      // Add language param to API
      const url = `https://krishi-sakhi-umuz.onrender.com/api/services/news?language=${lang}`
      const res = await fetch(url, {
        headers: {
          "Authorization": "Bearer " + token,
          "Content-Type": "application/json"
        }
      })
      if (!res.ok) throw new Error("Failed to fetch news")
      const data = await res.json()
      if (data && Array.isArray(data.articles)) {
        setNewsItems(data.articles)
      } else {
        setNewsItems([])
      }
    } catch (err) {
      setNewsError("Could not load news.")
      setNewsItems([])
    }
    setNewsLoading(false)
  }

  // Fetch weather from /api/services/weather
  const fetchWeather = async () => {
    setWeatherLoading(true)
    setWeatherError(null)
    try {
      if (!user) throw new Error("User not authenticated")
      const token = await user.getIdToken(true)
      const url = `https://krishi-sakhi-umuz.onrender.com/api/services/weather`
      const res = await fetch(url, {
        headers: {
          "Authorization": "Bearer " + token,
          "Content-Type": "application/json"
        }
      })
      console.log("vjhvhj",res)
      if (!res.ok) throw new Error("Failed to fetch weather")
        const data = await res.json()
      setWeather(data)
    } catch (err) {
      setWeatherError("Could not load weather.")
      setWeather(null)
    }
    setWeatherLoading(false)
  }

  useEffect(() => {
    fetchNews(newsLanguage)
    fetchWeather()
    // Staggered entrance animations
    Animated.parallel([
      Animated.timing(animatedValues.header, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.spring(animatedValues.welcome, {
        toValue: 1,
        delay: 200,
        tension: 50,
        friction: 8,
        useNativeDriver: true,
      }),
      Animated.spring(animatedValues.weather, {
        toValue: 1,
        delay: 400,
        tension: 50,
        friction: 8,
        useNativeDriver: true,
      }),
      Animated.spring(animatedValues.actions, {
        toValue: 1,
        delay: 600,
        tension: 50,
        friction: 8,
        useNativeDriver: true,
      }),
      Animated.spring(animatedValues.market, {
        toValue: 1,
        delay: 800,
        tension: 50,
        friction: 8,
        useNativeDriver: true,
      }),
      Animated.spring(animatedValues.news, {
        toValue: 1,
        delay: 1000,
        tension: 50,
        friction: 8,
        useNativeDriver: true,
      }),
    ]).start()

    // Pulse animation for live indicators
    Animated.loop(
      Animated.sequence([
        Animated.timing(animatedValues.pulse, {
          toValue: 1.2,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(animatedValues.pulse, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    ).start()

    // Slide animation
    Animated.loop(
      Animated.timing(animatedValues.slide, {
        toValue: 1,
        duration: 3000,
        useNativeDriver: true,
      })
    ).start()
    // eslint-disable-next-line
  }, [newsLanguage])

  const onRefresh = () => {
    setRefreshing(true)
    Promise.all([
      fetchNews(newsLanguage),
      fetchWeather(),
      new Promise(resolve => setTimeout(resolve, 1000)), // ensure at least 1s refresh
    ]).then(() => setRefreshing(false))
  }

  const getAnimatedStyle = (anim, delay = 0) => ({
    opacity: anim,
    transform: [
      {
        translateY: anim.interpolate({
          inputRange: [0, 1],
          outputRange: [30, 0],
        }),
      },
      {
        scale: anim.interpolate({
          inputRange: [0, 0.5, 1],
          outputRange: [0.95, 1.02, 1],
        }),
      },
    ],
  })

  // News category color mapping
  const getCategoryColor = (category) => {
    if (category === "Technology") return { bg: COLORS.lavender + "15", color: COLORS.lavender }
    if (category === "Sustainability") return { bg: COLORS.leafGreen + "15", color: COLORS.leafGreen }
    if (category === "Weather") return { bg: COLORS.skyBlue + "15", color: COLORS.skyBlue }
    if (category === "Finance") return { bg: COLORS.goldHarvest + "15", color: COLORS.goldHarvest }
    if (category === "Crops") return { bg: COLORS.coral + "15", color: COLORS.coral }
    if (category === "Agriculture") return { bg: COLORS.leafGreen + "15", color: COLORS.leafGreen }
    return { bg: COLORS.slate + "15", color: COLORS.slate }
  }

  // News read time estimation (very rough: 200 words/min)
  const getReadTime = (content) => {
    if (!content) return "2 min read"
    const words = content.split(/\s+/).length
    const min = Math.max(1, Math.round(words / 200))
    return `${min} min read`
  }

  // Helper: get language label from value
  const getLanguageLabel = (val) => {
    const found = LANGUAGE_OPTIONS.find(l => l.value === val)
    return found ? found.label : val
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.white} />

      {/* Modern Header */}
      <Animated.View style={[styles.header, { opacity: animatedValues.header }]}>
        <View style={styles.headerContent}>
          <View style={styles.headerLeft}>
            
            <View>
              <Text style={styles.headerTitle}>Krishi Sakhi</Text>
              <Text style={styles.headerSubtitle}>Smart Agriculture</Text>
            </View>
          </View>
          <View style={styles.headerRight}>
            <TouchableOpacity style={styles.notificationButton}>
              <Text style={styles.notificationIcon}>🔔</Text>
              <Animated.View style={[styles.notificationBadge, { transform: [{ scale: animatedValues.pulse }] }]}>
                <Text style={styles.notificationCount}>3</Text>
              </Animated.View>
            </TouchableOpacity>
            <TouchableOpacity style={styles.profileButton}>
              <Image 
                source={{ uri: "https://i.pravatar.cc/100?img=12" }}
                style={styles.profileImage}
              />
              <View style={styles.onlineIndicator} />
            </TouchableOpacity>
          </View>
        </View>
      </Animated.View>

      <ScrollView 
        style={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[COLORS.leafGreen]} />
        }
      >
        {/* Welcome Card */}
        <Animated.View style={[styles.welcomeCard, getAnimatedStyle(animatedValues.welcome)]}>
          <View style={styles.welcomeContent}>
            <View>
              <Text style={styles.welcomeGreeting}>Good Morning, John! 👋</Text>
              <Text style={styles.welcomeDate}>Sunday, December 1, 2024</Text>
            </View>
           
          </View>
        </Animated.View>

        {/* Weather Widget */}
        <Animated.View style={[styles.weatherWidget, getAnimatedStyle(animatedValues.weather)]}>
          <ImageBackground
              source={require("../assets/farm.jpg")}
            style={styles.weatherBgImage}
            imageStyle={styles.weatherBgImageInner}
            resizeMode="cover"
          >
            <View style={styles.weatherOverlay} />
            <View style={{ zIndex: 2 }}>
              {weatherLoading ? (
                <View style={{ alignItems: "center", justifyContent: "center", height: 120 }}>
                  <ActivityIndicator size="large" color={COLORS.leafGreen} />
                </View>
              ) : weatherError ? (
                <View style={{ alignItems: "center", justifyContent: "center", height: 120 }}>
                  <Text style={{ color: COLORS.coral }}>{weatherError}</Text>
                </View>
              ) : weather ? (
                <>
                  <View style={styles.weatherHeader}>
                    <View style={styles.weatherLocation}>
                      <Text style={styles.locationIcon}>📍</Text>
                      <Text style={styles.locationText}>
                        {weather.location?.name || "Unknown Location"}
                      </Text>
                    </View>
                  </View>
                  <View style={styles.weatherMain}>
                    <View style={styles.weatherLeft}>
                      <View style={styles.temperatureContainer}>
                        <Text style={styles.temperature}>
                          {typeof weather.current?.temperature === "number"
                            ? Math.round(weather.current.temperature)
                            : "--"}°
                        </Text>
                        <Text style={styles.temperatureUnit}>
                          {weather.current?.unit || "C"}
                        </Text>
                      </View>
                      <Text style={styles.weatherCondition}>
                        {weather.current?.condition || "N/A"}
                      </Text>
                      <Text style={styles.weatherFeelsLike}>
                        Feels like{" "}
                        {typeof weather.current?.feels_like === "number"
                          ? Math.round(weather.current.feels_like)
                          : "--"}°
                      </Text>
                    </View>
                    <View style={styles.weatherRight}>
                      <Text style={styles.weatherEmoji}>
                        {weather.current?.icon_emoji || "⛅"}
                      </Text>
                      <View style={styles.weatherStats}>
                        <View style={styles.weatherStat}>
                          <Text style={styles.weatherStatIcon}>💧</Text>
                          <Text style={styles.weatherStatValue}>
                            {typeof weather.current?.humidity === "number"
                              ? `${weather.current.humidity}%`
                              : "--"}
                          </Text>
                        </View>
                        <View style={styles.weatherStat}>
                          <Text style={styles.weatherStatIcon}>💨</Text>
                          <Text style={styles.weatherStatValue}>
                            {typeof weather.current?.wind_speed === "number"
                              ? `${weather.current.wind_speed}${weather.current?.wind_unit || "km/h"}`
                              : "--"}
                          </Text>
                        </View>
                        <View style={styles.weatherStat}>
                          <Text style={styles.weatherStatIcon}>☀</Text>
                          <Text style={styles.weatherStatValue}>
                            {typeof weather.current?.uv_index === "number"
                              ? `UV ${weather.current.uv_index}`
                              : "--"}
                          </Text>
                        </View>
                      </View>
                    </View>
                  </View>
                  <View style={styles.weatherForecast}>
                    {(weather.forecast?.slice?.(0, 5) || []).map((day, index) => (
                      <View key={day.date || index} style={styles.forecastDay}>
                        <Text style={styles.forecastDayText}>
                          {day.day || "Day"}
                        </Text>
                        <Text style={styles.forecastIcon}>
                          {day.icon_emoji || (index % 2 === 0 ? "☀" : "⛅")}
                        </Text>
                        <Text style={styles.forecastTemp}>
                          {typeof day.temp_max === "number"
                            ? `${Math.round(day.temp_max)}°`
                            : "--"}
                        </Text>
                      </View>
                    ))}
                  </View>
                </>
              ) : null}
            </View>
          </ImageBackground>
        </Animated.View>

        {/* Quick Actions */}
        <Animated.View style={[styles.quickActionsContainer, getAnimatedStyle(animatedValues.actions)]}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.actionsScroll}>
            {quickActions.map((action, index) => (
              <TouchableOpacity key={index} style={styles.actionCard} activeOpacity={0.7}>
                <View style={[styles.actionIconContainer, { backgroundColor: action.color + "15" }]}>
                  <Text style={styles.actionIcon}>{action.icon}</Text>
                </View>
                <Text style={styles.actionLabel}>{action.label}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </Animated.View>

        {/* Market Prices */}
        <Animated.View style={[styles.marketSection, getAnimatedStyle(animatedValues.market)]}>
          <View style={styles.sectionHeader}>
            <View>
              <Text style={styles.sectionTitle}>Live Market Prices</Text>
              <View style={styles.liveIndicator}>
                <Animated.View style={[styles.liveDot, { opacity: animatedValues.pulse }]} />
                <Text style={styles.liveText}>Updated 2 min ago</Text>
              </View>
            </View>
            <TouchableOpacity style={styles.seeAllButton}>
              <Text style={styles.seeAllText}>View All</Text>
              <Text style={styles.seeAllIcon}>→</Text>
            </TouchableOpacity>
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.marketScroll}>
            {commodities.map((item, index) => (
              <TouchableOpacity
                key={index}
                style={[
                  styles.marketCard,
                  selectedMarketIndex === index && styles.marketCardSelected
                ]}
                onPress={() => setSelectedMarketIndex(index)}
                activeOpacity={0.8}
              >
                <View style={styles.marketCardHeader}>
                  <View style={styles.commodityIcon}>
                    <Text style={styles.commodityEmoji}>{item.icon}</Text>
                  </View>
                  <View style={[
                    styles.changeBadge,
                    { backgroundColor: item.change > 0 ? COLORS.leafGreen + "15" : COLORS.coral + "15" }
                  ]}>
                    <Text style={[
                      styles.changeText,
                      { color: item.change > 0 ? COLORS.leafGreen : COLORS.coral }
                    ]}>
                      {item.change > 0 ? "↑" : "↓"} {Math.abs(item.change)}%
                    </Text>
                  </View>
                </View>
                
                <Text style={styles.commodityName}>{item.name}</Text>
                <View style={styles.priceContainer}>
                  <Text style={styles.commodityPrice}>{item.price}</Text>
                  <Text style={styles.commodityUnit}>{item.unit}</Text>
                </View>
                
                <View style={styles.miniChart}>
                  {item.trend.map((point, i) => (
                    <View
                      key={i}
                      style={[
                        styles.chartBar,
                        { 
                          height: (point / Math.max(...item.trend)) * 30,
                          backgroundColor: i === item.trend.length - 1 ? COLORS.leafGreen : COLORS.slate + "30"
                        }
                      ]}
                    />
                  ))}
                </View>
                
                <Text style={styles.volumeText}>Vol: {item.volume}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </Animated.View>

        {/* News Section */}
        <Animated.View style={[styles.newsSection, getAnimatedStyle(animatedValues.news)]}>
          <View style={styles.sectionHeader}>
            <View>
              <Text style={styles.sectionTitle}>Agricultural Insights</Text>
              <Text style={styles.sectionSubtitle}>Stay updated with latest trends</Text>
            </View>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              {/* Language Dropdown Button */}
              <TouchableOpacity
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  backgroundColor: COLORS.cloud,
                  borderRadius: 18,
                  paddingHorizontal: 12,
                  paddingVertical: 6,
                  marginRight: 8,
                  borderWidth: 1,
                  borderColor: COLORS.bgGradientEnd,
                }}
                onPress={() => setLangModalVisible(true)}
                activeOpacity={0.7}
              >
                <Text style={{ color: COLORS.slate, fontWeight: "600", marginRight: 4 }}>
                  {getLanguageLabel(newsLanguage)}
                </Text>
                <Text style={{ color: COLORS.slate, fontSize: 14 }}>▼</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.filterButton}>
                <Text style={styles.filterIcon}>⚙</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Language Modal */}
          <Modal
            visible={langModalVisible}
            transparent
            animationType="fade"
            onRequestClose={() => setLangModalVisible(false)}
          >
            <Pressable
              style={{
                flex: 1,
                backgroundColor: "rgba(0,0,0,0.2)",
                justifyContent: "center",
                alignItems: "center",
              }}
              onPress={() => setLangModalVisible(false)}
            >
              <View
                style={{
                  backgroundColor: COLORS.white,
                  borderRadius: 16,
                  padding: 18,
                  minWidth: 220,
                  elevation: 8,
                  shadowColor: "#000",
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: 0.15,
                  shadowRadius: 8,
                }}
              >
                <Text style={{ fontWeight: "700", fontSize: 16, marginBottom: 10, color: COLORS.charcoal }}>
                  Select Language
                </Text>
                {LANGUAGE_OPTIONS.map(opt => (
                  <TouchableOpacity
                    key={opt.value}
                    style={{
                      paddingVertical: 8,
                      paddingHorizontal: 6,
                      borderRadius: 8,
                      backgroundColor: newsLanguage === opt.value ? COLORS.leafGreen + "22" : "transparent",
                      marginBottom: 2,
                      flexDirection: "row",
                      alignItems: "center",
                    }}
                    onPress={() => {
                      setNewsLanguage(opt.value)
                      setLangModalVisible(false)
                    }}
                  >
                    <Text style={{
                      color: newsLanguage === opt.value ? COLORS.leafGreen : COLORS.charcoal,
                      fontWeight: newsLanguage === opt.value ? "700" : "500",
                      fontSize: 15,
                    }}>
                      {opt.label}
                    </Text>
                    {newsLanguage === opt.value && (
                      <Text style={{ marginLeft: 8, color: COLORS.leafGreen, fontSize: 16 }}>✓</Text>
                    )}
                  </TouchableOpacity>
                ))}
              </View>
            </Pressable>
          </Modal>

          {newsLoading ? (
            <View style={{ alignItems: "center", marginVertical: 30 }}>
              <ActivityIndicator size="large" color={COLORS.leafGreen} />
            </View>
          ) : newsError ? (
            <View style={{ alignItems: "center", marginVertical: 30 }}>
              <Text style={{ color: COLORS.coral }}>{newsError}</Text>
            </View>
          ) : newsItems.length === 0 ? (
            <View style={{ alignItems: "center", marginVertical: 30 }}>
              <Text style={{ color: COLORS.slate }}>No news available.</Text>
            </View>
          ) : (
            newsItems.map((item, index) => {
              // Compose fields for UI
              const category = guessCategory(item)
              const { bg, color } = getCategoryColor(category)
              const readTime = getReadTime(item.content)
              const time = getRelativeTime(item.publishedAt)
              const image = item.urlToImage || "https://images.unsplash.com/photo-1464226184884-fa280b87c399?w=400&h=250&fit=crop"
              return (
                <TouchableOpacity
                  key={item.url || index}
                  style={styles.newsCard}
                  activeOpacity={0.9}
                  onPress={() => {
                    if (item.url) Linking.openURL(item.url)
                  }}
                >
                  <Image source={{ uri: image }} style={styles.newsImage} />
                  <View style={styles.newsContent}>
                    <View style={styles.newsHeader}>
                      <View style={[
                        styles.categoryBadge,
                        { backgroundColor: bg }
                      ]}>
                        <Text style={[
                          styles.categoryText,
                          { color }
                        ]}>
                          {category}
                        </Text>
                      </View>
                      <Text style={styles.readTime}>{readTime}</Text>
                    </View>
                    
                    <Text style={styles.newsTitle}>{item.title}</Text>
                    <Text style={styles.newsSummary}>{item.description}</Text>
                    
                    <View style={styles.newsFooter}>
                      <Text style={styles.newsTime}>{time}</Text>
                      <TouchableOpacity
                        style={styles.readButton}
                        onPress={() => {
                          if (item.url) Linking.openURL(item.url)
                        }}
                      >
                        <Text style={styles.readButtonText}>Read More</Text>
                        <Text style={styles.readButtonIcon}>→</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </TouchableOpacity>
              )
            })
          )}
        </Animated.View>

        <View style={{ height: 100 }} />
      </ScrollView>

      
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bgGradientStart,
  },
  
  // Header Styles
  header: {
    backgroundColor: COLORS.white,
    paddingTop: Platform.OS === "ios" ? 50 : StatusBar.currentHeight + 10,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.cloud,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 5,
  },
  headerContent: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 15,
  },
  menuButton: {
    width: 30,
    height: 30,
    justifyContent: "center",
    gap: 3,
  },
  menuLine: {
    width: 20,
    height: 2,
    backgroundColor: COLORS.charcoal,
    borderRadius: 2,
  },
  menuLineShort: {
    width: 15,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: COLORS.deepForest,
    letterSpacing: -0.5,
  },
  headerSubtitle: {
    fontSize: 11,
    color: COLORS.slate,
    marginTop: 2,
  },
  headerRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 15,
  },
  notificationButton: {
    position: "relative",
  },
  notificationIcon: {
    fontSize: 24,
  },
  notificationBadge: {
    position: "absolute",
    top: -5,
    right: -5,
    backgroundColor: COLORS.coral,
    borderRadius: 10,
    width: 18,
    height: 18,
    justifyContent: "center",
    alignItems: "center",
  },
  notificationCount: {
    color: COLORS.white,
    fontSize: 10,
    fontWeight: "700",
  },
  profileButton: {
    position: "relative",
  },
  profileImage: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 2,
    borderColor: COLORS.leafGreen,
  },
  onlineIndicator: {
    position: "absolute",
    bottom: 0,
    right: 0,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: COLORS.leafGreen,
    borderWidth: 2,
    borderColor: COLORS.white,
  },

  // Content
  content: {
    flex: 1,
  },

  // Welcome Card
  welcomeCard: {
    margin: 20,
    padding: 20,
    backgroundColor: COLORS.white,
    borderRadius: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 5,
  },
  welcomeContent: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  welcomeGreeting: {
    fontSize: 20,
    fontWeight: "700",
    color: COLORS.charcoal,
    marginBottom: 5,
  },
  welcomeDate: {
    fontSize: 13,
    color: COLORS.slate,
  },
  aiAssistantButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.deepForest,
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 25,
    gap: 8,
    position: "relative",
  },
  aiIconContainer: {
    width: 24,
    height: 24,
    justifyContent: "center",
    alignItems: "center",
  },
  aiIcon: {
    fontSize: 16,
  },
  aiButtonText: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: "600",
  },
  aiPulse: {
    position: "absolute",
    right: 5,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.mintFresh,
  },

  // Weather Widget
  weatherWidget: {
    marginHorizontal: 20,
    marginBottom: 20,
    padding: 0, // Remove padding from the outer container, move to inner
    backgroundColor: COLORS.white,
    borderRadius: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 5,
    overflow: "hidden",
  },
  weatherBgImage: {
    width: "100%",
    minHeight: 220,
    borderRadius: 20,
    overflow: "hidden",
    position: "relative",
    padding: 0,
    justifyContent: "flex-start",
  },
  weatherBgImageInner: {
    width: "100%",
    height: "100%",
    borderRadius: 20,
    opacity: 0.45,
  },
  weatherOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "#fff",
    opacity: 0.25,
    zIndex: 1,
    borderRadius: 20,
  },
  weatherHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  weatherLocation: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  locationIcon: {
    fontSize: 14,
  },
  locationText: {
    fontSize: 14,
    fontWeight: "600",
    color: COLORS.charcoal,
  },
  weatherMoreButton: {
    padding: 5,
  },
  moreIcon: {
    fontSize: 20,
    color: COLORS.slate,
  },
  weatherMain: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
    paddingHorizontal: 20,
  },
  weatherLeft: {
    flex: 1,
  },
  temperatureContainer: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  temperature: {
    fontSize: 48,
    fontWeight: "300",
    color: COLORS.charcoal,
    letterSpacing: -2,
  },
  temperatureUnit: {
    fontSize: 20,
    color: COLORS.slate,
    marginTop: 10,
  },
  weatherCondition: {
    fontSize: 16,
    fontWeight: "600",
    color: COLORS.charcoal,
    marginTop: 5,
  },
  weatherFeelsLike: {
    fontSize: 13,
    color: COLORS.slate,
    marginTop: 3,
  },
  weatherRight: {
    alignItems: "center",
  },
  weatherEmoji: {
    fontSize: 60,
    marginBottom: 10,
  },
  weatherStats: {
    flexDirection: "row",
    gap: 15,
  },
  weatherStat: {
    alignItems: "center",
  },
  weatherStatIcon: {
    fontSize: 16,
    marginBottom: 2,
  },
  weatherStatValue: {
    fontSize: 12,
    fontWeight: "600",
    color: COLORS.charcoal,
  },
  weatherForecast: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: COLORS.cloud,
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  forecastDay: {
    alignItems: "center",
    flex: 1,
  },
  forecastDayText: {
    fontSize: 12,
    color: COLORS.slate,
    marginBottom: 8,
  },
  forecastIcon: {
    fontSize: 20,
    marginBottom: 5,
  },
  forecastTemp: {
    fontSize: 14,
    fontWeight: "600",
    color: COLORS.charcoal,
  },

  // Quick Actions
  quickActionsContainer: {
    marginBottom: 20,
  },
  actionsScroll: {
    paddingHorizontal: 20,
  },
  actionCard: {
    alignItems: "center",
    marginRight: 20,
  },
  actionIconContainer: {
    width: 60,
    height: 60,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },
  actionIcon: {
    fontSize: 28,
  },
  actionLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: COLORS.charcoal,
  },

  // Market Section
  marketSection: {
    marginBottom: 20,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    paddingHorizontal: 20,
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: COLORS.charcoal,
    marginBottom: 5,
  },
  liveIndicator: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.coral,
  },
  liveText: {
    fontSize: 11,
    color: COLORS.slate,
  },
  seeAllButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingVertical: 5,
  },
  seeAllText: {
    fontSize: 14,
    fontWeight: "600",
    color: COLORS.leafGreen,
  },
  seeAllIcon: {
    fontSize: 16,
    color: COLORS.leafGreen,
  },
  marketScroll: {
    paddingHorizontal: 20,
  },
  marketCard: {
    width: width * 0.42,
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 15,
    marginRight: 15,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 5,
    borderWidth: 2,
    borderColor: "transparent",
  },
  marketCardSelected: {
    borderColor: COLORS.leafGreen,
  },
  marketCardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  commodityIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: COLORS.cloud,
    justifyContent: "center",
    alignItems: "center",
  },
  commodityEmoji: {
    fontSize: 20,
  },
  changeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  changeText: {
    fontSize: 11,
    fontWeight: "700",
  },
  commodityName: {
    fontSize: 13,
    fontWeight: "600",
    color: COLORS.charcoal,
    marginBottom: 5,
  },
  priceContainer: {
    flexDirection: "row",
    alignItems: "baseline",
    marginBottom: 10,
  },
  commodityPrice: {
    fontSize: 20,
    fontWeight: "700",
    color: COLORS.charcoal,
  },
  commodityUnit: {
    fontSize: 11,
    color: COLORS.slate,
    marginLeft: 4,
  },
  miniChart: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 3,
    height: 30,
    marginBottom: 8,
  },
  chartBar: {
    flex: 1,
    borderRadius: 2,
  },
  volumeText: {
    fontSize: 11,
    color: COLORS.slate,
    fontWeight: "500",
  },

  // News Section
  newsSection: {
    marginBottom: 20,
  },
  sectionSubtitle: {
    fontSize: 12,
    color: COLORS.slate,
  },
  filterButton: {
    padding: 8,
    backgroundColor: COLORS.cloud,
    borderRadius: 10,
  },
  filterIcon: {
    fontSize: 18,
  },
  newsCard: {
    marginHorizontal: 20,
    marginBottom: 15,
    backgroundColor: COLORS.white,
    borderRadius: 20,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 5,
  },
  newsImage: {
    width: "100%",
    height: 180,
  },
  newsContent: {
    padding: 15,
  },
  newsHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  categoryBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  categoryText: {
    fontSize: 11,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  readTime: {
    fontSize: 11,
    color: COLORS.slate,
  },
  newsTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: COLORS.charcoal,
    marginBottom: 8,
    lineHeight: 22,
  },
  newsSummary: {
    fontSize: 13,
    color: COLORS.slate,
    lineHeight: 20,
    marginBottom: 12,
  },
  newsFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  newsTime: {
    fontSize: 12,
    color: COLORS.slate,
  },
  readButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  readButtonText: {
    fontSize: 13,
    fontWeight: "600",
    color: COLORS.leafGreen,
  },
  readButtonIcon: {
    fontSize: 14,
    color: COLORS.leafGreen,
  },

  // Floating Action Button
  fab: {
    position: "absolute",
    bottom: 30,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  fabGradient: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.deepForest,
    justifyContent: "center",
    alignItems: "center",
  },
  fabIcon: {
    fontSize: 24,
    color: COLORS.white,
    fontWeight: "300",
  },
})

export default DashboardScreen