/**
 * EditPostScreen.js
 * 
 * Authors: Marie, Jessalyn, Imara 
 * Submission Date: 2025-12-28
 * 
 * Purpose:
 * The screen the user is taken to after taking a photo/uploading a photo from the
 * GenTakePhotoScreen. Allows the user to add a caption, add tags, share their current
 * location so that their post appears with a marker icon (which takes users to the spot
 * on the map where the photo was posted), and finally post/cancel the post.
 * 
 * Written by Marie, Imara, Jessalyn:
 *   - Marie wrote a large amount of the base code
 *   - Jessalyn added a few things to make the post sent to to the firebase be more in 
 *     line with how it is described inside the firebase
 *   - Imara worked on everything filtering related and the styling
 *   - Marie modified a lot of the styling, especially the tag selection - changing it 
 *     from being a dropdown menu to selecting buttons from a list
 * 
 * @returns The EditPostScreenComponent
 */

import { View, TextInput, Text, TouchableOpacity, Switch } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useState, useContext, useEffect } from "react";
import StateContext from './StateContext';

import { doc, setDoc, runTransaction } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { storage, db } from "../firebaseConfig";
import { getDocFromBase, getAllDocs } from '../firebaseInit-nonPersistentAuth';
import * as Location from 'expo-location';
import { MultipleSelectList } from 'react-native-dropdown-select-list';
import { ScrollView, KeyboardAvoidingView } from 'react-native';
import { Image } from 'expo-image';
import styles, { COLORS } from '../styles.js';
import { Alert } from 'react-native';

