import React, { useMemo, useState } from 'react';
import { View, Text } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { RegistrationStyles } from './RegistrationStyles';
import { RegistrationLayout } from './RegistrationLayout';
import Step1Welcome from './Step1Welcome';
import Step2FarmerDetails from './Step2FarmerDetails';
import Step3Location from './Step3Location';
import Step4FarmDetails from './Step4FarmDetails';
import Step5CropInfo from './Step5CropInfo';
import Step6Practices from './Step6Practices';
import Step7Confirmation from './Step7Confirmation';

const Stack = createNativeStackNavigator();

const RegistrationFlow = () => {
  // Centralized form state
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

  // Ordered steps configuration
  const steps = useMemo(
    () => [
      { name: 'Welcome', component: Step1Welcome, showInProgress: false, label: 'Welcome' },
      { name: 'Farmer', component: Step2FarmerDetails, showInProgress: true, label: 'Farmer' },
      { name: 'Location', component: Step3Location, showInProgress: true, label: 'Location' },
      { name: 'Farm', component: Step4FarmDetails, showInProgress: true, label: 'Farm' },
      { name: 'Crops', component: Step5CropInfo, showInProgress: true, label: 'Crops' },
      { name: 'Practices', component: Step6Practices, showInProgress: true, label: 'Practices' },
      { name: 'Confirm', component: Step7Confirmation, showInProgress: true, label: 'Confirm' },
    ],
    []
  );

  // Calculate current step and progress
  const getCurrentIndex = (routeName) => {
    const index = steps.findIndex((step) => step.name === routeName);
    return index >= 0 ? index : 0;
  };

  const totalSteps = steps.filter((s) => s.showInProgress).length;

  return (
    <RegistrationLayout>
      <Stack.Navigator
        initialRouteName="Welcome"
        screenOptions={{ headerShown: false }}
      >
        {steps.map((step, index) => (
          <Stack.Screen
            key={step.name}
            name={step.name}
            options={{ title: step.label }}
          >
            {({ navigation, route }) => {
              const currentIndex = getCurrentIndex(route.name);
              const showProgress = steps[currentIndex]?.showInProgress === true;
              const stepNumberForDisplay = Math.max(1, currentIndex);
              const percent = currentIndex <= 0
                ? 0
                : Math.min(100, Math.round((stepNumberForDisplay / totalSteps) * 100));

              return (
                <View style={[RegistrationStyles.registrationContainer, { flex: 1 }]}>
                  {showProgress && (
                    <>
                      <View style={RegistrationStyles.progressBar}>
                        <View
                          style={[RegistrationStyles.progressFill, { width: `${percent}%` }]}
                        />
                      </View>
                      <Text style={RegistrationStyles.stepIndicator}>
                        Step {stepNumberForDisplay} of {totalSteps}
                      </Text>
                    </>
                  )}
                  <step.component
                    formData={formData}
                    updateFormData={updateFormData}
                    onNext={() => navigation.navigate(steps[Math.min(currentIndex + 1, steps.length - 1)].name)}
                    onPrev={index > 0 ? () => navigation.navigate(steps[currentIndex - 1].name) : undefined}
                  />
                </View>
              );
            }}
          </Stack.Screen>
        ))}
      </Stack.Navigator>
    </RegistrationLayout>
  );
};

export default RegistrationFlow;