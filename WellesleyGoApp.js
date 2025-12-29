/**
 * App.js
 *
 * Author(s): Jessalyn, Marie, Imara, 
 * Submission Date: 2025-12-29
 *
 * Purpose:
 * - Serve as the root entry point for the React Native application
 * - Configure global navigation (stack + bottom tabs)
 * - Provide application-wide state via StateContext
 * - Manage signed-in user state and tag-based filtering state
 *
 * Primary authorship:
 * - Navigation structure and context wiring written collaboratively
 * - Bottom tab navigator UI primarily implemented by Marie with initail implementation 
 *   by Jessalyn and initial design by Imara
 *
 * Attribution (non-AI):
 * - React Navigation patterns referenced from official documentation:
 *   https://reactnavigation.org/docs/getting-started
 * - Bottom tab icon patterns adapted from Expo + Ionicons examples
 *
 * Modifications:
 * - Added StateContext to share signed-in user and filter state across screens
 * - Introduced FilterScreen and tag-based filtering support
 * - Integrated custom fonts using expo-font
 *
 * GenAI use:
 * - ChatGPT (GPT-5.2): assisted with documentation
 */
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

/**
 * Bottom tab navigator used once a user is signed in.
 *
 * Tabs:
 * - Home: Main feed / landing screen
 * - AeMap: Map-based content view
 * - Post: Create a new post (camera flow)
 * - GenProfile: Signed-in user's profile
 *
 * UI behavior:
 * - Custom circular tab icons
 * - Focused tab highlighted with inverted colors
 * - No headers or labels displayed
 *
 * @returns {JSX.Element} Bottom tab navigator
 */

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

        /**
         * Dynamically render icons based on route name.
         * Focused tabs invert background and icon color.
         */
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

/**
 * Root stack navigator for the entire app.
 *
 * Handles:
 * - Authentication flow (LogIn, NewUser)
 * - Main app navigation (WellesleyGO → Bottom Tabs)
 * - Modal-style and full-screen routes (Filter, EditPost, Leaderboard, etc.)
 *
 * Navigation structure:
 * LogIn → WellesleyGO (Bottom Tabs)
 * 
 * Additional Screens:
 *        ↳ FilterScreen
 *        ↳ Leaderboard
 *        ↳ Animals
 *        ↳ OtherProfileScreen
 */
const RootStack = createNativeStackNavigator({
  initialRouteName: 'LogIn',
  screens: {
    LogIn: {
      screen: LogInScreen,
      options: {
        headerShown: false,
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
        setFilters: () => { }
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

/**
 * App component (root component).
 *
 * Responsibilities:
 * - Initialize global application state
 * - Provide StateContext to all child screens
 * - Load custom fonts before rendering UI
 * - Render root navigation container
 *
 * @returns {JSX.Element} Application root
 *
 * @modifies {React.State}
 * - signedInUser: current authenticated user
 * - filteredTags: active tag filters applied across the app
 *
 * @provides {Context}
 * - StateContext with authentication + filtering utilities
 */
export default function App() {

  /** Tag-based filter state (shared across screens) */
  const [filteredTags, setFilteredTags] = useState([]);

  /** Signed-in user state */
  const [signedInUser, setSignedInUser] = useState(null);

  /** Authentication helpers */
  const signInUser = user => (setSignedInUser(user))
  const signOutUser = () => (setSignedInUser(null))

  /** Filter helper (legacy wrapper around setFilteredTags) */
  const filterTags = tags => (setFilteredTags(tags))


  /**
   * Object passed through StateContext.
   * Accessible by all screens via useContext(StateContext).
   */
  const signedInProps = { signedInUser, signInUser, signOutUser, filterTags, filteredTags, setFilteredTags };

  /** Load custom fonts used throughout the app */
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
