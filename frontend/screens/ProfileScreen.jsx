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
  Modal,
  FlatList,
} from "react-native"
import * as ImagePicker from "expo-image-picker"
import { LinearGradient } from "expo-linear-gradient"
import { useAuth } from "../AuthContext"
import { soilTypes, waterSources, irrigationTypes, crops, fertilizers, pesticides } from "../soilTypes"
import { useNavigation } from '@react-navigation/native'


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

// Transform API data to handle multiple farms
const transformApiData = (apiData) => {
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
    farms: apiData.farms ? apiData.farms.map(farmData => ({
      id: farmData.id,
      name: farmData.name || "My Farm",
      coordinates: farmData.coordinates || { lat: 0, lng: 0 },
      landSize: farmData.landSize || farmData.area || 0, // Handle both field names from backend
      landUnit: farmData.landUnit || "acre",
      soilType: farmData.soilType || "",
      waterSource: farmData.waterSource || "",
      irrigationType: farmData.irrigationType || "",
      organicPractices: farmData.organicPractices ?? false,
      fertilizers: farmData.fertilizers || [],
      pesticides: farmData.pesticides || [],
      primaryCrops: farmData.primaryCrops || (farmData.cropType ? [farmData.cropType] : []),
      secondaryCrops: farmData.secondaryCrops || [],
      seasonalPattern: farmData.seasonalPattern || "Kharif & Rabi",
      createdAt: farmData.createdAt,
      updatedAt: farmData.updatedAt,
    })) : []
  }
}

// ProfileField component unchanged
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

// Selection Modal Component
const SelectionModal = ({ visible, title, items, selectedItems, onClose, onSelect, singleSelect }) => (
  <Modal visible={visible} animationType="slide" transparent>
    <View style={styles.modalOverlay}>
      <View style={styles.modalContent}>
        <Text style={styles.modalTitle}>{title}</Text>
        
        <FlatList
          data={items}
          keyExtractor={(item, index) => typeof item === 'string' ? item : item.value || index.toString()}
          renderItem={({ item }) => {
            const itemValue = typeof item === 'string' ? item : item.value;
            const itemName = typeof item === 'string' ? item : item.name;
            const isSelected = selectedItems.includes(itemValue);
            
            return (
              <TouchableOpacity
                style={[
                  styles.selectionItem,
                  isSelected && styles.selectionItemSelected
                ]}
                onPress={() => onSelect(itemValue)}
              >
                <Text style={styles.selectionItemText}>{itemName}</Text>
                {isSelected && (
                  <Text style={styles.selectedIcon}>✓</Text>
                )}
              </TouchableOpacity>
            );
          }}
        />
        
        {!singleSelect && (
          <Text style={styles.selectionHint}>You can select multiple items</Text>
        )}
        
        <TouchableOpacity style={styles.modalCloseButton} onPress={onClose}>
          <Text style={styles.modalCloseText}>Done</Text>
        </TouchableOpacity>
      </View>
    </View>
  </Modal>
)

