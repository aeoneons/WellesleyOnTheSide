import * as React from 'react';
import { View, Text } from 'react-native';

import {
  createStaticNavigation,
  useNavigation,
} from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import HomeScreen from './Screens/HomeScreen'
import AeMapScreen from './Screens/AeMapScreen'
import LogInScreen from './Screens/LogInScreen'
import ProfileScreen from './Screens/ProfileScreen'



const myScreens = createBottomTabNavigator({
  screens: {
    Home: HomeScreen,
    AeMap: AeMapScreen,
    Profile: LogInScreen
  }
})

const RootStack = createNativeStackNavigator({
  initialRouteName: 'LogIn',
  screens: {
    LogIn: {
      screen: LogInScreen,
      options: {
        headerBackVisible: false
      }
    },
    WellesleyGO: {
      screen: myScreens,
      options: {
        headerBackVisible: false
      }
    }
  },
});


const Navigation = createStaticNavigation(RootStack);

export default function App() {
  return <Navigation />;
}
