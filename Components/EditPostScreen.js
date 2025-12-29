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
 * Primary authorship:
 * - Marie: core post creation flow, Firebase upload logic, base UI
 * - Jessalyn: Firestore data consistency (post schema, counters, profile updates)
 * - Imara: filtering logic, tag selection UI, styling
 * - Marie: further UI refinement, especially tag selection (buttons instead of dropdown)
 *
 * Modifications:
 * - Replaced dropdown tag selector with tappable tag buttons
 * - Added optional location sharing via toggle
 * - Ensured post numbering is transaction-safe using a Counters document
 *
 * GenAI use:
 * - ChatGPT (GPT-5.2): assisted with documentation
 * 
 * 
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

/**
 * EditPostScreen component.
 *
 * Allows a user to finalize a post by adding metadata
 * (caption, tags, optional location) before uploading it.
 *
 * Data behavior:
 * - Fetches profile data for the signed-in user
 * - Generates a unique post number using Firestore
 * - Uploads the image to Firebase Storage
 * - Writes a new post document to Firestore
 * - Updates the user's profile with the new post ID
 *
 * Navigation behavior:
 * - Receives selectedPhoto via route.params
 * - Navigates back to Home after successful posting
 * - Allows cancellation with confirmation alert
 *
 * @returns {JSX.Element} Rendered Edit Post screen
 *
 * @modifies {React.State}
 * - Caption, selected tags, posting status
 * - location and locationPublic toggle
 * - profileData and postNum
 *
 * @modifies {Firestore}
 * - Creates new document in Posts collection
 * - Updates Profiles/{user.email}.Posts array
 *
 * @modifies {Firebase.Storage}
 * - Uploads post image and retrieves public URL
 */

export default function EditPostScreen() {

  /* ---------------------- Navigation & Context ---------------------- */
  const navigation = useNavigation();
  const route = useRoute();
  const { selectedPhoto } = route.params;

  /** Global signed-in user context */
  const screenProps = useContext(StateContext);
  const signedInProps = screenProps;
  const user = signedInProps.signedInUser;

    /* ---------------------- Local Component State ---------------------- */
  const [profileData, setProfileData] = useState({});
  const [Caption, setCaption] = useState("");
  const [locationPublic, setLocationPublic] = useState(true);
  const [postnum, setPostNum] = useState('1');
  const [location, setLocation] = useState({});
  const [gottenLocation, setgottenLocation] = useState(false);

  const [selected, setSelected] = useState([]);
  const [tagsOpen, setTagsOpen] = useState(false);

  const [posting, setPosting] = useState(false);
  const [profileDataReady, setProfileDataReady] = useState(false);

  /* ---------------------- Tag Options ---------------------- */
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

  /**
   * Toggle a tag on/off in the selected tags list.
   *
   * @param {string} tag Selected tag
   */
  const toggleTag = (tag) => {
    setSelected(prev =>
      prev.includes(tag)
        ? prev.filter(t => t !== tag)
        : [...prev, tag]
    );
  };

  /* ---------------------- Location Handling ---------------------- */

  /**
   * Start or stop location tracking based on user toggle.
   */
  useEffect(() => {
    if (locationPublic) {
      startTracking();
    } else {
      setLocation({});
      setgottenLocation(false);
    }
  }, [locationPublic]);

  /**
   * Request permission and retrieve current device location.
   */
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

  /* ---------------------- Profile & Counter Fetch ---------------------- */

  /**
   * Retrieve profile data and generate a unique post number
   * using a Firestore transaction.
   */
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

  /* ---------------------- Post Submission ---------------------- */

  /**
   * Upload image, create Firestore post, and update user profile.
   */
  const handlePost = async () => {
    if (!profileDataReady || posting) {
      alert("An error occurred. Please try again");
      return;
    }
    setPosting(true);

    // Upload image to Firebase Storage
    const response = await fetch(selectedPhoto);
    const blob = await response.blob();

    const path = `posts/${postnum}.jpg`;
    const storageRef = ref(storage, path);
    await uploadBytes(storageRef, blob);
    const photoURL = await getDownloadURL(storageRef);

    // Prepare Firestore references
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

  /* ---------------------- Render ---------------------- */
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
