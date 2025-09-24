import React, { useState } from 'react';
import { View, Text, TextInput, ScrollView, TouchableOpacity } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { RegistrationStyles, Colors } from './RegistrationStyles';

const Step2FarmerDetails = ({ formData, updateFormData, onNext, onPrev }) => {
  // Log formData to debug
  console.log('Step2FarmerDetails formData:', formData);

  // Safe access to formData properties
  const safeFormData = {
    name: formData?.name || '',
    phone: formData?.phone || '',
    email: formData?.email || '',
    age: formData?.age || '',
    language: formData?.language || 'malayalam',
  };

  const [name, setName] = useState(safeFormData.name);
  const [phone, setPhone] = useState(safeFormData.phone);
  const [email, setEmail] = useState(safeFormData.email);
  const [age, setAge] = useState(safeFormData.age);
  const [language, setLanguage] = useState(safeFormData.language);

  const languageOptions = ['Malayalam', 'English'];

  const handleSave = () => {
    updateFormData({
      name,
      phone,
      email,
      age,
      language,
    });
    onNext();
  };

  return (
    <ScrollView style={RegistrationStyles.stepContainer}>
      <Text style={{ fontSize: 24, fontWeight: 'bold', color: Colors.textPrimary, marginBottom: 16 }}>
        Farmer Details / കർഷക വിവരങ്ങൾ
      </Text>

      <View style={RegistrationStyles.formGroup}>
        <Text style={RegistrationStyles.formLabel}>Name / പേര്</Text>
        <TextInput
          style={RegistrationStyles.formInput}
          value={name}
          onChangeText={setName}
          placeholder="Enter your name"
          placeholderTextColor={Colors.textLight}
        />
      </View>

      <View style={RegistrationStyles.formGroup}>
        <Text style={RegistrationStyles.formLabel}>Phone / ഫോൺ</Text>
        <TextInput
          style={RegistrationStyles.formInput}
          value={phone}
          onChangeText={setPhone}
          placeholder="Enter phone number"
          placeholderTextColor={Colors.textLight}
          keyboardType="phone-pad"
        />
      </View>

      <View style={RegistrationStyles.formGroup}>
        <Text style={RegistrationStyles.formLabel}>Email / ഇമെയിൽ</Text>
        <TextInput
          style={RegistrationStyles.formInput}
          value={email}
          onChangeText={setEmail}
          placeholder="Enter email (optional)"
          placeholderTextColor={Colors.textLight}
          keyboardType="email-address"
        />
      </View>

      <View style={RegistrationStyles.formGroup}>
        <Text style={RegistrationStyles.formLabel}>Age / പ്രായം</Text>
        <TextInput
          style={RegistrationStyles.formInput}
          value={age}
          onChangeText={setAge}
          placeholder="Enter age"
          placeholderTextColor={Colors.textLight}
          keyboardType="numeric"
        />
      </View>

      <View style={RegistrationStyles.formGroup}>
        <Text style={RegistrationStyles.formLabel}>Language / ഭാഷ</Text>
        <Picker
          selectedValue={language}
          onValueChange={(value) => setLanguage(value)}
          style={RegistrationStyles.formInput}
        >
          <Picker.Item label="Select language" value="" />
          {languageOptions.map((lang) => (
            <Picker.Item key={lang} label={lang} value={lang.toLowerCase()} />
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

export default Step2FarmerDetails;