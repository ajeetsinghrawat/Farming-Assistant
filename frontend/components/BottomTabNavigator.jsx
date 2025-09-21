import React, { useRef, useEffect } from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { View, Text, Animated, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import DashboardScreen from '../screens/DashboardScreen.jsx';
import ActivityScreen from '../screens/ActivityScreen.jsx';
import ChatScreen from '../screens/ChatScreen.jsx';
import ProfileScreen from '../screens/ProfileScreen.jsx';
import SettingsScreen from '../screens/SettingsScreen.jsx';

const { width } = Dimensions.get('window');
const Tab = createBottomTabNavigator();

// Color Palette
const COLORS = {
  primary: '#fefae0',      // Warm cream
  secondary: '#606c38',    // Olive green
  accent: '#dda15e',       // Warm orange
  darkGreen: '#283618',    // Dark green
  warmBrown: '#bc6c25',    // Warm brown
  inactive: '#9ca3af',     // Muted gray
  shadow: 'rgba(40, 54, 24, 0.15)',
};

// Custom Tab Button Component with Animation
const CustomTabButton = ({ children, onPress, accessibilityState }) => {
  const focused = accessibilityState.selected;

  // Animated values
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(0)).current;
  const colorAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (focused) {
      // Animate scale, slide, and background color (JS-driven)
      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 1,
          tension: 100,
          friction: 8,
          useNativeDriver: false, // must be false for combined animations
        }),
        Animated.spring(slideAnim, {
          toValue: 1,
          tension: 120,
          friction: 8,
          useNativeDriver: false, // must be false
        }),
        Animated.timing(colorAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: false,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 0,
          tension: 100,
          friction: 8,
          useNativeDriver: false,
        }),
        Animated.spring(slideAnim, {
          toValue: 0,
          tension: 120,
          friction: 8,
          useNativeDriver: false,
        }),
        Animated.timing(colorAnim, {
          toValue: 0,
          duration: 200,
          useNativeDriver: false,
        }),
      ]).start();
    }
  }, [focused]);

  const animatedBackgroundColor = colorAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['transparent', COLORS.accent + '20'],
  });

  const animatedScale = scaleAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.1],
  });

  const animatedSlide = slideAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -3],
  });

  return (
    <TouchableOpacity
      onPress={onPress}
      style={styles.customTabButton}
      activeOpacity={0.7}
    >
      <Animated.View
        style={[
          styles.tabButtonContainer,
          {
            backgroundColor: animatedBackgroundColor,
            transform: [
              { scale: animatedScale },
              { translateY: animatedSlide },
            ],
          },
        ]}
      >
        {children}
        {focused && (
          <Animated.View
            style={[
              styles.activeIndicator,
              {
                transform: [{ scaleX: slideAnim }],
              },
            ]}
          />
        )}
      </Animated.View>
    </TouchableOpacity>
  );
};

// Custom Tab Bar Component
const CustomTabBar = ({ state, descriptors, navigation }) => {
  return (
    <View style={styles.tabBarContainer}>
      <LinearGradient
        colors={[COLORS.primary, 'rgba(254, 250, 224, 0.95)']}
        style={styles.tabBarGradient}
      >
        <View style={styles.tabBar}>
          {state.routes.map((route, index) => {
            const { options } = descriptors[route.key];
            const isFocused = state.index === index;

            const onPress = () => {
              const event = navigation.emit({
                type: 'tabPress',
                target: route.key,
                canPreventDefault: true,
              });

              if (!isFocused && !event.defaultPrevented) {
                navigation.navigate(route.name);
              }
            };

            // Icon mapping
            let iconName;
            let label = route.name;
            
            if (route.name === 'Dashboard') iconName = isFocused ? 'home' : 'home-outline';
            else if (route.name === 'Activity') iconName = isFocused ? 'bar-chart' : 'bar-chart-outline';
            else if (route.name === 'Chat') iconName = isFocused ? 'chatbubbles' : 'chatbubbles-outline';
            else if (route.name === 'Profile') iconName = isFocused ? 'person' : 'person-outline';
            else if (route.name === 'Settings') iconName = isFocused ? 'settings' : 'settings-outline';

            return (
              <CustomTabButton
                key={route.key}
                onPress={onPress}
                accessibilityState={{ selected: isFocused }}
              >
                <View style={styles.iconContainer}>
                  <Ionicons
                    name={iconName}
                    size={24}
                    color={isFocused ? COLORS.accent : COLORS.inactive}
                  />
                  <Text
                    style={{
                      fontSize: 11,
                      color: isFocused ? COLORS.darkGreen : COLORS.inactive,
                      fontWeight: isFocused ? '700' : '500',
                      transform: [{ scale: isFocused ? 1 : 0.9 }],
                      textAlign: 'center',
                    }}
                  >
                    {label}
                  </Text>
                </View>
              </CustomTabButton>
            );
          })}
        </View>
      </LinearGradient>
      <View style={styles.decorativeBorder} />
    </View>
  );
};

export default function BottomTabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: { display: 'none' },
      }}
      tabBar={(props) => <CustomTabBar {...props} />}
    >
      <Tab.Screen name="Dashboard" component={DashboardScreen} />
      <Tab.Screen name="Activity" component={ActivityScreen} />
      <Tab.Screen name="Chat" component={ChatScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
      <Tab.Screen name="Settings" component={SettingsScreen} />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  tabBarContainer: {
    position: 'relative',
    bottom: 0,
    left: 0,
    right: 0,
    elevation: 20,
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 1,
    shadowRadius: 12,
  },
  tabBarGradient: {
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    paddingBottom: 20,
    paddingTop: 15,
  },
  tabBar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingHorizontal: 10,
  },
  customTabButton: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
  },
  tabButtonContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 20,
    minHeight: 60,
    position: 'relative',
    width: '100%',
  },
  iconContainer: { alignItems: 'center', justifyContent: 'center' },
  activeIndicator: {
    position: 'absolute',
    top: 0,
    height: 3,
    width: 30,
    backgroundColor: COLORS.accent,
    borderRadius: 2,
  },
  decorativeBorder: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: COLORS.accent + '30',
  },
});
