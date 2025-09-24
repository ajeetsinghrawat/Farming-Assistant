import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { MaterialIcons, FontAwesome } from '@expo/vector-icons';
import { RegistrationStyles, Colors } from './RegistrationStyles';

const Step1Welcome = ({ onNext }) => {
  const navigation = useNavigation();

  // const handleLogin = () => {
  //   navigation.navigate('Login'); // Commented out to avoid navigation to undefined route
  // };

  return (
    <View style={RegistrationStyles.stepContainer}>
      <View style={RegistrationStyles.welcomeContent}>
        <Text style={{ fontSize: 24, fontWeight: 'bold', color: Colors.textPrimary, marginBottom: 8 }}>
          🌱 Krishi Sakhi വിലകോം
        </Text>
        <Text style={{ fontSize: 18, color: Colors.textSecondary, marginBottom: 16 }}>
          Your Digital Farming Companion
        </Text>

        <View style={RegistrationStyles.benefitsList}>
          <View style={RegistrationStyles.benefitItem}>
            <MaterialIcons name="phone-android" size={24} color={Colors.accent} style={{ marginRight: 8 }} />
            <Text style={{ color: Colors.textPrimary, fontSize: 14 }}>
              Simple farming advice in Malayalam
            </Text>
          </View>
          <View style={RegistrationStyles.benefitItem}>
            <MaterialIcons name="cloud" size={24} color={Colors.accent} style={{ marginRight: 8 }} />
            <Text style={{ color: Colors.textPrimary, fontSize: 14 }}>
              Weather alerts & reminders
            </Text>
          </View>
          <View style={RegistrationStyles.benefitItem}>
            <FontAwesome name="money" size={24} color={Colors.accent} style={{ marginRight: 8 }} />
            <Text style={{ color: Colors.textPrimary, fontSize: 14 }}>
              Market prices & government schemes
            </Text>
          </View>
          <View style={RegistrationStyles.benefitItem}>
            <MaterialIcons name="people" size={24} color={Colors.accent} style={{ marginRight: 8 }} />
            <Text style={{ color: Colors.textPrimary, fontSize: 14 }}>
              Personalized farming support
            </Text>
          </View>
        </View>

        <Text style={{ color: Colors.textSecondary, textAlign: 'center', marginVertical: 16 }}>
          Join thousands of Kerala farmers using Krishi Sakhi for better harvests!
        </Text>

        <View style={RegistrationStyles.buttonRow}>
          <TouchableOpacity style={RegistrationStyles.fullBtn} onPress={onNext}>
            <Text style={{ color: Colors.textWhite, fontSize: 16, fontWeight: '700', textAlign: 'center' }}>
              START REGISTRATION /{'\n'}രജിസ്ട്രേഷൻ ആരംഭിക്കുക
            </Text>
          </TouchableOpacity>
          {/* <TouchableOpacity style={RegistrationStyles.fullBtn} onPress={handleLogin}>
            <Text style={{ color: Colors.textWhite, fontSize: 16, fontWeight: '700', textAlign: 'center' }}>
              HAVE AN ACCOUNT? LOGIN /{'\n'}അക്കൗണ്ട് ഉണ്ടോ? ലോഗിൻ
            </Text>
          </TouchableOpacity> */}
        </View>
      </View>
    </View>
  );
};

export default Step1Welcome;