export default function EditPostScreen() {
  const [profileData, setProfileData] = useState({});
  const navigation = useNavigation();
  const route = useRoute();
  const { selectedPhoto } = route.params;

  const screenProps = useContext(StateContext);
  const signedInProps = screenProps;
  const user = signedInProps.signedInUser;

  const [Caption, setCaption] = useState("");
  const [locationPublic, setLocationPublic] = useState(true);
  const [postnum, setPostNum] = useState('1');
  const [location, setLocation] = useState({});
  const [gottenLocation, setgottenLocation] = useState(false);

  const [selected, setSelected] = useState([]);
  const [tagsOpen, setTagsOpen] = useState(false);

  const [posting, setPosting] = useState(false);
  const [profileDataReady, setProfileDataReady] = useState(false);

  const tagOptions = [
    'dog ','cat ','squirrel ','turkey ','rabbit ','hawk ',
    'duck ','beaver ','groundhog ','goose ','eastside ',
    'westside ','academicquad ','sevgreen ', 'sheep ',
    'sci ','lulu ', 'offcampus ', 'frog ', 'cow ',
    'quint ','towercourt ','stoned ','chipmunk ',
    'lakewaban ','raccoon ','insect ','fox ','deer ',
    'skunk ','opossum ','snake ','mouse ','beetle ',
    'rat ','bat ','crow ','bluejay ','swan ','turtle ',
    'fish ','owl ','woodpecker ','butterfly ','dragonfly ',
    'bee ','firefly ','ladybug ','cicada ','coyote ','other ',
  ]

  const toggleTag = (tag) => {
    setSelected(prev =>
      prev.includes(tag)
        ? prev.filter(t => t !== tag)
        : [...prev, tag]
    );
  };

  useEffect(() => {
    if (locationPublic) {
      startTracking();
    } else {
      setLocation({});
      setgottenLocation(false);
    }
  }, [locationPublic]);

  async function startTracking() {
    let permission = await Location.requestForegroundPermissionsAsync();
    if (permission.status !== 'granted') return;

    const subscription = await Location.getCurrentPositionAsync({});
    setLocation({
      latitude: subscription.coords.latitude,
      longitude: subscription.coords.longitude,
    });
    setgottenLocation(true);
  }

  async function getProfileData() {
    const profile = await getDocFromBase('Profiles', user.email);
    const counterRef = doc(db, "Counters", "PostNum");
    const newPostNum = await runTransaction(db, async (transaction) => {
      const numCounter = await transaction.get(counterRef);

      if (!numCounter.exists()) {
        transaction.set(counterRef, { current: 1 });
        return 1;
      }

      const currentNum = numCounter.data().current;
      transaction.update(counterRef, { current: currentNum + 1 });
      return currentNum;
    });

    setProfileData(profile);
    setPostNum(String(newPostNum));
    setProfileDataReady(true);
  }

  useEffect(() => {
    if (user?.email) {
      getProfileData();
    }
  }, [user]);

  const handlePost = async () => {
    if (!profileDataReady || posting) {
      alert("An error occurred. Please try again");
      return;
    }
    setPosting(true);

    const response = await fetch(selectedPhoto);
    const blob = await response.blob();

    const path = `posts/${postnum}.jpg`;
    const storageRef = ref(storage, path);
    await uploadBytes(storageRef, blob);
    const photoURL = await getDownloadURL(storageRef);

    const postDocRef = doc(db, 'Posts', postnum);
    const userDocRef = doc(db, 'Profiles', user.email);

    const beforePosts = profileData.Posts ?? [];

    const postData = {
      Author: profileData.UserName ?? "",
      authorUID: user.uid, // since usernames can change
      photoURL,
      Caption,
      tags: selected,
      createdAt: Date.now(),
      Vote: 0,
      ID: postnum,
      coords: locationPublic && gottenLocation ? location : null,
      WhoVoted: { Up: [], Down: [] },
    };

    await setDoc(postDocRef, postData);
    await setDoc(
      userDocRef,
      { Posts: [...beforePosts, postnum] },
      { merge: true }
    );

    navigation.navigate("WellesleyGO", { screen: "Home" , params: { showPostedSuccess: true }});
  };

  return (
    <KeyboardAvoidingView behavior='padding'>
    <ScrollView
      contentContainerStyle={{
        padding: 20,
        paddingBottom: 40,
        backgroundColor: COLORS.darkGreen,
        flexGrow: 1, 
      }}>
      <Text
        style={{
          fontSize: 32,
          marginBottom: 16,
          marginTop: 50,
          color: 'white',
          fontFamily: 'PoppinsBold'
        }}
      >
        Edit Post:
      </Text>
      <Image
        source={{ uri: selectedPhoto }}
        style={{ height:360, width:'100%', borderRadius:14 }}
      />
      
        <TextInput
          placeholder="Enter a caption..."
          value={Caption}
          onChangeText={setCaption}
          autoCapitalize='none'
          autoCorrect={false}
          autoComplete='off'
          style={{
            marginTop:20,
            marginBottom:15,
            backgroundColor:'white',
            padding:15,
            borderRadius:12,
            fontSize: 16,
            fontFamily: 'PoppinsBold'
          }}
        />
      

      <View style={{ marginTop: 5 }}>
        <Text style={{ marginBottom: 15, fontSize: 20, fontFamily: 'PoppinsBold', color: 'white'}}>
          Select tags:
        </Text>

        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
          {tagOptions.map(tag => {
            const isSelected = selected.includes(tag);

            return (
              <TouchableOpacity
                key={tag}
                onPress={() => toggleTag(tag)}
                style={{
                  paddingVertical: 8,
                  paddingHorizontal: 14,
                  borderRadius: 20,
                  marginRight: 8,
                  marginBottom: 8,
                  backgroundColor: isSelected ? COLORS.yellow : COLORS.lightLightGreen,
                  borderWidth: 1,
                  borderColor: isSelected ?  COLORS.yellow : COLORS.lightLightGreen,
                }}
              >
                <Text style={{ fontSize: 14, fontFamily: 'PoppinsBold', color: isSelected ? 'black' : 'white' }}>
                  {tag}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      <View style={{ flexDirection:'row', alignItems:'center', marginTop:16 }}>
        <Text style={{marginLeft: 5, marginRight:20, fontSize: 20, fontFamily: 'PoppinsBold', color: 'white'}}>Share current location?</Text>
        <Switch value={locationPublic} onValueChange={setLocationPublic} />
      </View>

      <View
        style={{
          flexDirection:'row',
          marginTop:30,
          justifyContent:'space-between',
        }}
      >
        <TouchableOpacity
          onPress={() => {
          Alert.alert(
            "Cancel post?",
            "Cancelled posts cannot be recovered.",
            [
              {
                text: "Go back",
                style: "cancel",
              },
              {
                text: "Yes, delete",
                style: "destructive",
                onPress: () => navigation.goBack(),
              },
            ]
          );
        }}
          style={{
            flex:1,
            marginLeft: 15,
            marginRight: 10,
            backgroundColor: COLORS.red,
            padding:20,
            borderRadius:22,
            alignItems:'center',
          }}
        >
          <Text style={{ color:'white', fontFamily:'PoppinsBold', fontSize: 20}}>Cancel</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={handlePost}
          disabled={posting}
          style={{
            flex:1,
            marginLeft: 15,
            marginRight: 10,
            backgroundColor: posting ? "#a6986bff" : COLORS.yellow,
            padding:20,
            borderRadius:22,
            alignItems:'center',
          }}
        >
          <Text style={{ color:'black', fontFamily:'PoppinsBold', fontSize: 20}}>
            {posting ? "Posting... " : "Post" }
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
    </KeyboardAvoidingView>
  );
}
