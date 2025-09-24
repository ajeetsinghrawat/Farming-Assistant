import React from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { RegistrationStyles, Colors } from './RegistrationStyles';

const Step7Confirmation = ({ formData, updateFormData, onNext, onPrev }) => {
  // Log formData to debug
  console.log('Step7Confirmation formData:', formData);

  // Safe access to formData properties
  const safeFormData = {
    name: formData?.name || 'N/A',
    phone: formData?.phone || 'N/A',
    email: formData?.email || 'N/A',
    age: formData?.age || 'N/A',
    language: formData?.language || 'N/A',
    state: formData?.state || 'N/A',
    district: formData?.district || 'N/A',
    village: formData?.village || 'N/A',
    pincode: formData?.pincode || 'N/A',
    coordinates: formData?.coordinates
      ? `Lat: ${formData.coordinates.lat || 'N/A'}, Lng: ${formData.coordinates.lng || 'N/A'}`
      : 'N/A',
    landSize: formData?.landSize || 'N/A',
    landUnit: formData?.landUnit || 'N/A',
    soilType: formData?.soilType || 'N/A',
    irrigationType: formData?.irrigationType || 'N/A',
    waterSource: formData?.waterSource || 'N/A',
    primaryCrops: formData?.primaryCrops?.length ? formData.primaryCrops.join(', ') : 'None',
    secondaryCrops: formData?.secondaryCrops?.length ? formData.secondaryCrops.join(', ') : 'None',
    seasonalPattern: formData?.seasonalPattern || 'N/A',
    fertilizers: formData?.fertilizers?.length ? formData.fertilizers.join(', ') : 'None',
    pesticides: formData?.pesticides?.length ? formData.pesticides.join(', ') : 'None',
    organicPractices: formData?.organicPractices ? 'Yes' : 'No',
    experience: formData?.experience || 'N/A',
  };

  const handleSubmit = () => {
    // Simulate form submission (e.g., save to Firebase later)
    console.log('Submitting formData:', formData);
    // Call onNext or navigate to a success screen
    if (onNext) onNext();
  };

  return (
    <ScrollView style={RegistrationStyles.stepContainer}>
      <Text style={{ fontSize: 24, fontWeight: 'bold', color: Colors.textPrimary, marginBottom: 16 }}>
        Confirm Your Details
      </Text>
      <View style={RegistrationStyles.formGroup}>
        <Text style={RegistrationStyles.formLabel}>Name</Text>
        <Text style={RegistrationStyles.formInput}>{safeFormData.name}</Text>
      </View>
      <View style={RegistrationStyles.formGroup}>
        <Text style={RegistrationStyles.formLabel}>Phone</Text>
        <Text style={RegistrationStyles.formInput}>{safeFormData.phone}</Text>
      </View>
      <View style={RegistrationStyles.formGroup}>
        <Text style={RegistrationStyles.formLabel}>Email</Text>
        <Text style={RegistrationStyles.formInput}>{safeFormData.email}</Text>
      </View>
      <View style={RegistrationStyles.formGroup}>
        <Text style={RegistrationStyles.formLabel}>Age</Text>
        <Text style={RegistrationStyles.formInput}>{safeFormData.age}</Text>
      </View>
      <View style={RegistrationStyles.formGroup}>
        <Text style={RegistrationStyles.formLabel}>Language</Text>
        <Text style={RegistrationStyles.formInput}>{safeFormData.language}</Text>
      </View>
      <View style={RegistrationStyles.formGroup}>
        <Text style={RegistrationStyles.formLabel}>State</Text>
        <Text style={RegistrationStyles.formInput}>{safeFormData.state}</Text>
      </View>
      <View style={RegistrationStyles.formGroup}>
        <Text style={RegistrationStyles.formLabel}>District</Text>
        <Text style={RegistrationStyles.formInput}>{safeFormData.district}</Text>
      </View>
      <View style={RegistrationStyles.formGroup}>
        <Text style={RegistrationStyles.formLabel}>Village</Text>
        <Text style={RegistrationStyles.formInput}>{safeFormData.village}</Text>
      </View>
      <View style={RegistrationStyles.formGroup}>
        <Text style={RegistrationStyles.formLabel}>Pincode</Text>
        <Text style={RegistrationStyles.formInput}>{safeFormData.pincode}</Text>
      </View>
      <View style={RegistrationStyles.formGroup}>
        <Text style={RegistrationStyles.formLabel}>Coordinates</Text>
        <Text style={RegistrationStyles.formInput}>{safeFormData.coordinates}</Text>
      </View>
      <View style={RegistrationStyles.formGroup}>
        <Text style={RegistrationStyles.formLabel}>Land Size</Text>
        <Text style={RegistrationStyles.formInput}>{safeFormData.landSize} {safeFormData.landUnit}</Text>
      </View>
      <View style={RegistrationStyles.formGroup}>
        <Text style={RegistrationStyles.formLabel}>Soil Type</Text>
        <Text style={RegistrationStyles.formInput}>{safeFormData.soilType}</Text>
      </View>
      <View style={RegistrationStyles.formGroup}>
        <Text style={RegistrationStyles.formLabel}>Irrigation Type</Text>
        <Text style={RegistrationStyles.formInput}>{safeFormData.irrigationType}</Text>
      </View>
      <View style={RegistrationStyles.formGroup}>
        <Text style={RegistrationStyles.formLabel}>Water Source</Text>
        <Text style={RegistrationStyles.formInput}>{safeFormData.waterSource}</Text>
      </View>
      <View style={RegistrationStyles.formGroup}>
        <Text style={RegistrationStyles.formLabel}>Primary Crops</Text>
        <Text style={RegistrationStyles.formInput}>{safeFormData.primaryCrops}</Text>
      </View>
      <View style={RegistrationStyles.formGroup}>
        <Text style={RegistrationStyles.formLabel}>Secondary Crops</Text>
        <Text style={RegistrationStyles.formInput}>{safeFormData.secondaryCrops}</Text>
      </View>
      <View style={RegistrationStyles.formGroup}>
        <Text style={RegistrationStyles.formLabel}>Seasonal Pattern</Text>
        <Text style={RegistrationStyles.formInput}>{safeFormData.seasonalPattern}</Text>
      </View>
      <View style={RegistrationStyles.formGroup}>
        <Text style={RegistrationStyles.formLabel}>Fertilizers</Text>
        <Text style={RegistrationStyles.formInput}>{safeFormData.fertilizers}</Text>
      </View>
      <View style={RegistrationStyles.formGroup}>
        <Text style={RegistrationStyles.formLabel}>Pesticides</Text>
        <Text style={RegistrationStyles.formInput}>{safeFormData.pesticides}</Text>
      </View>
      <View style={RegistrationStyles.formGroup}>
        <Text style={RegistrationStyles.formLabel}>Organic Practices</Text>
        <Text style={RegistrationStyles.formInput}>{safeFormData.organicPractices}</Text>
      </View>
      <View style={RegistrationStyles.formGroup}>
        <Text style={RegistrationStyles.formLabel}>Experience</Text>
        <Text style={RegistrationStyles.formInput}>{safeFormData.experience}</Text>
      </View>
      <View style={RegistrationStyles.buttonGroup}>
        <TouchableOpacity style={RegistrationStyles.secondaryBtn} onPress={onPrev}>
          <Text style={RegistrationStyles.buttonText}>Back / തിരികെ</Text>
        </TouchableOpacity>
        <TouchableOpacity style={RegistrationStyles.primaryBtn} onPress={handleSubmit}>
          <Text style={RegistrationStyles.buttonText}>Submit / സമർപ്പിക്കുക</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

export default Step7Confirmation;