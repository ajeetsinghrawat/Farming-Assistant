import React, { useState, useRef, useEffect } from "react"
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Image,
  Animated,
  Alert,
  Dimensions,
  StatusBar,
  Platform,
} from "react-native"
import * as ImagePicker from "expo-image-picker"
import { LinearGradient } from "expo-linear-gradient"

const { width } = Dimensions.get("window")

// Using the same color palette from dashboard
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

// Sample farmer data
const sampleFarmer = {
  name: "Rajesh Kumar",
  email: "rajesh.kumar@example.com",
  phone: "+91 9876543210",
  age: 42,
  language: "ml",
  experience: "15 years",
  district: "Thrissur",
  state: "Kerala",
  village: "Puzhakal",
  pincode: "680553",
  profilePic: null,
  farms: [
    {
      coordinates: { lat: 10.5276, lng: 76.2144 },
      landSize: 8,
      landUnit: "acre",
      soilType: "Laterite",
      waterSource: "Well & Rainwater",
      irrigationType: "Drip Irrigation",
      organicPractices: true,
      fertilizers: ["Vermicompost", "Neem Cake"],
      pesticides: ["Neem Oil", "Garlic Extract"],
      primaryCrops: ["Rice", "Coconut"],
      secondaryCrops: ["Banana", "Vegetables"],
      seasonalPattern: "Kharif & Rabi",
    },
    {
      coordinates: { lat: 10.5280, lng: 76.2150 },
      landSize: 5,
      landUnit: "acre",
      soilType: "Clay Loam",
      waterSource: "Canal",
      irrigationType: "Sprinkler",
      organicPractices: false,
      fertilizers: ["Urea", "DAP"],
      pesticides: ["Chemical Pesticides"],
      primaryCrops: ["Sugarcane", "Turmeric"],
      secondaryCrops: ["Ginger", "Chilli"],
      seasonalPattern: "Kharif",
    }
  ]
}

const ProfileField = ({ label, value, editable, onChange, placeholder, multiline = false, style }) => (
  <View style={[styles.fieldContainer, style]}>
    <Text style={styles.fieldLabel}>{label}</Text>
    <TextInput
      style={[
        styles.fieldInput,
        multiline && { height: 80, textAlignVertical: 'top' },
        !editable && styles.fieldInputDisabled
      ]}
      value={value?.toString() || ""}
      editable={editable}
      onChangeText={onChange}
      placeholder={placeholder}
      placeholderTextColor={COLORS.slate}
      multiline={multiline}
    />
  </View>
)