// Enhanced FarmCard component with dropdowns
const FarmCard = ({ farm, index, isEditing, onChange, onEdit, onSave, onCancel, onDelete, saving }) => {
  const fadeAnim = useRef(new Animated.Value(0)).current
  const [showSoilModal, setShowSoilModal] = useState(false)
  const [showWaterSourceModal, setShowWaterSourceModal] = useState(false)
  const [showIrrigationModal, setShowIrrigationModal] = useState(false)
  const [showCropsModal, setShowCropsModal] = useState(false)
  const [cropsModalType, setCropsModalType] = useState("primary")

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 600,
      useNativeDriver: true,
    }).start()
  }, [])

  const handleMultiSelect = (field, item) => {
    const currentArray = farm[field] || []
    const isSelected = currentArray.includes(item)
    
    if (isSelected) {
      onChange(field, currentArray.filter(i => i !== item))
    } else {
      onChange(field, [...currentArray, item])
    }
  }

  return (
    <Animated.View style={[styles.farmCard, { opacity: fadeAnim, marginBottom: 16 }]}>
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
          
          {/* Farm Action Buttons */}
          <View style={styles.farmButtonsContainer}>
            <TouchableOpacity 
              style={styles.farmActionButton} 
              onPress={isEditing ? onSave : onEdit}
              disabled={saving}
            >
              <LinearGradient
                colors={isEditing ? [COLORS.goldHarvest, COLORS.coral] : [COLORS.leafGreen, COLORS.mintFresh]}
                style={styles.farmActionGradient}
              >
                {saving && isEditing ? (
                  <ActivityIndicator size="small" color={COLORS.white} />
                ) : (
                  <Text style={styles.farmActionText}>
                    {isEditing ? "💾" : "✏️"}
                  </Text>
                )}
              </LinearGradient>
            </TouchableOpacity>
            
            {isEditing ? (
              <TouchableOpacity 
                style={styles.farmActionButton} 
                onPress={onCancel}
              >
                <LinearGradient
                  colors={[COLORS.slate, COLORS.charcoal]}
                  style={styles.farmActionGradient}
                >
                  <Text style={styles.farmActionText}>❌</Text>
                </LinearGradient>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity 
                style={styles.farmActionButton} 
                onPress={onDelete}
                disabled={saving}
              >
                <LinearGradient
                  colors={[COLORS.coral, '#FF6B6B']}
                  style={styles.farmActionGradient}
                >
                  <Text style={styles.farmActionText}>🗑️</Text>
                </LinearGradient>
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Farm Details */}
        <View style={styles.farmDetails}>
          <View style={styles.detailRow}>
            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>Farm Name</Text>
              {isEditing ? (
                <TextInput
                  style={styles.editInput}
                  value={farm.name || ""}
                  onChangeText={(val) => onChange("name", val)}
                  placeholder="Farm name"
                />
              ) : (
                <Text style={styles.detailValue}>{farm.name || "Unnamed Farm"}</Text>
              )}
            </View>
            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>Land Size *</Text>
              {isEditing ? (
                <View style={styles.landSizeContainer}>
                  <TextInput
                    style={[styles.editInput, styles.landSizeInput]}
                    value={farm.landSize?.toString() || ""}
                    onChangeText={(val) => {
                      // Only allow numbers and decimal point, exactly like RegisterScreen
                      const cleanValue = val.replace(/[^0-9.]/g, '');
                      onChange("landSize", cleanValue);
                    }}
                    keyboardType="decimal-pad"
                    placeholder="e.g., 2.5"
                  />
                  <TouchableOpacity
                    style={styles.unitSelector}
                    onPress={() => onChange("landUnit", farm.landUnit === "acre" ? "hectare" : "acre")}
                  >
                    <Text style={styles.unitText}>{farm.landUnit || "acre"}</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <Text style={styles.detailValue}>
                  {farm.landSize || "0"} {farm.landUnit || "acre"}
                </Text>
              )}
            </View>
          </View>

          {/* Soil Type */}
          <View style={styles.detailRow}>
            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>Soil Type</Text>
              {isEditing ? (
                <TouchableOpacity
                  style={styles.dropdown}
                  onPress={() => setShowSoilModal(true)}
                >
                  <Text style={farm.soilType ? styles.dropdownText : styles.placeholderText}>
                    {farm.soilType ? soilTypes.find(s => s.value === farm.soilType)?.name || farm.soilType : "Select soil type"}
                  </Text>
                  <Text style={styles.dropdownIcon}>▼</Text>
                </TouchableOpacity>
              ) : (
                <Text style={styles.detailValue}>{farm.soilType || "Not set"}</Text>
              )}
            </View>
            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>Water Source</Text>
              {isEditing ? (
                <TouchableOpacity
                  style={styles.dropdown}
                  onPress={() => setShowWaterSourceModal(true)}
                >
                  <Text style={farm.waterSource ? styles.dropdownText : styles.placeholderText}>
                    {farm.waterSource || "Select water source"}
                  </Text>
                  <Text style={styles.dropdownIcon}>▼</Text>
                </TouchableOpacity>
              ) : (
                <Text style={styles.detailValue}>{farm.waterSource || "Not set"}</Text>
              )}
            </View>
          </View>

          {/* Irrigation and Seasonal Pattern */}
          <View style={styles.detailRow}>
            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>Irrigation</Text>
              {isEditing ? (
                <TouchableOpacity
                  style={styles.dropdown}
                  onPress={() => setShowIrrigationModal(true)}
                >
                  <Text style={farm.irrigationType ? styles.dropdownText : styles.placeholderText}>
                    {farm.irrigationType || "Select irrigation type"}
                  </Text>
                  <Text style={styles.dropdownIcon}>▼</Text>
                </TouchableOpacity>
              ) : (
                <Text style={styles.detailValue}>{farm.irrigationType || "Not set"}</Text>
              )}
            </View>
            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>Seasonal Pattern</Text>
              {isEditing ? (
                <TextInput
                  style={styles.editInput}
                  value={farm.seasonalPattern || ""}
                  onChangeText={(val) => onChange("seasonalPattern", val)}
                  placeholder="e.g., Kharif & Rabi"
                />
              ) : (
                <Text style={styles.detailValue}>{farm.seasonalPattern || "Not set"}</Text>
              )}
            </View>
          </View>

          {/* Organic Practices Checkbox */}
          {isEditing && (
            <View style={styles.checkboxContainer}>
              <TouchableOpacity
                style={styles.checkbox}
                onPress={() => onChange("organicPractices", !farm.organicPractices)}
              >
                <View style={[styles.checkboxBox, farm.organicPractices && styles.checkboxChecked]}>
                  {farm.organicPractices && <Text style={styles.checkboxTick}>✓</Text>}
                </View>
                <Text style={styles.checkboxLabel}>Follow organic farming practices</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Crops Section */}
          <View style={styles.cropsSection}>
            <Text style={styles.sectionSubtitle}>Crops Cultivated</Text>
            <View style={styles.cropsContainer}>
              <View style={styles.cropType}>
                <Text style={styles.cropLabel}>Primary:</Text>
                {isEditing ? (
                  <TouchableOpacity
                    style={styles.dropdown}
                    onPress={() => {
                      setCropsModalType("primaryCrops")
                      setShowCropsModal(true)
                    }}
                  >
                    <Text style={(farm.primaryCrops?.length > 0) ? styles.dropdownText : styles.placeholderText}>
                      {(farm.primaryCrops?.length > 0) ? `${farm.primaryCrops.length} selected` : "Select primary crops"}
                    </Text>
                    <Text style={styles.dropdownIcon}>▼</Text>
                  </TouchableOpacity>
                ) : (
                  <View style={styles.cropTags}>
                    {farm.primaryCrops && farm.primaryCrops.length > 0 ? (
                      farm.primaryCrops.map((crop, i) => (
                        <View key={i} style={styles.cropTag}>
                          <Text style={styles.cropTagText}>{crop}</Text>
                        </View>
                      ))
                    ) : (
                      <Text style={styles.placeholderText}>No primary crops</Text>
                    )}
                  </View>
                )}
              </View>
              <View style={styles.cropType}>
                <Text style={styles.cropLabel}>Secondary:</Text>
                {isEditing ? (
                  <TouchableOpacity
                    style={styles.dropdown}
                    onPress={() => {
                      setCropsModalType("secondaryCrops")
                      setShowCropsModal(true)
                    }}
                  >
                    <Text style={(farm.secondaryCrops?.length > 0) ? styles.dropdownText : styles.placeholderText}>
                      {(farm.secondaryCrops?.length > 0) ? `${farm.secondaryCrops.length} selected` : "Select secondary crops"}
                    </Text>
                    <Text style={styles.dropdownIcon}>▼</Text>
                  </TouchableOpacity>
                ) : (
                  <View style={styles.cropTags}>
                    {farm.secondaryCrops && farm.secondaryCrops.length > 0 ? (
                      farm.secondaryCrops.map((crop, i) => (
                        <View key={i} style={styles.cropTag}>
                          <Text style={styles.cropTagText}>{crop}</Text>
                        </View>
                      ))
                    ) : (
                      <Text style={styles.placeholderText}>No secondary crops</Text>
                    )}
                  </View>
                )}
              </View>
            </View>
          </View>
        </View>

        {/* Modals for this specific farm card */}
        <SelectionModal
          visible={showSoilModal}
          title="Select Soil Type"
          items={soilTypes}
          selectedItems={[farm.soilType]}
          onClose={() => setShowSoilModal(false)}
          onSelect={(item) => {
            onChange("soilType", item)
            setShowSoilModal(false)
          }}
          singleSelect={true}
        />

        <SelectionModal
          visible={showWaterSourceModal}
          title="Select Water Source"
          items={waterSources}
          selectedItems={[farm.waterSource]}
          onClose={() => setShowWaterSourceModal(false)}
          onSelect={(item) => {
            onChange("waterSource", item)
            setShowWaterSourceModal(false)
          }}
          singleSelect={true}
        />

        <SelectionModal
          visible={showIrrigationModal}
          title="Select Irrigation Type"
          items={irrigationTypes}
          selectedItems={[farm.irrigationType]}
          onClose={() => setShowIrrigationModal(false)}
          onSelect={(item) => {
            onChange("irrigationType", item)
            setShowIrrigationModal(false)
          }}
          singleSelect={true}
        />

        <SelectionModal
          visible={showCropsModal}
          title={`Select ${cropsModalType === 'primaryCrops' ? 'Primary' : 'Secondary'} Crops`}
          items={crops}
          selectedItems={farm[cropsModalType] || []}
          onClose={() => setShowCropsModal(false)}
          onSelect={(item) => handleMultiSelect(cropsModalType, item)}
          singleSelect={false}
        />
      </LinearGradient>
    </Animated.View>
  )
}

export default function ProfilePage() {
  const { user, login, logout, phoneNumber } = useAuth()
  const navigation = useNavigation() 

  const [farmer, setFarmer] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [editingProfile, setEditingProfile] = useState(false)
  const [editingFarms, setEditingFarms] = useState({}) // Object to track which farms are being edited
  const [saving, setSaving] = useState(false)

  const fadeAnim = useRef(new Animated.Value(0)).current
  const slideAnim = useRef(new Animated.Value(30)).current

  // Fetch profile data from your backend
  const makeAuthenticatedRequest = async (url, options = {}) => {
    if (!user) throw new Error("No authenticated user")

    const token = await user.getIdToken(true) // Firebase token
    const response = await fetch(url, {
      ...options,
      headers: {
        'Authorization': 'Bearer ' + token,
        'Content-Type': 'application/json',
        ...options.headers,
      },
    })
    return response
  }

const fetchProfileData = async () => {
  try {
    setLoading(true)
    setError(null)

    if (!user) throw new Error("Please login to view your profile")

    const response = await makeAuthenticatedRequest('https://krishi-sakhi-umuz.onrender.com/api/profile')

    if (!response.ok) {
      const text = await response.text()
      throw new Error(text || "Failed to fetch profile")
    }

    const apiData = await response.json()
    const transformedData = transformApiData(apiData)
    
    // If we already have farms in state, try to preserve the order
    if (farmer?.farms?.length > 0) {
      const existingFarmIds = farmer.farms.map(f => f.id);
      const newFarms = transformedData.farms;
      
      // Separate existing farms and new farms
      const orderedFarms = [];
      const newlyAddedFarms = [];
      
      // First, add existing farms in their current order
      existingFarmIds.forEach(existingId => {
        const farmFromApi = newFarms.find(f => f.id === existingId);
        if (farmFromApi) {
          orderedFarms.push(farmFromApi);
        }
      });
      
      // Then add any completely new farms from the API
      newFarms.forEach(apiFarm => {
        if (!existingFarmIds.includes(apiFarm.id)) {
          newlyAddedFarms.push(apiFarm);
        }
      });
      
      // Combine: existing farms in order + new farms at the end
      transformedData.farms = [...orderedFarms, ...newlyAddedFarms];
    }
    
    setFarmer(transformedData);

    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 800, useNativeDriver: true }),
    ]).start()

  } catch (err) {
    setError(err.message)
  } finally {
    setLoading(false)
  }
}

  useEffect(() => {
    if (user) fetchProfileData()
    else setLoading(false)
  }, [user])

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

  const handleFarmChange = (farmId, field, value) => {
    setFarmer(prevFarmer => ({
      ...prevFarmer,
      farms: prevFarmer.farms.map(farm => 
        farm.id === farmId 
          ? { ...farm, [field]: value }
          : farm
      )
    }))
  }

  const createNewFarm = () => {
    const newFarm = {
      id: `temp-${Date.now()}`,
      name: "New Farm",
      coordinates: { lat: 0, lng: 0 },
      landSize: "",
      landUnit: "acre",
      soilType: "",
      waterSource: "",
      irrigationType: "",
      organicPractices: false,
      fertilizers: [],
      pesticides: [],
      primaryCrops: [],
      secondaryCrops: [],
      seasonalPattern: "Kharif & Rabi",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
    
    setFarmer(prevFarmer => ({
      ...prevFarmer,
      farms: [...(prevFarmer.farms || []), newFarm]
    }))
    
    // Set this new farm to editing mode
    setEditingFarms(prev => ({ ...prev, [newFarm.id]: true }))
  }

  const saveFarmerProfile = async () => {
  try {
    setSaving(true)

    const farmerData = {
      name: farmer.name || "",
      email: farmer.email || "",
      phone: farmer.phone || "",
      address: farmer.address || "",
      state: farmer.state || "",
      district: farmer.district || "",
      pincode: farmer.pincode || "",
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

    // DON'T call fetchProfileData() - just update editing state
    // await fetchProfileData() // REMOVE THIS LINE
    setEditingProfile(false)
    Alert.alert("Success", "Profile updated successfully!")

  } catch (err) {
    Alert.alert("Error", err.message)
  } finally {
    setSaving(false)
  }
}

// Update the saveFarmData function to maintain order after saving
const saveFarmData = async (farmId) => {
  try {
    setSaving(true)
    
    const farmToSave = farmer.farms.find(farm => farm.id === farmId)
    if (!farmToSave) {
      throw new Error("Farm not found")
    }

    // Parse and validate landSize
    const landSizeValue = farmToSave.landSize?.toString().trim();
    if (!landSizeValue || isNaN(parseFloat(landSizeValue)) || parseFloat(landSizeValue) <= 0) {
      throw new Error("Please enter a valid land size greater than 0")
    }

    // Validate required fields
    if (!farmToSave.soilType) {
      throw new Error("Please select a soil type")
    }
    if (!farmToSave.waterSource) {
      throw new Error("Please select a water source")
    }
    if (!farmToSave.irrigationType) {
      throw new Error("Please select an irrigation type")
    }
    if (!farmToSave.primaryCrops || farmToSave.primaryCrops.length === 0) {
      throw new Error("Please select at least one primary crop")
    }

    // Create payload matching farmModel.js exactly
    const farmPayload = {
      name: farmToSave.name?.trim() || "My Farm",
      coordinates: farmToSave.coordinates || { lat: 0, lng: 0 },
      landSize: parseFloat(landSizeValue), // Use 'landSize' not 'area' to match farmModel.js
      landUnit: farmToSave.landUnit || "acre",
      soilType: farmToSave.soilType,
      waterSource: farmToSave.waterSource,  
      irrigationType: farmToSave.irrigationType,
      organicPractices: Boolean(farmToSave.organicPractices),
      fertilizers: Array.isArray(farmToSave.fertilizers) ? farmToSave.fertilizers : [],
      pesticides: Array.isArray(farmToSave.pesticides) ? farmToSave.pesticides : [],
      primaryCrops: Array.isArray(farmToSave.primaryCrops) ? farmToSave.primaryCrops : [],
      secondaryCrops: Array.isArray(farmToSave.secondaryCrops) ? farmToSave.secondaryCrops : [],
      seasonalPattern: farmToSave.seasonalPattern || "Kharif & Rabi",
    };

    console.log('Farm payload:', farmPayload); // Debug log

    let farmResponse;
    let successMessage;

    // Check if this is a new farm (temp ID) or existing farm
    if (farmId.toString().startsWith('temp-')) {
      // Create new farm using POST /api/register/farm
      farmResponse = await makeAuthenticatedRequest(
        'https://krishi-sakhi-umuz.onrender.com/api/register/farm',
        {
          method: 'POST',
          body: JSON.stringify(farmPayload),
        }
      );
      successMessage = "New farm created successfully!";
    } else {
      // Update existing farm using PUT /api/profile/farm
      farmResponse = await makeAuthenticatedRequest(
        'https://krishi-sakhi-umuz.onrender.com/api/profile/farm',
        {
          method: 'PUT',
          body: JSON.stringify(farmPayload),
        }
      );
      successMessage = "Farm updated successfully!";
    }

    if (!farmResponse.ok) {
      const errorText = await farmResponse.text();
      console.error('Farm response error:', errorText);
      throw new Error(`Failed to save farm: ${farmResponse.status} - ${errorText}`)
    }

    // Get the response data to get the new farm ID if it was created
    const responseData = await farmResponse.json();
    
    // For new farms, update the local state with the real ID from server
    if (farmId.toString().startsWith('temp-')) {
      const newFarmId = responseData.farmId || responseData.id;
      if (newFarmId) {
        // Update the farm in local state with the new ID but keep it in the same position
        setFarmer(prevFarmer => ({
          ...prevFarmer,
          farms: prevFarmer.farms.map(farm => 
            farm.id === farmId 
              ? { ...farm, id: newFarmId }
              : farm
          )
        }));
        
        // Update editing state with new ID
        setEditingFarms(prev => {
          const newState = { ...prev };
          delete newState[farmId]; // Remove old temp ID
          newState[newFarmId] = false; // Add new ID as not editing
          return newState;
        });
      }
    } else {
      // For existing farms, just exit editing mode
      setEditingFarms(prev => ({ ...prev, [farmId]: false }));
    }

    Alert.alert("Success", successMessage);

  } catch (err) {
    console.error('Farm save error:', err);
    Alert.alert("Error", err.message)
  } finally {
    setSaving(false)
  }
}

  const cancelFarmEditing = async (farmId) => {
    // If it's a new farm (temp ID), remove it completely
    if (farmId.toString().startsWith('temp-')) {
      setFarmer(prevFarmer => ({
        ...prevFarmer,
        farms: prevFarmer.farms.filter(farm => farm.id !== farmId)
      }))
    } else {
      // If it's an existing farm, refresh data to cancel changes
      await fetchProfileData()
    }
    setEditingFarms(prev => ({ ...prev, [farmId]: false }))
  }

  const deleteFarm = (farmId) => {
    const farm = farmer.farms.find(f => f.id === farmId)
    Alert.alert(
      "Delete Farm",
      `Are you sure you want to delete "${farm.name || 'this farm'}"? This action cannot be undone.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              setSaving(true)

              // If farm has a valid ID, delete from backend
              if (!farmId.toString().startsWith('temp-')) {
                const response = await makeAuthenticatedRequest(
                  'https://krishi-sakhi-umuz.onrender.com/api/profile/farm',
                  { method: 'DELETE' }
                )

                if (!response.ok) {
                  throw new Error('Failed to delete farm from server')
                }
              }

              // Remove from local state
              setFarmer(prevFarmer => ({
                ...prevFarmer,
                farms: prevFarmer.farms.filter(farm => farm.id !== farmId)
              }))
              
              setEditingFarms(prev => ({ ...prev, [farmId]: false }))
              Alert.alert("Success", "Farm deleted successfully!")

            } catch (error) {
              Alert.alert("Error", `Failed to delete farm: ${error.message}`)
            } finally {
              setSaving(false)
            }
          },
        },
      ]
    )
  }

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      Alert.alert("Logout Error", "Failed to logout. Please try again.");
    }
  };

  const handleGoBack = () => {
    navigation.goBack() // This will go back to Settings
  }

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
            {/* Add Back Button */}
            <TouchableOpacity style={styles.backButton} onPress={handleGoBack}>
              <View style={styles.backButtonContainer}>
                <Text style={styles.backButtonIcon}>←</Text>
                <Text style={styles.backButtonText}>Settings</Text>
              </View>
            </TouchableOpacity>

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
                  {farmer.farms?.length > 0 
                    ? `${farmer.farms.length} farm${farmer.farms.length > 1 ? 's' : ''} registered` 
                    : "No farms registered"}
                </Text>
              </View>
                
              {/* Updated button container with Edit/Save and Cancel buttons */}
              <View style={styles.profileButtonsContainer}>
                <TouchableOpacity 
                  style={styles.profileActionButton}
                  onPress={editingProfile ? saveFarmerProfile : () => setEditingProfile(true)}
                  disabled={saving}
                >
                  <LinearGradient
                    colors={editingProfile ? [COLORS.goldHarvest, COLORS.coral] : [COLORS.skyBlue, COLORS.lavender]}
                    style={styles.profileActionGradient}
                  >
                    {saving && editingProfile ? (
                      <ActivityIndicator size="small" color={COLORS.white} />
                    ) : (
                      <Text style={styles.profileActionText}>
                        {editingProfile ? "💾 Save" : "✏️ Edit"}
                      </Text>
                    )}
                  </LinearGradient>
                </TouchableOpacity>
                  
{/* // Fix the cancel button in profile header */}
{editingProfile && (
  <TouchableOpacity 
    style={styles.profileActionButton} 
    onPress={() => {
      setEditingProfile(false);
      // DON'T refresh all data - just reset the farmer state to original
      // fetchProfileData(); // REMOVE THIS LINE
      // Instead, you could store original values and restore them if needed
    }}
  >
    <LinearGradient
      colors={[COLORS.slate, COLORS.charcoal]}
      style={styles.profileActionGradient}
    >
      <Text style={styles.profileActionText}>❌ Cancel</Text>
    </LinearGradient>
  </TouchableOpacity>
)}
              </View>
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

          {/* Updated Farm Section with Multiple Farms Support */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View>
                <Text style={styles.sectionTitle}>My Farms</Text>
                <Text style={styles.sectionSubtitle}>
                  {farmer?.farms?.length > 0 
                    ? `${farmer.farms.length} farm${farmer.farms.length > 1 ? 's' : ''} registered` 
                    : "Add your farm information"}
                </Text>
              </View>
              
              {/* Always show Add Farm button */}
              <TouchableOpacity style={styles.addFarmButton} onPress={createNewFarm}>
                <LinearGradient
                  colors={[COLORS.leafGreen, COLORS.mintFresh]}
                  style={styles.addFarmGradient}
                >
                  <Text style={styles.addFarmText}>+ Add Farm</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>

            {/* Render all farms */}
            {farmer?.farms?.length === 0 ? (
              <View style={styles.noFarmContainer}>
                <Text style={styles.noFarmText}>No farms registered</Text>
                <Text style={styles.noFarmSubtext}>
                  Add your farm details to get personalized recommendations and insights.
                </Text>
              </View>
            ) : (
              farmer?.farms?.map((farm, index) => (
                <FarmCard
                  key={farm.id}
                  farm={farm}
                  index={index}
                  isEditing={editingFarms[farm.id] || false}
                  onChange={(field, value) => handleFarmChange(farm.id, field, value)}
                  onEdit={() => setEditingFarms(prev => ({ ...prev, [farm.id]: true }))}
                  onSave={() => saveFarmData(farm.id)}
                  onCancel={() => cancelFarmEditing(farm.id)}
                  onDelete={() => deleteFarm(farm.id)}
                  saving={saving}
                />
              ))
            )}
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
    minHeight: 100,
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
    marginRight: 10,
    minWidth: 0,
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
  profileButtonsContainer: {
    flexDirection: 'column',
    gap: 6,
    alignItems: 'flex-end',
    minWidth: 70,
  },
  profileActionButton: {
    borderRadius: 12,
    overflow: 'hidden',
    width: 70,
  },
  profileActionGradient: {
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileActionText: {
    color: COLORS.white,
    fontWeight: '600',
    fontSize: 10,
    textAlign: 'center',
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
  farmButtonsContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  farmActionButton: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  farmActionGradient: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 12,
    minWidth: 40,
    alignItems: 'center',
  },
  farmActionText: {
    color: COLORS.white,
    fontWeight: '600',
    fontSize: 12,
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
  dropdown: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: COLORS.skyBlue,
    borderRadius: 8,
    padding: 8,
    backgroundColor: COLORS.white,
    minHeight: 36,
  },
  dropdownText: {
    fontSize: 14,
    color: COLORS.charcoal,
    flex: 1,
  },
  placeholderText: {
    fontSize: 14,
    color: COLORS.slate,
    flex: 1,
  },
  dropdownIcon: {
    fontSize: 12,
    color: COLORS.slate,
  },
  landSizeContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  landSizeInput: {
    flex: 2,
  },
  unitSelector: {
    flex: 1,
    borderWidth: 1,
    borderColor: COLORS.skyBlue,
    borderRadius: 8,
    padding: 8,
    backgroundColor: COLORS.cloud,
    justifyContent: 'center',
    alignItems: 'center',
  },
  unitText: {
    fontSize: 12,
    color: COLORS.charcoal,
    fontWeight: '600',
  },
  checkboxContainer: {
    marginBottom: 8,
  },
  checkbox: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkboxBox: {
    width: 20,
    height: 20,
    borderWidth: 2,
    borderColor: COLORS.slate,
    borderRadius: 4,
    marginRight: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxChecked: {
    backgroundColor: COLORS.leafGreen,
    borderColor: COLORS.leafGreen,
  },
  checkboxTick: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: 'bold',
  },
  checkboxLabel: {
    fontSize: 12,
    color: COLORS.charcoal,
  },
  cropsSection: {
    marginTop: 8,
  },
  cropsContainer: {
    gap: 8,
  },
  cropType: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  cropLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.slate,
    width: 60,
    marginTop: 8,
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
  bottomSpacer: {
    height: 40,
  },
  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '80%',
    padding: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.charcoal,
    marginBottom: 20,
  },
  selectionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.cloud,
  },
  selectionItemSelected: {
    backgroundColor: COLORS.leafGreen + '10',
  },
  selectionItemText: {
    fontSize: 16,
    color: COLORS.charcoal,
  },
  selectedIcon: {
    color: COLORS.leafGreen,
    fontWeight: 'bold',
    fontSize: 16,
  },
  selectionHint: {
    fontSize: 12,
    color: COLORS.slate,
    textAlign: 'center',
    marginVertical: 10,
  },
  modalCloseButton: {
    backgroundColor: COLORS.leafGreen,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 10,
  },
  modalCloseText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '600',
  },
  backButton: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 50 : StatusBar.currentHeight,
    left: 20,
    zIndex: 10,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    backdropFilter: 'blur(10px)',
  },
  backButtonContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  backButtonIcon: {
    fontSize: 18,
    color: COLORS.white,
    fontWeight: '600',
  },
  backButtonText: {
    fontSize: 14,
    color: COLORS.white,
    fontWeight: '600',
  },
})