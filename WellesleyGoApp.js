import * as React from 'react';
import { View, Text } from 'react-native';

import {
  createStaticNavigation,
  useNavigation,
} from '@react-navigation/native';
import { useState } from "react";
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import HomeScreen from './Components/HomeScreen.js'
import AeMapScreen from './Components/AeMapScreen.js'
import LogInScreen from './Components/LogInScreen.js'
import ProfileScreen from './Components/ProfileScreen.js'
import StateContext from './Components/StateContext.js';
import SignUpScreen from './Components/NewUserScreen.js'
import SettingScreen from './Components/SettingsScreen.js';
import TakePhotoScreen from './Components/TakePhotoScreen.js';
import EditPostScreen from './Components/EditPostScreen.js';
import GenTakePhoto from './Components/GenTakePhotoScreen.js';
import PostScreen from './Components/PostScreen.js';
import OtherProfileScreen from './Components/OtherProfileScreen.js';
import FilterScreen from './Components/FilterScreen.js';




const myScreens = createBottomTabNavigator({
  screens: {
    Home: HomeScreen,
    AeMap: AeMapScreen,
    GenProfile: ProfileScreen,
    Post: TakePhotoScreen,
    Take: GenTakePhoto,  
  },
  screenOptions: {
    headerShown:false,
    tabBarActiveTintColor: "white",
    tabBarActiveBackgroundColor: "#ffabcfff",
    tabBarStyle:{height:90}   
 },
  
  
})

const RootStack = createNativeStackNavigator({
  initialRouteName: 'LogIn',
  screens: {
    LogIn: {
      screen: LogInScreen,
      options: {
        headerShown:false,
        headerBackVisible: false
      }
    },
    WellesleyGO: {
      screen: myScreens,
      options: {
        headerShown: false,
        headerBackVisible: false
      
      }
    },
    NewUser: SignUpScreen,
    AddSettings: SettingScreen,
    Profile: LogInScreen,

    EditPost: {
      screen: EditPostScreen,
      options: {
        headerShown: false
      }
    },
    PostScreen: {
      screen: PostScreen
    },
    OtherProfileScreen: {
      screen: OtherProfileScreen
    },
    FilterScreen: {
      screen: FilterScreen,
      options: {
        headerShown: false
      }
    }
    

  },
  
});


const Navigation = createStaticNavigation(RootStack);

export default function App() {

  //const filterProps =  { selectedFilters, userSelectedTags };

  const [signedInUser, setSignedInUser] = useState(null);
  const signInUser = user => (setSignedInUser(user))
  const signOutUser = () => (setSignedInUser(null))

  const signedInProps = { signedInUser, signInUser, signOutUser, filterTags};

  const [filteredTags, setFilteredTags] = []
  //const signInUser = username => (setSignedInUser(username))
  const filterTags = tags => (setFilteredTags(tags))


  return (
    <StateContext.Provider value={signedInProps} >
      <Navigation 
      />
    </StateContext.Provider>  
  
  );
}
