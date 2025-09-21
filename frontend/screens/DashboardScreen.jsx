
import { useRef, useEffect } from "react"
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
} from "react-native"
import { LinearGradient } from "expo-linear-gradient"

const { width } = Dimensions.get("window")

// Enhanced Color Palette with additional shades
const COLORS = {
  primary: "#fefae0", // Background
  secondary: "#606c38", // Header
  accent: "#dda15e", // Orange accent
  darkGreen: "#283618", // Text and supporting
  vibrant: "#e76f51", // Vibrant coral-red for shadows and highlights
  warmBrown: "#bc6c25",
  lightAccent: "#f4a261", // Lighter accent for subtle highlights
  softWhite: "#fffef7", // Pure white with warm tint
  primaryLight: "#fefcf0",
  secondaryLight: "#7a8a4a",
  accentLight: "#e8b574",
  darkGreenLight: "#3a4a28",
  vibrantLight: "#ea8a75",
  shadow: "rgba(40, 54, 24, 0.15)",
  cardBorder: "rgba(221, 161, 94, 0.2)",
}

const DashboardScreen = () => {
  const commodities = [
    { name: "Rice", icon: "🌾", price: "$4.2/kg", change: "+2.5%" },
    { name: "Corn", icon: "🌽", price: "$3.8/kg", change: "+1.8%" },
    { name: "Wheat", icon: "🌾", price: "$5.1/kg", change: "-0.5%" },
    { name: "Soybean", icon: "🫛", price: "$6.3/kg", change: "+3.2%" },
  ]

  const newsItems = [
    {
      id: 1,
      title: "Sustainable Farming Practices Boost Crop Yields by 25%",
      summary: "Organic farming methods significantly improve harvest quality and quantity.",
      time: "2 hours ago",
      category: "Research",
      image: "https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=300&h=200&fit=crop",
    },
    {
      id: 2,
      title: "Weather Alert: Optimal Planting Conditions Expected Next Week",
      summary: "Ideal temperature and rainfall patterns for winter crop planting.",
      time: "4 hours ago",
      category: "Weather",
      image: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=300&h=200&fit=crop",
    },
  ]

  // Enhanced Animations with more sophisticated timing
  const animatedValues = useRef({
    weather: new Animated.Value(0),
    market: new Animated.Value(0),
    news: new Animated.Value(0),
    float: new Animated.Value(0),
  }).current

  useEffect(() => {
    Animated.stagger(150, [
      Animated.spring(animatedValues.weather, {
        toValue: 1,
        useNativeDriver: true,
        tension: 120,
        friction: 7,
      }),
      Animated.spring(animatedValues.market, {
        toValue: 1,
        useNativeDriver: true,
        tension: 120,
        friction: 7,
      }),
      Animated.spring(animatedValues.news, {
        toValue: 1,
        useNativeDriver: true,
        tension: 120,
        friction: 7,
      }),
    ]).start()

    Animated.loop(
      Animated.sequence([
        Animated.timing(animatedValues.float, {
          toValue: 1,
          duration: 3000,
          useNativeDriver: true,
        }),
        Animated.timing(animatedValues.float, {
          toValue: 0,
          duration: 3000,
          useNativeDriver: true,
        }),
      ]),
    ).start()
  }, [])

  const getAnimatedStyle = (anim) => ({
    opacity: anim,
    transform: [
      {
        translateY: anim.interpolate({
          inputRange: [0, 1],
          outputRange: [40, 0],
        }),
      },
      {
        scale: anim.interpolate({
          inputRange: [0, 1],
          outputRange: [0.9, 1],
        }),
      },
    ],
  })

  const getFloatingStyle = () => ({
    transform: [
      {
        translateY: animatedValues.float.interpolate({
          inputRange: [0, 1],
          outputRange: [0, -3],
        }),
      },
    ],
  })

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.secondary} />

      <LinearGradient
        colors={[COLORS.secondary, COLORS.darkGreen, COLORS.warmBrown]}
        style={styles.header}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <View style={styles.headerOverlay} />
        <View style={styles.headerPattern} />

        <View style={styles.headerTop}>
          <View>
            <Text style={styles.greeting}>Hello, Farmers</Text>
            <Text style={styles.date}>Sunday, 01 Dec 2024</Text>
          </View>
          <Animated.View style={getFloatingStyle()}>
            <TouchableOpacity style={styles.profileButton}>
              <LinearGradient colors={[COLORS.vibrant, COLORS.accent]} style={styles.profileGradient}>
                <Text style={styles.profileIcon}>👤</Text>
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>
        </View>

        <View style={styles.searchContainer}>
          <View style={styles.searchInputContainer}>
            <TextInput
              style={styles.searchInput}
              placeholder="Search markets, news, weather..."
              placeholderTextColor={COLORS.secondary + "80"}
            />
          </View>
          <TouchableOpacity style={styles.searchButton}>
            <LinearGradient colors={[COLORS.vibrant, COLORS.accent]} style={styles.searchButtonGradient}>
              <Text style={styles.searchIcon}>🔍</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </LinearGradient>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <Animated.View style={[getAnimatedStyle(animatedValues.weather)]}>
          <View style={styles.weatherCardContainer}>
            <LinearGradient colors={[COLORS.softWhite, COLORS.primaryLight]} style={styles.weatherCard}>
              <View style={styles.weatherContent}>
                <View style={styles.weatherLeft}>
                  <View style={styles.weatherIconContainer}>
                    <Text style={styles.weatherIcon}>☁️</Text>
                    <View style={styles.weatherIconBg} />
                  </View>
                  <View style={styles.weatherInfo}>
                    <Text style={styles.temperature}>16°C</Text>
                    <Text style={styles.weatherDescription}>Partly Cloudy</Text>
                    <Text style={styles.weatherLocation}>📍 Ghanji Hills</Text>
                  </View>
                </View>
                <View style={styles.weatherStats}>
                  <View style={styles.statCard}>
                    <Text style={styles.statLabel}>Humidity</Text>
                    <Text style={styles.statValue}>68%</Text>
                  </View>
                  <View style={styles.statCard}>
                    <Text style={styles.statLabel}>Wind</Text>
                    <Text style={styles.statValue}>12km/h</Text>
                  </View>
                </View>
              </View>
            </LinearGradient>
          </View>
        </Animated.View>

        <Animated.View style={getAnimatedStyle(animatedValues.market)}>
          <View style={styles.sectionHeader}>
            <View>
              <Text style={styles.sectionTitle}>Market Prices</Text>
              <Text style={styles.sectionSubtitle}>Live commodity rates</Text>
            </View>
            <TouchableOpacity style={styles.viewAllButton}>
              <Text style={styles.viewAllText}>View All</Text>
              <Text style={styles.viewAllArrow}>→</Text>
            </TouchableOpacity>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.marketScroll}>
            {commodities.map((item, index) => (
              <Animated.View key={index} style={[styles.marketCard, getFloatingStyle()]}>
                <LinearGradient colors={[COLORS.softWhite, COLORS.primaryLight]} style={styles.marketCardGradient}>
                  <View style={styles.marketHeader}>
                    <View
                      style={[
                        styles.marketIconContainer,
                        {
                          backgroundColor: index % 2 === 0 ? COLORS.vibrant + "20" : COLORS.accent + "20",
                        },
                      ]}
                    >
                      <Text style={styles.marketEmoji}>{item.icon}</Text>
                    </View>
                    <View
                      style={[
                        styles.trendIndicator,
                        {
                          backgroundColor: item.change.includes("+") ? "#22c55e" : "#ef4444",
                        },
                      ]}
                    >
                      <Text style={styles.trendIcon}>{item.change.includes("+") ? "↗" : "↘"}</Text>
                    </View>
                  </View>
                  <Text style={styles.marketName}>{item.name}</Text>
                  <Text style={styles.marketPrice}>{item.price}</Text>
                  <View style={styles.changeContainer}>
                    <Text style={[styles.marketChange, { color: item.change.includes("+") ? "#22c55e" : "#ef4444" }]}>
                      {item.change}
                    </Text>
                  </View>
                </LinearGradient>
              </Animated.View>
            ))}
          </ScrollView>
        </Animated.View>

        <Animated.View style={getAnimatedStyle(animatedValues.news)}>
          <View style={styles.sectionHeader}>
            <View>
              <Text style={styles.sectionTitle}>Agricultural News</Text>
              <Text style={styles.sectionSubtitle}>Latest updates & insights</Text>
            </View>
            <TouchableOpacity style={styles.viewAllButton}>
              <Text style={styles.viewAllText}>See More</Text>
              <Text style={styles.viewAllArrow}>→</Text>
            </TouchableOpacity>
          </View>
          {newsItems.map((item, index) => (
            <Animated.View key={item.id} style={[styles.newsCardContainer, getFloatingStyle()]}>
              <TouchableOpacity style={styles.newsCard} activeOpacity={0.8}>
                <LinearGradient colors={[COLORS.softWhite, COLORS.primaryLight]} style={styles.newsCardGradient}>
                  <View style={styles.newsImageContainer}>
                    <Image source={{ uri: item.image }} style={styles.newsImage} />
                    <LinearGradient colors={["transparent", "rgba(40,54,24,0.4)"]} style={styles.newsImageOverlay} />
                    <View style={styles.newsCategoryContainer}>
                      <LinearGradient colors={[COLORS.vibrant, COLORS.vibrantLight]} style={styles.categoryGradient}>
                        <Text style={styles.newsCategory}>{item.category}</Text>
                      </LinearGradient>
                    </View>
                  </View>
                  <View style={styles.newsContent}>
                    <Text style={styles.newsTitle}>{item.title}</Text>
                    <Text style={styles.newsSummary}>{item.summary}</Text>
                    <View style={styles.newsFooter}>
                      <Text style={styles.newsTime}>{item.time}</Text>
                      <TouchableOpacity style={styles.readMoreButton}>
                        <LinearGradient
                          colors={[COLORS.vibrant + "15", COLORS.accent + "15"]}
                          style={styles.readMoreGradient}
                        >
                          <Text style={styles.readMoreText}>Read More</Text>
                          <Text style={styles.readMoreArrow}>→</Text>
                        </LinearGradient>
                      </TouchableOpacity>
                    </View>
                  </View>
                </LinearGradient>
              </TouchableOpacity>
            </Animated.View>
          ))}
        </Animated.View>

        <View style={{ height: 50 }} />
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.primary,
  },

  header: {
    paddingHorizontal: 20,
    paddingTop: 55,
    paddingBottom: 30,
    borderBottomLeftRadius: 35,
    borderBottomRightRadius: 35,
    position: "relative",
    shadowColor: COLORS.darkGreen,
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 12,
  },
  headerOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(255,255,255,0.08)",
    borderBottomLeftRadius: 35,
    borderBottomRightRadius: 35,
  },
  headerPattern: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(221, 161, 94, 0.05)",
    borderBottomLeftRadius: 35,
    borderBottomRightRadius: 35,
  },
  headerTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 30,
    zIndex: 1,
  },
  greeting: {
    color: COLORS.primary,
    fontSize: 30,
    fontWeight: "800",
    marginBottom: 8,
    letterSpacing: 0.8,
    textShadowColor: "rgba(0,0,0,0.1)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  date: {
    color: "rgba(254, 250, 224, 0.9)",
    fontSize: 16,
    fontWeight: "600",
    letterSpacing: 0.3,
  },
  profileButton: {
    shadowColor: COLORS.vibrant,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
  profileGradient: {
    width: 55,
    height: 55,
    borderRadius: 27.5,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.2)",
  },
  profileIcon: {
    fontSize: 24,
    color: COLORS.softWhite,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    zIndex: 1,
    gap: 12,
  },
  searchInputContainer: {
    flex: 1,
    backgroundColor: COLORS.softWhite,
    borderRadius: 28,
    paddingHorizontal: 24,
    shadowColor: COLORS.darkGreen,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 6,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  searchInput: {
    paddingVertical: 18,
    fontSize: 16,
    color: COLORS.darkGreen,
    fontWeight: "500",
  },
  searchButton: {
    shadowColor: COLORS.vibrant,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  searchButtonGradient: {
    padding: 14,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.2)",
  },
  searchIcon: {
    fontSize: 20,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },

  weatherCardContainer: {
    marginTop: 35,
    shadowColor: COLORS.darkGreen,
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 10,
  },
  weatherCard: {
    borderRadius: 25,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  weatherContent: {
    padding: 28,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  weatherLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  weatherIconContainer: {
    position: "relative",
    marginRight: 24,
  },
  weatherIcon: {
    fontSize: 60,
    zIndex: 1,
  },
  weatherIconBg: {
    position: "absolute",
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.vibrant + "12",
    top: -8,
    left: -8,
  },
  weatherInfo: {
    flex: 1,
  },
  temperature: {
    fontSize: 36,
    fontWeight: "900",
    color: COLORS.darkGreen,
    marginBottom: 4,
    letterSpacing: -1,
  },
  weatherDescription: {
    fontSize: 18,
    color: COLORS.secondary,
    fontWeight: "700",
    marginBottom: 6,
    letterSpacing: 0.2,
  },
  weatherLocation: {
    fontSize: 15,
    color: COLORS.secondary,
    opacity: 0.8,
    fontWeight: "500",
  },
  weatherStats: {
    gap: 12,
  },
  statCard: {
    backgroundColor: COLORS.primary + "60",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 16,
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    minWidth: 80,
  },
  statLabel: {
    fontSize: 12,
    color: COLORS.secondary,
    marginBottom: 4,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  statValue: {
    fontSize: 18,
    fontWeight: "800",
    color: COLORS.darkGreen,
    letterSpacing: -0.5,
  },

  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    marginTop: 40,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: "800",
    color: COLORS.darkGreen,
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: COLORS.secondary,
    opacity: 0.8,
    fontWeight: "500",
  },
  viewAllButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.vibrant + "15",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
  },
  viewAllText: {
    fontSize: 14,
    color: COLORS.vibrant,
    fontWeight: "700",
  },
  viewAllArrow: {
    fontSize: 14,
    color: COLORS.vibrant,
    fontWeight: "bold",
  },

  marketScroll: {
    paddingVertical: 8,
  },
  marketCard: {
    marginRight: 18,
    shadowColor: COLORS.darkGreen,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 8,
  },
  marketCardGradient: {
    borderRadius: 22,
    padding: 24,
    width: 150,
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  marketHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    width: "100%",
    marginBottom: 18,
  },
  marketIconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.3)",
  },
  marketEmoji: {
    fontSize: 24,
  },
  trendIndicator: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  trendIcon: {
    fontSize: 14,
    color: "white",
    fontWeight: "bold",
  },
  marketName: {
    fontSize: 17,
    fontWeight: "800",
    color: COLORS.darkGreen,
    marginBottom: 10,
    textAlign: "center",
    letterSpacing: 0.3,
  },
  marketPrice: {
    fontSize: 20,
    fontWeight: "900",
    color: COLORS.secondary,
    marginBottom: 8,
    textAlign: "center",
    letterSpacing: -0.5,
  },
  changeContainer: {
    backgroundColor: "rgba(255,255,255,0.5)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  marketChange: {
    fontSize: 15,
    fontWeight: "700",
    textAlign: "center",
    letterSpacing: 0.2,
  },

  newsCardContainer: {
    marginBottom: 28,
    shadowColor: COLORS.darkGreen,
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 12,
  },
  newsCard: {
    borderRadius: 25,
  },
  newsCardGradient: {
    borderRadius: 25,
    overflow: "hidden",
    backgroundColor: COLORS.softWhite,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  newsImageContainer: {
    position: "relative",
    height: 220,
    backgroundColor: COLORS.darkGreen + "08",
  },
  newsImage: {
    width: "100%",
    height: "100%",
    resizeMode: "cover",
  },
  newsImageOverlay: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: 100,
  },
  newsCategoryContainer: {
    position: "absolute",
    top: 18,
    left: 18,
    shadowColor: COLORS.darkGreen,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 6,
  },
  categoryGradient: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.3)",
  },
  newsCategory: {
    fontSize: 12,
    color: COLORS.softWhite,
    fontWeight: "800",
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },
  newsContent: {
    padding: 28,
    backgroundColor: COLORS.softWhite,
  },
  newsTitle: {
    fontSize: 19,
    fontWeight: "800",
    color: COLORS.darkGreen,
    marginBottom: 12,
    lineHeight: 26,
    letterSpacing: 0.3,
  },
  newsSummary: {
    fontSize: 16,
    color: COLORS.secondary,
    lineHeight: 24,
    marginBottom: 22,
    opacity: 0.9,
    fontWeight: "500",
  },
  newsFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 18,
    borderTopWidth: 1,
    borderTopColor: COLORS.primary + "80",
  },
  newsTime: {
    fontSize: 14,
    color: COLORS.secondary,
    opacity: 0.8,
    fontWeight: "600",
  },
  readMoreButton: {
    shadowColor: COLORS.vibrant,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  readMoreGradient: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.vibrant + "30",
    gap: 6,
  },
  readMoreText: {
    fontSize: 14,
    color: COLORS.vibrant,
    fontWeight: "800",
    letterSpacing: 0.2,
  },
  readMoreArrow: {
    fontSize: 16,
    color: COLORS.vibrant,
    fontWeight: "bold",
  },
})

export default DashboardScreen
