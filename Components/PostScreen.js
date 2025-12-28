/**
 * PostScreen.js
 *
 * Authors: Jessalyn, Marie, Imara 
 * Submission Date: 2025-12-28
 *
 * Purpose:
 *   Render a single post in full detail
 *   Display author info, caption, image, tags, timestamp, and vote count
 *   Support upvoting/downvoting, deletion (author-only), and map navigation
 *   Allow navigation to the author's profile
 *
 * Primary authorship:
 *  Imara: initial layout and styling
 *  Jessalyn: Firebase functionality (votes, delete, navigation)
 *  Marie: styling refinements to match HomeScreen and improve readability
 *
 * Attribution (non-AI):
 * - Navigation patterns referenced from Stack Navigation Example (CS317)
 * - Firestore CRUD patterns adapted from course Firebase examples
 *
 * GenAI use:
 * - ChatGPT (GPT-5.2): assisted with documentation and comment clarity
 * 
 */

import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, FlatList, Image,TouchableHighlight, TouchableOpacity} from 'react-native';
import { SegmentedButtons } from 'react-native-paper'
import { useNavigation, useRoute } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useState, useContext } from 'react';
import StateContext from './StateContext.js';
import styles, { COLORS } from '../styles.js';
import { getFirestore, collection, onSnapshot, query, orderBy, Transaction } from "firebase/firestore";
import { useEffect } from "react";
import { doc, deleteDoc, runTransaction} from "firebase/firestore";
import { ref, deleteObject } from "firebase/storage";
import { storage } from "../firebaseConfig.js";
import { getDocFromBase } from '../firebaseInit-nonPersistentAuth.js';
import { setDoc } from 'firebase/firestore';
import { getAllDocs } from '../firebaseInit-nonPersistentAuth.js';
import { handleDown, handleUp } from './HandleVoting.js';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Ionicons } from '@expo/vector-icons';
import { db } from '../firebaseInit-nonPersistentAuth.js';
import { Alert } from 'react-native';
/**
 * PostScreen Component
 *
 * Displays a single post in its expanded form.
 * Allows voting, deletion (if owner), navigation to map,
 * and navigation to the author's profile.
 *
 * @returns {JSX.Element} PostScreen UI
 */

