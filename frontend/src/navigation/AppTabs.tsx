import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { CreatePostScreen } from '../screens/CreatePostScreen';
import { FeedScreen } from '../screens/FeedScreen';
import { ProfileScreen } from '../screens/ProfileScreen';
import { useTheme } from '../theme/ThemeContext';
import { TabsParamList } from './types';

const Tab = createBottomTabNavigator<TabsParamList>();

type IconName = 'home' | 'home-outline' | 'add-circle' | 'add-circle-outline' | 'person' | 'person-outline';

const ICONS: Record<keyof TabsParamList, { active: IconName; idle: IconName; label: string }> = {
  Feed: { active: 'home', idle: 'home-outline', label: 'Feed' },
  Create: { active: 'add-circle', idle: 'add-circle-outline', label: 'Create' },
  Profile: { active: 'person', idle: 'person-outline', label: 'Profile' },
};

/** Bottom tab bar: Feed, Create, Profile. */
export function AppTabs() {
  const { colors } = useTheme();
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
        tabBarLabel: ICONS[route.name].label,
        tabBarIcon: ({ focused, color, size }) => (
          <Ionicons name={focused ? ICONS[route.name].active : ICONS[route.name].idle} size={size} color={color} />
        ),
      })}>
      <Tab.Screen name="Feed" component={FeedScreen} />
      <Tab.Screen name="Create" component={CreatePostScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}
