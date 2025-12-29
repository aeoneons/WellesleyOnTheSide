/**
 * SettingsScreen.js
 * 
 * Authors: Marie, Jessalyn 
 * Submission Date: 2025-12-28
 * 
 * Purpose:
 * - Allows users to edit their profile information: username, bio, and profile picture.
 * - Users can change one, multiple, or all fields at once.
 * - Changes are saved to Firestore and immediately reflected in the user's profile.
 * - Updates author names on existing posts if the username is changed.
 *
 * Primary authorship:
 * - Jessalyn: Base component structure and logic
 * - Marie: Styling and selective updating of username, bio, or profile picture
 *
 * Features:
 * - Image picker integration for updating profile picture
 * - Username uniqueness check
 * - Updates Firestore document for profile and existing posts
 * - Keyboard handling with KeyboardAvoidingView
 *
 * GenAI use:
 * - ChatGPT (GPT-5.2): assisted with documentation
 * 
 * @returns {JSX.Element} Rendered SettingsScreen component
 */

import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, Image } from 'react-native';
import { Button, SegmentedButtons } from 'react-native-paper'
import { useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import MapView, { Marker } from 'react-native-maps';
import posts from '../TestingData/posts';
import { TextInput } from 'react-native-paper';
import { useState, useContext, useEffect } from 'react';
import { getAllDocs, db, getDocFromBase } from '../firebaseInit-nonPersistentAuth';
import StateContext from './StateContext';
import { doc, setDoc } from 'firebase/firestore';
import { storage } from '../firebaseConfig';
import * as ImagePicker from 'expo-image-picker';
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { auth } from '../firebaseInit-nonPersistentAuth';
import { signOut } from 'firebase/auth';
import styles, { COLORS } from '../styles.js';
import { TouchableOpacity } from 'react-native';
import { KeyboardAvoidingView, Platform, ScrollView } from 'react-native';

/**
 * SettingsScreen Component
 *
 * Displays a screen allowing the user to edit their profile:
 * - Profile picture
 * - Username
 * - Bio
 *
 * State:
 * - newUsername: string storing the new username input
 * - newBio: string storing the new bio input
 * - newPhoto: string (URI) for the newly selected profile picture
 * - profileData: current profile data fetched from Firestore
 *
 * Context:
 * - signedInUser: retrieved from StateContext, represents currently authenticated user
 *
 * Firestore usage:
 * - Fetches profile document ('Profiles/{user.email}')
 * - Updates profile document with new username, bio, and/or photo
 * - Updates author names in existing posts if username changes
 *
 * Image handling:
 * - Uses Expo ImagePicker to select an image from the device
 * - Uploads selected image to Firebase Storage and retrieves download URL
 *
 * @returns {JSX.Element} SettingsScreen UI
 */
export default function SettingScreen() {
    const [newUsername, setNewUsername] = useState('');
    const [newBio, setNewBio] = useState('');
    const [newPhoto, setNewPhoto] = useState(null)
    const navigation = useNavigation()
    const [profileData, setProfileData] = useState({})
    // Retrieve signed-in user from global StateContext
    const screenProps = useContext(StateContext);
    const signedInProps = screenProps
    const user = signedInProps.signedInUser

    /**
     * getProfileData
     *
     * Fetches the profile document from Firestore and stores it in state
     */
    async function getProfileData() {
        const profile = await getDocFromBase('Profiles', user.email)
        setProfileData(profile)
    }

    /**
     * changeName
     *
     * Updates the author field of a single post in Firestore
     *
     * @param {string} postID - ID of the post to update
     * @param {string} username - New username to set as Author
     */
    async function changeName(postID, username) {
        const postRef = doc(db, 'Posts', postID)
        await setDoc(postRef, {Author: username}, {merge: true})
    }

    /**
     * changeOldPostName
     *
     * Updates all existing posts authored by the user with a new username
     *
     * @param {string} username - New username to set on all posts
     */
    async function changeOldPostName(username) {
        const needToChange = profileData.Posts
        needToChange.forEach((post) => changeName(post, username))
    }

    /**
     * useEffect: Fetch profile data on mount
     */
    useEffect(() => {
        getProfileData()
      }, []);

    

    /**
     * handleSave
     *
     * Saves changes to Firestore:
     * - Updates username, bio, and optionally profile picture
     * - Checks for username uniqueness
     * - Updates author field on existing posts if username changes
     * - Navigates back to previous screen on success
     */
    async function handleSave() {
        const allDocs = await getAllDocs('Profiles')
        const userNameData = allDocs.map((doc) => doc.data).map((data) => data.UserName)

        // if the user puts nothing for the new username, assume they want to keep the previous username
        const finalUsername = newUsername.trim() === '' ? profileData.UserName : newUsername.trim();
        // if the user puts nothing for the new bio, assume they want to keep the previous bio
        const finalBio = newBio.trim() === '' ? profileData.Summary : newBio.trim();

        if (finalUsername !== profileData.UserName && userNameData.includes(newUsername)) {
            alert('Username already taken!'); 
            return;
        }
        
        const userProfile = doc(db, 'Profiles', user.email)
        
        if (newPhoto !== null) {
            try {
                  // convert local photo to blob
                  const response = await fetch(newPhoto);
                  const blob = await response.blob();
            
                  // upload to Firebase Storage
                  const path = `posts/${user.email}.jpg`;
                  const storageRef = ref(storage, path);
                  await uploadBytes(storageRef, blob);
                  const photoURL = await getDownloadURL(storageRef);

                  setDoc(userProfile, {UserName: finalUsername, Summary: finalBio, PhotoURL: photoURL}, {merge: true})
                  console.log('Setting New Photo')
            
            } catch (error) {
                console.log("error posting:", error);
            }
        console.log('YAAY')
        } else {
            setDoc(userProfile, {UserName: finalUsername, Summary: finalBio}, {merge: true})
        }
            if (finalUsername !== profileData.UserName) {changeOldPostName(finalUsername)}
        navigation.goBack()
    }

    /**
     * pickImage
     *
     * Opens device image library for the user to select a new profile picture
     * Stores the local URI in state
     */
    const pickImage = async () => {
        
        let result = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ImagePicker.MediaTypeOptions.Images,
          quality: 1,
        });
    
        if (!result.canceled) {
            console.log('AJ')
          setNewPhoto(result.assets[0].uri)
        }
      };

