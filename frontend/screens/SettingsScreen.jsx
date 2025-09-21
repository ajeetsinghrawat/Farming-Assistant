import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Switch,
  ScrollView,
  Dimensions,
  Animated,
  Linking,
  StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Moon, Sun, Globe, CircleHelp as HelpCircle, MessageCircle, Info, LogOut, ChevronRight, Github, ExternalLink } from 'lucide-react-native';

const { width, height } = Dimensions.get('window');

export default function SettingsScreen() {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [language, setLanguage] = useState('English');

  const fadeAnim = useState(new Animated.Value(0))[0];
  const slideAnim = useState(new Animated.Value(50))[0];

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

  const toggleDarkMode = () => setIsDarkMode(!isDarkMode);
  const handleLogout = () => console.log('Logout pressed!');
  const handleLanguageChange = (lang) => setLanguage(lang);
  const openHelp = () => Linking.openURL('https://github.com/ankitkuniyal/Krishi-Sakhi');
  const goToFAQ = () => console.log('Navigate to FAQ');

  const languages = ['English', 'Hindi', 'Marathi', 'Assamese', 'Gujarati'];

  // Color palettes
  const COLORS = isDarkMode
    ? {
        primary: '#1c1b16',
        card: '#2e2c24',
        accent: '#d4a93b',
        text: { primary: '#f3f2e7', secondary: '#cfcbb6', muted: '#a9a58f' },
        border: '#d4a93b',
        overlay: 'rgba(28,27,22,0.9)',
      }
    : {
        primary: '#f3f2e7',
        card: '#dbddd0',
        accent: '#ae802e',
        text: { primary: '#283618', secondary: '#606c38', muted: '#7a7553' },
        border: '#ae802e',
        overlay: 'rgba(243,242,231,0.95)',
      };

  const SettingCard = ({ children, style = {} }) => (
    <View style={[styles.settingCard, { 
      backgroundColor: COLORS.card,
      shadowColor: isDarkMode ? '#000' : COLORS.text.primary,
      borderWidth: isDarkMode ? 1 : 0,
      borderColor: COLORS.border,
    }, style]}>
      {children}
    </View>
  );

  const SettingRow = ({ icon, title, subtitle, onPress, rightContent, showArrow = false }) => (
    <TouchableOpacity 
      style={styles.settingRow} 
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.settingRowLeft}>
        <View style={[styles.iconContainer, { backgroundColor: COLORS.accent + '15' }]}>
          {icon}
        </View>
        <View style={styles.settingTextContainer}>
          <Text style={[styles.settingTitle, { color: COLORS.text.primary }]}>
            {title}
          </Text>
          {subtitle && (
            <Text style={[styles.settingSubtitle, { color: COLORS.text.muted }]}>
              {subtitle}
            </Text>
          )}
        </View>
      </View>
      <View style={styles.settingRowRight}>
        {rightContent}
        {showArrow && (
          <ChevronRight 
            size={20} 
            color={COLORS.text.muted} 
            style={{ marginLeft: 8 }} 
          />
        )}
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={[styles.container, { backgroundColor: COLORS.primary }]}>
      <StatusBar 
        barStyle={isDarkMode ? 'light-content' : 'dark-content'} 
        backgroundColor={COLORS.primary}
      />

      {/* Header */}
      <LinearGradient
        colors={isDarkMode 
          ? [COLORS.accent + '20', COLORS.primary] 
          : [COLORS.accent + '08', COLORS.primary]
        }
        style={styles.header}
      >
        <Text style={[styles.headerTitle, { color: COLORS.text.primary }]}>
          Settings
        </Text>
        <Text style={[styles.headerSubtitle, { color: COLORS.text.secondary }]}>
          Customize your experience
        </Text>
      </LinearGradient>

      <Animated.View style={{ 
        flex: 1, 
        opacity: fadeAnim,
        transform: [{ translateY: slideAnim }]
      }}>
        <ScrollView 
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Appearance Section */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: COLORS.text.secondary }]}>
              APPEARANCE
            </Text>
            
            <SettingCard>
              <SettingRow
                icon={isDarkMode ? 
                  <Moon size={20} color={COLORS.accent} /> : 
                  <Sun size={20} color={COLORS.accent} />
                }
                title="Dark Mode"
                subtitle={isDarkMode ? 'Dark theme enabled' : 'Light theme enabled'}
                rightContent={
                  <Switch
                    value={isDarkMode}
                    onValueChange={toggleDarkMode}
                    trackColor={{ 
                      false: COLORS.border, 
                      true: COLORS.accent + '40' 
                    }}
                    thumbColor={isDarkMode ? COLORS.accent : COLORS.card}
                  />
                }
              />
            </SettingCard>
          </View>

          {/* Language Section */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: COLORS.text.secondary }]}>
              LANGUAGE
            </Text>
            
            <SettingCard>
              <View style={styles.languageSection}>
                <SettingRow
                  icon={<Globe size={20} color={COLORS.accent} />}
                  title="Language"
                  subtitle={`Currently set to ${language}`}
                />
                
                <View style={styles.languageGrid}>
                  {languages.map((lang) => (
                    <TouchableOpacity
                      key={lang}
                      style={[
                        styles.languageButton,
                        {
                          backgroundColor: language === lang ? COLORS.accent : COLORS.card,
                          borderColor: language === lang ? COLORS.accent : COLORS.border,
                        },
                      ]}
                      onPress={() => handleLanguageChange(lang)}
                      activeOpacity={0.8}
                    >
                      <Text style={[
                        styles.languageButtonText,
                        { 
                          color: language === lang ? '#ffffff' : COLORS.text.primary,
                          fontWeight: language === lang ? '600' : '500'
                        }
                      ]}>
                        {lang}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            </SettingCard>
          </View>

          {/* Support Section */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: COLORS.text.secondary }]}>
              SUPPORT
            </Text>
            
            <SettingCard>
              <SettingRow
                icon={<Github size={20} color={COLORS.accent} />}
                title="Help & GitHub"
                subtitle="View source code and documentation"
                onPress={openHelp}
                rightContent={<ExternalLink size={16} color={COLORS.text.muted} />}
                showArrow
              />
            </SettingCard>

            <SettingCard style={{ marginTop: 12 }}>
              <SettingRow
                icon={<MessageCircle size={20} color={COLORS.accent} />}
                title="FAQ"
                subtitle="Frequently asked questions"
                onPress={goToFAQ}
                showArrow
              />
            </SettingCard>
          </View>

          {/* About Section */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: COLORS.text.secondary }]}>
              ABOUT
            </Text>
            
            <SettingCard>
              <View style={styles.aboutSection}>
                <SettingRow
                  icon={<Info size={20} color={COLORS.accent} />}
                  title="About this app"
                  subtitle="Built with ❤️ by the development team"
                />
                
                <View style={styles.teamSection}>
                  <Text style={[styles.teamTitle, { color: COLORS.text.primary }]}>
                    Development Team
                  </Text>
                  {[
                    'Ankit Kuniyal',
                    'Sanjana Sonagara', 
                    'Saksham Mathur',
                    'Shreyas Jha',
                    'Ajeet Singh Rawat',
                    'Saranga Borghain'
                  ].map((name) => (
                    <View key={name} style={styles.teamMember}>
                      <View style={[styles.teamDot, { backgroundColor: COLORS.accent }]} />
                      <Text style={[styles.teamName, { color: COLORS.text.secondary }]}>
                        {name}
                      </Text>
                    </View>
                  ))}
                </View>
              </View>
            </SettingCard>
          </View>
        </ScrollView>
      </Animated.View>

      {/* Logout Button */}
      <View style={[styles.logoutContainer, { backgroundColor: COLORS.overlay }]}>
        <TouchableOpacity
          style={[styles.logoutButton, { backgroundColor: isDarkMode ? '#bc4e0e' : COLORS.accent }]}
          onPress={handleLogout}
          activeOpacity={0.9}
        >
          <LogOut size={20} color="#ffffff" style={{ marginRight: 8 }} />
          <Text style={styles.logoutText}>Sign Out</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingTop: 60, paddingHorizontal: 24, paddingBottom: 24 },
  headerTitle: { fontSize: 32, fontWeight: 'bold', marginBottom: 4 },
  headerSubtitle: { fontSize: 16, opacity: 0.8 },
  scrollContent: { paddingHorizontal: 20, paddingBottom: 120 },
  section: { marginBottom: 24 },
  sectionTitle: { fontSize: 12, fontWeight: '600', letterSpacing: 1, marginBottom: 12, marginLeft: 4 },
  settingCard: { borderRadius: 16, marginBottom: 12, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 8, elevation: 3 },
  settingRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16 },
  settingRowLeft: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  iconContainer: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  settingTextContainer: { flex: 1 },
  settingTitle: { fontSize: 16, fontWeight: '600', marginBottom: 2 },
  settingSubtitle: { fontSize: 14 },
  settingRowRight: { flexDirection: 'row', alignItems: 'center' },
  languageSection: { padding: 0 },
  languageGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingHorizontal: 16, paddingBottom: 16, marginTop: 12 },
  languageButton: { paddingVertical: 8, paddingHorizontal: 16, borderRadius: 20, borderWidth: 1.5, minWidth: 80, alignItems: 'center' },
  languageButtonText: { fontSize: 14 },
  aboutSection: { padding: 0 },
  teamSection: { paddingHorizontal: 16, paddingBottom: 16, marginTop: 12 },
  teamTitle: { fontSize: 16, fontWeight: '600', marginBottom: 12 },
  teamMember: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  teamDot: { width: 6, height: 6, borderRadius: 3, marginRight: 12 },
  teamName: { fontSize: 15 },
  logoutContainer: { position: 'absolute', bottom: 0, left: 0, right: 0, padding: 20, paddingBottom: 40 },
  logoutButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 16, borderRadius: 14, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 6 },
  logoutText: { color: '#ffffff', fontSize: 16, fontWeight: '600' },
});
