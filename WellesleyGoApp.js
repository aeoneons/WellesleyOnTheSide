import * as React from 'react';
import { View, Text } from 'react-native';

import {
  createStaticNavigation,
  useNavigation,
} from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import HomeScreen from './Screens/HomeScreen'
import AeMapScreen from './Screens/AeMapScreen'
import LogIn from './Screens/LogIn'

const RootStack = createNativeStackNavigator({
  initialRouteName: 'Login',
  screens: {
    Home: HomeScreen,
    AeMap: AeMapScreen,
    Login : LogIn,
  },
});

const Navigation = createStaticNavigation(RootStack);

export default function App() {
  return <Navigation />;
}
