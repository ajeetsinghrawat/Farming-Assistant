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
  ActivityIndicator,
} from "react-native"
import * as ImagePicker from "expo-image-picker"
import { LinearGradient } from "expo-linear-gradient"
import { useAuth } from "../AuthContext"

const { width } = Dimensions.get("window")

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

// Transform API data to match the component's expected structure
const transformApiData = (apiData) => {
  // Get the first farm or create empty farm data
  const farmData = apiData.farms && apiData.farms.length > 0 ? apiData.farms[0] : null
  
  return {
    firebaseUid: apiData.farmer.firebaseUid,
    name: apiData.farmer.name,
    email: apiData.farmer.email,
    phone: apiData.farmer.phone,
    address: apiData.farmer.address,
    state: apiData.farmer.state,
    district: apiData.farmer.district,
    pincode: apiData.farmer.pincode,
    profilePic: null,
    farm: farmData ? {
      id: farmData.id,
      name: farmData.name || "My Farm",
      coordinates: farmData.coordinates,
      landSize: farmData.area,
      landUnit: farmData.landUnit || "acre",
      soilType: farmData.soilType,
      waterSource: farmData.waterSource || "Well & Rainwater",
      irrigationType: farmData.irrigationType,
      organicPractices: farmData.organicPractices ?? true,
      fertilizers: farmData.fertilizers || ["Vermicompost", "Neem Cake"],
      pesticides: farmData.pesticides || ["Neem Oil", "Garlic Extract"],
      primaryCrops: farmData.primaryCrops || (farmData.cropType ? [farmData.cropType] : []),
      secondaryCrops: farmData.secondaryCrops || [],
      seasonalPattern: farmData.seasonalPattern || "Kharif & Rabi",
      createdAt: farmData.createdAt,
      updatedAt: farmData.updatedAt
    } : null
  }
}

const ProfileField = ({ label, value, editable, onChange, placeholder, multiline = false, style, keyboardType = "default" }) => (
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
      keyboardType={keyboardType}
    />
  </View>
)

