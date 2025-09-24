import React, { useState } from 'react';
import { View, Text, TextInput, ScrollView, TouchableOpacity } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { RegistrationStyles, Colors } from './RegistrationStyles';

const Step3Location = ({ formData, updateFormData, onNext, onPrev }) => {
  // Log formData to debug
  console.log('Step3Location formData:', formData);

  // Safe access to formData properties
  const safeFormData = {
    state: formData?.state || 'kerala',
    district: formData?.district || '',
    village: formData?.village || '',
    pincode: formData?.pincode || '',
    coordinates: formData?.coordinates || { lat: '', lng: '' },
  };

  const [district, setDistrict] = useState(safeFormData.district);
  const [village, setVillage] = useState(safeFormData.village);
  const [pincode, setPincode] = useState(safeFormData.pincode);
  const [lat, setLat] = useState(safeFormData.coordinates.lat);
  const [lng, setLng] = useState(safeFormData.coordinates.lng);

  // Kerala districts
  const districtOptions = [
    'Alappuzha',
    'Ernakulam',
    'Idukki',
    'Kannur',
    'Kasaragod',
    'Kollam',
    'Kottayam',
    'Kozhikode',
    'Malappuram',
    'Palakkad',
    'Pathanamthitta',
    'Thiruvananthapuram',
    'Thrissur',
    'Wayanad',
  ];

  const handleSave = () => {
    updateFormData({
      state: 'kerala', // Fixed for Kerala
      district,
      village,
      pincode,
      coordinates: { lat, lng },
    });
    onNext();
  };

  return (
    <ScrollView style={RegistrationStyles.stepContainer}>
      <Text style={{ fontSize: 24, fontWeight: 'bold', color: Colors.textPrimary, marginBottom: 16 }}>
        Location Details / സ്ഥല വിവരങ്ങൾ
      </Text>

      <View style={RegistrationStyles.formGroup}>
        <Text style={RegistrationStyles.formLabel}>State / സംസ്ഥാനം</Text>
        <Text style={RegistrationStyles.formInput}>Kerala</Text>
      </View>

      <View style={RegistrationStyles.formGroup}>
        <Text style={RegistrationStyles.formLabel}>District / ജില്ല</Text>
        <Picker
          selectedValue={district}
          onValueChange={(value) => setDistrict(value)}
          style={RegistrationStyles.formInput}
        >
          <Picker.Item label="Select district" value="" />
          {districtOptions.map((dist) => (
            <Picker.Item key={dist} label={dist} value={dist} />
          ))}
        </Picker>
      </View>

      <View style={RegistrationStyles.formGroup}>
        <Text style={RegistrationStyles.formLabel}>Village / ഗ്രാമം</Text>
        <TextInput
          style={RegistrationStyles.formInput}
          value={village}
          onChangeText={setVillage}
          placeholder="Enter village name"
          placeholderTextColor={Colors.textLight}
        />
      </View>

      <View style={RegistrationStyles.formGroup}>
        <Text style={RegistrationStyles.formLabel}>Pincode / പിൻകോഡ്</Text>
        <TextInput
          style={RegistrationStyles.formInput}
          value={pincode}
          onChangeText={setPincode}
          placeholder="Enter pincode"
          placeholderTextColor={Colors.textLight}
          keyboardType="numeric"
        />
      </View>

      <View style={RegistrationStyles.formGroup}>
        <Text style={RegistrationStyles.formLabel}>Coordinates (Latitude) / അക്ഷാംശം</Text>
        <TextInput
          style={RegistrationStyles.formInput}
          value={lat}
          onChangeText={setLat}
          placeholder="Enter latitude (e.g., 10.8505)"
          placeholderTextColor={Colors.textLight}
          keyboardType="numeric"
        />
      </View>

      <View style={RegistrationStyles.formGroup}>
        <Text style={RegistrationStyles.formLabel}>Coordinates (Longitude) / രേഖാംശം</Text>
        <TextInput
          style={RegistrationStyles.formInput}
          value={lng}
          onChangeText={setLng}
          placeholder="Enter longitude (e.g., 76.2711)"
          placeholderTextColor={Colors.textLight}
          keyboardType="numeric"
        />
      </View>

      <View style={RegistrationStyles.buttonGroup}>
        <TouchableOpacity style={RegistrationStyles.secondaryBtn} onPress={onPrev}>
          <Text style={RegistrationStyles.buttonText}>Back / തിരികെ</Text>
        </TouchableOpacity>
        <TouchableOpacity style={RegistrationStyles.primaryBtn} onPress={handleSave}>
          <Text style={RegistrationStyles.buttonText}>Next / അടുത്തത്</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

export default Step3Location;