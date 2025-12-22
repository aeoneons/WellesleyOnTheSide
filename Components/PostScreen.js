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

/**
 * PostScreen allows users to see an individual post in its entirety, with the
 * full list of tags, larger view in general, and actual timestamp of the post
 * 
 * Written by Jessalyn, Imara, and Marie:
 *   - Imara did the initial styling
 *   - Jessalyn covered the functionality
 *   - Marie modified the styling to match the homescreen and look clearer/easier to read
 * 
 * @returns The PostScreen component
 */

export default function PostScreen() {
    const route = useRoute()
    const navigation = useNavigation();
    const { post } = route.params;
    const [postProf, setPostProf] = useState(null)
    
    const screenProps = useContext(StateContext);
    const signedInProps = screenProps
    const user = signedInProps.signedInUser

    const time = new Date(post.createdAt).toLocaleString();
    const tags = post.tags || [];
    const id = post.ID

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

    function sendToProfile() {
      if (!postProf) return;

      if (postProf.Email === user.email) {
        navigation.navigate('ProfileScreen');
      } else {
        navigation.navigate('OtherProfileScreen', {
          profile: postProf,
        });
      }
    }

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
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              {postProf && (<TouchableOpacity onPress={() => sendToProfile()}>
                <Image
                  source={{ uri: postProf.PhotoURL }}
                  style={styles.postAvatar}
                />
              </TouchableOpacity>
              )}

              <View style={{ marginLeft: 8 }}>
                <Text style={[styles.user, {fontSize: 20}]}>@{post.Author}</Text>
                <Text style={[styles.time, {fontSize: 18}]}>{time}</Text>
              </View>
            </View>

            <Text style={[styles.caption, {fontSize: 20}]}>{post.Caption}</Text>
          </View>

          {/* post image */}
          <Image
            source={{ uri: post.photoURL }}
            style={[styles.postImage, {height: 370, width: 370}]}
          />

          {/* tags */}
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Text
              style={[{
                fontSize: 18,
                fontFamily: 'PoppinsBold',
                textAlign: 'left',
                marginLeft: 10,
                padding: 4,
                color: COLORS.gray,
              }]}
            >
              {tags.map((tag) => `#${tag} `)}
            </Text>
            </View>
        </View>
      </View>
    );
}