const FarmCard = ({ farm, index, isEditing, onEdit, onDelete, onChange }) => {
  const fadeAnim = useRef(new Animated.Value(0)).current

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 600,
      useNativeDriver: true,
    }).start()
  }, [])

  return (
    <Animated.View style={[styles.farmCard, { opacity: fadeAnim }]}>
      <LinearGradient
        colors={[COLORS.white, COLORS.cloud]}
        style={styles.farmCardContent}
      >
        {/* Farm Header */}
        <View style={styles.farmHeader}>
          <View style={styles.farmBadge}>
            <Text style={styles.farmBadgeText}>Farm {index + 1}</Text>
            <View style={[
              styles.organicIndicator,
              { backgroundColor: farm.organicPractices ? COLORS.leafGreen : COLORS.slate }
            ]}>
              <Text style={styles.organicIndicatorText}>
                {farm.organicPractices ? "🌱 Organic" : "⚗️ Conventional"}
              </Text>
            </View>
          </View>
          <View style={styles.farmActions}>
            <TouchableOpacity 
              style={[styles.actionButton, styles.editButton]}
              onPress={onEdit}
            >
              <Text style={styles.actionIcon}>{isEditing ? "💾" : "✏️"}</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.actionButton, styles.deleteButton]}
              onPress={onDelete}
            >
              <Text style={styles.actionIcon}>🗑️</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Farm Details */}
        <View style={styles.farmDetails}>
          <View style={styles.detailRow}>
            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>Land Size</Text>
              <Text style={styles.detailValue}>{farm.landSize} {farm.landUnit}</Text>
            </View>
            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>Soil Type</Text>
              {isEditing ? (
                <TextInput
                  style={styles.editInput}
                  value={farm.soilType}
                  onChangeText={(val) => onChange(index, "soilType", val)}
                />
              ) : (
                <Text style={styles.detailValue}>{farm.soilType}</Text>
              )}
            </View>
          </View>

          <View style={styles.detailRow}>
            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>Water Source</Text>
              {isEditing ? (
                <TextInput
                  style={styles.editInput}
                  value={farm.waterSource}
                  onChangeText={(val) => onChange(index, "waterSource", val)}
                />
              ) : (
                <Text style={styles.detailValue}>{farm.waterSource}</Text>
              )}
            </View>
            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>Irrigation</Text>
              {isEditing ? (
                <TextInput
                  style={styles.editInput}
                  value={farm.irrigationType}
                  onChangeText={(val) => onChange(index, "irrigationType", val)}
                />
              ) : (
                <Text style={styles.detailValue}>{farm.irrigationType}</Text>
              )}
            </View>
          </View>

          {/* Crops Section */}
          <View style={styles.cropsSection}>
            <Text style={styles.sectionSubtitle}>Crops Cultivated</Text>
            <View style={styles.cropsContainer}>
              <View style={styles.cropType}>
                <Text style={styles.cropLabel}>Primary:</Text>
                {isEditing ? (
                  <TextInput
                    style={styles.editInput}
                    value={farm.primaryCrops.join(", ")}
                    onChangeText={(val) => onChange(index, "primaryCrops", val.split(",").map(s => s.trim()))}
                  />
                ) : (
                  <View style={styles.cropTags}>
                    {farm.primaryCrops.map((crop, i) => (
                      <View key={i} style={styles.cropTag}>
                        <Text style={styles.cropTagText}>{crop}</Text>
                      </View>
                    ))}
                  </View>
                )}
              </View>
              <View style={styles.cropType}>
                <Text style={styles.cropLabel}>Secondary:</Text>
                {isEditing ? (
                  <TextInput
                    style={styles.editInput}
                    value={farm.secondaryCrops.join(", ")}
                    onChangeText={(val) => onChange(index, "secondaryCrops", val.split(",").map(s => s.trim()))}
                  />
                ) : (
                  <View style={styles.cropTags}>
                    {farm.secondaryCrops.map((crop, i) => (
                      <View key={i} style={styles.cropTag}>
                        <Text style={styles.cropTagText}>{crop}</Text>
                      </View>
                    ))}
                  </View>
                )}
              </View>
            </View>
          </View>

          {/* Seasonal Pattern */}
          <View style={styles.seasonalSection}>
            <Text style={styles.detailLabel}>Seasonal Pattern</Text>
            {isEditing ? (
              <TextInput
                style={styles.editInput}
                value={farm.seasonalPattern}
                onChangeText={(val) => onChange(index, "seasonalPattern", val)}
              />
            ) : (
              <Text style={styles.seasonalText}>{farm.seasonalPattern}</Text>
            )}
          </View>
        </View>
      </LinearGradient>
    </Animated.View>
  )
}

export default function ProfilePage() {
  const [farmer, setFarmer] = useState(sampleFarmer)
  const [editingProfile, setEditingProfile] = useState(false)
  const [editingFarmIndex, setEditingFarmIndex] = useState(null)
  const fadeAnim = useRef(new Animated.Value(0)).current
  const slideAnim = useRef(new Animated.Value(30)).current

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
      }),
    ]).start()
  }, [])

  const pickProfileImage = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync()
      if (status !== 'granted') {
        Alert.alert("Permission required", "Please allow access to your photos")
        return
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      })

      if (!result.canceled) {
        setFarmer({ ...farmer, profilePic: result.assets[0].uri })
      }
    } catch (error) {
      Alert.alert("Error", "Failed to pick image")
    }
  }

  const handleFarmChange = (index, field, value) => {
    const updatedFarms = [...farmer.farms]
    updatedFarms[index][field] = value
    setFarmer({ ...farmer, farms: updatedFarms })
  }

  const addNewFarm = () => {
    const newFarm = {
      coordinates: { lat: 0, lng: 0 },
      landSize: 0,
      landUnit: "acre",
      soilType: "",
      waterSource: "",
      irrigationType: "",
      organicPractices: false,
      fertilizers: [],
      pesticides: [],
      primaryCrops: [],
      secondaryCrops: [],
      seasonalPattern: "",
    }
    setFarmer({ ...farmer, farms: [...farmer.farms, newFarm] })
    setEditingFarmIndex(farmer.farms.length)
  }

  const deleteFarm = (index) => {
    Alert.alert(
      "Delete Farm",
      "Are you sure you want to delete this farm? This action cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => {
            const updatedFarms = farmer.farms.filter((_, i) => i !== index)
            setFarmer({ ...farmer, farms: updatedFarms })
            if (editingFarmIndex === index) {
              setEditingFarmIndex(null)
            }
          },
        },
      ]
    )
  }

  const saveProfile = () => {
    setEditingProfile(false)
    setEditingFarmIndex(null)
    // Here you would typically send data to your backend
    Alert.alert("Success", "Profile updated successfully!")
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.white} />
      
      <Animated.View 
        style={[
          styles.animatedContainer,
          { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }
        ]}
      >
        <ScrollView 
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {/* Profile Header */}
          <LinearGradient
            colors={[COLORS.deepForest, COLORS.leafGreen]}
            style={styles.profileHeader}
          >
            <View style={styles.headerContent}>
              <TouchableOpacity onPress={pickProfileImage} style={styles.profileImageContainer}>
                <Image
  source={
    farmer.profilePic
      ? { uri: farmer.profilePic }
      : require("../assets/default-avatar.png")
  }
  style={styles.profileImage}