const FarmSection = ({ farm, isEditing, onEdit, onChange, onSave, onDelete }) => {
  const fadeAnim = useRef(new Animated.Value(0)).current

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 600,
      useNativeDriver: true,
    }).start()
  }, [])

  if (!farm) {
    return (
      <View style={styles.noFarmContainer}>
        <Text style={styles.noFarmText}>No farm information available</Text>
        <Text style={styles.noFarmSubtext}>Add your farm details to get personalized recommendations</Text>
      </View>
    )
  }

  return (
    <Animated.View style={[styles.farmCard, { opacity: fadeAnim }]}>
      <LinearGradient
        colors={[COLORS.white, COLORS.cloud]}
        style={styles.farmCardContent}
      >
        <View style={styles.farmHeader}>
          <View style={styles.farmBadge}>
            <Text style={styles.farmBadgeText}>{farm.name}</Text>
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
              onPress={isEditing ? onSave : onEdit}
            >
              <Text style={styles.actionIcon}>{isEditing ? "💾" : "✏️"}</Text>
            </TouchableOpacity>
            {isEditing && (
              <TouchableOpacity 
                style={[styles.actionButton, styles.deleteButton]}
                onPress={onDelete}
              >
                <Text style={styles.actionIcon}>🗑️</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        <View style={styles.farmDetails}>
          <View style={styles.detailRow}>
            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>Land Size</Text>
              {isEditing ? (
                <TextInput
                  style={styles.editInput}
                  value={farm.landSize?.toString() || ""}
                  onChangeText={(val) => onChange("landSize", val.replace(/[^0-9.]/g, ""))}
                  keyboardType="numeric"
                />
              ) : (
                <Text style={styles.detailValue}>{farm.landSize} {farm.landUnit}</Text>
              )}
            </View>
            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>Soil Type</Text>
              {isEditing ? (
                <TextInput
                  style={styles.editInput}
                  value={farm.soilType}
                  onChangeText={(val) => onChange("soilType", val)}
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
                  onChangeText={(val) => onChange("waterSource", val)}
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
                  onChangeText={(val) => onChange("irrigationType", val)}
                />
              ) : (
                <Text style={styles.detailValue}>{farm.irrigationType}</Text>
              )}
            </View>
          </View>

          <View style={styles.cropsSection}>
            <Text style={styles.sectionSubtitle}>Crops Cultivated</Text>
            <View style={styles.cropsContainer}>
              <View style={styles.cropType}>
                <Text style={styles.cropLabel}>Primary:</Text>
                {isEditing ? (
                  <TextInput
                    style={styles.editInput}
                    value={farm.primaryCrops.join(", ")}
                    onChangeText={(val) => onChange("primaryCrops", val.split(",").map(s => s.trim()))}
                    placeholder="Enter crops separated by commas"
                  />
                ) : (
                  <View style={styles.cropTags}>
                    {farm.primaryCrops.map((crop, i) => (
                      <View key={i} style={styles.cropTag}>
                        <Text style={styles.cropTagText}>{crop}</Text>
                      </View>
                    ))}
                    {farm.primaryCrops.length === 0 && (
                      <Text style={styles.placeholderText}>No crops added</Text>
                    )}
                  </View>
                )}
              </View>
              <View style={styles.cropType}>
                <Text style={styles.cropLabel}>Secondary:</Text>
                {isEditing ? (
                  <TextInput
                    style={styles.editInput}
                    value={farm.secondaryCrops.join(", ")}
                    onChangeText={(val) => onChange("secondaryCrops", val.split(",").map(s => s.trim()))}
                    placeholder="Enter crops separated by commas"
                  />
                ) : (
                  <View style={styles.cropTags}>
                    {farm.secondaryCrops.map((crop, i) => (
                      <View key={i} style={styles.cropTag}>
                        <Text style={styles.cropTagText}>{crop}</Text>
                      </View>
                    ))}
                    {farm.secondaryCrops.length === 0 && (
                      <Text style={styles.placeholderText}>No crops added</Text>
                    )}
                  </View>
                )}
              </View>
            </View>
          </View>

          <View style={styles.seasonalSection}>
            <Text style={styles.detailLabel}>Seasonal Pattern</Text>
            {isEditing ? (
              <TextInput
                style={styles.editInput}
                value={farm.seasonalPattern}
                onChangeText={(val) => onChange("seasonalPattern", val)}
                placeholder="Enter seasonal pattern"
              />
            ) : (
              <Text style={styles.seasonalText}>{farm.seasonalPattern || "Not specified"}</Text>
            )}
          </View>
        </View>
      </LinearGradient>
    </Animated.View>
  )
}

export default function ProfilePage() {
  const [farmer, setFarmer] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [editingProfile, setEditingProfile] = useState(false)
  const [editingFarm, setEditingFarm] = useState(false)
  const [saving, setSaving] = useState(false)
  const fadeAnim = useRef(new Animated.Value(0)).current
  const slideAnim = useRef(new Animated.Value(30)).current
  
  const { user, getFreshToken, logout } = useAuth()

  useEffect(() => {
    if (user) {
      fetchProfileData()
    } else {
      setLoading(false)
      setError("Please login to view your profile")
    }
  }, [user])

  const makeAuthenticatedRequest = async (url, options = {}) => {
    try {
      if (!user) {
        throw new Error("No authenticated user");
      }

      const token = await getFreshToken();
      
      const response = await fetch(url, {
        ...options,
        headers: {
          'Authorization': 'Bearer ' + token,
          'Content-Type': 'application/json',
          ...options.headers,
        },
      });

      return response;
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  };

  const fetchProfileData = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await makeAuthenticatedRequest('https://krishi-sakhi-umuz.onrender.com/api/profile');
      
      if (response.status === 404) {
        const responseText = await response.text();
        if (responseText.toLowerCase().includes('unauthorized') || 
            responseText.toLowerCase().includes('token') ||
            responseText.toLowerCase().includes('auth')) {
          throw new Error("Authentication failed. Your session may have expired.");
        }
        throw new Error("Profile endpoint not found or user profile doesn't exist.");
      }

      if (!response.ok) {
        throw new Error(`Failed to fetch profile: ${response.status} ${response.statusText}`);
      }

      const apiData = await response.json();
      const transformedData = transformApiData(apiData);
      setFarmer(transformedData);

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
      ]).start();

    } catch (err) {
      setError(err.message);
      if (!err.message.toLowerCase().includes('auth') && 
          !err.message.toLowerCase().includes('token') &&
          !err.message.toLowerCase().includes('session')) {
        Alert.alert("Error", err.message);
      }
    } finally {
      setLoading(false);
    }
  };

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

  const handleFarmChange = (field, value) => {
    setFarmer({ 
      ...farmer, 
      farm: { ...farmer.farm, [field]: value }
    })
  }

  const createNewFarm = () => {
    const newFarm = {
      id: `temp-${Date.now()}`,
      name: "My Farm",
      coordinates: { lat: 0, lng: 0 },
      landSize: 0,
      landUnit: "acre",
      soilType: "",
      waterSource: "Well & Rainwater",
      irrigationType: "",
      organicPractices: false,
      fertilizers: [],
      pesticides: [],
      primaryCrops: [],
      secondaryCrops: [],
      seasonalPattern: "",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
    setFarmer({ ...farmer, farm: newFarm })
    setEditingFarm(true)
  }

  const deleteFarm = () => {
    Alert.alert(
      "Delete Farm",
      "Are you sure you want to delete your farm data? This action cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => {
            setFarmer({ ...farmer, farm: null })
            setEditingFarm(false)
          },
        },
      ]
    )
  }

  // Save only farmer details
  const saveFarmerProfile = async () => {
    try {
      setSaving(true)

      const farmerData = {
        name: farmer.name,
        email: farmer.email,
        phone: farmer.phone,
        address: farmer.address,
        state: farmer.state,
        district: farmer.district,
        pincode: farmer.pincode,
      }

      const farmerResponse = await makeAuthenticatedRequest(
        'https://krishi-sakhi-umuz.onrender.com/api/profile/farmer',
        {
          method: 'PUT',
          body: JSON.stringify(farmerData),
        }
      )

      if (!farmerResponse.ok) {
        throw new Error(`Failed to update farmer details: ${farmerResponse.status}`)
      }

      await fetchProfileData()
      setEditingProfile(false)
      Alert.alert("Success", "Profile updated successfully!")

    } catch (err) {
      Alert.alert("Error", err.message)
    } finally {
      setSaving(false)
    }
  }

  // Save farm data only
  const saveFarmData = async () => {
    try {
      setSaving(true)
      
      if (!farmer.farm) {
        throw new Error("No farm data to save")
      }

      if (!farmer.farm.id || farmer.farm.id.toString().startsWith('temp-')) {
        throw new Error("Cannot update farm: missing or invalid farm ID");
      }

      const farmPayload = {
        name: farmer.farm.name,
        coordinates: farmer.farm.coordinates,
        area: farmer.farm.landSize,
        landUnit: farmer.farm.landUnit,
        soilType: farmer.farm.soilType,
        waterSource: farmer.farm.waterSource,
        irrigationType: farmer.farm.irrigationType,
        organicPractices: farmer.farm.organicPractices,
        fertilizers: farmer.farm.fertilizers,
        pesticides: farmer.farm.pesticides,
        primaryCrops: farmer.farm.primaryCrops,
        secondaryCrops: farmer.farm.secondaryCrops,
        seasonalPattern: farmer.farm.seasonalPattern,
      };

      const farmResponse = await makeAuthenticatedRequest(
        `https://krishi-sakhi-umuz.onrender.com/api/profile/farm/${farmer.farm.id}`,
        {
          method: 'PUT',
          body: JSON.stringify(farmPayload),
        }
      );

      if (!farmResponse.ok) {
        throw new Error(`Failed to update farm: ${farmResponse.status}`)
      }

      await fetchProfileData()
      setEditingFarm(false)
      Alert.alert("Success", "Farm updated successfully!")
    } catch (err) {
      Alert.alert("Error", err.message)
    } finally {
      setSaving(false)
    }
  }

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      Alert.alert("Logout Error", "Failed to logout. Please try again.");
    }
  };

  if (loading && !farmer) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.leafGreen} />
        <Text style={styles.loadingText}>Loading profile...</Text>
      </View>
    )
  }

  if (error && !farmer) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Error loading profile</Text>
        <Text style={styles.errorSubtext}>{error}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={fetchProfileData}>
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Text style={styles.logoutButtonText}>Logout</Text>
        </TouchableOpacity>
      </View>
    )
  }

  if (!farmer) {
    return null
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
                  {farmer.district}, {farmer.state}
                </Text>
                <Text style={styles.farmerExperience}>
                  {farmer.farm ? "1 farm registered" : "No farm registered"}
                </Text>
              </View>

              <TouchableOpacity 
                style={styles.editProfileButton}
                onPress={editingProfile ? saveFarmerProfile : () => setEditingProfile(true)}
                disabled={saving}
              >
                <LinearGradient
                  colors={[COLORS.goldHarvest, COLORS.coral]}
                  style={styles.editButtonGradient}
                >
                  {saving && editingProfile ? (
                    <ActivityIndicator size="small" color={COLORS.white} />
                  ) : (
                    <Text style={styles.editButtonText}>
                      {editingProfile ? "💾 Save" : "✏️ Edit"}
                    </Text>
                  )}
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

              <ProfileField
                label="Address"
                value={farmer.address}
                editable={editingProfile}
                onChange={(val) => setFarmer({ ...farmer, address: val })}
                placeholder="Enter your address"
                multiline={true}
              />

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

              <ProfileField
                label="Pincode"
                value={farmer.pincode}
                editable={editingProfile}
                onChange={(val) => setFarmer({ ...farmer, pincode: val })}
                placeholder="680553"
                keyboardType="numeric"
              />
            </View>
          </View>

          {/* Farm Section */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View>
                <Text style={styles.sectionTitle}>My Farm</Text>
                <Text style={styles.sectionSubtitle}>
                  {farmer.farm ? "Farm details" : "Add your farm information"}
                </Text>
              </View>
              {!farmer.farm ? (
                <TouchableOpacity style={styles.addFarmButton} onPress={createNewFarm}>
                  <LinearGradient
                    colors={[COLORS.leafGreen, COLORS.mintFresh]}
                    style={styles.addFarmGradient}
                  >
                    <Text style={styles.addFarmText}>+ Add Farm</Text>
                  </LinearGradient>
                </TouchableOpacity>
              ) : (
                <TouchableOpacity 
                  style={styles.addFarmButton} 
                  onPress={editingFarm ? saveFarmData : () => setEditingFarm(true)}
                  disabled={saving}
                >
                  <LinearGradient
                    colors={editingFarm ? [COLORS.goldHarvest, COLORS.coral] : [COLORS.leafGreen, COLORS.mintFresh]}
                    style={styles.addFarmGradient}
                  >
                    {saving && editingFarm ? (
                      <ActivityIndicator size="small" color={COLORS.white} />
                    ) : (
                      <Text style={styles.addFarmText}>
                        {editingFarm ? "💾 Save" : "✏️ Edit"}
                      </Text>
                    )}
                  </LinearGradient>
                </TouchableOpacity>
              )}
            </View>

            <FarmSection
              farm={farmer.farm}
              isEditing={editingFarm}
              onEdit={() => setEditingFarm(true)}
              onSave={saveFarmData}
              onDelete={deleteFarm}
              onChange={handleFarmChange}
            />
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.bgGradientStart,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: COLORS.slate,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.bgGradientStart,
    padding: 20,
  },
  errorText: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.coral,
    marginBottom: 8,
  },
  errorSubtext: {
    fontSize: 14,
    color: COLORS.slate,
    textAlign: 'center',
    marginBottom: 20,
  },
  retryButton: {
    backgroundColor: COLORS.leafGreen,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    marginBottom: 10,
  },
  retryButtonText: {
    color: COLORS.white,
    fontWeight: '600',
  },
  logoutButton: {
    backgroundColor: COLORS.coral,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  logoutButtonText: {
    color: COLORS.white,
    fontWeight: '600',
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
    minWidth: 80,
    alignItems: 'center',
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
  noFarmContainer: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 40,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 5,
  },
  noFarmText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.charcoal,
    marginBottom: 8,
  },
  noFarmSubtext: {
    fontSize: 14,
    color: COLORS.slate,
    textAlign: 'center',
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
  cropType: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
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
  placeholderText: {
    fontSize: 12,
    color: COLORS.slate,
    fontStyle: 'italic',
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