import { useRef, useEffect, useState } from "react"
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Switch,
  StatusBar,
  Dimensions,
  Animated,
  Alert,
  Platform,
} from "react-native"
import { useAuth } from '../AuthContext'
import { useNavigation } from '@react-navigation/native' // Add this import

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

const SettingsScreen = () => {
  const [darkMode, setDarkMode] = useState(false)
  const [selectedLanguage, setSelectedLanguage] = useState("english")
  const [notifications, setNotifications] = useState(true)
  const [weatherAlerts, setWeatherAlerts] = useState(true)
  const [marketUpdates, setMarketUpdates] = useState(true)

  const { logout } = useAuth()
  const navigation = useNavigation() // Add this

  const languages = [
    { code: "english", name: "English", native: "English" },
    { code: "hindi", name: "Hindi", native: "हिन्दी" },
    { code: "malayalam", name: "Malayalam", native: "മലയാളം" },
    { code: "tamil", name: "Tamil", native: "தமிழ்" },
    { code: "telugu", name: "Telugu", native: "తెలుగు" },
    { code: "kannada", name: "Kannada", native: "ಕನ್ನಡ" },
  ]

  // Animation values
  const animatedValues = useRef({
    header: new Animated.Value(0),
    profile: new Animated.Value(0),
    account: new Animated.Value(0), // Add account section
    appearance: new Animated.Value(0),
    language: new Animated.Value(0),
    notifications: new Animated.Value(0),
    privacy: new Animated.Value(0),
    support: new Animated.Value(0),
  }).current

  useEffect(() => {
    // Staggered entrance animations
    Animated.stagger(100, [
      Animated.timing(animatedValues.header, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.spring(animatedValues.profile, {
        toValue: 1,
        tension: 50,
        friction: 8,
        useNativeDriver: true,
      }),
      Animated.spring(animatedValues.account, { // Add account animation
        toValue: 1,
        tension: 50,
        friction: 8,
        useNativeDriver: true,
      }),
      Animated.spring(animatedValues.appearance, {
        toValue: 1,
        tension: 50,
        friction: 8,
        useNativeDriver: true,
      }),
      Animated.spring(animatedValues.language, {
        toValue: 1,
        tension: 50,
        friction: 8,
        useNativeDriver: true,
      }),
      Animated.spring(animatedValues.notifications, {
        toValue: 1,
        tension: 50,
        friction: 8,
        useNativeDriver: true,
      }),
      Animated.spring(animatedValues.privacy, {
        toValue: 1,
        tension: 50,
        friction: 8,
        useNativeDriver: true,
      }),
      Animated.spring(animatedValues.support, {
        toValue: 1,
        tension: 50,
        friction: 8,
        useNativeDriver: true,
      }),
    ]).start()
  }, [])

  const getAnimatedStyle = (anim) => ({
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

  // Add navigation handler for Profile
  const handleNavigateToProfile = () => {
    // Since Profile is no longer in the bottom tabs, we need to navigate to it directly
    // You'll need to add ProfileScreen to a stack navigator or create a modal
    navigation.navigate('Profile') // This assumes you've added Profile to your stack
  }

  const handleDeleteChat = () => {
    Alert.alert(
      "Delete Chat History",
      "Are you sure you want to delete all your AI assistant chat history? This action cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        { 
          text: "Delete", 
          style: "destructive",
          onPress: () => {
            // Handle chat deletion
            Alert.alert("Success", "Chat history has been deleted successfully.")
          }
        },
      ]
    )
  }

  const handleSignOut = () => {
    Alert.alert(
      "Sign Out",
      "Are you sure you want to sign out?",
      [
        { text: "Cancel", style: "cancel" },
        { 
          text: "Sign Out", 
          style: "destructive",
          onPress: () => {
            // Call logout from useAuth
            logout();
          }
        },
      ]
    )
  }

  const handleDeleteAccount = () => {
    Alert.alert(
      "Delete Account",
      "This will permanently delete your account and all associated data. This action cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        { 
          text: "Delete Account", 
          style: "destructive",
          onPress: () => {
            // Handle account deletion
          }
        },
      ]
    )
  }

  const toggleDarkMode = () => {
    setDarkMode(!darkMode)
    // Here you would typically update your app's theme context
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.white} />

      {/* Header */}
      <Animated.View style={[styles.header, { opacity: animatedValues.header }]}>
        <View style={styles.headerContent}>
          <View style={styles.headerLeft}>
            <TouchableOpacity style={styles.backButton}>
              <Text style={styles.backIcon}>←</Text>
            </TouchableOpacity>
            <View>
              <Text style={styles.headerTitle}>Settings</Text>
              <Text style={styles.headerSubtitle}>Manage your preferences</Text>
            </View>
          </View>
          <TouchableOpacity style={styles.profileButton} onPress={handleNavigateToProfile}>
            <Image 
              source={{ uri: "https://i.pravatar.cc/100?img=12" }}
              style={styles.profileImage}
            />
          </TouchableOpacity>
        </View>
      </Animated.View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Profile Section */}
        <Animated.View style={[styles.section, getAnimatedStyle(animatedValues.profile)]}>
          <View style={styles.profileSection}>
            <Image 
              source={{ uri: "https://i.pravatar.cc/150?img=12" }}
              style={styles.largeProfileImage}
            />
            <View style={styles.profileInfo}>
              <Text style={styles.profileName}>John Farmer</Text>
              <Text style={styles.profileEmail}>john.farmer@krishisakhi.com</Text>
              <Text style={styles.profileFarm}>Ghanji Hills Farm</Text>
            </View>
            <TouchableOpacity style={styles.editProfileButton} onPress={handleNavigateToProfile}>
              <Text style={styles.editProfileText}>View Profile</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>


        {/* Appearance Section */}
        <Animated.View style={[styles.section, getAnimatedStyle(animatedValues.appearance)]}>
          <Text style={styles.sectionTitle}>Appearance</Text>
          <View style={styles.settingItem}>
            <View style={styles.settingLeft}>
              <View style={[styles.settingIcon, { backgroundColor: COLORS.goldHarvest + "15" }]}>
                <Text style={styles.settingEmoji}>🌙</Text>
              </View>
              <View style={styles.settingText}>
                <Text style={styles.settingLabel}>Dark Mode</Text>
                <Text style={styles.settingDescription}>Switch between light and dark theme</Text>
              </View>
            </View>
            <Switch
              value={darkMode}
              onValueChange={toggleDarkMode}
              trackColor={{ false: COLORS.cloud, true: COLORS.leafGreen }}
              thumbColor={COLORS.white}
            />
          </View>
        </Animated.View>

        {/* Language Section */}
        <Animated.View style={[styles.section, getAnimatedStyle(animatedValues.language)]}>
          <Text style={styles.sectionTitle}>Language & Region</Text>
          <Text style={styles.sectionDescription}>Choose your preferred language for the app</Text>
          
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.languageScroll}>
            {languages.map((language) => (
              <TouchableOpacity
                key={language.code}
                style={[
                  styles.languageOption,
                  selectedLanguage === language.code && styles.languageOptionSelected
                ]}
                onPress={() => setSelectedLanguage(language.code)}
              >
                <Text style={[
                  styles.languageName,
                  selectedLanguage === language.code && styles.languageNameSelected
                ]}>
                  {language.name}
                </Text>
                <Text style={[
                  styles.languageNative,
                  selectedLanguage === language.code && styles.languageNativeSelected
                ]}>
                  {language.native}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </Animated.View>

        {/* Notifications Section */}
        <Animated.View style={[styles.section, getAnimatedStyle(animatedValues.notifications)]}>
          <Text style={styles.sectionTitle}>Notifications</Text>
          
          <View style={styles.settingItem}>
            <View style={styles.settingLeft}>
              <View style={[styles.settingIcon, { backgroundColor: COLORS.skyBlue + "15" }]}>
                <Text style={styles.settingEmoji}>🔔</Text>
              </View>
              <View style={styles.settingText}>
                <Text style={styles.settingLabel}>Push Notifications</Text>
                <Text style={styles.settingDescription}>Receive important updates</Text>
              </View>
            </View>
            <Switch
              value={notifications}
              onValueChange={setNotifications}
              trackColor={{ false: COLORS.cloud, true: COLORS.leafGreen }}
              thumbColor={COLORS.white}
            />
          </View>

          <View style={styles.settingItem}>
            <View style={styles.settingLeft}>
              <View style={[styles.settingIcon, { backgroundColor: COLORS.lavender + "15" }]}>
                <Text style={styles.settingEmoji}>⛅</Text>
              </View>
              <View style={styles.settingText}>
                <Text style={styles.settingLabel}>Weather Alerts</Text>
                <Text style={styles.settingDescription}>Get notified about weather changes</Text>
              </View>
            </View>
            <Switch
              value={weatherAlerts}
              onValueChange={setWeatherAlerts}
              trackColor={{ false: COLORS.cloud, true: COLORS.leafGreen }}
              thumbColor={COLORS.white}
            />
          </View>

          <View style={styles.settingItem}>
            <View style={styles.settingLeft}>
              <View style={[styles.settingIcon, { backgroundColor: COLORS.goldHarvest + "15" }]}>
                <Text style={styles.settingEmoji}>📈</Text>
              </View>
              <View style={styles.settingText}>
                <Text style={styles.settingLabel}>Market Updates</Text>
                <Text style={styles.settingDescription}>Price changes and market trends</Text>
              </View>
            </View>
            <Switch
              value={marketUpdates}
              onValueChange={setMarketUpdates}
              trackColor={{ false: COLORS.cloud, true: COLORS.leafGreen }}
              thumbColor={COLORS.white}
            />
          </View>
        </Animated.View>

        {/* Privacy & Data Section */}
        <Animated.View style={[styles.section, getAnimatedStyle(animatedValues.privacy)]}>
          <Text style={styles.sectionTitle}>Privacy & Data</Text>
          
          <TouchableOpacity style={styles.actionButton} onPress={handleDeleteChat}>
            <View style={styles.actionButtonLeft}>
              <View style={[styles.actionIcon, { backgroundColor: COLORS.coral + "15" }]}>
                <Text style={styles.actionEmoji}>🗑</Text>
              </View>
              <View>
                <Text style={styles.actionLabel}>Delete Chat History</Text>
                <Text style={styles.actionDescription}>Clear all AI assistant conversations</Text>
              </View>
            </View>
            <Text style={styles.actionArrow}>→</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionButton}>
            <View style={styles.actionButtonLeft}>
              <View style={[styles.actionIcon, { backgroundColor: COLORS.skyBlue + "15" }]}>
                <Text style={styles.actionEmoji}>📊</Text>
              </View>
              <View>
                <Text style={styles.actionLabel}>Data & Analytics</Text>
                <Text style={styles.actionDescription}>Manage your farming data</Text>
              </View>
            </View>
            <Text style={styles.actionArrow}>→</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionButton}>
            <View style={styles.actionButtonLeft}>
              <View style={[styles.actionIcon, { backgroundColor: COLORS.lavender + "15" }]}>
                <Text style={styles.actionEmoji}>🔒</Text>
              </View>
              <View>
                <Text style={styles.actionLabel}>Privacy Settings</Text>
                <Text style={styles.actionDescription}>Control your privacy preferences</Text>
              </View>
            </View>
            <Text style={styles.actionArrow}>→</Text>
          </TouchableOpacity>
        </Animated.View>

        {/* Support Section */}
        <Animated.View style={[styles.section, getAnimatedStyle(animatedValues.support)]}>
          <Text style={styles.sectionTitle}>Support</Text>
          
          <TouchableOpacity style={styles.actionButton}>
            <View style={styles.actionButtonLeft}>
              <View style={[styles.actionIcon, { backgroundColor: COLORS.leafGreen + "15" }]}>
                <Text style={styles.actionEmoji}>💬</Text>
              </View>
              <View>
                <Text style={styles.actionLabel}>Help & Support</Text>
                <Text style={styles.actionDescription}>Get help with the app</Text>
              </View>
            </View>
            <Text style={styles.actionArrow}>→</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionButton}>
            <View style={styles.actionButtonLeft}>
              <View style={[styles.actionIcon, { backgroundColor: COLORS.goldHarvest + "15" }]}>
                <Text style={styles.actionEmoji}>⭐</Text>
              </View>
              <View>
                <Text style={styles.actionLabel}>Rate the App</Text>
                <Text style={styles.actionDescription}>Share your experience</Text>
              </View>
            </View>
            <Text style={styles.actionArrow}>→</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionButton}>
            <View style={styles.actionButtonLeft}>
              <View style={[styles.actionIcon, { backgroundColor: COLORS.skyBlue + "15" }]}>
                <Text style={styles.actionEmoji}>ℹ</Text>
              </View>
              <View>
                <Text style={styles.actionLabel}>About Krishi Sakhi</Text>
                <Text style={styles.actionDescription}>Version 2.1.0</Text>
              </View>
            </View>
            <Text style={styles.actionArrow}>→</Text>
          </TouchableOpacity>
        </Animated.View>

        {/* Account Actions */}
        <Animated.View style={[styles.section, getAnimatedStyle(animatedValues.support)]}>
          <Text style={styles.sectionTitle}>Account Actions</Text>
          
          <TouchableOpacity 
            style={[styles.accountButton, styles.signOutButton]} 
            onPress={handleSignOut}
          >
            <Text style={styles.signOutText}>Sign Out</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.accountButton, styles.deleteAccountButton]} 
            onPress={handleDeleteAccount}
          >
            <Text style={styles.deleteAccountText}>Delete Account</Text>
          </TouchableOpacity>
        </Animated.View>

        <View style={{ height: 40 }} />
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
  backButton: {
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
  },
  backIcon: {
    fontSize: 24,
    color: COLORS.charcoal,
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
  profileImage: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: COLORS.leafGreen,
  },

  // Content
  content: {
    flex: 1,
    paddingTop: 10,
  },

  // Sections
  section: {
    marginHorizontal: 20,
    marginBottom: 20,
    padding: 20,
    backgroundColor: COLORS.white,
    borderRadius: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 5,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: COLORS.charcoal,
    marginBottom: 15,
  },
  sectionDescription: {
    fontSize: 13,
    color: COLORS.slate,
    marginBottom: 15,
    lineHeight: 20,
  },

  // Profile Section
  profileSection: {
    flexDirection: "row",
    alignItems: "center",
    gap: 15,
  },
  largeProfileImage: {
    width: 70,
    height: 70,
    borderRadius: 35,
    borderWidth: 3,
    borderColor: COLORS.leafGreen,
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    fontSize: 18,
    fontWeight: "700",
    color: COLORS.charcoal,
    marginBottom: 4,
  },
  profileEmail: {
    fontSize: 13,
    color: COLORS.slate,
    marginBottom: 2,
  },
  profileFarm: {
    fontSize: 12,
    color: COLORS.leafGreen,
    fontWeight: "600",
  },
  editProfileButton: {
    paddingHorizontal: 15,
    paddingVertical: 8,
    backgroundColor: COLORS.cloud,
    borderRadius: 15,
  },
  editProfileText: {
    fontSize: 13,
    fontWeight: "600",
    color: COLORS.charcoal,
  },

  // Setting Items
  settingItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
  },
  settingLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 15,
    flex: 1,
  },
  settingIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  settingEmoji: {
    fontSize: 18,
  },
  settingText: {
    flex: 1,
  },
  settingLabel: {
    fontSize: 15,
    fontWeight: "600",
    color: COLORS.charcoal,
    marginBottom: 2,
  },
  settingDescription: {
    fontSize: 12,
    color: COLORS.slate,
    lineHeight: 16,
  },

  // Language Options
  languageScroll: {
    marginTop: 10,
  },
  languageOption: {
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: COLORS.cloud,
    borderRadius: 15,
    marginRight: 10,
    alignItems: "center",
    minWidth: 100,
    borderWidth: 2,
    borderColor: "transparent",
  },
  languageOptionSelected: {
    backgroundColor: COLORS.leafGreen + "15",
    borderColor: COLORS.leafGreen,
  },
  languageName: {
    fontSize: 14,
    fontWeight: "600",
    color: COLORS.charcoal,
    marginBottom: 4,
  },
  languageNameSelected: {
    color: COLORS.leafGreen,
  },
  languageNative: {
    fontSize: 12,
    color: COLORS.slate,
  },
  languageNativeSelected: {
    color: COLORS.leafGreen,
    fontWeight: "600",
  },

  // Action Buttons
  actionButton: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.cloud,
  },
  actionButtonLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 15,
    flex: 1,
  },
  actionIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  actionEmoji: {
    fontSize: 18,
  },
  actionLabel: {
    fontSize: 15,
    fontWeight: "600",
    color: COLORS.charcoal,
    marginBottom: 2,
  },
  actionDescription: {
    fontSize: 12,
    color: COLORS.slate,
  },
  actionArrow: {
    fontSize: 18,
    color: COLORS.slate,
  },

  // Account Buttons
  accountButton: {
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: "center",
    marginBottom: 10,
  },
  signOutButton: {
    backgroundColor: COLORS.goldHarvest + "15",
    borderWidth: 1,
    borderColor: COLORS.goldHarvest,
  },
  deleteAccountButton: {
    backgroundColor: COLORS.coral + "15",
    borderWidth: 1,
    borderColor: COLORS.coral,
  },
  signOutText: {
    fontSize: 15,
    fontWeight: "600",
    color: COLORS.goldHarvest,
  },
  deleteAccountText: {
    fontSize: 15,
    fontWeight: "600",
    color: COLORS.coral,
  },
})

export default SettingsScreen