/>

                <View style={styles.editImageOverlay}>
                  <Text style={styles.editImageText}>📷</Text>
                </View>
              </TouchableOpacity>

              <View style={styles.profileInfo}>
                <Text style={styles.farmerName}>{farmer.name}</Text>
                <Text style={styles.farmerLocation}>
                  {farmer.village}, {farmer.district}, {farmer.state}
                </Text>
                <Text style={styles.farmerExperience}>{farmer.experience} of farming experience</Text>
              </View>

              <TouchableOpacity 
                style={styles.editProfileButton}
                onPress={editingProfile ? saveProfile : () => setEditingProfile(true)}
              >
                <LinearGradient
                  colors={[COLORS.goldHarvest, COLORS.lightAccent]}
                  style={styles.editButtonGradient}
                >
                  <Text style={styles.editButtonText}>
                    {editingProfile ? "💾 Save" : "✏️ Edit"}
                  </Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </LinearGradient>

          {/* Personal Information Section */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Personal Information</Text>
              <View style={styles.sectionIndicator}>
                <Text style={styles.sectionIndicatorText}>📋</Text>
              </View>
            </View>

            <View style={styles.fieldsGrid}>
              <ProfileField
                label="Full Name"
                value={farmer.name}
                editable={editingProfile}
                onChange={(val) => setFarmer({ ...farmer, name: val })}
                placeholder="Enter your full name"
              />
              
              <ProfileField
                label="Email Address"
                value={farmer.email}
                editable={editingProfile}
                onChange={(val) => setFarmer({ ...farmer, email: val })}
                placeholder="your.email@example.com"
                keyboardType="email-address"
              />

              <ProfileField
                label="Phone Number"
                value={farmer.phone}
                editable={editingProfile}
                onChange={(val) => setFarmer({ ...farmer, phone: val })}
                placeholder="+91 9876543210"
                keyboardType="phone-pad"
              />

              <View style={styles.row}>
                <ProfileField
                  label="Age"
                  value={farmer.age?.toString()}
                  editable={editingProfile}
                  onChange={(val) => setFarmer({ ...farmer, age: parseInt(val) || 0 })}
                  placeholder="35"
                  keyboardType="numeric"
                  style={{ flex: 1, marginRight: 10 }}
                />
                <ProfileField
                  label="Language"
                  value={farmer.language}
                  editable={editingProfile}
                  onChange={(val) => setFarmer({ ...farmer, language: val })}
                  placeholder="ml"
                  style={{ flex: 1 }}
                />
              </View>

              <ProfileField
                label="Farming Experience"
                value={farmer.experience}
                editable={editingProfile}
                onChange={(val) => setFarmer({ ...farmer, experience: val })}
                placeholder="15 years"
              />

              <View style={styles.row}>
                <ProfileField
                  label="Village"
                  value={farmer.village}
                  editable={editingProfile}
                  onChange={(val) => setFarmer({ ...farmer, village: val })}
                  placeholder="Puzhakal"
                  style={{ flex: 1, marginRight: 10 }}
                />
                <ProfileField
                  label="Pincode"
                  value={farmer.pincode}
                  editable={editingProfile}
                  onChange={(val) => setFarmer({ ...farmer, pincode: val })}
                  placeholder="680553"
                  keyboardType="numeric"
                  style={{ flex: 1 }}
                />
              </View>

              <View style={styles.row}>
                <ProfileField
                  label="District"
                  value={farmer.district}
                  editable={editingProfile}
                  onChange={(val) => setFarmer({ ...farmer, district: val })}
                  placeholder="Thrissur"
                  style={{ flex: 1, marginRight: 10 }}
                />
                <ProfileField
                  label="State"
                  value={farmer.state}
                  editable={editingProfile}
                  onChange={(val) => setFarmer({ ...farmer, state: val })}
                  placeholder="Kerala"
                  style={{ flex: 1 }}
                />
              </View>
            </View>
          </View>

          {/* Farms Section */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View>
                <Text style={styles.sectionTitle}>My Farms</Text>
                <Text style={styles.sectionSubtitle}>
                  {farmer.farms.length} farm{farmer.farms.length !== 1 ? 's' : ''} registered
                </Text>
              </View>
              <TouchableOpacity style={styles.addFarmButton} onPress={addNewFarm}>
                <LinearGradient
                  colors={[COLORS.leafGreen, COLORS.mintFresh]}
                  style={styles.addFarmGradient}
                >
                  <Text style={styles.addFarmText}>+ Add Farm</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>

            <View style={styles.farmsList}>
              {farmer.farms.map((farm, index) => (
                <FarmCard
                  key={index}
                  farm={farm}
                  index={index}
                  isEditing={editingFarmIndex === index}
                  onEdit={() => setEditingFarmIndex(editingFarmIndex === index ? null : index)}
                  onDelete={() => deleteFarm(index)}
                  onChange={handleFarmChange}
                />
              ))}
            </View>
          </View>

          <View style={styles.bottomSpacer} />
        </ScrollView>
      </Animated.View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bgGradientStart,
  },
  animatedContainer: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  profileHeader: {
    paddingTop: Platform.OS === 'ios' ? 60 : StatusBar.currentHeight + 20,
    paddingBottom: 30,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  profileImageContainer: {
    position: 'relative',
  },
  profileImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 4,
    borderColor: COLORS.white,
  },
  editImageOverlay: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: COLORS.goldHarvest,
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: COLORS.white,
  },
  editImageText: {
    fontSize: 14,
  },
  profileInfo: {
    flex: 1,
    marginLeft: 15,
  },
  farmerName: {
    fontSize: 24,
    fontWeight: '800',
    color: COLORS.white,
    marginBottom: 4,
  },
  farmerLocation: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.9)',
    marginBottom: 2,
  },
  farmerExperience: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.7)',
  },
  editProfileButton: {
    borderRadius: 20,
    overflow: 'hidden',
  },
  editButtonGradient: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 20,
  },
  editButtonText: {
    color: COLORS.white,
    fontWeight: '700',
    fontSize: 14,
  },
  section: {
    marginTop: 20,
    paddingHorizontal: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.charcoal,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: COLORS.slate,
    marginTop: 2,
  },
  sectionIndicator: {
    backgroundColor: COLORS.lavender + '15',
    padding: 8,
    borderRadius: 10,
  },
  sectionIndicatorText: {
    fontSize: 18,
  },
  fieldsGrid: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 5,
  },
  fieldContainer: {
    marginBottom: 16,
  },
  fieldLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.charcoal,
    marginBottom: 6,
  },
  fieldInput: {
    fontSize: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: COLORS.cloud,
    backgroundColor: COLORS.white,
    color: COLORS.charcoal,
  },
  fieldInputDisabled: {
    backgroundColor: COLORS.cloud,
    color: COLORS.slate,
  },
  row: {
    flexDirection: 'row',
  },
  addFarmButton: {
    borderRadius: 15,
    overflow: 'hidden',
  },
  addFarmGradient: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 15,
  },
  addFarmText: {
    color: COLORS.white,
    fontWeight: '600',
    fontSize: 14,
  },
  farmsList: {
    gap: 16,
  },
  farmCard: {
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 5,
  },
  farmCardContent: {
    padding: 20,
  },
  farmHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  farmBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  farmBadgeText: {
    backgroundColor: COLORS.deepForest,
    color: COLORS.white,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
    fontSize: 12,
    fontWeight: '700',
  },
  organicIndicator: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  organicIndicatorText: {
    color: COLORS.white,
    fontSize: 10,
    fontWeight: '700',
  },
  farmActions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  editButton: {
    backgroundColor: COLORS.skyBlue,
  },
  deleteButton: {
    backgroundColor: COLORS.coral,
  },
  actionIcon: {
    fontSize: 16,
  },
  farmDetails: {
    gap: 12,
  },
  detailRow: {
    flexDirection: 'row',
    gap: 12,
  },
  detailItem: {
    flex: 1,
  },
  detailLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.slate,
    marginBottom: 4,
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.charcoal,
  },
  editInput: {
    borderWidth: 1,
    borderColor: COLORS.skyBlue,
    borderRadius: 8,
    padding: 8,
    fontSize: 14,
    backgroundColor: COLORS.white,
  },
  cropsSection: {
    marginTop: 8,
  },
  sectionSubtitle: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.charcoal,
    marginBottom: 8,
  },
  cropsContainer: {
    gap: 8,
  },
  cropType: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  cropLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.slate,
    width: 80,
    marginTop: 2,
  },
  cropTags: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  cropTag: {
    backgroundColor: COLORS.mintFresh + '30',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  cropTagText: {
    fontSize: 12,
    fontWeight: '500',
    color: COLORS.deepForest,
  },
  seasonalSection: {
    marginTop: 8,
  },
  seasonalText: {
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.charcoal,
    fontStyle: 'italic',
  },
  bottomSpacer: {
    height: 40,
  },
})