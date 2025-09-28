import React, { useRef, useEffect, Profiler } from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';
import { View, Text, Animated, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTranslation } from 'react-i18next';
import DashboardScreen from '../screens/DashboardScreen.jsx';
import ActivityScreen from '../screens/ActivityScreen.jsx';
import ChatScreen from '../screens/ChatScreen.jsx';
import LearningScreen from '../screens/LearningScreen.jsx';
import SettingsScreen from '../screens/SettingsScreen.jsx';
import MarketPricesScreen from '../screens/MarketPrice.jsx';
import ProfileScreen from '../screens/ProfileScreen.jsx';

const { width } = Dimensions.get('window');
const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

// Modern Agricultural Color Palette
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
  shadow: 'rgba(10, 77, 60, 0.15)',
  inactive: "#64748B",
};

// Custom Tab Button Component with Animation
const CustomTabButton = ({ children, onPress, accessibilityState }) => {
  const focused = accessibilityState.selected;
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(0)).current;
  const colorAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (focused) {
      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 1,
          tension: 100,
          friction: 8,
          useNativeDriver: false,
        }),
        Animated.spring(slideAnim, {
          toValue: 1,
          tension: 120,
          friction: 8,
          useNativeDriver: false,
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
    outputRange: ['transparent', COLORS.mintFresh + '40'],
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
  const { t } = useTranslation();

  return (
    <View style={styles.tabBarContainer}>
      <LinearGradient
        colors={[COLORS.bgGradientStart, COLORS.bgGradientEnd]}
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
                // Reset the stack when switching tabs
                navigation.navigate({
                  name: route.name,
                  params: {
                    // Reset the stack to first screen
                    screen: route.name === 'Dashboard' ? 'DashboardHome' :
                           route.name === 'Activity' ? 'ActivityHome' :
                           route.name === 'Chat' ? 'ChatHome' :
                           route.name === 'Learning' ? 'LearningHome' :
                           'SettingsHome',
                  },
                });
              }
            };

            let iconName;
            let label = route.name;

            if (route.name === 'Dashboard') {
              iconName = isFocused ? 'home' : 'home-outline';
              label = t('dashboard');
            }
            else if (route.name === 'Activity') {
              iconName = isFocused ? 'bar-chart' : 'bar-chart-outline';
              label = t('activity');
            }
            else if (route.name === 'Chat') {
              iconName = isFocused ? 'chatbubbles' : 'chatbubbles-outline';
              label = t('chat');
            }
            else if (route.name === 'Learning') {
              iconName = isFocused ? 'book' : 'book-outline';
              label = t('learning');
            }
            else if (route.name === 'Market') {
              iconName = isFocused ? 'pricetag' : 'pricetag-outline';
              label = t('market');
            }

            let iconColor = isFocused ? COLORS.leafGreen : COLORS.inactive;
            let labelColor = isFocused ? COLORS.deepForest : COLORS.inactive;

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
                    color={iconColor}
                  />
                  <Text
                    style={{
                      fontSize: 11,
                      color: labelColor,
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

// Define nested Stack Navigators with proper reset behavior
const DashboardStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="DashboardHome" component={DashboardScreen} />
    <Stack.Screen name="Settings" component={SettingsScreen} />
    <Stack.Screen name="Profile" component={ProfileScreen} />
  </Stack.Navigator>
);

const ActivityStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="ActivityHome" component={ActivityScreen} />
  </Stack.Navigator>
);

const ChatStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="ChatHome" component={ChatScreen} />
  </Stack.Navigator>
);

const LearningStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="LearningHome" component={LearningScreen} />
  </Stack.Navigator>
);

const MarketStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="MarketPrices" component={MarketPricesScreen} />
  </Stack.Navigator>
);

export default function BottomTabNavigator() {
  const { t } = useTranslation();

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: { display: 'none' },
      }}
      tabBar={(props) => <CustomTabBar {...props} />}
    >
      <Tab.Screen name="Dashboard" component={DashboardStack} options={{ title: t('dashboard') }} />
      <Tab.Screen name="Activity" component={ActivityStack} options={{ title: t('activity') }} />
      <Tab.Screen name="Chat" component={ChatStack} options={{ title: t('chat') }} />
      <Tab.Screen name="Learning" component={LearningStack} options={{ title: t('learning') }} />
      <Tab.Screen name="Market" component={MarketStack} options={{ title: t('market') }} />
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
    backgroundColor: COLORS.goldHarvest,
    borderRadius: 2,
  },
  decorativeBorder: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: COLORS.mintFresh + '60',
  },
});