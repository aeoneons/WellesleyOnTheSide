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

//Written by Jessalyn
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

    async function changeName(postID) {
        const postRef = doc(db, 'Posts', postID)
        await setDoc(postRef, {Author: newUsername}, {merge: true})
    }

    async function changeOldPostName() {
        const needToChange = profileData.Posts
        needToChange.forEach((post) => changeName(post))
    }

    useEffect(() => {
        getProfileData()
      }, []);

    async function handleSave() {
        const allDocs = await getAllDocs('Profiles')
        const userNameData = allDocs.map((doc) => doc.data).map((data) => data.UserName)

        if (userNameData.includes(newUsername)) {alert('Username Taken!'); return;}
        if (newUsername === '') {alert('Please Choose A new Name'); return;}
        if (newBio === '') {alert('Please Choose A New Bio'); return;}
        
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

                  setDoc(userProfile, {UserName: newUsername, Summary: newBio, PhotoURL: photoURL}, {merge: true})
                  console.log('Setting New Photo')
            
            } catch (error) {
                console.log("error posting:", error);
            }
        

        console.log('YAAY')
    } else {
            setDoc(userProfile, {UserName: newUsername, Summary: newBio}, {merge: true})
        }
    changeOldPostName()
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
    

    async function logOut() {
        navigation.navigate('LogIn')
        await signOut(auth);
        
      }



  return (
  <View style={styles.screen}>
    <Text style={styles.label}>Username</Text>
    <TextInput
        style={styles.input}
        value={newUsername}
        onChangeText={setNewUsername}
        placeholder={'Enter new username'}
    
    />

    <Text style={styles.label}>Bio</Text>
    <TextInput
        style={styles.input}
        value={newBio}
        onChangeText={setNewBio}
        placeholder={'Enter new bio'}
    
    />
    <Button onPress={pickImage}> New Profile Photo </Button>
    <Button onPress={() => handleSave()}> Save </Button>
    <Button onPress={() => logOut()}> Log Out? </Button>

  </View>

  );
}

const styles = StyleSheet.create({
screen: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f3f3f3',
},
label: {
    fontSize: 16,
    fontWeight: '600',
    marginTop: 20,
},
input: {
    marginTop: 8,
    backgroundColor: '#fff',
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ccc',
},
textArea: {
    height: 100,
    textAlignVertical: 'top',
},
});