// ------------------- Render -------------------

  return (
    <KeyboardAvoidingView
    style={{ flex: 1 }}
    behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
    <ScrollView
        contentContainerStyle={{ padding: 20 }}
        keyboardShouldPersistTaps="handled"
        style={{
        flex: 1,
        backgroundColor: COLORS.darkGreen,
        padding: 10,
        }}
    >

        <TouchableOpacity
            onPress={pickImage}
            activeOpacity={0.8}
            style={{
                alignItems: 'center',
                marginBottom: 30,
            }}
            >
            <Image
                source={{
                uri: newPhoto ?? profileData.PhotoURL,
                }}
                style={{
                width: 120,
                height: 120,
                borderRadius: 24,
                backgroundColor: '#fff',
                marginBottom: 15,
                marginTop: 80
                }}
            />

            <Text
                style={{
                fontSize: 25,
                fontFamily: 'PoppinsBold',
                color: 'white',
                }}
            >
                Edit profile picture
            </Text>
            </TouchableOpacity>

        <View
        style={{
            backgroundColor: 'white',
            borderRadius: 20,
            padding: 20,
            shadowRadius: 8,
            elevation: 4,
        }}
        >
        <Text
            style={{
            fontSize: 20,
            fontFamily: 'PoppinsBold',
            color: '#555',
            marginBottom: 10,
            }}
        >
            Username:
        </Text>

        <TextInput
            value={newUsername}
            onChangeText={setNewUsername}
            placeholder= {profileData.UserName}
            style={{
            backgroundColor: '#f6f6f6',
            }}
        />
        <Text
            style={{
            fontSize: 20,
            fontFamily: 'PoppinsBold',
            color: '#555',
            marginBottom: 10,
            marginTop: 10,
            }}
        >
            Bio:
        </Text>

        <TextInput
            value={newBio}
            onChangeText={setNewBio}
            placeholder= {profileData.Summary}
            multiline
            style={{
            backgroundColor: '#f6f6f6',
            }}
        />
        <View
            style={{
                flexDirection: 'row',
                gap: 12,
                marginTop: 20,
            }}
            >
            <TouchableOpacity
                onPress={() => navigation.goBack()}
                style={{
                flex: 1,
                paddingVertical: 12,
                borderRadius: 20,
                backgroundColor: COLORS.red,
                alignItems: 'center',
                }}
            >
                <Text style={{ fontFamily: 'PoppinsBold', color: 'white', fontSize: 16 }}>
                Cancel
                </Text>
            </TouchableOpacity>

            <TouchableOpacity
                onPress={handleSave}
                style={{
                flex: 1,
                paddingVertical: 12,
                borderRadius: 20,
                backgroundColor: '#0d4f19',
                alignItems: 'center',
                }}
            >
                <Text style={{ fontFamily: 'PoppinsBold', color: 'white', fontSize: 16 }}>
                Save changes
                </Text>
            </TouchableOpacity>
            </View>
        </View>
    </ScrollView>
    </KeyboardAvoidingView>
    );
}
