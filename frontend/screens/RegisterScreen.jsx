import React, { useState, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Image,
  Alert,
  Dimensions,
  StatusBar,
  Platform,
  ActivityIndicator,
  Modal,
  FlatList,
  KeyboardAvoidingView,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import * as Location from "expo-location";
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import {useAuth} from "../AuthContext"
import { auth } from '../firebase';
import { soilTypes, waterSources, irrigationTypes, crops, fertilizers, pesticides } from "../soilTypes";

const { width, height } = Dimensions.get("window");

// Land units for agricultural use
const landUnits = [
  "acre",
  "hectare", 
  "square meter",
  "square feet",
  "square kilometer",
  "bigha",
  "katha",
  "cent",
  "guntha",
  "marla"
];

// Language options
const languages = [
  "English",
  "Hindi",
  "Malayalam",
  "Tamil",
  "Telugu",
  "Kannada",
  "Bengali",
  "Gujarati",
  "Marathi",
  "Punjabi",
  "Odia",
  "Assamese"
];

const COLORS = {
  primary: "#16A34A",
  primaryDark: "#0A4D3C",
  secondary: "#FCD34D",
  accent: "#38BDF8",
  background: "#FAFAFA",
  surface: "#FFFFFF",
  text: "#1F2937",
  textLight: "#64748B",
  border: "#E5E7EB",
  error: "#EF4444",
  success: "#10B981",
};

const FarmerRegistration = ({ route, navigation }) => {
  const { user,setUser, setProfileExists } = useAuth();
  const { phoneNumber } = route.params;
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [locationLoading, setLocationLoading] = useState(false);
  const insets = useSafeAreaInsets();

  // Farmer details
  const [farmerData, setFarmerData] = useState({
    name: "",
    email: "",
    phone: phoneNumber || "",
    age: "",
    language: "",
    experience: "",
    district: "",
    state: "",
    village: "",
    pincode: ""
  });

  // Farm details
  const [farmData, setFarmData] = useState({
    coordinates: null,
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
    seasonalPattern: "Kharif & Rabi"
  });

  // UI States
  const [showSoilModal, setShowSoilModal] = useState(false);
  const [showWaterSourceModal, setShowWaterSourceModal] = useState(false);
  const [showIrrigationModal, setShowIrrigationModal] = useState(false);
  const [showCropsModal, setShowCropsModal] = useState(false);
  const [showFertilizersModal, setShowFertilizersModal] = useState(false);
  const [showPesticidesModal, setShowPesticidesModal] = useState(false);
  const [showLandUnitModal, setShowLandUnitModal] = useState(false);
  const [showLanguageModal, setShowLanguageModal] = useState(false);
  const [cropsModalType, setCropsModalType] = useState("primary"); // 'primary' or 'secondary'

  // Validation errors
  const [errors, setErrors] = useState({});

  const validateStep1 = () => {
    const newErrors = {};
    
    if (!farmerData.name.trim()) newErrors.name = "Name is required";
    if (!farmerData.age) newErrors.age = "Age is required";
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
  
  const validateStep2 = () => {
    const newErrors = {};
    
    if (!farmData.coordinates) newErrors.coordinates = "Please select farm location";
    if (!farmData.landSize) newErrors.landSize = "Land size is required";
    if (!farmData.soilType) newErrors.soilType = "Please select soil type";
    if (!farmData.waterSource) newErrors.waterSource = "Please select water source";
    if (!farmData.irrigationType) newErrors.irrigationType = "Please select irrigation type";
    if (farmData.primaryCrops.length === 0) newErrors.primaryCrops = "Please select at least one primary crop";
    if (!farmerData.district.trim()) newErrors.district = "District is required";
    if (!farmerData.state.trim()) newErrors.state = "State is required";
    if (!farmerData.village.trim()) newErrors.village = "Village is required";
    if (!farmerData.pincode.trim()) newErrors.pincode = "Pincode is required";
    else if (!/^\d{6}$/.test(farmerData.pincode)) newErrors.pincode = "Pincode must be 6 digits";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const getCurrentLocation = async () => {
    try {
      setLocationLoading(true);
      
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert("Permission denied", "Location permission is required to set farm coordinates");
        return;
      }

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      const { latitude, longitude } = location.coords;
      
      // Reverse geocode to get address details
      const address = await Location.reverseGeocodeAsync({ latitude, longitude });
      if (address.length > 0) {
        const place = address[0];
        setFarmData(prev => ({
          ...prev,
          coordinates: { lat: latitude, lng: longitude }
        }));
        
        // Auto-fill location fields
        setFarmerData(prev => ({
          ...prev,
          district: place.district || prev.district,
          state: place.region || prev.state,
          village: place.city || place.subregion || prev.village,
          pincode: place.postalCode || prev.pincode
        }));
      }

    } catch (error) {
      Alert.alert("Location Error", "Failed to get current location");
      console.error("Location error:", error);
    } finally {
      setLocationLoading(false);
    }
  };

  const handleSoilSelect = (soil) => {
    setFarmData(prev => ({ ...prev, soilType: soil.value }));
    setShowSoilModal(false);
  };

  const handleMultiSelect = (type, item) => {
    setFarmData(prev => {
      const currentArray = prev[type];
      const isSelected = currentArray.includes(item);
      
      if (isSelected) {
        return { ...prev, [type]: currentArray.filter(i => i !== item) };
      } else {
        return { ...prev, [type]: [...currentArray, item] };
      }
    });
  };

  const submitRegistration = async () => {
    setLoading(true);
    try {
      if (!user) throw new Error('User not authenticated. Please login again.');
  
      const idToken = await user.getIdToken(); // Get fresh Firebase ID token
  
      // Submit farmer data
      const farmerResponse = await fetch('https://krishi-sakhi-umuz.onrender.com/api/register/farmer', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${idToken}`,
        },
        body: JSON.stringify(farmerData),
      });
      console.log(farmerResponse)
      if (!farmerResponse.ok) {
        const errorData = await farmerResponse.json();
        throw new Error(errorData.message || 'Failed to register farmer');
      }
  
      const farmerResult = await farmerResponse.json();
  
      // Submit farm data
      const farmPayload = { ...farmData, farmerId: farmerResult.id || farmerResult.farmerId };
      const farmResponse = await fetch('https://krishi-sakhi-umuz.onrender.com/api/register/farm', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${idToken}`,
        },
        body: JSON.stringify(farmPayload),
      });
  
      if (!farmResponse.ok) {
        const errorData = await farmResponse.json();
        throw new Error(errorData.message || 'Failed to register farm');
      }
  
      const farmResult = await farmResponse.json();
      // Show success alert and redirect to main app on OK
      Alert.alert(
        "Registration Successful!",
        "Your account has been created successfully.",
        [
          {
            text: "OK",
            onPress: () => {
              setProfileExists(true);
              setUser(auth.currentUser);
            }
          }
        ],
        { cancelable: false }
      );
    } catch (error) {
      console.error('Registration error:', error);
      Alert.alert(
        "Registration Failed",
        error.message || "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const nextStep = () => {
    if (currentStep === 1 && validateStep1()) {
      setCurrentStep(2);
    } else if (currentStep === 2 && validateStep2()) {
      setCurrentStep(3);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const renderStep1 = () => (
    <KeyboardAvoidingView 
      style={{ flex: 1 }} 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 100 : 0}
    >
      <ScrollView 
        style={styles.stepContainer}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ flexGrow: 1 }}
      >
        <Text style={styles.stepTitle}>Personal Information</Text>
        <Text style={styles.stepSubtitle}>Tell us about yourself</Text>

        <View style={styles.formContainer}>
          <InputField
            label="Full Name *"
            value={farmerData.name}
            onChangeText={(text) => setFarmerData(prev => ({ ...prev, name: text }))}
            placeholder="Enter your full name"
            error={errors.name}
          />

          <InputField
            label="Phone Number"
            value={phoneNumber}
            placeholder={phoneNumber}
            editable={false}
          />
          
          <InputField
            label="Email Address (Optional)"
            value={farmerData.email}
            onChangeText={(text) => setFarmerData(prev => ({ ...prev, email: text }))}
            placeholder="your.email@example.com"
            keyboardType="email-address"
            error={errors.email}
          />

          <InputField
            label="Age *"
            value={farmerData.age}
            onChangeText={(text) => setFarmerData(prev => ({ ...prev, age: text.replace(/[^0-9]/g, '') }))}
            placeholder="Enter your age"
            keyboardType="numeric"
            error={errors.age}
          />
          
          {/* Language Dropdown */}
          <Text style={styles.label}>Language</Text>
          <TouchableOpacity 
            style={styles.dropdown}
            onPress={() => setShowLanguageModal(true)}
          >
            <Text style={farmerData.language ? styles.dropdownText : styles.placeholderText}>
              {farmerData.language || "Select preferred language"}
            </Text>
            <Text style={styles.dropdownIcon}>▼</Text>
          </TouchableOpacity>

          <InputField
            label="Farming Experience (Years)"
            value={farmerData.experience}
            onChangeText={(text) => setFarmerData(prev => ({ ...prev, experience: text }))}
            placeholder="Years of farming experience"
            keyboardType="numeric"
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );

  const renderStep2 = () => (
    <KeyboardAvoidingView 
      style={{ flex: 1 }} 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 100 : 0}
    >
      <ScrollView 
        style={styles.stepContainer}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ flexGrow: 1 }}
      >
        <Text style={styles.stepTitle}>Farm Details</Text>
        <Text style={styles.stepSubtitle}>Tell us about your farm</Text>

        <View style={styles.formContainer}>
          {/* Location Picker */}
          <TouchableOpacity 
            style={[styles.locationButton, errors.coordinates && styles.inputError]}
            onPress={getCurrentLocation}
            disabled={locationLoading}
          >
            <LinearGradient
              colors={['#EF4444', '#DC2626']}
              style={styles.locationButtonGradient}
            >
              {locationLoading ? (
                <ActivityIndicator color="white" />
              ) : (
                <>
                  <Text style={styles.locationButtonText}>
                    <Text style={{ color: '#10B981' }}></Text> Get Farm Location
                  </Text>
                  <Text style={styles.locationButtonSubtext}>
                    {farmData.coordinates ? "Location captured!" : "Tap to get coordinates"}
                  </Text>
                </>
              )}
            </LinearGradient>
          </TouchableOpacity>

          {errors.coordinates && <Text style={styles.errorText}>{errors.coordinates}</Text>}
            
          <View style={styles.row}>
            <View style={styles.flex1}>
              <InputField
                label="Village *"
                value={farmerData.village}
                onChangeText={(text) => setFarmerData(prev => ({ ...prev, village: text }))}
                placeholder="Village name"
                error={errors.village}
              />
            </View>
            <View style={styles.flex1}>
              <InputField
                label="Pincode *"
                value={farmerData.pincode}
                onChangeText={(text) => setFarmerData(prev => ({ ...prev, pincode: text.replace(/[^0-9]/g, '') }))}
                placeholder="6-digit pincode"
                keyboardType="numeric"
                error={errors.pincode}
              />
            </View>
          </View>

          <View style={styles.row}>
            <View style={styles.flex1}>
              <InputField
                label="District *"
                value={farmerData.district}
                onChangeText={(text) => setFarmerData(prev => ({ ...prev, district: text }))}
                placeholder="District"
                error={errors.district}
              />
            </View>
            <View style={styles.flex1}>
              <InputField
                label="State *"
                value={farmerData.state}
                onChangeText={(text) => setFarmerData(prev => ({ ...prev, state: text }))}
                placeholder="State"
                error={errors.state}
              />
            </View>
          </View>

          {/* Land Size */}
          <View style={styles.row}>
            <View style={styles.flex2}>
              <InputField
                label="Land Size *"
                value={farmData.landSize}
                onChangeText={(text) => setFarmData(prev => ({ ...prev, landSize: text.replace(/[^0-9.]/g, '') }))}
                placeholder="e.g., 2.5"
                keyboardType="decimal-pad"
                error={errors.landSize}
              />
            </View>
            <View style={styles.flex1}>
              <Text style={styles.label}>Unit</Text>
              <TouchableOpacity 
                style={styles.dropdown}
                onPress={() => setShowLandUnitModal(true)}
              >
                <Text style={styles.dropdownText}>{farmData.landUnit}</Text>
                <Text style={styles.dropdownIcon}>▼</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Soil Type Selection */}
          <Text style={styles.label}>Soil Type *</Text>
          <TouchableOpacity 
            style={[styles.dropdown, errors.soilType && styles.inputError]}
            onPress={() => setShowSoilModal(true)}
          >
            <Text style={farmData.soilType ? styles.dropdownText : styles.placeholderText}>
              {farmData.soilType ? soilTypes.find(s => s.value === farmData.soilType)?.name : "Select soil type"}
            </Text>
            <Text style={styles.dropdownIcon}>▼</Text>
          </TouchableOpacity>
          {errors.soilType && <Text style={styles.errorText}>{errors.soilType}</Text>}

          {/* Water Source */}
          <Text style={styles.label}>Water Source *</Text>
          <TouchableOpacity 
            style={[styles.dropdown, errors.waterSource && styles.inputError]}
            onPress={() => setShowWaterSourceModal(true)}
          >
            <Text style={farmData.waterSource ? styles.dropdownText : styles.placeholderText}>
              {farmData.waterSource || "Select water source"}
            </Text>
            <Text style={styles.dropdownIcon}>▼</Text>
          </TouchableOpacity>
          {errors.waterSource && <Text style={styles.errorText}>{errors.waterSource}</Text>}

          {/* Irrigation Type */}
          <Text style={styles.label}>Irrigation Type *</Text>
          <TouchableOpacity 
            style={[styles.dropdown, errors.irrigationType && styles.inputError]}
            onPress={() => setShowIrrigationModal(true)}
          >
            <Text style={farmData.irrigationType ? styles.dropdownText : styles.placeholderText}>
              {farmData.irrigationType || "Select irrigation type"}
            </Text>
            <Text style={styles.dropdownIcon}>▼</Text>
          </TouchableOpacity>
          {errors.irrigationType && <Text style={styles.errorText}>{errors.irrigationType}</Text>}

          {/* Primary Crops */}
          <Text style={styles.label}>Primary Crops *</Text>
          <TouchableOpacity 
            style={[styles.dropdown, errors.primaryCrops && styles.inputError]}
            onPress={() => {
              setCropsModalType("primary");
              setShowCropsModal(true);
            }}
          >
            <Text style={farmData.primaryCrops.length > 0 ? styles.dropdownText : styles.placeholderText}>
              {farmData.primaryCrops.length > 0 ? `${farmData.primaryCrops.length} selected` : "Select primary crops"}
            </Text>
            <Text style={styles.dropdownIcon}>▼</Text>
          </TouchableOpacity>
          {errors.primaryCrops && <Text style={styles.errorText}>{errors.primaryCrops}</Text>}

          {/* Secondary Crops */}
          <Text style={styles.label}>Secondary Crops</Text>
          <TouchableOpacity 
            style={styles.dropdown}
            onPress={() => {
              setCropsModalType("secondary");
              setShowCropsModal(true);
            }}
          >
            <Text style={farmData.secondaryCrops.length > 0 ? styles.dropdownText : styles.placeholderText}>
              {farmData.secondaryCrops.length > 0 ? `${farmData.secondaryCrops.length} selected` : "Select secondary crops"}
            </Text>
            <Text style={styles.dropdownIcon}>▼</Text>
          </TouchableOpacity>

          {/* Fertilizers */}
          <Text style={styles.label}>Fertilizers Used</Text>
          <TouchableOpacity 
            style={styles.dropdown}
            onPress={() => setShowFertilizersModal(true)}
          >
            <Text style={farmData.fertilizers.length > 0 ? styles.dropdownText : styles.placeholderText}>
              {farmData.fertilizers.length > 0 ? `${farmData.fertilizers.length} selected` : "Select fertilizers"}
            </Text>
            <Text style={styles.dropdownIcon}>▼</Text>
          </TouchableOpacity>

          {/* Pesticides */}
          <Text style={styles.label}>Pesticides Used</Text>
          <TouchableOpacity 
            style={styles.dropdown}
            onPress={() => setShowPesticidesModal(true)}
          >
            <Text style={farmData.pesticides.length > 0 ? styles.dropdownText : styles.placeholderText}>
              {farmData.pesticides.length > 0 ? `${farmData.pesticides.length} selected` : "Select pesticides"}
            </Text>
            <Text style={styles.dropdownIcon}>▼</Text>
          </TouchableOpacity>

          {/* Organic Practices - Moved to last */}
          <View style={styles.checkboxContainer}>
            <TouchableOpacity
              style={styles.checkbox}
              onPress={() => setFarmData(prev => ({ ...prev, organicPractices: !prev.organicPractices }))}
            >
              <View style={[styles.checkboxBox, farmData.organicPractices && styles.checkboxChecked]}>
                {farmData.organicPractices && <Text style={styles.checkboxTick}>✓</Text>}
              </View>
              <Text style={styles.checkboxLabel}>Follow organic farming practices</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );

  const renderStep3 = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.stepTitle}>Review & Submit</Text>
      <Text style={styles.stepSubtitle}>Please review your information before submitting</Text>

      <ScrollView style={styles.reviewContainer}>
        {/* Farmer Details Review */}
        <View style={styles.reviewSection}>
          <Text style={styles.reviewSectionTitle}>Personal Information</Text>
          <ReviewItem label="Name" value={farmerData.name} />
          <ReviewItem label="Email" value={farmerData.email} />
          <ReviewItem label="Phone" value={phoneNumber} />
          <ReviewItem label="Age" value={farmerData.age} />
          <ReviewItem label="Language" value={farmerData.language || "Not specified"} />
          <ReviewItem label="Experience" value={farmerData.experience ? `${farmerData.experience} years` : "Not specified"} />
          <ReviewItem label="Address" value={`${farmerData.village}, ${farmerData.district}, ${farmerData.state} - ${farmerData.pincode}`} />
        </View>

        {/* Farm Details Review */}
        <View style={styles.reviewSection}>
          <Text style={styles.reviewSectionTitle}>Farm Information</Text>
          <ReviewItem label="Farm Location" value={farmData.coordinates ? "Coordinates captured" : "Not set"} />
          <ReviewItem label="Land Size" value={farmData.landSize ? `${farmData.landSize} ${farmData.landUnit}` : "Not set"} />
          <ReviewItem label="Soil Type" value={farmData.soilType || "Not set"} />
          <ReviewItem label="Water Source" value={farmData.waterSource || "Not set"} />
          <ReviewItem label="Irrigation" value={farmData.irrigationType || "Not set"} />
          <ReviewItem label="Organic Farming" value={farmData.organicPractices ? "Yes" : "No"} />
          <ReviewItem label="Primary Crops" value={farmData.primaryCrops.join(", ") || "Not set"} />
          <ReviewItem label="Secondary Crops" value={farmData.secondaryCrops.join(", ") || "Not set"} />
          <ReviewItem label="Fertilizers" value={farmData.fertilizers.join(", ") || "Not set"} />
          <ReviewItem label="Pesticides" value={farmData.pesticides.join(", ") || "Not set"} />
        </View>
      </ScrollView>

      {/* Combined button container for review page */}
      <View style={[styles.reviewButtonContainer, { paddingBottom: insets.bottom }]}>
        <TouchableOpacity style={styles.reviewPrevButton} onPress={prevStep}>
          <Text style={styles.prevButtonText}>Previous</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.submitButton}
          onPress={submitRegistration}
          disabled={loading}
        >
          <LinearGradient
            colors={[COLORS.primary, COLORS.primaryDark]}
            style={styles.submitButtonGradient}
          >
            {loading ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text style={styles.submitButtonText}>Complete Registration</Text>
            )}
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />
      
      {/* Progress Bar */}
      <View style={styles.progressContainer}>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${(currentStep / 3) * 100}%` }]} />
        </View>
        <View style={styles.stepIndicators}>
          {[1, 2, 3].map(step => (
            <View key={step} style={styles.stepIndicatorContainer}>
              <View style={[styles.stepIndicator, currentStep >= step && styles.stepIndicatorActive]}>
                <Text style={[styles.stepNumber, currentStep >= step && styles.stepNumberActive]}>
                  {step}
                </Text>
              </View>
              <Text style={styles.stepLabel}>
                {step === 1 ? "Personal" : step === 2 ? "Farm" : "Review"}
              </Text>
            </View>
          ))}
        </View>
      </View>

      {/* Current Step Content */}
      {currentStep === 1 && renderStep1()}
      {currentStep === 2 && renderStep2()}
      {currentStep === 3 && renderStep3()}

      {/* Navigation Buttons */}
      {currentStep < 3 && (
        <View style={[styles.navigationButtons, { paddingBottom: insets.bottom }]}>
          {currentStep > 1 && (
            <TouchableOpacity style={styles.prevButton} onPress={prevStep}>
              <Text style={styles.prevButtonText}>Previous</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity style={styles.nextButton} onPress={nextStep}>
            <LinearGradient
              colors={[COLORS.primary, COLORS.primaryDark]}
              style={styles.nextButtonGradient}
            >
              <Text style={styles.nextButtonText}>
                {currentStep === 2 ? "Review" : "Next"}
              </Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      )}

      {/* Soil Selection Modal */}
      <SoilModal 
        visible={showSoilModal}
        onClose={() => setShowSoilModal(false)}
        onSelect={handleSoilSelect}
        selectedSoil={farmData.soilType}
      />

      {/* Water Source Modal */}
      <SelectionModal
        visible={showWaterSourceModal}
        title="Select Water Source"
        items={waterSources}
        selectedItems={[farmData.waterSource]}
        onClose={() => setShowWaterSourceModal(false)}
        onSelect={(item) => {
          setFarmData(prev => ({ ...prev, waterSource: item }));
          setShowWaterSourceModal(false);
        }}
        singleSelect={true}
      />

      {/* Irrigation Type Modal */}
      <SelectionModal
        visible={showIrrigationModal}
        title="Select Irrigation Type"
        items={irrigationTypes}
        selectedItems={[farmData.irrigationType]}
        onClose={() => setShowIrrigationModal(false)}
        onSelect={(item) => {
          setFarmData(prev => ({ ...prev, irrigationType: item }));
          setShowIrrigationModal(false);
        }}
        singleSelect={true}
      />

      {/* Land Unit Modal */}
      <SelectionModal
        visible={showLandUnitModal}
        title="Select Land Unit"
        items={landUnits}
        selectedItems={[farmData.landUnit]}
        onClose={() => setShowLandUnitModal(false)}
        onSelect={(item) => {
          setFarmData(prev => ({ ...prev, landUnit: item }));
          setShowLandUnitModal(false);
        }}
        singleSelect={true}
      />

      {/* Language Selection Modal */}
      <SelectionModal
        visible={showLanguageModal}
        title="Select Language"
        items={languages}
        selectedItems={[farmerData.language]}
        onClose={() => setShowLanguageModal(false)}
        onSelect={(item) => {
          setFarmerData(prev => ({ ...prev, language: item }));
          setShowLanguageModal(false);
        }}
        singleSelect={true}
      />

      {/* Crops Selection Modal */}
      <SelectionModal
        visible={showCropsModal}
        title={`Select ${cropsModalType === 'primary' ? 'Primary' : 'Secondary'} Crops`}
        items={crops}
        selectedItems={farmData[cropsModalType === 'primary' ? 'primaryCrops' : 'secondaryCrops']}
        onClose={() => setShowCropsModal(false)}
        onSelect={(item) => handleMultiSelect(
          cropsModalType === 'primary' ? 'primaryCrops' : 'secondaryCrops', 
          item
        )}
        singleSelect={false}
      />

      {/* Fertilizers Selection Modal */}
      <SelectionModal
        visible={showFertilizersModal}
        title="Select Fertilizers"
        items={fertilizers}
        selectedItems={farmData.fertilizers}
        onClose={() => setShowFertilizersModal(false)}
        onSelect={(item) => handleMultiSelect('fertilizers', item)}
        singleSelect={false}
      />

      {/* Pesticides Selection Modal */}
      <SelectionModal
        visible={showPesticidesModal}
        title="Select Pesticides"
        items={pesticides}
        selectedItems={farmData.pesticides}
        onClose={() => setShowPesticidesModal(false)}
        onSelect={(item) => handleMultiSelect('pesticides', item)}
        singleSelect={false}
      />
    </SafeAreaView>
  );
};

// Reusable Input Component
const InputField = ({ label, error, ...props }) => (
  <View style={styles.inputContainer}>
    <Text style={styles.label}>{label}</Text>
    <TextInput
      style={[styles.input, error && styles.inputError]}
      placeholderTextColor={COLORS.textLight}
      {...props}
    />
    {error && <Text style={styles.errorText}>{error}</Text>}
  </View>
);

// Review Item Component
const ReviewItem = ({ label, value }) => (
  <View style={styles.reviewItem}>
    <Text style={styles.reviewLabel}>{label}:</Text>
    <Text style={styles.reviewValue}>{value}</Text>
  </View>
);

// Soil Modal Component
const SoilModal = ({ visible, onClose, onSelect, selectedSoil }) => (
  <Modal visible={visible} animationType="slide" transparent>
    <View style={styles.modalOverlay}>
      <View style={styles.modalContent}>
        <Text style={styles.modalTitle}>Select Soil Type</Text>
        <Text style={styles.modalSubtitle}>Choose the soil that matches your farm</Text>
        
        <FlatList
          data={soilTypes}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[
                styles.soilItem,
                selectedSoil === item.value && styles.soilItemSelected
              ]}
              onPress={() => onSelect(item)}
            >
              {/* Soil image */}
              {item.image && (
                <Image
                  source={typeof item.image === "string" ? { uri: item.image } : item.image}
                  style={styles.soilImage}
                  resizeMode="cover"
                />
              )}

              <View style={styles.soilInfo}>
                <Text style={styles.soilName}>{item.name}</Text>
                <Text style={styles.soilDescription}>{item.description}</Text>
                <Text style={styles.soilProperties}>{item.properties.join(" • ")}</Text>
              </View>
              {selectedSoil === item.value && (
                <Text style={styles.selectedIcon}>✓</Text>
              )}
            </TouchableOpacity>
          )}
        />
        
        <TouchableOpacity style={styles.modalCloseButton} onPress={onClose}>
          <Text style={styles.modalCloseText}>Close</Text>
        </TouchableOpacity>
      </View>
    </View>
  </Modal>
);

// Selection Modal Component
const SelectionModal = ({ visible, title, items, selectedItems, onClose, onSelect, singleSelect }) => (
  <Modal visible={visible} animationType="slide" transparent>
    <View style={styles.modalOverlay}>
      <View style={styles.modalContent}>
        <Text style={styles.modalTitle}>{title}</Text>
        
        <FlatList
          data={items}
          keyExtractor={(item) => item}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[
                styles.selectionItem,
                selectedItems.includes(item) && styles.selectionItemSelected
              ]}
              onPress={() => onSelect(item)}
            >
              <Text style={styles.selectionItemText}>{item}</Text>
              {selectedItems.includes(item) && (
                <Text style={styles.selectedIcon}>✓</Text>
              )}
            </TouchableOpacity>
          )}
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
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  progressContainer: {
    padding: 20,
    backgroundColor: COLORS.surface,
  },
  progressBar: {
    height: 6,
    backgroundColor: COLORS.border,
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: 20,
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.primary,
    borderRadius: 3,
  },
  stepIndicators: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  stepIndicatorContainer: {
    alignItems: 'center',
  },
  stepIndicator: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: COLORS.border,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 5,
  },
  stepIndicatorActive: {
    backgroundColor: COLORS.primary,
  },
  stepNumber: {
    color: COLORS.textLight,
    fontWeight: 'bold',
  },
  stepNumberActive: {
    color: COLORS.surface,
  },
  stepLabel: {
    fontSize: 12,
    color: COLORS.textLight,
  },
  stepContainer: {
    flex: 1,
  },
  stepTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.text,
    textAlign: 'center',
    marginTop: 20,
  },
  stepSubtitle: {
    fontSize: 16,
    color: COLORS.textLight,
    textAlign: 'center',
    marginBottom: 30,
  },
  formContainer: {
    padding: 20,
  },
  inputContainer: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    backgroundColor: COLORS.surface,
  },
  inputError: {
    borderColor: COLORS.error,
  },
  errorText: {
    color: COLORS.error,
    fontSize: 12,
    marginTop: 4,
  },
  row: {
    flexDirection: 'row',
    gap: 10,
  },
  flex1: {
    flex: 1,
  },
  flex2: {
    flex: 2,
  },
  dropdown: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    padding: 16,
    backgroundColor: COLORS.surface,
    marginBottom: 20,
  },
  dropdownText: {
    fontSize: 16,
    color: COLORS.text,
  },
  placeholderText: {
    fontSize: 16,
    color: COLORS.textLight,
  },
  dropdownIcon: {
    fontSize: 12,
    color: COLORS.textLight,
  },
  locationButton: {
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 20,
  },
  locationButtonGradient: {
    padding: 20,
    alignItems: 'center',
  },
  locationButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  locationButtonSubtext: {
    color: 'white',
    fontSize: 12,
    opacity: 0.9,
  },
  checkboxContainer: {
    marginBottom: 20,
  },
  checkbox: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkboxBox: {
    width: 20,
    height: 20,
    borderWidth: 2,
    borderColor: COLORS.border,
    borderRadius: 4,
    marginRight: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxChecked: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  checkboxTick: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
  checkboxLabel: {
    fontSize: 14,
    color: COLORS.text,
  },
  navigationButtons: {
    flexDirection: 'row',
    padding: 20,
    gap: 10,
  },
  prevButton: {
    flex: 1,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  reviewPrevButton: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    width: '100%',
  },
  prevButtonText: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: '600',
  },
  nextButton: {
    flex: 2,
    borderRadius: 12,
    overflow: 'hidden',
  },
  nextButtonGradient: {
    padding: 16,
    alignItems: 'center',
  },
  nextButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  reviewContainer: {
    flex: 1,
    padding: 20,
  },
  reviewSection: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
  },
  reviewSectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 15,
  },
  reviewItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  reviewLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textLight,
  },
  reviewValue: {
    fontSize: 14,
    color: COLORS.text,
    flex: 1,
    textAlign: 'right',
  },
  submitButtonContainer: {
    padding: 20,
  },
  reviewButtonContainer: {
    padding: 20,
    paddingTop: 5,
    gap: 10,
  },
  submitButton: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  submitButtonGradient: {
    padding: 16,
    alignItems: 'center',
  },
  submitButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: height * 0.8,
    padding: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 5,
  },
  modalSubtitle: {
    fontSize: 14,
    color: COLORS.textLight,
    marginBottom: 20,
  },
  soilItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  soilItemSelected: {
    backgroundColor: COLORS.primary + '10',
  },
  soilImage: {
    width: 100,
    height: 100,
    borderRadius: 8,
    marginRight: 12,
    backgroundColor: "#eee",
  },
  soilColor: {
    width: 20,
    height: 20,
    borderRadius: 10,
    marginRight: 15,
  },
  soilInfo: {
    flex: 1,
  },
  soilName: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
  },
  soilDescription: {
    fontSize: 14,
    color: COLORS.textLight,
    marginTop: 2,
  },
  soilProperties: {
    fontSize: 12,
    color: COLORS.textLight,
    marginTop: 2,
  },
  selectedIcon: {
    color: COLORS.primary,
    fontWeight: 'bold',
    fontSize: 16,
  },
  selectionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  selectionItemSelected: {
    backgroundColor: COLORS.primary + '10',
  },
  selectionItemText: {
    fontSize: 16,
    color: COLORS.text,
  },
  selectionHint: {
    fontSize: 12,
    color: COLORS.textLight,
    textAlign: 'center',
    marginVertical: 10,
  },
  modalCloseButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 10,
  },
  modalCloseText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default FarmerRegistration;
