import React, { useState, useRef, useEffect } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  StyleSheet, 
  ActivityIndicator, 
  KeyboardAvoidingView, 
  Platform, 
  ScrollView, 
  Dimensions,
  Animated,
  StatusBar,
  ImageBackground
} from 'react-native';
import { auth } from '../firebase';
import { PhoneAuthProvider, signInWithCredential } from 'firebase/auth';
import { FirebaseRecaptchaVerifierModal } from 'expo-firebase-recaptcha';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../AuthContext';
import AsyncStorage from '@react-native-async-storage/async-storage';

const BACKGROUND_IMAGE = require('../assets/bgimg.jpg');
const { width, height } = Dimensions.get('window');

const COLORS = {
  deepForest: "#0A4D3C",
  leafGreen: "#16A34A",
  mintFresh: "#86EFAC",
  charcoal: "#1F2937",
  slate: "#64748B",
  cloud: "#F1F5F9",
  white: "#FFFFFF",
  goldHarvest: "#FCD34D",
  skyBlue: "#38BDF8",
  coral: "#FB7185",
  lavender: "#C084FC",
  bgGradientStart: "#FAFAFA",
  bgGradientEnd: "#F3F4F6",
}

function getFirebaseErrorMessage(error) {
  const code = error?.code || '';
  switch (code) {
    case 'auth/too-many-requests':
      return 'Too many attempts. Please try again later.';
    case 'auth/network-request-failed':
      return 'Network error. Please check your internet connection.';
    case 'auth/invalid-phone-number':
      return 'Invalid phone number. Please check and try again.';
    case 'auth/invalid-verification-code':
      return 'Invalid verification code. Please check and try again.';
    case 'auth/code-expired':
      return 'Verification code expired. Please request a new code.';
    case 'auth/user-disabled':
      return 'This user account has been disabled.';
    case 'auth/quota-exceeded':
      return 'SMS quota exceeded. Please try again later.';
    default:
      return 'Something went wrong. Please try again.';
  }
}

