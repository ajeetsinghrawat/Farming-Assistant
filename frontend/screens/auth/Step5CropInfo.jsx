import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { RegistrationStyles, Colors } from './RegistrationStyles';

const Step5CropInfo = ({ formData, updateFormData, onNext, onPrev }) => {
  // Log formData to debug
  console.log('Step5CropInfo formData:', formData);

  // Safe access to formData properties
  const safeFormData = {
    primaryCrops: Array.isArray(formData?.primaryCrops) ? formData.primaryCrops : [],
    secondaryCrops: Array.isArray(formData?.secondaryCrops) ? formData.secondaryCrops : [],
    seasonalPattern: formData?.seasonalPattern || '',
  };

  const [selectedPrimaryCrops, setSelectedPrimaryCrops] = useState(safeFormData.primaryCrops);
  const [selectedSecondaryCrops, setSelectedSecondaryCrops] = useState(safeFormData.secondaryCrops);
  const [seasonalPattern, setSeasonalPattern] = useState(safeFormData.seasonalPattern);

  // Kerala-specific crops
  const cropOptions = [
    'Rakthasaali Rice',
    'Coconut',
    'Rubber',
    'Cardamom',
    'Black Pepper',
    'Banana',
    'Tapioca',
    'Jackfruit',
    'Ginger',
    'Turmeric',
  ];

  const seasonalPatterns = ['Virippu (Apr-Aug)', 'Mundakan (Sep-Jan)', 'Punja (Dec-Apr)', 'Year-Round'];

  const toggleSelection = (item, currentList, setList) => {
    const updatedList = currentList.includes(item)
      ? currentList.filter((i) => i !== item)
      : [...currentList, item];
    setList(updatedList);
  };

  const handleSave = () => {
    updateFormData({
      primaryCrops: selectedPrimaryCrops,
      secondaryCrops: selectedSecondaryCrops,
      seasonalPattern,
    });
    onNext();
  };

  return (
    <ScrollView style={RegistrationStyles.stepContainer}>
      <Text style={{ fontSize: 24, fontWeight: 'bold', color: Colors.textPrimary, marginBottom: 16 }}>
        Crop Information / വിള വിവരങ്ങൾ
      </Text>

      <View style={RegistrationStyles.formGroup}>
        <Text style={RegistrationStyles.formLabel}>Primary Crops / പ്രാഥമിക വിളകൾ</Text>
        <View style={RegistrationStyles.buttonRow}>
          {cropOptions.map((item) => (
            <TouchableOpacity
              key={item}
              style={[
                RegistrationStyles.cropBtn,
                selectedPrimaryCrops.includes(item) && RegistrationStyles.cropBtnSelected,
              ]}
              onPress={() => toggleSelection(item, selectedPrimaryCrops, setSelectedPrimaryCrops)}
            >
              <Text style={{ color: Colors.textPrimary }}>{item}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={RegistrationStyles.formGroup}>
        <Text style={RegistrationStyles.formLabel}>Secondary Crops / ദ്വിതീയ വിളകൾ</Text>
        <View style={RegistrationStyles.buttonRow}>
          {cropOptions.map((item) => (
            <TouchableOpacity
              key={item}
              style={[
                RegistrationStyles.cropBtn,
                selectedSecondaryCrops.includes(item) && RegistrationStyles.cropBtnSelected,
              ]}
              onPress={() => toggleSelection(item, selectedSecondaryCrops, setSelectedSecondaryCrops)}
            >
              <Text style={{ color: Colors.textPrimary }}>{item}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={RegistrationStyles.formGroup}>
        <Text style={RegistrationStyles.formLabel}>Seasonal Pattern / സീസണൽ പാറ്റേൺ</Text>
        <Picker
          selectedValue={seasonalPattern}
          onValueChange={(value) => setSeasonalPattern(value)}
          style={RegistrationStyles.formInput}
        >
          <Picker.Item label="Select a pattern" value="" />
          {seasonalPatterns.map((pattern) => (
            <Picker.Item key={pattern} label={pattern} value={pattern} />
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

export default Step5CropInfo;