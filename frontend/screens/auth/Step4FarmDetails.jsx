import React, { useState } from 'react';
import { View, Text, TextInput, ScrollView } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { TouchableOpacity } from 'react-native';
import { RegistrationStyles, Colors } from './RegistrationStyles';

const Step4FarmDetails = ({ formData, updateFormData, onNext, onPrev }) => {
  // Log formData to debug
  console.log('Step4FarmDetails formData:', formData);

  // Safe access to formData properties
  const safeFormData = {
    landSize: formData?.landSize || '',
    landUnit: formData?.landUnit || 'acres',
    soilType: formData?.soilType || '',
    irrigationType: formData?.irrigationType || '',
    waterSource: formData?.waterSource || '',
  };

  const [landSize, setLandSize] = useState(safeFormData.landSize);
  const [landUnit, setLandUnit] = useState(safeFormData.landUnit);
  const [soilType, setSoilType] = useState(safeFormData.soilType);
  const [irrigationType, setIrrigationType] = useState(safeFormData.irrigationType);
  const [waterSource, setWaterSource] = useState(safeFormData.waterSource);

  const landUnitOptions = ['Acres', 'Hectares', 'Square Meters'];
  const soilTypeOptions = ['Laterite', 'Alluvial', 'Black Soil', 'Red Soil'];
  const irrigationTypeOptions = ['Canal', 'Drip', 'Sprinkler', 'Rainfed'];
  const waterSourceOptions = ['Well', 'Canal', 'River', 'Rainwater Harvesting'];

  const handleSave = () => {
    updateFormData({
      landSize,
      landUnit,
      soilType,
      irrigationType,
      waterSource,
    });
    onNext();
  };

  return (
    <ScrollView style={RegistrationStyles.stepContainer}>
      <Text style={{ fontSize: 24, fontWeight: 'bold', color: Colors.textPrimary, marginBottom: 16 }}>
        Farm Details / ഫാം വിവരങ്ങൾ
      </Text>

      <View style={RegistrationStyles.formGroup}>
        <Text style={RegistrationStyles.formLabel}>Land Size / ഭൂമിയുടെ വലിപ്പം</Text>
        <TextInput
          style={RegistrationStyles.formInput}
          value={landSize}
          onChangeText={setLandSize}
          placeholder="Enter land size (e.g., 2.5)"
          placeholderTextColor={Colors.textLight}
          keyboardType="numeric"
        />
      </View>

      <View style={RegistrationStyles.formGroup}>
        <Text style={RegistrationStyles.formLabel}>Land Unit / ഭൂമി യൂണിറ്റ്</Text>
        <Picker
          selectedValue={landUnit}
          onValueChange={(value) => setLandUnit(value)}
          style={RegistrationStyles.formInput}
        >
          <Picker.Item label="Select unit" value="" />
          {landUnitOptions.map((unit) => (
            <Picker.Item key={unit} label={unit} value={unit} />
          ))}
        </Picker>
      </View>

      <View style={RegistrationStyles.formGroup}>
        <Text style={RegistrationStyles.formLabel}>Soil Type / മണ്ണിന്റെ തരം</Text>
        <Picker
          selectedValue={soilType}
          onValueChange={(value) => setSoilType(value)}
          style={RegistrationStyles.formInput}
        >
          <Picker.Item label="Select soil type" value="" />
          {soilTypeOptions.map((type) => (
            <Picker.Item key={type} label={type} value={type} />
          ))}
        </Picker>
      </View>

      <View style={RegistrationStyles.formGroup}>
        <Text style={RegistrationStyles.formLabel}>Irrigation Type / ജലസേചന തരം</Text>
        <Picker
          selectedValue={irrigationType}
          onValueChange={(value) => setIrrigationType(value)}
          style={RegistrationStyles.formInput}
        >
          <Picker.Item label="Select irrigation type" value="" />
          {irrigationTypeOptions.map((type) => (
            <Picker.Item key={type} label={type} value={type} />
          ))}
        </Picker>
      </View>

      <View style={RegistrationStyles.formGroup}>
        <Text style={RegistrationStyles.formLabel}>Water Source / ജലസ്രോതസ്സ്</Text>
        <Picker
          selectedValue={waterSource}
          onValueChange={(value) => setWaterSource(value)}
          style={RegistrationStyles.formInput}
        >
          <Picker.Item label="Select water source" value="" />
          {waterSourceOptions.map((source) => (
            <Picker.Item key={source} label={source} value={source} />
          ))}
        </Picker>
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

export default Step4FarmDetails;