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
import EditPostScreen from './Components/EditPostScreen.js';
import GenTakePhoto from './Components/GenTakePhotoScreen.js';
import PostScreen from './Components/PostScreen.js';
import OtherProfileScreen from './Components/OtherProfileScreen.js';
import FilterScreen from './Components/FilterScreen.js';
import LeaderboardScreen from './Components/LeaderboardScreen.js';
import AnimalCollection from './Components/AnimalCollection.js';
import { Ionicons } from '@expo/vector-icons';
import { useFonts } from 'expo-font';
import styles, { COLORS } from './styles.js';


//Marie worked on the ui of the bottom tab navigator

const Tab = createBottomTabNavigator();

function myScreens() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarShowLabel: false,

        tabBarStyle: {
          backgroundColor: COLORS.darkGreen,
          height: 100,
          borderTopWidth: 0,
          paddingHorizontal: 30,
          paddingTop: 25,
        },

        tabBarIcon: ({ focused }) => {
          let iconName;

          if (route.name === 'Home') iconName = 'home-sharp';
          else if (route.name === 'AeMap') iconName = 'location-sharp';
          else if (route.name === 'Post') iconName = 'add';
          else if (route.name === 'GenProfile') iconName = 'person-sharp';

          return (
            <View
              style={{
                width: 60,
                height: 60,
                borderRadius: 30,
                backgroundColor: focused ? '#000' : '#fff',
                justifyContent: 'center',
                alignItems: 'center',
              }}
            >
              <Ionicons
                name={iconName}
                size={30}
                color={focused ? '#fff' : '#000'}
              />
            </View>
          );
        },
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="AeMap" component={AeMapScreen} />
      <Tab.Screen name="Post" component={GenTakePhoto} />
      <Tab.Screen name="GenProfile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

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
    NewUser: {
    screen: SignUpScreen,
    options: {
        headerShown: false,
        headerBackVisible: false
      }
    },
    AddSettings: {
      screen: SettingScreen,
      options: {
        headerShown: false,
        headerBackVisible: false
      
      }
    },
    Profile: LogInScreen,

    EditPost: {
      screen: EditPostScreen,
      options: {
        headerShown: false
      }
    },
    PostScreen: {
      screen: PostScreen,
      options: {
        headerShown: false
      }
    },
    OtherProfileScreen: {
      screen: OtherProfileScreen,
      options: {
        headerShown: false,
        headerBackVisible: false
      }
    },
    FilterScreen: {
      screen: FilterScreen,
      options: {
        headerShown: false,
        setFilters: () =>{}
      }
    },
    Leaderboard: {
      screen: LeaderboardScreen,
      options: {
        headerShown: false,
        headerBackVisible: false
      }
    },
    Animals: {
      screen: AnimalCollection,
      options: {
        headerShown: false,
        headerBackVisible: false
      }
    },
    ProfileScreen: {
      screen: ProfileScreen,
      options: {
        headerShown: false,
        headerBackVisible: false
      }
    }
    

  },
  
});


const Navigation = createStaticNavigation(RootStack);

export default function App() {

  //const filterProps =  { selectedFilters, userSelectedTags };
  const [filteredTags, setFilteredTags] = useState(["cats"]);

  //setFilteredTags(["test"])
  
  const [signedInUser, setSignedInUser] = useState(null);
  const signInUser = user => (setSignedInUser(user))
  const signOutUser = () => (setSignedInUser(null))
  const filterTags = tags => (setFilteredTags(tags))



  const signedInProps = { signedInUser, signInUser, signOutUser, filterTags, filteredTags,setFilteredTags};

  
  const [fontsLoaded] = useFonts({
    'PoppinsBold': require('./assets/fonts/poppins.bold.ttf'),
    'CanvaSans': require('./assets/fonts/CanvaSans-VF.ttf')
  });

  return (
    <StateContext.Provider value={signedInProps} >
      <Navigation 
      />
    </StateContext.Provider>  
  
  );
}
