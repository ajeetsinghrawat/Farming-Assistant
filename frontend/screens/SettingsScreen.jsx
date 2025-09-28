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
  ActivityIndicator,
} from "react-native"
import { useTranslation } from 'react-i18next';
import i18n, { changeLanguage, getAvailableLanguages } from '../i18n';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from '../AuthContext'
import { useNavigation } from '@react-navigation/native'

const { width, height } = Dimensions.get("window")

const COLORS = {
  deepForest: "#0A4D3C",
  leafGreen: "#16A34A",
  mintFresh: "#86EFAC",
  charcoal: "#1F2937",
  slate: "#64748B",
  cloud: "#F1F5F9",
  white: "#FFFFFF",
  goldHarvest: "#FCD34D",
  skyBlue: "#38BDF8",
  coral: "#FB7185",
  lavender: "#C084FC",
  bgGradientStart: "#FAFAFA",
  bgGradientEnd: "#F3F4F6",
}

const SettingsScreen = () => {
  const [darkMode, setDarkMode] = useState(false)
  const [selectedLanguage, setSelectedLanguage] = useState("english")
  const [notifications, setNotifications] = useState(true)
  const [weatherAlerts, setWeatherAlerts] = useState(true)
  const [marketUpdates, setMarketUpdates] = useState(true)
  const [farmer, setFarmer] = useState(null)
  const [loadingFarmer, setLoadingFarmer] = useState(true)
  const [languageKey, setLanguageKey] = useState(0)

  const { t } = useTranslation();
  const { logout, user } = useAuth()
  const navigation = useNavigation()

  const languages = getAvailableLanguages();

  const animatedValues = useRef({
    header: new Animated.Value(0),
    profile: new Animated.Value(0),
    account: new Animated.Value(0),
    appearance: new Animated.Value(0),
    language: new Animated.Value(0),
    notifications: new Animated.Value(0),
    privacy: new Animated.Value(0),
    support: new Animated.Value(0),
  }).current

  useEffect(() => {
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
      Animated.spring(animatedValues.account, {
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

  useEffect(() => {
    const loadLanguage = async () => {
      try {
        const storedLanguage = await AsyncStorage.getItem('user-language')
        if (storedLanguage) {
          setSelectedLanguage(storedLanguage)
          i18n.changeLanguage(storedLanguage)
        }
      } catch (error) {
        console.log('Error loading saved language:', error)
      }
    }
    loadLanguage()
  }, [])

  useEffect(() => {
    const fetchFarmer = async () => {
      try {
        setLoadingFarmer(true)
        if (!user) {
          setFarmer(null)
          return
        }
        const token = await user.getIdToken(true)
        const res = await fetch("https://krishi-sakhi-umuz.onrender.com/api/profile/farmer", {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        })
        if (!res.ok) {
          setFarmer(null)
        } else {
          const data = await res.json()
          setFarmer(data)
        }
      } catch (e) {
        setFarmer(null)
      } finally {
        setLoadingFarmer(false)
      }
    }
    fetchFarmer()
    // Only rerun when user changes
  }, [user])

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

  const handleNavigateToProfile = () => {
    navigation.navigate('Profile')
  }

  const handleDeleteChat = () => {
    Alert.alert(
      t('deleteChatHistory'),
      t('areYouSureChatDelete'),
      [
        { text: t('cancel'), style: "cancel" },
        {
          text: t('delete'),
          style: "destructive",
          onPress: () => {
            Alert.alert(t('success'), t('chatHistoryDeleted'))
          }
        },
      ]
    )
  }

  const handleSignOut = () => {
    Alert.alert(
      t('signOut'),
      t('areYouSureSignOut'),
      [
        { text: t('cancel'), style: "cancel" },
        {
          text: t('signOut'),
          style: "destructive",
          onPress: () => {
            logout();
          }
        },
      ]
    )
  }

  const handleDeleteAccount = () => {
    Alert.alert(
      t('deleteAccount'),
      t('permanentlyDeleteAccount'),
      [
        { text: t('cancel'), style: "cancel" },
        {
          text: t('deleteAccount'),
          style: "destructive",
          onPress: async () => {
            try {
              // Delete farmer profile
              const token = await user.getIdToken(true)
              await fetch("/api/profile/farmer", {
                method: "DELETE",
                headers: token
                  ? {
                      Authorization: `Bearer ${token}`,
                      "Content-Type": "application/json",
                    }
                  : {
                      "Content-Type": "application/json",
                    },
              })
              // Delete farm profile
              await fetch("/api/profile/farm", {
                method: "DELETE",
                headers: token
                  ? {
                      Authorization: `Bearer ${token}`,
                      "Content-Type": "application/json",
                    }
                  : {
                      "Content-Type": "application/json",
                    },
              })
              Alert.alert(t('accountDeleted'), t('accountDeletedMessage'))
              logout()
            } catch (e) {
              Alert.alert(t('error'), t('failedToDeleteAccount'))
            }
          }
        },
      ]
    )
  }

  const toggleDarkMode = () => {
    setDarkMode(!darkMode)
  }

  const handleLanguageChange = async (code) => {
    setSelectedLanguage(code)
    await changeLanguage(code) // Use changeLanguage from i18n.js
    setLanguageKey(languageKey + 1)
  }

  return (
    <View style={styles.container} key={languageKey}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.white} />

      {/* Header */}
      <Animated.View style={[styles.header, { opacity: animatedValues.header }]}>
        <View style={styles.headerContent}>
          <View style={styles.headerLeft}>
            <TouchableOpacity style={styles.backButton}>
              <Text style={styles.backIcon}>←</Text>
            </TouchableOpacity>
            <View>
              <Text style={styles.headerTitle}>{t('settings')}</Text>
              <Text style={styles.headerSubtitle}>{t('managePreferences')}</Text>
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
          {loadingFarmer ? (
            <ActivityIndicator size="small" color={COLORS.leafGreen} />
          ) : farmer ? (
            <View style={styles.profileSection}>
              <Image 
                source={{ uri: "https://i.pravatar.cc/150?img=12" }}
                style={styles.largeProfileImage}
              />
              <View style={styles.profileInfo}>
                <Text style={styles.profileName}>{farmer.name}</Text>
                <Text style={styles.profileEmail}>{farmer.phone}</Text>
                <Text style={styles.profileFarm}>{farmer.state}</Text>
              </View>
              <TouchableOpacity style={styles.editProfileButton} onPress={handleNavigateToProfile}>
                <Text style={styles.editProfileText}>{t('viewProfile')}</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <Text style={{ color: COLORS.coral }}>Failed to load farmer details.</Text>
          )}
        </Animated.View>

        {/* Appearance Section */}
        <Animated.View style={[styles.section, getAnimatedStyle(animatedValues.appearance)]}>
          <Text style={styles.sectionTitle}>{t('appearance')}</Text>
          <View style={styles.settingItem}>
            <View style={styles.settingLeft}>
              <View style={[styles.settingIcon, { backgroundColor: COLORS.goldHarvest + "15" }]}>
                <Text style={styles.settingEmoji}>🌙</Text>
              </View>
              <View style={styles.settingText}>
                <Text style={styles.settingLabel}>{t('darkMode')}</Text>
                <Text style={styles.settingDescription}>{t('switchTheme')}</Text>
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
          <Text style={styles.sectionTitle}>{t('languageRegion')}</Text>
          <Text style={styles.sectionDescription}>{t('choosePreferredLanguage')}</Text>
          
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.languageScroll}>
            {languages.map((language) => (
              <TouchableOpacity
                key={language.code}
                style={[
                  styles.languageOption,
                  selectedLanguage === language.code && styles.languageOptionSelected
                ]}
                onPress={() => handleLanguageChange(language.code)}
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
          <Text style={styles.sectionTitle}>{t('notifications')}</Text>
          
          <View style={styles.settingItem}>
            <View style={styles.settingLeft}>
              <View style={[styles.settingIcon, { backgroundColor: COLORS.skyBlue + "15" }]}>
                <Text style={styles.settingEmoji}>🔔</Text>
              </View>
              <View style={styles.settingText}>
                <Text style={styles.settingLabel}>{t('pushNotifications')}</Text>
                <Text style={styles.settingDescription}>{t('receiveImportantUpdates')}</Text>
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
                <Text style={styles.settingLabel}>{t('weatherAlerts')}</Text>
                <Text style={styles.settingDescription}>{t('getNotifiedWeatherChanges')}</Text>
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
                <Text style={styles.settingLabel}>{t('marketUpdates')}</Text>
                <Text style={styles.settingDescription}>{t('priceChangesMarketTrends')}</Text>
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
          <Text style={styles.sectionTitle}>{t('privacyData')}</Text>
          
          <TouchableOpacity style={styles.actionButton} onPress={handleDeleteChat}>
            <View style={styles.actionButtonLeft}>
              <View style={[styles.actionIcon, { backgroundColor: COLORS.coral + "15" }]}>
                <Text style={styles.actionEmoji}>🗑</Text>
              </View>
              <View>
                <Text style={styles.actionLabel}>{t('deleteChatHistory')}</Text>
                <Text style={styles.actionDescription}>{t('clearAIConversations')}</Text>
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
                <Text style={styles.actionLabel}>{t('dataAnalytics')}</Text>
                <Text style={styles.actionDescription}>{t('manageFarmingData')}</Text>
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
                <Text style={styles.actionLabel}>{t('privacySettings')}</Text>
                <Text style={styles.actionDescription}>{t('controlPrivacyPreferences')}</Text>
              </View>
            </View>
            <Text style={styles.actionArrow}>→</Text>
          </TouchableOpacity>
        </Animated.View>

        {/* Support Section */}
        <Animated.View style={[styles.section, getAnimatedStyle(animatedValues.support)]}>
          <Text style={styles.sectionTitle}>{t('support')}</Text>

          <TouchableOpacity style={styles.actionButton}>
            <View style={styles.actionButtonLeft}>
              <View style={[styles.actionIcon, { backgroundColor: COLORS.leafGreen + "15" }]}>
                <Text style={styles.actionEmoji}>💬</Text>
              </View>
              <View>
                <Text style={styles.actionLabel}>{t('helpCenter')}</Text>
                <Text style={styles.actionDescription}>{t('getHelpSupport')}</Text>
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
                <Text style={styles.actionLabel}>{t('rateFeedback')}</Text>
                <Text style={styles.actionDescription}>{t('shareExperience')}</Text>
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
                <Text style={styles.actionLabel}>{t('aboutApp')}</Text>
                <Text style={styles.actionDescription}>{t('appVersionInfo')}</Text>
              </View>
            </View>
            <Text style={styles.actionArrow}>→</Text>
          </TouchableOpacity>
        </Animated.View>

        {/* Account Actions */}
        <Animated.View style={[styles.section, getAnimatedStyle(animatedValues.account)]}>
          <Text style={styles.sectionTitle}>{t('accountActions')}</Text>

          <TouchableOpacity 
            style={[styles.accountButton, styles.signOutButton]} 
            onPress={handleSignOut}
          >
            <Text style={styles.signOutText}>{t('signOut')}</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.accountButton, styles.deleteAccountButton]} 
            onPress={handleDeleteAccount}
          >
            <Text style={styles.deleteAccountText}>{t('deleteAccount')}</Text>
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
  content: {
    flex: 1,
    paddingTop: 10,
  },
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
