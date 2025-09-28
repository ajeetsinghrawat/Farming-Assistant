import { useRef, useEffect, useState } from "react"
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  StatusBar,
  Dimensions,
  Animated,
  Modal,
  TextInput,
  Alert,
  Platform,
  FlatList,
  ActivityIndicator,
} from "react-native"
import { useAuth } from "../AuthContext"
import { useTranslation } from 'react-i18next';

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

function getCurrentMonthYear() {
  const now = new Date()
  return {
    month: now.getMonth() + 1, // 1-based
    year: now.getFullYear(),
  }
}

function getPreviousMonthYear() {
  const now = new Date()
  let month = now.getMonth() // 0-based
  let year = now.getFullYear()
  if (month === 0) {
    month = 12
    year -= 1
  }
  return { month, year }
}

function getWeekRange(date = new Date()) {
  // Returns {start: Date, end: Date} for the week containing 'date'
  const day = date.getDay() // 0 (Sun) - 6 (Sat)
  const diffToMonday = (day + 6) % 7 // Monday as start of week
  const monday = new Date(date)
  monday.setDate(date.getDate() - diffToMonday)
  monday.setHours(0, 0, 0, 0)
  const sunday = new Date(monday)
  sunday.setDate(monday.getDate() + 6)
  sunday.setHours(23, 59, 59, 999)
  return { start: monday, end: sunday }
}

