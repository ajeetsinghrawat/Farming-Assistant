import React, { useState } from 'react';
import { View, Text, TouchableOpacity, TextInput, ScrollView } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { RegistrationStyles, Colors } from './RegistrationStyles';

const Step6Practices = ({ formData, updateFormData, onNext, onPrev }) => {
  // Log formData to debug
  console.log('Step6Practices formData:', formData);

  // Safe access to formData properties
  const safeFormData = {
    fertilizers: Array.isArray(formData?.fertilizers) ? formData.fertilizers : [],
    pesticides: Array.isArray(formData?.pesticides) ? formData.pesticides : [],
    organicPractices: formData?.organicPractices || false,
    experience: formData?.experience || '',
  };

  const [selectedFertilizers, setSelectedFertilizers] = useState(safeFormData.fertilizers);
  const [selectedPesticides, setSelectedPesticides] = useState(safeFormData.pesticides);
  const [organicPractices, setOrganicPractices] = useState(safeFormData.organicPractices);
  const [experience, setExperience] = useState(safeFormData.experience);

  const fertilizerOptions = ['Urea', 'DAP', 'NPK', 'Organic Compost', 'None'];
  const pesticideOptions = ['Neem Oil', 'Chemical Pesticides', 'Bio-Pesticides', 'None'];

  const toggleSelection = (item, currentList, setList) => {
    const updatedList = currentList.includes(item)
      ? currentList.filter((i) => i !== item)
      : [...currentList, item];
    setList(updatedList);
  };

  const handleSave = () => {
    updateFormData({
      fertilizers: selectedFertilizers,
      pesticides: selectedPesticides,
      organicPractices,
      experience,
    });
    onNext();
  };

  return (
    <ScrollView style={RegistrationStyles.stepContainer}>
      <Text style={{ fontSize: 24, fontWeight: 'bold', color: Colors.textPrimary, marginBottom: 16 }}>
        Farming Practices / കൃഷി രീതികൾ
      </Text>

      <View style={RegistrationStyles.formGroup}>
        <Text style={RegistrationStyles.formLabel}>Fertilizers Used / ഉപയോഗിക്കുന്ന വളങ്ങൾ</Text>
        <View style={RegistrationStyles.buttonRow}>
          {fertilizerOptions.map((item) => (
            <TouchableOpacity
              key={item}
              style={[
                RegistrationStyles.cropBtn,
                selectedFertilizers.includes(item) && RegistrationStyles.cropBtnSelected,
              ]}
              onPress={() => toggleSelection(item, selectedFertilizers, setSelectedFertilizers)}
            >
              <Text style={{ color: Colors.textPrimary }}>{item}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={RegistrationStyles.formGroup}>
        <Text style={RegistrationStyles.formLabel}>Pesticides Used / ഉപയോഗിക്കുന്ന കീടനാശിനികൾ</Text>
        <View style={RegistrationStyles.buttonRow}>
          {pesticideOptions.map((item) => (
            <TouchableOpacity
              key={item}
              style={[
                RegistrationStyles.cropBtn,
                selectedPesticides.includes(item) && RegistrationStyles.cropBtnSelected,
              ]}
              onPress={() => toggleSelection(item, selectedPesticides, setSelectedPesticides)}
            >
              <Text style={{ color: Colors.textPrimary }}>{item}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={RegistrationStyles.formGroup}>
        <Text style={RegistrationStyles.formLabel}>Organic Practices / ഓർഗാനിക് രീതികൾ</Text>
        <Picker
          selectedValue={organicPractices ? 'Yes' : 'No'}
          onValueChange={(value) => setOrganicPractices(value === 'Yes')}
          style={RegistrationStyles.formInput}
        >
          <Picker.Item label="Yes / അതെ" value="Yes" />
          <Picker.Item label="No / ഇല്ല" value="No" />
        </Picker>
      </View>

      <View style={RegistrationStyles.formGroup}>
        <Text style={RegistrationStyles.formLabel}>Farming Experience (Years) / കൃഷി പരിചയം (വർഷങ്ങൾ)</Text>
        <TextInput
          style={RegistrationStyles.formInput}
          value={experience}
          onChangeText={setExperience}
          placeholder="Enter years of experience"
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

export default Step6Practices;