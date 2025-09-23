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
} from "react-native"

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

const ActivityScreen = () => {
  const [activities, setActivities] = useState([
    {
      id: 1,
      name: "Plowing",
      description: "Rice field plowed with tractor in preparation for sowing season",
      advisory: "Ensure soil moisture is optimal before plowing. Recommended depth: 15-20cm",
      status: "completed",
      date: "2024-12-01",
      time: "09:30 AM",
      duration: "3 hours",
      category: "land-preparation",
      icon: "🚜",
      priority: "high"
    },
    {
      id: 2,
      name: "Fertilizer Application",
      description: "Applied NPK fertilizer to wheat crops as per soil test recommendations",
      advisory: "Next application due in 15 days. Monitor soil pH levels regularly",
      status: "completed",
      date: "2024-11-28",
      time: "02:15 PM",
      duration: "2 hours",
      category: "fertilization",
      icon: "🌱",
      priority: "medium"
    },
    {
      id: 3,
      name: "Irrigation",
      description: "Drip irrigation system activated for vegetable garden",
      advisory: "Check water pressure and filter system. Next irrigation in 48 hours",
      status: "pending",
      date: "2024-12-02",
      time: "06:00 AM",
      duration: "4 hours",
      category: "irrigation",
      icon: "💧",
      priority: "high"
    },
    {
      id: 4,
      name: "Pest Control",
      description: "Scheduled organic pesticide spraying for fruit trees",
      advisory: "Avoid spraying during windy conditions. Wear protective gear",
      status: "pending",
      date: "2024-12-03",
      time: "10:00 AM",
      duration: "1.5 hours",
      category: "pest-control",
      icon: "🐛",
      priority: "medium"
    },
    {
      id: 5,
      name: "Harvesting",
      description: "First yield collection of seasonal vegetables",
      advisory: "Harvest during cooler hours. Handle produce carefully to avoid damage",
      status: "completed",
      date: "2024-11-25",
      time: "07:00 AM",
      duration: "5 hours",
      category: "harvesting",
      icon: "🌾",
      priority: "high"
    },
    {
      id: 6,
      name: "Soil Testing",
      description: "Collect soil samples for laboratory analysis",
      advisory: "Test different sections separately. Results expected in 3-5 days",
      status: "pending",
      date: "2024-12-05",
      time: "08:00 AM",
      duration: "2 hours",
      category: "soil-health",
      icon: "🔬",
      priority: "low"
    }
  ])

  const [showAddModal, setShowAddModal] = useState(false)
  const [selectedFilter, setSelectedFilter] = useState("all")
  const [selectedPeriod, setSelectedPeriod] = useState("recent")
  const [newActivity, setNewActivity] = useState({
    name: "",
    description: "",
    advisory: "",
    date: new Date().toISOString().split('T')[0],
    time: "09:00",
    duration: "1",
    category: "land-preparation",
    priority: "medium"
  })

  const filters = [
    { id: "all", label: "All Activities" },
    { id: "completed", label: "Completed" },
    { id: "pending", label: "Pending" },
    { id: "high", label: "High Priority" }
  ]

  const periods = [
    { id: "recent", label: "Recent" },
    { id: "week", label: "This Week" },
    { id: "month", label: "This Month" },
    { id: "year", label: "This Year" }
  ]

  const categories = [
    { id: "land-preparation", name: "Land Preparation", icon: "🚜", color: COLORS.goldHarvest },
    { id: "sowing", name: "Sowing", icon: "🌱", color: COLORS.leafGreen },
    { id: "irrigation", name: "Irrigation", icon: "💧", color: COLORS.skyBlue },
    { id: "fertilization", name: "Fertilization", icon: "🧪", color: COLORS.lavender },
    { id: "pest-control", name: "Pest Control", icon: "🐛", color: COLORS.coral },
    { id: "harvesting", name: "Harvesting", icon: "🌾", color: COLORS.goldHarvest },
    { id: "soil-health", name: "Soil Health", icon: "🔬", color: COLORS.deepForest }
  ]

  // Animation values
  const animatedValues = useRef({
    header: new Animated.Value(0),
    stats: new Animated.Value(0),
    filters: new Animated.Value(0),
    activities: new Animated.Value(0),
  }).current

  useEffect(() => {
    // Staggered entrance animations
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

  const filteredActivities = activities.filter(activity => {
    if (selectedFilter === "all") return true
    if (selectedFilter === "completed") return activity.status === "completed"
    if (selectedFilter === "pending") return activity.status === "pending"
    if (selectedFilter === "high") return activity.priority === "high"
    return true
  })

  const completedCount = activities.filter(a => a.status === "completed").length
  const pendingCount = activities.filter(a => a.status === "pending").length
  const highPriorityCount = activities.filter(a => a.priority === "high").length

  const handleAddActivity = () => {
    if (!newActivity.name || !newActivity.description) {
      Alert.alert("Error", "Please fill in all required fields")
      return
    }

    const activity = {
      id: activities.length + 1,
      ...newActivity,
      status: "pending",
      icon: categories.find(cat => cat.id === newActivity.category)?.icon || "🌱"
    }

    setActivities([activity, ...activities])
    setShowAddModal(false)
    setNewActivity({
      name: "",
      description: "",
      advisory: "",
      date: new Date().toISOString().split('T')[0],
      time: "09:00",
      duration: "1",
      category: "land-preparation",
      priority: "medium"
    })
  }

  const handleDeleteActivity = (id) => {
    Alert.alert(
      "Delete Activity",
      "Are you sure you want to delete this activity?",
      [
        { text: "Cancel", style: "cancel" },
        { 
          text: "Delete", 
          style: "destructive",
          onPress: () => setActivities(activities.filter(a => a.id !== id))
        },
      ]
    )
  }

  const handleToggleStatus = (id) => {
    setActivities(activities.map(activity => 
      activity.id === id 
        ? { ...activity, status: activity.status === "completed" ? "pending" : "completed" }
        : activity
    ))
  }

  const formatDate = (dateString) => {
    const options = { weekday: 'short', month: 'short', day: 'numeric' }
    return new Date(dateString).toLocaleDateString('en-US', options)
  }

  const getCategoryColor = (categoryId) => {
    const category = categories.find(cat => cat.id === categoryId)
    return category?.color || COLORS.slate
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
              <Text style={styles.headerTitle}>Farm Activities</Text>
              <Text style={styles.headerSubtitle}>Track and manage your operations</Text>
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

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Stats Overview */}
        <Animated.View style={[styles.statsContainer, getAnimatedStyle(animatedValues.stats)]}>
          <View style={styles.statCard}>
            <View style={[styles.statIcon, { backgroundColor: COLORS.leafGreen + "15" }]}>
              <Text style={styles.statEmoji}>✅</Text>
            </View>
            <View style={styles.statInfo}>
              <Text style={styles.statNumber}>{completedCount}</Text>
              <Text style={styles.statLabel}>Completed</Text>
            </View>
          </View>

          <View style={styles.statCard}>
            <View style={[styles.statIcon, { backgroundColor: COLORS.coral + "15" }]}>
              <Text style={styles.statEmoji}>⏳</Text>
            </View>
            <View style={styles.statInfo}>
              <Text style={styles.statNumber}>{pendingCount}</Text>
              <Text style={styles.statLabel}>Pending</Text>
            </View>
          </View>

          <View style={styles.statCard}>
            <View style={[styles.statIcon, { backgroundColor: COLORS.goldHarvest + "15" }]}>
              <Text style={styles.statEmoji}>⚠️</Text>
            </View>
            <View style={styles.statInfo}>
              <Text style={styles.statNumber}>{highPriorityCount}</Text>
              <Text style={styles.statLabel}>High Priority</Text>
            </View>
          </View>
        </Animated.View>

        {/* Filters */}
        <Animated.View style={[styles.filtersContainer, getAnimatedStyle(animatedValues.filters)]}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filtersScroll}>
            {filters.map((filter) => (
              <TouchableOpacity
                key={filter.id}
                style={[
                  styles.filterButton,
                  selectedFilter === filter.id && styles.filterButtonActive
                ]}
                onPress={() => setSelectedFilter(filter.id)}
              >
                <Text style={[
                  styles.filterText,
                  selectedFilter === filter.id && styles.filterTextActive
                ]}>
                  {filter.label}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.periodScroll}>
            {periods.map((period) => (
              <TouchableOpacity
                key={period.id}
                style={[
                  styles.periodButton,
                  selectedPeriod === period.id && styles.periodButtonActive
                ]}
                onPress={() => setSelectedPeriod(period.id)}
              >
                <Text style={[
                  styles.periodText,
                  selectedPeriod === period.id && styles.periodTextActive
                ]}>
                  {period.label}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </Animated.View>

        {/* Activities List */}
        <Animated.View style={[styles.activitiesContainer, getAnimatedStyle(animatedValues.activities)]}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Activities</Text>
            <Text style={styles.sectionSubtitle}>{filteredActivities.length} activities found</Text>
          </View>

          {filteredActivities.map((activity, index) => (
            <View key={activity.id} style={styles.activityCard}>
              <View style={styles.activityHeader}>
                <View style={styles.activityLeft}>
                  <View style={[
                    styles.categoryIcon,
                    { backgroundColor: getCategoryColor(activity.category) + "15" }
                  ]}>
                    <Text style={styles.activityEmoji}>{activity.icon}</Text>
                  </View>
                  <View style={styles.activityInfo}>
                    <Text style={styles.activityName}>{activity.name}</Text>
                    <View style={styles.activityMeta}>
                      <Text style={styles.activityDate}>{formatDate(activity.date)} • {activity.time}</Text>
                      <View style={[
                        styles.statusBadge,
                        { backgroundColor: activity.status === "completed" ? COLORS.leafGreen + "15" : COLORS.coral + "15" }
                      ]}>
                        <Text style={[
                          styles.statusText,
                          { color: activity.status === "completed" ? COLORS.leafGreen : COLORS.coral }
                        ]}>
                          {activity.status === "completed" ? "Completed" : "Pending"}
                        </Text>
                      </View>
                    </View>
                  </View>
                </View>
                
                <View style={styles.activityActions}>
                  <TouchableOpacity 
                    style={styles.actionButton}
                    onPress={() => handleToggleStatus(activity.id)}
                  >
                    <Text style={styles.actionIcon}>
                      {activity.status === "completed" ? "↶" : "✓"}
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity 
                    style={styles.actionButton}
                    onPress={() => handleDeleteActivity(activity.id)}
                  >
                    <Text style={styles.actionIcon}>🗑️</Text>
                  </TouchableOpacity>
                </View>
              </View>

              <Text style={styles.activityDescription}>{activity.description}</Text>
              
              <View style={styles.advisoryContainer}>
                <Text style={styles.advisoryLabel}>Advisory:</Text>
                <Text style={styles.advisoryText}>{activity.advisory}</Text>
              </View>

              <View style={styles.activityFooter}>
                <View style={styles.footerLeft}>
                  <View style={[
                    styles.priorityBadge,
                    { backgroundColor: 
                      activity.priority === "high" ? COLORS.coral + "15" :
                      activity.priority === "medium" ? COLORS.goldHarvest + "15" :
                      COLORS.slate + "15"
                    }
                  ]}>
                    <Text style={[
                      styles.priorityText,
                      { color: 
                        activity.priority === "high" ? COLORS.coral :
                        activity.priority === "medium" ? COLORS.goldHarvest :
                        COLORS.slate
                      }
                    ]}>
                      {activity.priority} priority
                    </Text>
                  </View>
                  <Text style={styles.durationText}>Duration: {activity.duration} hours</Text>
                </View>
                <TouchableOpacity style={styles.detailsButton}>
                  <Text style={styles.detailsText}>View Details</Text>
                  <Text style={styles.detailsIcon}>→</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </Animated.View>

        <View style={{ height: 100 }} />
      </ScrollView>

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
              <Text style={styles.modalTitle}>Add New Activity</Text>
              <TouchableOpacity onPress={() => setShowAddModal(false)}>
                <Text style={styles.closeIcon}>×</Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody}>
              <TextInput
                style={styles.input}
                placeholder="Activity Name (e.g., Plowing, Irrigation)"
                value={newActivity.name}
                onChangeText={(text) => setNewActivity({...newActivity, name: text})}
              />
              
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Description"
                multiline
                numberOfLines={3}
                value={newActivity.description}
                onChangeText={(text) => setNewActivity({...newActivity, description: text})}
              />
              
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Advisory Notes (optional)"
                multiline
                numberOfLines={2}
                value={newActivity.advisory}
                onChangeText={(text) => setNewActivity({...newActivity, advisory: text})}
              />

              <View style={styles.row}>
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Date</Text>
                  <TextInput
                    style={styles.input}
                    value={newActivity.date}
                    onChangeText={(text) => setNewActivity({...newActivity, date: text})}
                  />
                </View>
                
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Time</Text>
                  <TextInput
                    style={styles.input}
                    value={newActivity.time}
                    onChangeText={(text) => setNewActivity({...newActivity, time: text})}
                  />
                </View>
              </View>

              <View style={styles.row}>
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Duration (hours)</Text>
                  <TextInput
                    style={styles.input}
                    value={newActivity.duration}
                    keyboardType="numeric"
                    onChangeText={(text) => setNewActivity({...newActivity, duration: text})}
                  />
                </View>
                
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Priority</Text>
                  <View style={styles.priorityButtons}>
                    {["low", "medium", "high"].map(priority => (
                      <TouchableOpacity
                        key={priority}
                        style={[
                          styles.priorityButton,
                          newActivity.priority === priority && styles.priorityButtonActive
                        ]}
                        onPress={() => setNewActivity({...newActivity, priority})}
                      >
                        <Text style={[
                          styles.priorityButtonText,
                          newActivity.priority === priority && styles.priorityButtonTextActive
                        ]}>
                          {priority}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              </View>

              <Text style={styles.label}>Category</Text>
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
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={styles.saveButton}
                onPress={handleAddActivity}
              >
                <Text style={styles.saveButtonText}>Add Activity</Text>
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
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: 15,
    padding: 15,
    marginHorizontal: 5,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  statIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },
  statEmoji: {
    fontSize: 20,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: "700",
    color: COLORS.charcoal,
    textAlign: "center",
  },
  statLabel: {
    fontSize: 12,
    color: COLORS.slate,
    textAlign: "center",
  },

  // Filters
  filtersContainer: {
    marginBottom: 20,
    paddingHorizontal: 20,
  },
  filtersScroll: {
    marginBottom: 10,
  },
  filterButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: COLORS.cloud,
    borderRadius: 20,
    marginRight: 10,
  },
  filterButtonActive: {
    backgroundColor: COLORS.leafGreen,
  },
  filterText: {
    fontSize: 13,
    fontWeight: "600",
    color: COLORS.slate,
  },
  filterTextActive: {
    color: COLORS.white,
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
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  statusText: {
    fontSize: 10,
    fontWeight: "700",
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
    backgroundColor: COLORS.cloud,
    padding: 12,
    borderRadius: 10,
    marginBottom: 12,
  },
  advisoryLabel: {
    fontSize: 12,
    fontWeight: "700",
    color: COLORS.deepForest,
    marginBottom: 4,
  },
  advisoryText: {
    fontSize: 12,
    color: COLORS.slate,
    lineHeight: 18,
  },
  activityFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  footerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  priorityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  priorityText: {
    fontSize: 10,
    fontWeight: "700",
    textTransform: "capitalize",
  },
  durationText: {
    fontSize: 11,
    color: COLORS.slate,
  },
  detailsButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  detailsText: {
    fontSize: 12,
    fontWeight: "600",
    color: COLORS.leafGreen,
  },
  detailsIcon: {
    fontSize: 14,
    color: COLORS.leafGreen,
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
    flexDirection: "row",
    gap: 5,
  },
  priorityButton: {
    flex: 1,
    paddingVertical: 8,
    backgroundColor: COLORS.cloud,
    borderRadius: 8,
    alignItems: "center",
  },
  priorityButtonActive: {
    backgroundColor: COLORS.leafGreen,
  },
  priorityButtonText: {
    fontSize: 11,
    fontWeight: "600",
    color: COLORS.slate,
    textTransform: "capitalize",
  },
  priorityButtonTextActive: {
    color: COLORS.white,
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