export default function PhoneSignInScreen({ navigation }) {
  const { setIsAuthenticated } = useAuth();
  const [phoneNumber, setPhoneNumber] = useState('');
  const [verificationId, setVerificationId] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [resendTimer, setResendTimer] = useState(0);
  const [resending, setResending] = useState(false);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;
  const recaptchaVerifier = useRef(null);
  const resendIntervalRef = useRef(null);

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
      })
    ]).start();
  }, []);

  useEffect(() => {
    if (resendTimer > 0) {
      resendIntervalRef.current = setInterval(() => {
        setResendTimer((prev) => {
          if (prev <= 1) {
            clearInterval(resendIntervalRef.current);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (resendIntervalRef.current) clearInterval(resendIntervalRef.current);
    };
  }, [resendTimer]);

  const handlePhoneChange = (text) => {
    setError('');
    let cleaned = text.replace(/\D/g, '');
    if (cleaned.length > 10) cleaned = cleaned.slice(0, 10);
    setPhoneNumber(cleaned);
  };

  const sendVerification = async (isResend = false) => {
    setError('');
    if (!phoneNumber || phoneNumber.length !== 10) {
      setError('Please enter a valid 10-digit Indian phone number.');
      return;
    }
    if (!/^[6-9]\d{9}$/.test(phoneNumber)) {
      setError('Phone number must start with 6, 7, 8, or 9.');
      return;
    }

    if (isResend) {
      setResending(true);
    } else {
      setLoading(true);
    }
    try {
      const phoneProvider = new PhoneAuthProvider(auth);
      const fullPhoneNumber = '+91' + phoneNumber;
      const verificationId = await phoneProvider.verifyPhoneNumber(
        fullPhoneNumber,
        recaptchaVerifier.current
      );
      setVerificationId(verificationId);
      setMessage('Verification Code Sent');
      setResendTimer(30);
    } catch (error) {
      setError(getFirebaseErrorMessage(error));
    } finally {
      if (isResend) {
        setResending(false);
      } else {
        setLoading(false);
      }
    }
  };

  const confirmVerification = async () => {
    setError('');
    if (!verificationCode) {
      setError('Please enter the verification code sent to your phone.');
      return;
    }
    if (!/^\d{6}$/.test(verificationCode)) {
      setError('Verification code must be 6 digits.');
      return;
    }

    setLoading(true);
    try {
      const credential = PhoneAuthProvider.credential(
        verificationId,
        verificationCode
      );
      const userCredential = await signInWithCredential(auth, credential);
      
      // Store authentication state
      await AsyncStorage.setItem('isAuthenticated', 'true');
      await AsyncStorage.setItem('userPhone', userCredential.user.phoneNumber);
      
      setMessage('Welcome to Krishi Sakhi! 🌱');
      setIsAuthenticated(true);

      const idToken = await userCredential.user.getIdToken();
      const response = await fetch('https://krishi-sakhi-umuz.onrender.com/api/profile/farmer', {
        method: 'GET',
        headers: {
          'Authorization': 'Bearer ' + idToken,
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();
      if (data.error === "Farmer not found") {
        navigation.navigate('Register', { phoneNumber: '+91' + phoneNumber });
      } else if (data.id) {
        // User will be automatically redirected to MainTabs via AuthContext
      } else {
        setError('Unexpected response from server. Please try again.');
      }
    } catch (error) {
      setError(getFirebaseErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  const getAnimatedStyle = () => ({
    opacity: fadeAnim,
    transform: [
      {
        translateY: slideAnim,
      },
    ],
  });

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
      
      <FirebaseRecaptchaVerifierModal
        ref={recaptchaVerifier}
        firebaseConfig={auth.app.options}
        attemptInvisibleVerification={true}
      />

      <ImageBackground
        source={BACKGROUND_IMAGE}
        style={styles.background}
        resizeMode="cover"
      >
        <View style={styles.darkOverlay} />
        
        <KeyboardAvoidingView 
          style={styles.keyboardView}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <ScrollView 
            contentContainerStyle={styles.scrollContainer}
            showsVerticalScrollIndicator={false}
          >
            <Animated.View style={[styles.header, getAnimatedStyle()]}>
              <View style={styles.logoContainer}>
                <Text style={styles.logoIcon}>🌱</Text>
                <View>
                  <Text style={styles.title}>Krishi Sakhi</Text>
                  <Text style={styles.subtitle}>Smart Agriculture</Text>
                </View>
              </View>
              <Text style={styles.welcomeText}>
                {!verificationId ? 'Welcome Back!' : 'Verify Your Number'}
              </Text>
            </Animated.View>

            <Animated.View
              style={[
                styles.card,
                { backgroundColor: 'rgba(255,255,255,0.7)' },
                getAnimatedStyle(),
              ]}
            >
              {!verificationId ? (
                <>
                  <View style={styles.cardHeader}>
                    <Text style={styles.cardTitle}>Continue with Phone</Text>
                    <Text style={styles.cardSubtitle}>
                      Enter your 10-digit phone number to sign in
                    </Text>
                  </View>

                  <View style={styles.inputContainer}>
                    <Text style={styles.inputLabel}>Phone Number</Text>
                    <View style={styles.phoneInputWrapper}>
                      <View style={styles.countryCode}>
                        <Text style={styles.countryCodeText}>+91</Text>
                      </View>
                      <TextInput
                        style={styles.phoneInput}
                        placeholder="9876543210"
                        value={phoneNumber}
                        onChangeText={handlePhoneChange}
                        keyboardType="number-pad"
                        autoComplete="tel"
                        placeholderTextColor={COLORS.slate}
                        maxLength={10}
                      />
                    </View>
                  </View>

                  {error ? (
                    <View style={styles.errorContainer}>
                      <Text style={styles.errorText}>⚠️ {error}</Text>
                    </View>
                  ) : null}

                  {loading ? (
                    <ActivityIndicator size="large" color={COLORS.leafGreen} style={styles.loader} />
                  ) : (
                    <TouchableOpacity 
                      style={[
                        styles.primaryButton,
                        (!phoneNumber || phoneNumber.length !== 10) && styles.buttonDisabled
                      ]}
                      onPress={() => sendVerification(false)}
                      disabled={!phoneNumber || phoneNumber.length !== 10}
                    >
                      <LinearGradient
                        colors={[COLORS.leafGreen, COLORS.deepForest]}
                        style={styles.buttonGradient}
                      >
                        <Text style={styles.primaryButtonText}>Send Verification Code</Text>
                      </LinearGradient>
                    </TouchableOpacity>
                  )}
                </>
              ) : (
                <>
                  <View style={styles.cardHeader}>
                    <Text style={styles.cardTitle}>Enter Verification Code</Text>
                    <Text style={styles.cardSubtitle}>
                      Sent to +91 {phoneNumber}
                    </Text>
                  </View>

                  <View style={styles.inputContainer}>
                    <Text style={styles.inputLabel}>Verification Code</Text>
                    <TextInput
                      style={styles.codeInput}
                      placeholder="Enter 6-digit code"
                      value={verificationCode}
                      onChangeText={setVerificationCode}
                      keyboardType="number-pad"
                      placeholderTextColor={COLORS.slate}
                      maxLength={6}
                    />
                  </View>

                  {error ? (
                    <View style={styles.errorContainer}>
                      <Text style={styles.errorText}>⚠️ {error}</Text>
                    </View>
                  ) : null}

                  {message ? (
                    <View style={styles.messageContainer}>
                      <Text style={styles.messageText}>✅ {message}</Text>
                    </View>
                  ) : null}

                  <View style={styles.resendContainer}>
                    <Text style={styles.resendText}>
                      Didn't receive the code?
                    </Text>
                    <TouchableOpacity
                      style={[
                        styles.resendButton,
                        (resendTimer > 0 || resending) && styles.buttonDisabled
                      ]}
                      onPress={() => sendVerification(true)}
                      disabled={resendTimer > 0 || resending}
                    >
                      <Text style={[
                        styles.resendButtonText,
                        (resendTimer > 0 || resending) && { color: COLORS.slate }
                      ]}>
                        {resending
                          ? 'Resending...'
                          : resendTimer > 0
                            ? `Resend OTP in ${resendTimer}s`
                            : 'Resend OTP'}
                      </Text>
                    </TouchableOpacity>
                  </View>

                  {loading ? (
                    <ActivityIndicator size="large" color={COLORS.leafGreen} style={styles.loader} />
                  ) : (
                    <>
                      <TouchableOpacity 
                        style={[
                          styles.primaryButton,
                          !verificationCode && styles.buttonDisabled
                        ]}
                        onPress={confirmVerification}
                        disabled={!verificationCode}
                      >
                        <LinearGradient
                          colors={[COLORS.leafGreen, COLORS.deepForest]}
                          style={styles.buttonGradient}
                        >
                          <Text style={styles.primaryButtonText}>Verify & Continue</Text>
                        </LinearGradient>
                      </TouchableOpacity>

                      <TouchableOpacity 
                        style={styles.secondaryButton}
                        onPress={() => {
                          setVerificationId('');
                          setVerificationCode('');
                          setMessage('');
                          setError('');
                          setResendTimer(0);
                        }}
                      >
                        <Text style={styles.secondaryButtonText}>← Change Phone Number</Text>
                      </TouchableOpacity>
                    </>
                  )}
                </>
              )}

              <View style={styles.footer}>
                <Text style={styles.footerText}>
                  By continuing, you agree to our{' '}
                  <Text style={styles.footerLink}>Terms of Service</Text> and{' '}
                  <Text style={styles.footerLink}>Privacy Policy</Text>
                </Text>
              </View>
            </Animated.View>
          </ScrollView>
        </KeyboardAvoidingView>
      </ImageBackground>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  background: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  darkOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
  },
  keyboardView: {
    flex: 1,
  },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 40,
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  logoIcon: {
    fontSize: 40,
    marginRight: 12,
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
    color: COLORS.white,
    letterSpacing: -0.5,
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 5,
  },
  subtitle: {
    fontSize: 14,
    color: COLORS.cloud,
    marginTop: 2,
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
  welcomeText: {
    fontSize: 18,
    color: COLORS.white,
    fontWeight: '600',
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
  card: {
    borderRadius: 24,
    padding: 32,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  cardHeader: {
    marginBottom: 32,
  },
  cardTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.charcoal,
    marginBottom: 8,
    textAlign: 'center',
  },
  cardSubtitle: {
    fontSize: 14,
    color: COLORS.slate,
    textAlign: 'center',
    lineHeight: 20,
  },
  inputContainer: {
    marginBottom: 24,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.charcoal,
    marginBottom: 8,
  },
  phoneInputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  countryCode: {
    backgroundColor: COLORS.cloud,
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: COLORS.cloud,
  },
  countryCodeText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.charcoal,
  },
  phoneInput: {
    flex: 1,
    marginLeft: 12,
    backgroundColor: COLORS.cloud,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 16,
    fontSize: 16,
    color: COLORS.charcoal,
    borderWidth: 2,
    borderColor: COLORS.cloud,
    fontWeight: '500',
  },
  codeInput: {
    backgroundColor: COLORS.cloud,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 16,
    fontSize: 16,
    color: COLORS.charcoal,
    borderWidth: 2,
    borderColor: COLORS.cloud,
    fontWeight: '500',
    textAlign: 'center',
    letterSpacing: 8,
  },
  primaryButton: {
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 16,
    shadowColor: COLORS.leafGreen,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  buttonGradient: {
    paddingVertical: 18,
    paddingHorizontal: 24,
    alignItems: 'center',
  },
  primaryButtonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  buttonDisabled: {
    opacity: 0.6,
    shadowColor: 'transparent',
  },
  secondaryButton: {
    paddingVertical: 16,
    alignItems: 'center',
  },
  secondaryButtonText: {
    color: COLORS.slate,
    fontSize: 14,
    fontWeight: '600',
  },
  loader: {
    marginVertical: 20,
  },
  errorContainer: {
    backgroundColor: COLORS.coral + '15',
    padding: 16,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.coral,
    marginBottom: 20,
  },
  errorText: {
    color: COLORS.coral,
    fontSize: 14,
    fontWeight: '500',
  },
  messageContainer: {
    backgroundColor: COLORS.leafGreen + '15',
    padding: 16,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.leafGreen,
    marginBottom: 20,
  },
  messageText: {
    color: COLORS.leafGreen,
    fontSize: 14,
    fontWeight: '500',
  },
  resendContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    justifyContent: 'center',
  },
  resendText: {
    fontSize: 14,
    color: COLORS.slate,
    marginRight: 8,
  },
  resendButton: {
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 8,
  },
  resendButtonText: {
    color: COLORS.leafGreen,
    fontWeight: '600',
    fontSize: 14,
  },
  footer: {
    marginTop: 24,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: COLORS.cloud,
  },
  footerText: {
    color: COLORS.slate,
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 16,
  },
  footerLink: {
    color: COLORS.leafGreen,
    fontWeight: '600',
  },
});