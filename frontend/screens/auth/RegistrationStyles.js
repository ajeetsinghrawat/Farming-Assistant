import { StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

export const Colors = {
  primary: '#90a955', // 30% color for buttons, cards
  primaryLight: '#a3b18a',
  primaryDark: '#344e41',
  secondary: '#4f772d',
  accent: '#132a13', // 10% color for text, accents
  error: '#F44336',
  warning: '#FF9800',
  success: '#4CAF50',
  info: '#2196F3',
  textPrimary: '#132a13', // 10% color for primary text
  textSecondary: '#344e41',
  textLight: '#9E9E9E',
  textWhite: '#FFFFFF',
  bgPrimary: '#FFFFFF',
  bgSecondary: '#F8F9FA',
  bgLight: '#FAFAFA',
  bgCard: '#90a955', // 30% color for cards
  bgPage: '#ecf39e', // 60% color for background
  borderColor: '#E0E0E0',
  borderFocus: '#4CAF50',
  borderError: '#F44336',
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const Radius = {
  sm: 6,
  md: 8,
  lg: 12,
  xl: 16,
  full: 50,
};

export const Shadows = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 4,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 24,
    elevation: 8,
  },
};

export const RegistrationStyles = StyleSheet.create({
  registrationApp: {
    flex: 1,
    backgroundColor: Colors.bgPage, // 60% color
    padding: Spacing.md,
    fontFamily: 'System', // Default system font
  },
  registrationContainer: {
    flex: 1,
    width: '93%',
    maxWidth: 500,
    alignSelf: 'center',
    justifyContent: 'flex-start',
    alignItems: 'center',
    backgroundColor: 'transparent',
  },
  progressBar: {
    width: '100%',
    maxWidth: 500,
    height: 8,
    backgroundColor: Colors.borderColor,
    borderRadius: Radius.full,
    marginVertical: Spacing.md,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: Colors.primary, // 30% color
    borderRadius: Radius.full,
  },
  stepIndicator: {
    textAlign: 'center',
    color: Colors.textSecondary,
    fontWeight: '500',
    fontSize: 14,
    marginBottom: Spacing.lg,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    width: '100%',
  },
  stepContainer: {
    backgroundColor: Colors.bgCard, // 30% color
    padding: Spacing.lg,
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: Colors.borderColor,
    ...Shadows.lg,
    width: '100%',
    maxWidth: 500,
    alignSelf: 'center',
  },
  welcomeContent: {
    alignItems: 'center',
    padding: Spacing.lg,
  },
  benefitsList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginVertical: Spacing.md,
  },
  benefitItem: {
    width: '48%',
    padding: Spacing.sm,
    backgroundColor: Colors.bgLight,
    borderRadius: Radius.md,
    marginBottom: Spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
  },
  formGroup: {
    marginBottom: Spacing.md,
  },
  formLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: Colors.textPrimary, // 10% color
    marginBottom: Spacing.xs,
  },
  formInput: {
    borderWidth: 1,
    borderColor: Colors.borderColor,
    borderRadius: Radius.md,
    padding: Spacing.sm,
    fontSize: 16,
    color: Colors.textPrimary,
    backgroundColor: Colors.bgPrimary,
  },
  formInputError: {
    borderColor: Colors.borderError,
  },
  errorText: {
    color: Colors.error,
    fontSize: 12,
    marginTop: Spacing.xs,
  },
  buttonGroup: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: Spacing.xl,
    gap: Spacing.sm,
  },
  primaryBtn: {
    backgroundColor: Colors.primary, // 30% color
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderRadius: Radius.md,
    flex: 1,
    alignItems: 'center',
  },
  secondaryBtn: {
    backgroundColor: Colors.bgSecondary,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderRadius: Radius.md,
    flex: 1,
    alignItems: 'center',
  },
  buttonText: {
    color: Colors.textWhite,
    fontSize: 16,
    fontWeight: '600',
  },
  cropBtn: {
    padding: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.borderColor,
    borderRadius: Radius.md,
    margin: Spacing.xs,
  },
  cropBtnSelected: {
    backgroundColor: Colors.primaryLight,
    borderColor: Colors.primary,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 18,
    justifyContent: 'center',
    marginTop: Spacing.xl,
    flexWrap: 'wrap',
  },
  fullBtn: {
    width: 300,
    minHeight: 56,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primary, // 30% color
    ...Shadows.md,
  },
});

// Gradient component for background
export const GradientBackground = ({ children }) => (
  <LinearGradient
    colors={['#ecf39e', '#F1F8E9']} // 60% color to light variant
    style={RegistrationStyles.registrationApp}
  >
    {children}
  </LinearGradient>
);