export default function PostScreen() {
     /* ---------------------- Navigation & Route ---------------------- */
    const route = useRoute()
    const navigation = useNavigation();
    const { post } = route.params;

    /* ---------------------- Global State ---------------------- */
    const screenProps = useContext(StateContext);
    const signedInProps = screenProps
    const user = signedInProps.signedInUser
    

    /* ---------------------- Local State ---------------------- */
    const [postProf, setPostProf] = useState(null)
    const [votes, setVotes] = useState(post.Vote);

    /* ---------------------- Derived Data ---------------------- */
    const time = new Date(post.createdAt).toLocaleString();
    const tags = post.tags || [];
    const id = post.ID

    /* ---------------------- Vote State Helper ---------------------- */
    function checkVoteState(email) {
      const upVotes = post?.WhoVoted?.Up ?? [];
      const downVotes = post?.WhoVoted?.Down ?? [];

      if (downVotes.includes(email)) return 'down';
      if (upVotes.includes(email)) return 'up';
      return null;
    }
    const [voteState, setVoteState] = useState(checkVoteState(user.email));

    /* ---------------------- Location Check ---------------------- */
    const hasLocation =
      post.coords &&
      typeof post.coords.latitude === 'number' &&
      typeof post.coords.longitude === 'number';

    /* ---------------------- Voting Handlers ---------------------- */
    async function handleUpPress() {
      const difference = await handleUp(post.ID, postProf.ProfilePicture, user);
      setVotes(prev => prev + difference);

      if (difference === 1) setVoteState('up');
      else if (difference === -1) setVoteState(null);
    }

    async function handleDownPress() {
      const difference = await handleDown(post.ID, postProf.ProfilePicture, user);
      setVotes(prev => prev + difference);

      if (difference === -1) setVoteState('down');
      else if (difference === 1) setVoteState(null);
    }

    /* ---------------------- Map Navigation ---------------------- */
    function goToMap() {
      if (!hasLocation) return;

      const focusLocation = {
        latitude: Number(post.coords.latitude),
        longitude: Number(post.coords.longitude),
      };

      navigation.navigate('WellesleyGO', {
       screen: 'AeMap',
       params:{ focusLocation: focusLocation, focusPostId: post.ID,}
      });
    }

    /* ---------------------- Delete Post ---------------------- */
    async function handleDelete() {
      try {
        await deleteDoc(doc(db, "Posts", post.ID));

        const userDocRef = doc(db, 'Profiles', user.email);
        const profile = await getDocFromBase('Profiles', user.email);
        const beforePosts = profile.Posts ?? [];

        await setDoc(
          userDocRef,
          { Posts: beforePosts.filter(p => p !== post.ID) },
          { merge: true }
        );

        if (post.photoPath) {
          const storageRef = ref(storage, post.photoPath);
          await deleteObject(storageRef);
        }

        navigation.goBack();
      } catch (err) {
        console.log("delete error:", err);
      }
    }

    /* ---------------------- Fetch Author Profile ---------------------- */
    async function getProfileURL(authorname) {
      const allProfileDocs = await getAllDocs('Profiles')
      const allProfileData = allProfileDocs.map((doc) => doc.data)
      for (const data in allProfileData) {
        if (allProfileData[data].UserName === authorname) {
          return allProfileData[data];
        }
      }
    }

     useEffect(() => {
        async function grab() {
        const prof = await getProfileURL(post.Author)
        setPostProf(prof)
            }
      grab()
  }, [])

    /* ---------------------- Profile Navigation ---------------------- */
    function sendToProfile() {
      if (!postProf) return;

      if (postProf.UserName === user.UserName) {
        navigation.navigate('ProfileScreen');
      } else {
        navigation.navigate('OtherProfileScreen', { profile: postProf });
      }
    }

    /* ---------------------- Render ---------------------- */
    return (
      <View style={{ flex: 1, backgroundColor: COLORS.lightLightGreen }}>
        {/* back button */}
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={{ position: 'absolute', top: 52, left: 20, zIndex: 10 }}
        >
          <Ionicons name="arrow-back" size={28} color="white" />
        </TouchableOpacity>
        
        <View
          style={{
            alignItems: 'center',
            paddingTop: 50,
            paddingHorizontal: 16,
            marginBottom: 10,
          }}
        >
          <Text
            style={{
              fontSize: 32,
              fontFamily: 'PoppinsBold',
              color: 'white',
              marginBottom: 20,
            }}
          >
            View Post
          </Text>

        </View>
        <View style={[styles.post, {backgroundColor: COLORS.lightLightGreen, marginLeft: 10, borderWidth: 0, marginTop: 10}]}>
          <View style={[styles.postCard, {backgroundColor: COLORS.lightLightGreen, marginLeft: 10}]}>
            <View style={{ flexDirection: 'row', marginLeft: 'auto', gap: 12 }}>
                {hasLocation && (
                  <TouchableOpacity onPress={goToMap}>
                    <MaterialCommunityIcons
                      name="map-marker"
                      size={28}
                      color={COLORS.red}
                    />
                  </TouchableOpacity>
                )}

                {post.authorUID === user.uid && (
                  <TouchableOpacity onPress={() => {
                  Alert.alert(
                    "Delete?",
                    "Deleted Posts are not recoverable.",
                    [
                      {
                        text: "Cancel",
                        style: "cancel",
                      },
                      {
                        text: "Delete",
                        style: "destructive",
                        onPress: () => handleDelete(),
                      },
                    ]);}}>
                    <MaterialCommunityIcons
                      name="trash-can-outline"
                      size={28}
                      color="black"
                    />
                  </TouchableOpacity>
                )}
              </View>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              {postProf && (<TouchableOpacity onPress={() => sendToProfile()}>
                <Image
                  source={{ uri: postProf.PhotoURL }}
                  style={[styles.postAvatar, {width: 80, height: 80}]}
                />
              </TouchableOpacity>
              )}

              <View style={{ marginLeft: 8 }}>
                <Text style={[styles.user, {fontSize: 22}]}>@{post.Author}</Text>
                <Text style={[styles.time, {fontSize: 20}]}>{time}</Text>
              </View>
            </View>

            <Text style={[styles.caption, {fontSize: 22, marginLeft: 15}]}>{post.Caption}</Text>
          </View>

          {/* post image */}
          <Image
            source={{ uri: post.photoURL }}
            style={[styles.postImage, {height: 370, width: 370}]}
          />

          {/* tags + votes */}
          <View style={{ flexDirection: 'row', marginLeft: 8 }}>
            <Text
              style={{
                flex: 1,
                fontSize: 18,
                fontFamily: 'PoppinsBold',
                marginLeft: 10,
                color: COLORS.gray,
              }}
            >
              {tags.map(tag => `#${tag} `)}
            </Text>
          </View>

          <View
            style={{
              position: 'absolute',
              top: 625,
              right: 12,

              flexDirection: 'row',
              alignItems: 'center',
              alignSelf: 'flex-end',

              backgroundColor: COLORS.darkGreen,
              borderRadius: 999,
              paddingHorizontal: 10,
              paddingVertical: 6,
              marginRight: 10,
              gap: 10,
            }}
          >
            <TouchableOpacity onPress={handleUpPress}>
              <MaterialCommunityIcons
                name="arrow-up-bold"
                size={25}
                color={voteState === 'up' ? COLORS.yellow : 'white'}
              />
            </TouchableOpacity>

            <Text style={{ color: 'white', fontFamily: 'PoppinsBold', fontSize: 22 }}>
              {votes}
            </Text>

            <TouchableOpacity onPress={handleDownPress}>
              <MaterialCommunityIcons
                name="arrow-down-bold"
                size={25}
                color={voteState === 'down' ? COLORS.red : 'white'}
              />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
}