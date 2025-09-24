import React from 'react';
import { View } from 'react-native';
import { GradientBackground, RegistrationStyles } from './RegistrationStyles';

export function RegistrationLayout({ children }) {
  return (
    <GradientBackground>
      <View style={RegistrationStyles.registrationContainer}>
        {children}
      </View>
    </GradientBackground>
  );
}