
import React, { useState, useRef } from "react"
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
} from "react-native"
import * as ImagePicker from "expo-image-picker"
import { LinearGradient } from "expo-linear-gradient"

const { width } = Dimensions.get("window")

const COLORS = {
  primary: "#fefae0",
  secondary: "#606c38",
  accent: "#dda15e",
  darkGreen: "#283618",
  warmBrown: "#bc6c25",
  lightAccent: "#f4a261",
  coral: "#e76f51",
  softWhite: "#fffef7",
  lightGray: "#f8f9fa",
  mediumGray: "#e9ecef",
  darkGray: "#6c757d",
}

// Dummy farmer data for now
const dummyFarmer = {
  name: "John Doe",
  email: "john@example.com",
  phone: "+91 9876543210",
  age: 35,
  language: "ml",
  experience: "10 years",
  district: "Modinagar",
  state: "Uttar Pradesh",
  village: "Rampur",
  pincode: "201204",
  profilePic: null,
  farms: [
    {
      farmerFirebaseUid: "uid1",
      coordinates: { lat: 28.67, lng: 77.57 },
      landSize: 5,
      landUnit: "acre",
      soilType: "Loamy",
      waterSource: "Well",
      irrigationType: "Drip",
      organicPractices: true,
      fertilizers: ["Nitrogen", "Phosphorus"],
      pesticides: ["Neem oil"],
      primaryCrops: ["Rice"],
      secondaryCrops: ["Wheat"],
      seasonalPattern: "Kharif",
    },
    {
      farmerFirebaseUid: "uid2",
      coordinates: { lat: 28.68, lng: 77.58 },
      landSize: 3,
      landUnit: "acre",
      soilType: "Clay",
      waterSource: "River",
      irrigationType: "Flood",
      organicPractices: false,
      fertilizers: ["Urea"],
      pesticides: [],
      primaryCrops: ["Corn"],
      secondaryCrops: ["Soybean"],
      seasonalPattern: "Rabi",
    },
  ],
}

const Field = ({ label, value, editable, onChange, keyboardType = "default", multiline = false, placeholder }) => (
  <View style={[styles.fieldContainer, multiline && { flex: 1 }]}>
    <Text style={styles.fieldLabel}>{label}</Text>
    <TextInput
      style={[
        styles.fieldInput,
        {
          backgroundColor: editable ? COLORS.softWhite : COLORS.lightGray,
          borderColor: editable ? COLORS.accent : COLORS.mediumGray,
          minHeight: multiline ? 80 : 44,
        },
      ]}
      editable={editable}
      value={value.toString()}
      onChangeText={onChange}
      keyboardType={keyboardType}
      multiline={multiline}
      placeholder={placeholder}
      placeholderTextColor={COLORS.darkGray}
    />
  </View>
)

const FarmCard = ({ farm, index, isEditing, onEdit, onDelete, onChange, fadeAnim }) => (
  <Animated.View
    style={[
      styles.farmCard,
      {
        opacity: fadeAnim,
        transform: [
          {
            scale: fadeAnim.interpolate({
              inputRange: [0, 1],
              outputRange: [0.9, 1],
            }),
          },
        ],
      },
    ]}
  >
    <LinearGradient colors={[COLORS.softWhite, COLORS.primary]} style={styles.farmCardGradient}>
      <View style={styles.farmCardHeader}>
        <View style={styles.farmNumberBadge}>
          <Text style={styles.farmNumberText}>Farm {index + 1}</Text>
        </View>
        <View style={styles.farmCardActions}>
          <TouchableOpacity style={[styles.actionButton, { backgroundColor: COLORS.lightAccent }]} onPress={onEdit}>
            <Text style={styles.actionIcon}>{isEditing ? "💾" : "✏️"}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.actionButton, { backgroundColor: COLORS.coral }]} onPress={onDelete}>
            <Text style={styles.actionIcon}>🗑️</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.farmFieldsContainer}>
        <View style={styles.farmRow}>
          <Field
            label="Land Size"
            value={`${farm.landSize} ${farm.landUnit}`}
            editable={isEditing}
            onChange={(val) => onChange(index, "landSize", val)}
            keyboardType="numeric"
            placeholder="e.g., 5 acres"
          />
        </View>

        <View style={styles.farmRow}>
          <Field
            label="Soil Type"
            value={farm.soilType}
            editable={isEditing}
            onChange={(val) => onChange(index, "soilType", val)}
            placeholder="e.g., Loamy"
          />
        </View>

        <View style={styles.farmRow}>
          <Field
            label="Water Source"
            value={farm.waterSource}
            editable={isEditing}
            onChange={(val) => onChange(index, "waterSource", val)}
            placeholder="e.g., Well, River"
          />
        </View>

        <View style={styles.farmRow}>
          <Field
            label="Irrigation"
            value={farm.irrigationType}
            editable={isEditing}
            onChange={(val) => onChange(index, "irrigationType", val)}
            placeholder="e.g., Drip, Flood"
          />
        </View>

        <View style={styles.organicContainer}>
          <Text style={styles.fieldLabel}>Organic Practices</Text>
          <View style={styles.organicIndicator}>
            <View
              style={[
                styles.organicBadge,
                { backgroundColor: farm.organicPractices ? COLORS.secondary : COLORS.darkGray },
              ]}
            >
              <Text style={styles.organicText}>{farm.organicPractices ? "🌱 Yes" : "❌ No"}</Text>
            </View>
          </View>
        </View>

        <View style={styles.farmRow}>
          <Field
            label="Primary Crops"
            value={farm.primaryCrops.join(", ")}
            editable={isEditing}
            onChange={(val) =>
              onChange(
                index,
                "primaryCrops",
                val.split(",").map((s) => s.trim()),
              )
            }
            multiline={true}
            placeholder="e.g., Rice, Wheat"
          />
        </View>

        <View style={styles.farmRow}>
          <Field
            label="Secondary Crops"
            value={farm.secondaryCrops.join(", ")}
            editable={isEditing}
            onChange={(val) =>
              onChange(
                index,
                "secondaryCrops",
                val.split(",").map((s) => s.trim()),
              )
            }
            multiline={true}
            placeholder="e.g., Corn, Soybean"
          />
        </View>

        <View style={styles.farmRow}>
          <Field
            label="Seasonal Pattern"
            value={farm.seasonalPattern}
            editable={isEditing}
            onChange={(val) => onChange(index, "seasonalPattern", val)}
            placeholder="e.g., Kharif, Rabi"
          />
        </View>
      </View>
    </LinearGradient>
  </Animated.View>
)

