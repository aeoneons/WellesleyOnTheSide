/**
 * SettingsScreen.js
 * 
 * Authors: Marie, Jessalyn 
 * Submission Date: 2025-12-28
 * 
 * Purpose:
 * This screen allows the user to edit their own profile: their username, bio,
 * and/or profile picture. Users may elect to edit one or all of these values,
 * and the changes will be updated on their profile screen.
 * 
 * Written by Jessalyn and Marie:
 *  - Jessalyn did most of the base code
 *  - Marie did the styling, and added the ability to change only the username/bio/profilepic
 *    instead of changing everything all at once
 * 
 * @returns The SettingsScreen Component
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

export default function SettingScreen() {
    const [newUsername, setNewUsername] = useState('');
    const [newBio, setNewBio] = useState('');
    const [newPhoto, setNewPhoto] = useState(null)
    const navigation = useNavigation()
    const [profileData, setProfileData] = useState({})

    const screenProps = useContext(StateContext);
    const signedInProps = screenProps
    const user = signedInProps.signedInUser


    async function getProfileData() {
        const profile = await getDocFromBase('Profiles', user.email)
        setProfileData(profile)
    }

    async function changeName(postID, username) {
        const postRef = doc(db, 'Posts', postID)
        await setDoc(postRef, {Author: username}, {merge: true})
    }

    async function changeOldPostName(username) {
        const needToChange = profileData.Posts
        needToChange.forEach((post) => changeName(post, username))
    }

    useEffect(() => {
        getProfileData()
      }, []);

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