const ActivityScreen = () => {
  const { t } = useTranslation();
  const { user } = useAuth()

  const [activities, setActivities] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [showAddModal, setShowAddModal] = useState(false)

  // Default filter: current month and year
  const { month: defaultMonth, year: defaultYear } = getCurrentMonthYear()
  const [selectedMonth, setSelectedMonth] = useState(defaultMonth)
  const [selectedYear, setSelectedYear] = useState(defaultYear)
  const [quickFilter, setQuickFilter] = useState(null) // "thisWeek" | "thisMonth" | "previousMonth" | null
  const [dropdownMonthVisible, setDropdownMonthVisible] = useState(false)
  const [dropdownYearVisible, setDropdownYearVisible] = useState(false)

  const [newActivity, setNewActivity] = useState({
    name: "",
    description: "",
    date: new Date().toISOString().split('T')[0],
    time: "09:00",
    category: "land-preparation"
  })

  // For lazy loading
  const PAGE_SIZE = 10
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)

  // Generate month and year options
  const months = [
    { id: 1, label: t('jan') }, { id: 2, label: t('feb') }, { id: 3, label: t('mar') },
    { id: 4, label: t('apr') }, { id: 5, label: t('may') }, { id: 6, label: t('jun') },
    { id: 7, label: t('jul') }, { id: 8, label: t('aug') }, { id: 9, label: t('sep') },
    { id: 10, label: t('oct') }, { id: 11, label: t('nov') }, { id: 12, label: t('dec') }
  ]
  // Years from 5 years ago to 2 years in the future
  const currentYear = new Date().getFullYear()
  const years = Array.from({ length: 8 }, (_, i) => currentYear - 5 + i)

  const categories = [
    { id: "land-preparation", name: t('landPreparation'), icon: "🚜", color: COLORS.goldHarvest },
    { id: "sowing", name: t('sowing'), icon: "🌱", color: COLORS.leafGreen },
    { id: "irrigation", name: t('irrigation'), icon: "💧", color: COLORS.skyBlue },
    { id: "fertilization", name: t('fertilization'), icon: "🧪", color: COLORS.lavender },
    { id: "pest-control", name: t('pestControl'), icon: "🐛", color: COLORS.coral },
    { id: "harvesting", name: t('harvesting'), icon: "🌾", color: COLORS.goldHarvest },
    { id: "soil-health", name: t('soilHealth'), icon: "🔬", color: COLORS.deepForest }
  ]

  // Animation values
  const animatedValues = useRef({
    header: new Animated.Value(0),
    stats: new Animated.Value(0),
    filters: new Animated.Value(0),
    activities: new Animated.Value(0),
  }).current

  // Fetch activities from backend
  const fetchActivities = async () => {
    const token = await user.getIdToken(true)
    if (!token) return
    setLoading(true)
    try {
      const res = await fetch("https://krishi-sakhi-umuz.onrender.com/api/activity/farmer", {
        method: "GET",
        headers: { Authorization: `Bearer ${token}` }
      })
      console.log(data)
      if (!res.ok) throw new Error(t('failedToFetchActivities'))
        const data = await res.json()
      // Accept both { activities: [...] } and just [...]
      if (Array.isArray(data)) {
        setActivities(data)
      } else if (Array.isArray(data.activities)) {
        setActivities(data.activities)
      } else {
        setActivities([])
      }
    } catch (err) {
      Alert.alert(t('error'), t('failedToFetchActivities'))
    }
    setLoading(false)
  }

  useEffect(() => {
    fetchActivities()
    // eslint-disable-next-line
  }, [user])

  // Animation
  useEffect(() => {
    Animated.stagger(100, [
      Animated.timing(animatedValues.header, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.spring(animatedValues.stats, {
        toValue: 1,
        tension: 50,
        friction: 8,
        useNativeDriver: true,
      }),
      Animated.spring(animatedValues.filters, {
        toValue: 1,
        tension: 50,
        friction: 8,
        useNativeDriver: true,
      }),
      Animated.spring(animatedValues.activities, {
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

  // Filtering logic
  let filteredActivities = activities
  if (quickFilter === "thisWeek") {
    const { start, end } = getWeekRange()
    filteredActivities = activities.filter((activity) => {
      const date = new Date(activity.date)
      return date >= start && date <= end
    })
  } else if (quickFilter === "thisMonth") {
    const now = new Date()
    filteredActivities = activities.filter((activity) => {
      const date = new Date(activity.date)
      return (
        date.getMonth() + 1 === now.getMonth() + 1 &&
        date.getFullYear() === now.getFullYear()
      )
    })
  } else if (quickFilter === "previousMonth") {
    const { month, year } = getPreviousMonthYear()
    filteredActivities = activities.filter((activity) => {
      const date = new Date(activity.date)
      return (
        date.getMonth() + 1 === month &&
        date.getFullYear() === year
      )
    })
  } else {
    // Default: filter by selected month and year
    filteredActivities = activities.filter((activity) => {
      const date = new Date(activity.date)
      return (
        date.getMonth() + 1 === selectedMonth &&
        date.getFullYear() === selectedYear
      )
    })
  }

  // For lazy loading: only show up to visibleCount
  const visibleActivities = filteredActivities.slice(0, visibleCount)

  // Add Activity
  const handleAddActivity = async () => {
    const token = await user.getIdToken(true)
    if (!newActivity.name || !newActivity.description) {
      Alert.alert(t('error'), t('fillRequiredFields'))
      return
    }
    try {
      const res = await fetch("https://krishi-sakhi-umuz.onrender.com/api/activity", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(newActivity)
      })
      if (!res.ok) throw new Error(t('failedToAddActivity'))
      const data = await res.json()
      // Accept both { activity: {...} } and just {...}
      const addedActivity = data.activity || data
      setActivities([addedActivity, ...activities])
      setShowAddModal(false)
      setNewActivity({
        name: "",
        description: "",
        date: new Date().toISOString().split('T')[0],
        time: "09:00",
        category: "land-preparation"
      })
    } catch (err) {
      Alert.alert(t('error'), t('failedToAddActivity'))
    }
  }

  // Delete Activity
  const handleDeleteActivity = (id) => {
    const token = user.getIdToken(true)
    Alert.alert(
      t('deleteActivity'),
      t('areYouSureDelete'),
      [
        { text: t('cancel'), style: "cancel" },
        { 
          text: t('delete'), 
          style: "destructive",
          onPress: async () => {
            try {
              const res = await fetch(`https://krishi-sakhi-umuz.onrender.com/api/activity/${id}`, {
                method: "DELETE",
                headers: { Authorization: `Bearer ${token}` }
              })
              if (!res.ok) throw new Error(t('failedToDeleteActivity'))
              setActivities(activities.filter(a => a._id !== id && a.id !== id))
            } catch (err) {
              Alert.alert(t('error'), t('failedToDeleteActivity'))
            }
          }
        },
      ]
    )
  }

  const formatDate = (dateString) => {
    const options = { weekday: 'short', month: 'short', day: 'numeric' }
    return new Date(dateString).toLocaleDateString('en-US', options)
  }

  const getCategoryColor = (categoryId) => {
    const category = categories.find(cat => cat.id === categoryId)
    return category?.color || COLORS.slate
  }

  // Lazy load more activities when end reached
  const handleLoadMore = () => {
    if (visibleCount < filteredActivities.length) {
      setVisibleCount((prev) => Math.min(prev + PAGE_SIZE, filteredActivities.length))
    }
  }

  // Reset visibleCount when filter changes
  useEffect(() => {
    setVisibleCount(PAGE_SIZE)
  }, [selectedMonth, selectedYear, activities, quickFilter])

  // Dropdown helpers
  const handleSelectMonth = (monthId) => {
    setSelectedMonth(monthId)
    setQuickFilter(null)
    setDropdownMonthVisible(false)
  }
  const handleSelectYear = (yearVal) => {
    setSelectedYear(yearVal)
    setQuickFilter(null)
    setDropdownYearVisible(false)
  }

  // Quick filter handlers
  const handleQuickFilter = (type) => {
    setQuickFilter(type)
    setDropdownMonthVisible(false)
    setDropdownYearVisible(false)
    // When quick filter changes, also update selectedMonth/Year for UI consistency
    if (type === "thisMonth") {
      const now = new Date()
      setSelectedMonth(now.getMonth() + 1)
      setSelectedYear(now.getFullYear())
    } else if (type === "previousMonth") {
      const { month, year } = getPreviousMonthYear()
      setSelectedMonth(month)
      setSelectedYear(year)
    } else if (type === "thisWeek") {
      const now = new Date()
      setSelectedMonth(now.getMonth() + 1)
      setSelectedYear(now.getFullYear())
    }
  }

  // For display
  let filterLabel = ""
  if (quickFilter === "thisWeek") filterLabel = t('thisWeek')
  else if (quickFilter === "thisMonth") filterLabel = t('thisMonth')
  else if (quickFilter === "previousMonth") filterLabel = t('previousMonth')
  else filterLabel = `${t(months.find(m => m.id === selectedMonth)?.label.toLowerCase())} ${selectedYear}`

  // Pull to refresh
  const onRefresh = async () => {
    setRefreshing(true)
    await fetchActivities()
    setRefreshing(false)
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.white} />

      {/* Header */}
      <Animated.View style={[styles.header, { opacity: animatedValues.header }]}>
        <View style={styles.headerContent}>
          <View style={styles.headerLeft}>
            <TouchableOpacity style={styles.backButton}>
              <Text style={styles.backIcon}>{t('back')}</Text>
            </TouchableOpacity>
            <View>
              <Text style={styles.headerTitle}>{t('farmActivities')}</Text>
              <Text style={styles.headerSubtitle}>{t('trackManageOperations')}</Text>
            </View>
          </View>
          <TouchableOpacity style={styles.profileButton}>
            <Image 
              source={{ uri: "https://i.pravatar.cc/100?img=12" }}
              style={styles.profileImage}
            />
          </TouchableOpacity>
        </View>
      </Animated.View>

      {/* Filters: Dropdowns and Quick Apply */}
      <Animated.View style={[styles.filtersContainer, getAnimatedStyle(animatedValues.filters)]}>
        <View style={{ flexDirection: "row", gap: 10, marginBottom: 10 }}>
          {/* Month Dropdown */}
          <View style={{ flex: 1 }}>
            <TouchableOpacity
              style={styles.dropdownButton}
              onPress={() => {
                setDropdownMonthVisible(!dropdownMonthVisible)
                setDropdownYearVisible(false)
              }}
              activeOpacity={0.8}
            >
              <Text style={styles.dropdownButtonText}>
                {t(months.find(m => m.id === selectedMonth)?.label.toLowerCase())}
              </Text>
              <Text style={styles.dropdownArrow}>▼</Text>
            </TouchableOpacity>
            {dropdownMonthVisible && (
              <View style={styles.dropdownList}>
                <ScrollView style={{ maxHeight: 200 }}>
                  {months.map((m) => (
                    <TouchableOpacity
                      key={m.id}
                      style={[
                        styles.dropdownItem,
                        selectedMonth === m.id && styles.dropdownItemActive
                      ]}
                      onPress={() => handleSelectMonth(m.id)}
                    >
                      <Text style={[
                        styles.dropdownItemText,
                        selectedMonth === m.id && styles.dropdownItemTextActive
                      ]}>
                        {t(m.label.toLowerCase())}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
            )}
          </View>
          {/* Year Dropdown */}
          <View style={{ flex: 1 }}>
            <TouchableOpacity
              style={styles.dropdownButton}
              onPress={() => {
                setDropdownYearVisible(!dropdownYearVisible)
                setDropdownMonthVisible(false)
              }}
              activeOpacity={0.8}
            >
              <Text style={styles.dropdownButtonText}>
                {selectedYear}
              </Text>
              <Text style={styles.dropdownArrow}>▼</Text>
            </TouchableOpacity>
            {dropdownYearVisible && (
              <View style={styles.dropdownList}>
                <ScrollView style={{ maxHeight: 200 }}>
                  {years.map((y) => (
                    <TouchableOpacity
                      key={y}
                      style={[
                        styles.dropdownItem,
                        selectedYear === y && styles.dropdownItemActive
                      ]}
                      onPress={() => handleSelectYear(y)}
                    >
                      <Text style={[
                        styles.dropdownItemText,
                        selectedYear === y && styles.dropdownItemTextActive
                      ]}>
                        {y}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
            )}
          </View>
        </View>
        {/* Quick Apply Buttons */}
        <View style={{ flexDirection: "row", gap: 10, marginBottom: 5 }}>
          <TouchableOpacity
            style={[
              styles.quickFilterButton,
              quickFilter === "thisWeek" && styles.quickFilterButtonActive
            ]}
            onPress={() => handleQuickFilter("thisWeek")}
          >
            <Text style={[
              styles.quickFilterText,
              quickFilter === "thisWeek" && styles.quickFilterTextActive
            ]}>{t('thisWeek')}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.quickFilterButton,
              quickFilter === "thisMonth" && styles.quickFilterButtonActive
            ]}
            onPress={() => handleQuickFilter("thisMonth")}
          >
            <Text style={[
              styles.quickFilterText,
              quickFilter === "thisMonth" && styles.quickFilterTextActive
            ]}>{t('thisMonth')}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.quickFilterButton,
              quickFilter === "previousMonth" && styles.quickFilterButtonActive
            ]}
            onPress={() => handleQuickFilter("previousMonth")}
          >
            <Text style={[
              styles.quickFilterText,
              quickFilter === "previousMonth" && styles.quickFilterTextActive
            ]}>{t('previousMonth')}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.quickFilterButton,
              quickFilter === null && styles.quickFilterButtonActive
            ]}
            onPress={() => setQuickFilter(null)}
          >
            <Text style={[
              styles.quickFilterText,
              quickFilter === null && styles.quickFilterTextActive
            ]}>{t('custom')}</Text>
          </TouchableOpacity>
        </View>
      </Animated.View>

      {/* Activities List with Lazy Loading */}
      <Animated.View style={[styles.activitiesContainer, getAnimatedStyle(animatedValues.activities)]}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            {filterLabel} {t('recentActivities')}
          </Text>
          <Text style={styles.sectionSubtitle}>{t('activitiesFound', { count: filteredActivities.length })}</Text>
        </View>

        {loading ? (
          <View style={{ flex: 1, alignItems: "center", justifyContent: "center", marginTop: 40 }}>
            <ActivityIndicator size="large" color={COLORS.leafGreen} />
          </View>
        ) : (
          <FlatList
            data={visibleActivities}
            keyExtractor={item => (item._id || item.id).toString()}
            renderItem={({ item: activity }) => (
              <View key={activity._id || activity.id} style={styles.activityCard}>
                <View style={styles.activityHeader}>
                  <View style={styles.activityLeft}>
                    <View style={[
                      styles.categoryIcon,
                      { backgroundColor: getCategoryColor(activity.category) + "15" }
                    ]}>
                      <Text style={styles.activityEmoji}>
                        {activity.icon || (categories.find(cat => cat.id === activity.category)?.icon || "🌱")}
                      </Text>
                    </View>
                    <View style={styles.activityInfo}>
                      <Text style={styles.activityName}>{activity.name}</Text>
                      <View style={styles.activityMeta}>
                        <Text style={styles.activityDate}>{formatDate(activity.date)} • {activity.time}</Text>
                      </View>
                    </View>
                  </View>
                  
                  <View style={styles.activityActions}>
                    <TouchableOpacity 
                      style={styles.actionButton}
                      onPress={() => handleDeleteActivity(activity._id || activity.id)}
                    >
                      <Text style={styles.actionIcon}>🗑️</Text>
                    </TouchableOpacity>
                  </View>
                </View>

                <Text style={styles.activityDescription}>{activity.description}</Text>
              </View>
            )}
            ListFooterComponent={
              visibleCount < filteredActivities.length ? (
                <TouchableOpacity
                  style={{
                    alignItems: "center",
                    paddingVertical: 16,
                    backgroundColor: COLORS.cloud,
                    borderRadius: 10,
                    marginBottom: 20,
                  }}
                  onPress={handleLoadMore}
                >
                  <Text style={{ color: COLORS.leafGreen, fontWeight: "600" }}>{t('loadMore')}</Text>
                </TouchableOpacity>
              ) : null
            }
            onEndReached={handleLoadMore}
            onEndReachedThreshold={0.2}
            showsVerticalScrollIndicator={false}
            refreshing={refreshing}
            onRefresh={onRefresh}
          />
        )}
        <View style={{ height: 100 }} />
      </Animated.View>

      {/* Add Activity FAB */}
      <TouchableOpacity 
        style={styles.fab} 
        onPress={() => setShowAddModal(true)}
        activeOpacity={0.9}
      >
        <View style={styles.fabGradient}>
          <Text style={styles.fabIcon}>+</Text>
        </View>
      </TouchableOpacity>

      {/* Add Activity Modal */}
      <Modal
        visible={showAddModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowAddModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{t('addActivity')}</Text>
              <TouchableOpacity onPress={() => setShowAddModal(false)}>
                <Text style={styles.closeIcon}>{t('close')}</Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody}>
              <TextInput
                style={styles.input}
                placeholder={t('activityName')}
                value={newActivity.name}
                onChangeText={(text) => setNewActivity({...newActivity, name: text})}
              />
              
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder={t('description')}
                multiline
                numberOfLines={3}
                value={newActivity.description}
                onChangeText={(text) => setNewActivity({...newActivity, description: text})}
              />

              <View style={styles.row}>
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>{t('date')}</Text>
                  <TextInput
                    style={styles.input}
                    value={newActivity.date}
                    onChangeText={(text) => setNewActivity({...newActivity, date: text})}
                  />
                </View>
                
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>{t('time')}</Text>
                  <TextInput
                    style={styles.input}
                    value={newActivity.time}
                    onChangeText={(text) => setNewActivity({...newActivity, time: text})}
                  />
                </View>
              </View>

              <Text style={styles.label}>{t('category')}</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryScroll}>
                {categories.map(category => (
                  <TouchableOpacity
                    key={category.id}
                    style={[
                      styles.categoryOption,
                      newActivity.category === category.id && styles.categoryOptionActive
                    ]}
                    onPress={() => setNewActivity({...newActivity, category: category.id})}
                  >
                    <Text style={styles.categoryEmoji}>{category.icon}</Text>
                    <Text style={[
                      styles.categoryName,
                      newActivity.category === category.id && styles.categoryNameActive
                    ]}>
                      {category.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </ScrollView>

            <View style={styles.modalFooter}>
              <TouchableOpacity 
                style={styles.cancelButton}
                onPress={() => setShowAddModal(false)}
              >
                <Text style={styles.cancelButtonText}>{t('cancel')}</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={styles.saveButton}
                onPress={handleAddActivity}
              >
                <Text style={styles.saveButtonText}>{t('addActivity')}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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

  // Stats Container
  statsContainer: {
    // Removed
  },
  statCard: {
    // Removed
  },
  statIcon: {
    // Removed
  },
  statEmoji: {
    // Removed
  },
  statNumber: {
    // Removed
  },
  statLabel: {
    // Removed
  },

  // Filters
  filtersContainer: {
    marginBottom: 20,
    paddingHorizontal: 20,
  },
  filtersScroll: {
    // Removed
  },
  filterButton: {
    // Removed
  },
  filterButtonActive: {
    // Removed
  },
  filterText: {
    // Removed
  },
  filterTextActive: {
    // Removed
  },
  periodScroll: {
    marginBottom: 10,
  },
  periodButton: {
    paddingHorizontal: 15,
    paddingVertical: 8,
    backgroundColor: COLORS.white,
    borderRadius: 15,
    marginRight: 10,
    borderWidth: 1,
    borderColor: COLORS.cloud,
  },
  periodButtonActive: {
    backgroundColor: COLORS.deepForest,
    borderColor: COLORS.deepForest,
  },
  periodText: {
    fontSize: 12,
    fontWeight: "600",
    color: COLORS.slate,
  },
  periodTextActive: {
    color: COLORS.white,
  },

  // Dropdown styles
  dropdownButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: COLORS.white,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: COLORS.cloud,
    paddingHorizontal: 15,
    paddingVertical: 8,
    minWidth: 80,
  },
  dropdownButtonText: {
    fontSize: 12,
    fontWeight: "600",
    color: COLORS.slate,
  },
  dropdownArrow: {
    fontSize: 12,
    color: COLORS.slate,
    marginLeft: 8,
  },
  dropdownList: {
    position: "absolute",
    top: 45,
    left: 0,
    right: 0,
    backgroundColor: COLORS.white,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.cloud,
    zIndex: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 8,
  },
  dropdownItem: {
    paddingVertical: 10,
    paddingHorizontal: 18,
  },
  dropdownItemActive: {
    backgroundColor: COLORS.leafGreen + "15",
  },
  dropdownItemText: {
    fontSize: 13,
    color: COLORS.slate,
  },
  dropdownItemTextActive: {
    color: COLORS.leafGreen,
    fontWeight: "700",
  },

  // Quick filter styles
  quickFilterButton: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    backgroundColor: COLORS.white,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: COLORS.cloud,
  },
  quickFilterButtonActive: {
    backgroundColor: COLORS.leafGreen,
    borderColor: COLORS.leafGreen,
  },
  quickFilterText: {
    fontSize: 12,
    fontWeight: "600",
    color: COLORS.slate,
  },
  quickFilterTextActive: {
    color: COLORS.white,
  },

  // Activities Container
  activitiesContainer: {
    paddingHorizontal: 20,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: COLORS.charcoal,
  },
  sectionSubtitle: {
    fontSize: 12,
    color: COLORS.slate,
  },

  // Activity Card
  activityCard: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 15,
    marginBottom: 15,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 5,
  },
  activityHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 10,
  },
  activityLeft: {
    flexDirection: "row",
    alignItems: "flex-start",
    flex: 1,
  },
  categoryIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  activityEmoji: {
    fontSize: 18,
  },
  activityInfo: {
    flex: 1,
  },
  activityName: {
    fontSize: 16,
    fontWeight: "700",
    color: COLORS.charcoal,
    marginBottom: 4,
  },
  activityMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  activityDate: {
    fontSize: 12,
    color: COLORS.slate,
  },
  statusBadge: {
    // Removed
  },
  statusText: {
    // Removed
  },
  activityActions: {
    flexDirection: "row",
    gap: 5,
  },
  actionButton: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: COLORS.cloud,
    justifyContent: "center",
    alignItems: "center",
  },
  actionIcon: {
    fontSize: 14,
  },
  activityDescription: {
    fontSize: 13,
    color: COLORS.charcoal,
    lineHeight: 20,
    marginBottom: 10,
  },
  advisoryContainer: {
    // Removed
  },
  advisoryLabel: {
    // Removed
  },
  advisoryText: {
    // Removed
  },
  activityFooter: {
    // No longer used
    display: "none",
  },
  footerLeft: {
    // No longer used
    display: "none",
  },
  priorityBadge: {
    // Removed
  },
  priorityText: {
    // Removed
  },
  durationText: {
    // No longer used
    display: "none",
  },
  detailsButton: {
    // No longer used
    display: "none",
  },
  detailsText: {
    // No longer used
    display: "none",
  },
  detailsIcon: {
    // No longer used
    display: "none",
  },

  // FAB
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

  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: height * 0.9,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.cloud,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: COLORS.charcoal,
  },
  closeIcon: {
    fontSize: 24,
    color: COLORS.slate,
  },
  modalBody: {
    padding: 20,
  },
  input: {
    backgroundColor: COLORS.cloud,
    borderRadius: 12,
    padding: 15,
    fontSize: 14,
    color: COLORS.charcoal,
    marginBottom: 15,
  },
  textArea: {
    height: 80,
    textAlignVertical: "top",
  },
  row: {
    flexDirection: "row",
    gap: 15,
    marginBottom: 15,
  },
  inputGroup: {
    flex: 1,
  },
  label: {
    fontSize: 12,
    fontWeight: "600",
    color: COLORS.charcoal,
    marginBottom: 5,
  },
  priorityButtons: {
    // Removed
  },
  priorityButton: {
    // Removed
  },
  priorityButtonActive: {
    // Removed
  },
  priorityButtonText: {
    // Removed
  },
  priorityButtonTextActive: {
    // Removed
  },
  categoryScroll: {
    marginBottom: 15,
  },
  categoryOption: {
    paddingHorizontal: 15,
    paddingVertical: 10,
    backgroundColor: COLORS.cloud,
    borderRadius: 12,
    alignItems: "center",
    marginRight: 10,
    minWidth: 100,
  },
  categoryOptionActive: {
    backgroundColor: COLORS.leafGreen + "15",
    borderWidth: 1,
    borderColor: COLORS.leafGreen,
  },
  categoryEmoji: {
    fontSize: 20,
    marginBottom: 5,
  },
  categoryName: {
    fontSize: 11,
    fontWeight: "600",
    color: COLORS.slate,
    textAlign: "center",
  },
  categoryNameActive: {
    color: COLORS.leafGreen,
  },
  modalFooter: {
    flexDirection: "row",
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: COLORS.cloud,
    gap: 10,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 15,
    backgroundColor: COLORS.cloud,
    borderRadius: 12,
    alignItems: "center",
  },
  cancelButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: COLORS.slate,
  },
  saveButton: {
    flex: 1,
    paddingVertical: 15,
    backgroundColor: COLORS.deepForest,
    borderRadius: 12,
    alignItems: "center",
  },
  saveButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: COLORS.white,
  },
})

export default ActivityScreen