export default function ProfilePage() {
  const [farmer, setFarmer] = useState(dummyFarmer)
  const [editingProfile, setEditingProfile] = useState(false)
  const [editingFarmIndex, setEditingFarmIndex] = useState(null)
  const fadeAnim = useRef(new Animated.Value(0)).current
  const slideAnim = useRef(new Animated.Value(50)).current

  React.useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 600,
        useNativeDriver: true,
      }),
    ]).start()
  }, [])

  // Profile picture picker
  const pickProfilePic = async () => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync()
    if (permissionResult.granted === false) {
      alert("Permission to access gallery is required!")
      return
    }

    const pickerResult = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 1,
    })

    if (!pickerResult.cancelled) {
      setFarmer({ ...farmer, profilePic: pickerResult.uri })
    }
  }

  // Update farm fields dynamically
  const handleFarmChange = (index, field, value) => {
    const updatedFarms = [...farmer.farms]
    updatedFarms[index][field] = value
    setFarmer({ ...farmer, farms: updatedFarms })
  }

  // Add new farm
  const handleAddFarm = () => {
    const newFarm = {
      farmerFirebaseUid: `uid${Math.random()}`,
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
    setEditingFarmIndex(farmer.farms.length) // Open edit mode for new farm
  }

  // Delete farm
  const handleDeleteFarm = (index) => {
    Alert.alert("Delete Farm", "Are you sure you want to delete this farm?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => {
          const updatedFarms = farmer.farms.filter((_, i) => i !== index)
          setFarmer({ ...farmer, farms: updatedFarms })
        },
      },
    ])
  }

  return (
    <Animated.View
      style={[
        styles.container,
        {
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }],
        },
      ]}
    >
      <ScrollView contentContainerStyle={{ paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
        <LinearGradient
          colors={[COLORS.secondary, COLORS.darkGreen, COLORS.warmBrown]}
          style={styles.profileHeader}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <View style={styles.decorativePattern} />

          <TouchableOpacity onPress={pickProfilePic} style={styles.profilePicContainer}>
            <Image
              source={farmer.profilePic ? { uri: farmer.profilePic } : require("../assets/default-profile.jpg")}
              style={styles.profilePic}
            />
          </TouchableOpacity>

          <Text style={styles.farmerName}>{farmer.name}</Text>
          <Text style={styles.farmerSubtitle}>
            {farmer.district}, {farmer.state}
          </Text>

          <TouchableOpacity style={styles.editProfileBtn} onPress={() => setEditingProfile(!editingProfile)}>
            <LinearGradient colors={[COLORS.accent, COLORS.lightAccent]} style={styles.editProfileGradient}>
              <Text style={styles.editProfileText}>{editingProfile ? "💾 Save Profile" : "✏️ Edit Profile"}</Text>
            </LinearGradient>
          </TouchableOpacity>
        </LinearGradient>

        <View style={styles.personalInfoSection}>
          <Text style={styles.sectionTitle}>Personal Information</Text>

          <View style={styles.infoGrid}>
            <View style={styles.row}>
              <Field
                label="Email Address"
                value={farmer.email}
                editable={editingProfile}
                onChange={(val) => setFarmer({ ...farmer, email: val })}
                keyboardType="email-address"
                placeholder="your.email@example.com"
              />
              <Field
                label="Phone Number"
                value={farmer.phone}
                editable={editingProfile}
                onChange={(val) => setFarmer({ ...farmer, phone: val })}
                keyboardType="phone-pad"
                placeholder="+91 9876543210"
              />
            </View>

            <View style={styles.row}>
              <Field
                label="Age"
                value={farmer.age.toString()}
                editable={editingProfile}
                keyboardType="numeric"
                onChange={(val) => setFarmer({ ...farmer, age: val })}
                placeholder="35"
              />
              <Field
                label="Experience"
                value={farmer.experience}
                editable={editingProfile}
                onChange={(val) => setFarmer({ ...farmer, experience: val })}
                placeholder="10 years"
              />
            </View>

            <View style={styles.row}>
              <Field
                label="District"
                value={farmer.district}
                editable={editingProfile}
                onChange={(val) => setFarmer({ ...farmer, district: val })}
                placeholder="Modinagar"
              />
              <Field
                label="State"
                value={farmer.state}
                editable={editingProfile}
                onChange={(val) => setFarmer({ ...farmer, state: val })}
                placeholder="Uttar Pradesh"
              />
            </View>

            <View style={styles.row}>
              <Field
                label="Village"
                value={farmer.village}
                editable={editingProfile}
                onChange={(val) => setFarmer({ ...farmer, village: val })}
                placeholder="Rampur"
              />
              <Field
                label="Pincode"
                value={farmer.pincode}
                editable={editingProfile}
                keyboardType="numeric"
                onChange={(val) => setFarmer({ ...farmer, pincode: val })}
                placeholder="201204"
              />
            </View>
          </View>
        </View>

        <View style={styles.farmsSection}>
          <View style={styles.farmsHeader}>
            <View>
              <Text style={styles.sectionTitle}>My Farms</Text>
              <Text style={styles.farmsSubtitle}>
                {farmer.farms.length} farm{farmer.farms.length !== 1 ? "s" : ""} registered
              </Text>
            </View>
            <TouchableOpacity onPress={handleAddFarm} style={styles.addFarmButton}>
              <LinearGradient colors={[COLORS.accent, COLORS.lightAccent]} style={styles.addFarmGradient}>
                <Text style={styles.addFarmText}>+ Add Farm</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>

          <View style={styles.farmsGrid}>
            {farmer.farms.map((farm, index) => (
              <FarmCard
                key={farm.farmerFirebaseUid}
                farm={farm}
                index={index}
                isEditing={editingFarmIndex === index}
                onEdit={() => setEditingFarmIndex(editingFarmIndex === index ? null : index)}
                onDelete={() => handleDeleteFarm(index)}
                onChange={handleFarmChange}
                fadeAnim={fadeAnim}
              />
            ))}
          </View>
        </View>
      </ScrollView>
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.primary,
  },
  profileHeader: {
    alignItems: "center",
    paddingVertical: 40,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    position: "relative",
    overflow: "hidden",
  },
  profilePicContainer: {
    position: "relative",
    marginBottom: 16,
  },
  profilePic: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 4,
    borderColor: COLORS.accent,
  },

  farmerName: {
    color: "#fff",
    fontSize: 26,
    fontWeight: "bold",
    marginBottom: 4,
    textAlign: "center",
  },
  farmerSubtitle: {
    color: "rgba(255, 255, 255, 0.8)",
    fontSize: 16,
    marginBottom: 20,
    textAlign: "center",
  },
  editProfileBtn: {
    borderRadius: 25,
    overflow: "hidden",
  },
  editProfileGradient: {
    paddingVertical: 12,
    paddingHorizontal: 24,
  },
  editProfileText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
  },
  personalInfoSection: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: COLORS.darkGreen,
    marginBottom: 8,
  },
  infoGrid: {
    marginTop: 16,
  },
  fieldContainer: {
    flex: 0.48,
    marginBottom: 16,
  },
  fieldLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: COLORS.secondary,
    marginBottom: 6,
  },
  fieldInput: {
    fontSize: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 2,
    color: COLORS.darkGreen,
    fontWeight: "500",
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  farmsSection: {
    paddingHorizontal: 20,
  },
  farmsHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  farmsSubtitle: {
    fontSize: 14,
    color: COLORS.darkGray,
    marginTop: 2,
  },
  addFarmButton: {
    borderRadius: 20,
    overflow: "hidden",
  },
  addFarmGradient: {
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  addFarmText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 14,
  },
  farmsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  farmCard: {
    width: (width - 50) / 2,
    marginBottom: 20,
    borderRadius: 20,
    overflow: "hidden",
    elevation: 4,
    shadowColor: COLORS.darkGreen,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
  },
  farmCardGradient: {
    padding: 16,
  },
  farmCardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  farmNumberBadge: {
    backgroundColor: COLORS.secondary,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
  },
  farmNumberText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "bold",
  },
  farmCardActions: {
    flexDirection: "row",
    gap: 8,
  },
  actionButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
  },
  actionIcon: {
    fontSize: 14,
  },
  farmFieldsContainer: {
    gap: 12,
  },
  farmRow: {
    marginBottom: 8,
  },
  organicContainer: {
    marginBottom: 12,
  },
  organicIndicator: {
    marginTop: 6,
  },
  organicBadge: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    alignSelf: "flex-start",
  },
  organicText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "bold",
  },
})
