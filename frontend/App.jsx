import React, { useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import Step1Welcome from './screens/auth/Step1Welcome';
import Step2FarmerDetails from './screens/auth/Step2FarmerDetails';
import Step3Location from './screens/auth/Step3Location';
import Step4FarmDetails from './screens/auth/Step4FarmDetails';
import Step5CropInfo from './screens/auth/Step5CropInfo';
import Step6Practices from './screens/auth/Step6Practices';
import Step7Confirmation from './screens/auth/Step7Confirmation';

const Stack = createNativeStackNavigator();

const MenuScreen = ({ navigation }) => {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    age: '',
    language: 'malayalam',
    state: 'kerala',
    district: '',
    village: '',
    pincode: '',
    coordinates: { lat: '', lng: '' },
    landSize: '',
    landUnit: 'acres',
    soilType: '',
    irrigationType: '',
    waterSource: '',
    primaryCrops: [],
    secondaryCrops: [],
    seasonalPattern: '',
    fertilizers: [],
    pesticides: [],
    organicPractices: false,
    experience: '',
  });

  const updateFormData = (stepData) => setFormData((prev) => ({ ...prev, ...stepData }));

  const steps = [
    { name: 'Step1Welcome', label: 'Step 1: Welcome', component: Step1Welcome },
    { name: 'Step2FarmerDetails', label: 'Step 2: Farmer Details', component: Step2FarmerDetails },
    { name: 'Step3Location', label: 'Step 3: Location', component: Step3Location },
    { name: 'Step4FarmDetails', label: 'Step 4: Farm Details', component: Step4FarmDetails },
    { name: 'Step5CropInfo', label: 'Step 5: Crop Info', component: Step5CropInfo },
    { name: 'Step6Practices', label: 'Step 6: Practices', component: Step6Practices },
    { name: 'Step7Confirmation', label: 'Step 7: Confirmation', component: Step7Confirmation },
  ];

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Krishi Sakhi: Test Registration Steps</Text>
      {steps.map((step) => (
        <TouchableOpacity
          key={step.name}
          style={styles.button}
          onPress={() => navigation.navigate(step.name, { formData, updateFormData })}
        >
          <Text style={styles.buttonText}>{step.label}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
};

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Menu" component={MenuScreen} />
        <Stack.Screen name="Step1Welcome" component={Step1Welcome} />
        <Stack.Screen name="Step2FarmerDetails" component={Step2FarmerDetails} />
        <Stack.Screen name="Step3Location" component={Step3Location} />
        <Stack.Screen name="Step4FarmDetails" component={Step4FarmDetails} />
        <Stack.Screen name="Step5CropInfo" component={Step5CropInfo} />
        <Stack.Screen name="Step6Practices" component={Step6Practices} />
        <Stack.Screen name="Step7Confirmation" component={Step7Confirmation} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ecf39e', // 60% color
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#132a13', // 10% color
    marginBottom: 24,
    textAlign: 'center',
  },
  button: {
    backgroundColor: '#90a955', // 30% color
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    marginVertical: 8,
    width: '80%',
    alignItems: 'center',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});