import * as React from 'react';
import { View, Text } from 'react-native';

import {
  createStaticNavigation,
  useNavigation,
} from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import HomeScreen from './Screens/HomeScreen'
import AeMapScreen from './Screens/AeMapScreen'
import LogInScreen from './Screens/LogInScreen'
import NewUserScreen from './Screens/NewUserScreen'

const RootStack = createNativeStackNavigator({
  initialRouteName: 'LogIn',
  screens: {
    Home: {
      screen: HomeScreen,
    },
    AeMap: AeMapScreen,
    LogIn: LogInScreen,
    NewUser: NewUserScreen
  },
});

const Navigation = createStaticNavigation(RootStack);

export default function App() {
  return <Navigation />;
}
