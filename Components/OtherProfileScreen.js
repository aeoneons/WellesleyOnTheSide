/**
 * ProfileScreen.js
 * 
 * Authors: Jessalyn, Marie 
 * Submission Date: 2025-12-28
 * 
 * Purpose:
 * This screen allows the user to view another user's profile, which looks the same as
 * their own profile, but without the logout and edit profile buttons. Clicking View
 * animal collection will take you to that user's animal collection.
 * 
 * Written by Jessalyn:
 *  - modified by Marie to add leaderboard rankings and fix ui
 * 
 * @returns The OtherProfileScreen Component
 */

import { Text, View } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useContext, useState, useEffect } from 'react';
import StateContext from './StateContext';
import { getDocFromBase, auth } from '../firebaseInit-nonPersistentAuth';
import { TouchableOpacity } from 'react-native';
import { getFirestore, collection, query, where, orderBy, onSnapshot, getDoc, doc } from "firebase/firestore";
import { ScrollView } from 'react-native';
import styles, { COLORS } from '../styles.js';
import { db } from '../firebaseConfig.js';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';

export default function OtherProfileScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const initialProfile = route.params?.profile;
  const [profileData, setProfileData] = useState(initialProfile);

  const [userPosts, setUserPosts] = useState([]);
  const [likeRank, setLikeRank] = useState(null);
  const [animalRank, setAnimalRank] = useState(null);

  if (!profileData) return null;

  async function getPosts(postIds) {
    const posts = postIds.map(async id => {
      const postRef = doc(db, 'Posts', id);
      return await getDoc(postRef);
    });

    const out = await Promise.all(posts);
    return out.map(p => p.data());
  }

  useEffect(() => {
        if (!initialProfile) return;

    const profileRef = doc(db, 'Profiles', initialProfile.ProfilePicture);

    const unsub = onSnapshot(profileRef, async (snap) => {
      if (!snap.exists()) return;

      const data = snap.data();
      setProfileData(data);

      const postIds = data.Posts || [];
      const posts = await getPosts(postIds);
      console.log('posts', posts);
      setUserPosts(posts);
    });

    return () => unsub();
  }, [initialProfile]);

  // compute leaderboard rank for user
  useEffect(() => {
    if (!profileData?.UserName) return;
    const q = query(
      collection(db, 'Profiles'),
      orderBy('TotalUp', 'desc')
    );

    const q2 = query(
      collection(db, 'Profiles'),
      orderBy('TotalAnimals', 'desc')
    );

    const unsubLikes = onSnapshot(q, snapshot => {
      const users = snapshot.docs.map(doc => doc.data());
      const index = users.findIndex(
        u => u.UserName === profileData.UserName
      );
      if (index !== -1) setLikeRank(index + 1);
    });

    const unsubAnimals = onSnapshot(q2, snapshot => {
      const users = snapshot.docs.map(d => d.data());
      const index = users.findIndex(
        u => u.UserName === profileData.UserName
      );
      if (index !== -1) setAnimalRank(index + 1);
    });

    return () => {
      unsubLikes();
      unsubAnimals();
    };
  }, [profileData]);

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: COLORS.lightGreen }}
      contentContainerStyle={{ alignItems: 'center', paddingBottom: 40 }}
    >
      <TouchableOpacity
        onPress={() => navigation.goBack()}
        style={{ position: 'absolute', top: 50, left: 20, zIndex: 10 }}
      >
        <Ionicons name="arrow-back" size={28} color="white" />
      </TouchableOpacity>

      <View
        style={{
          width: '100%',
          backgroundColor: COLORS.darkGreen,
          padding: 20,
          alignItems: 'center',
          paddingTop: 100,
        }}
      >
        <Text
          style={{
            fontSize: 32,
            fontFamily: 'PoppinsBold',
            color: 'white',
            marginTop: -50,
            marginBottom: 20,
          }}
        >
          View Profile
        </Text>

        <View
          style={{
            flexDirection: 'row',
            backgroundColor: COLORS.lightLightGreen,
            borderRadius: 20,
            padding: 16,
            width: '100%',
            alignItems: 'center',
          }}
        >
          {profileData.PhotoURL ? (
            <Image
              source={{ uri: profileData.PhotoURL }}
              style={{
                width: 80,
                height: 80,
                borderRadius: 16,
                backgroundColor: 'white',
                marginRight: 14,
              }}
            />
          ) : (
            <View
              style={{
                width: 80,
                height: 80,
                borderRadius: 16,
                backgroundColor: COLORS.gray,
                marginRight: 14,
              }}
            />
          )}
          {/* username */}
          <View>
            <Text
              style={{
                color: 'white',
                fontSize: 20,
                fontFamily: 'PoppinsBold',
              }}
            >
              @{profileData.UserName}
            </Text>
          {/* bio */}
            <Text
              style={{
                color: COLORS.gray,
                fontSize: 15,
                fontFamily: 'PoppinsBold',
              }}
            >
              {profileData.Summary}
            </Text>
          </View>
        </View>

        {/* leaderboard stuff */}
        <View
          style={{
            backgroundColor: COLORS.lightLightGreen,
            borderRadius: 20,
            padding: 16,
            marginTop: 16,
            width: '100%',
          }}
        >
          <Text
            style={{
              color: 'white',
              fontSize: 25,
              fontFamily: 'PoppinsBold',
              textAlign: 'center',
              marginBottom: 6,
            }}
          >
            Leaderboard Rankings:
          </Text>

          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'center',
              gap: 60,
              marginTop: 2,
            }}
          >
            <Text
              style={{
                color: 'white',
                fontSize: 18,
                fontFamily: 'PoppinsBold',
                textAlign: 'center',
              }}
            >
              Total Likes
              {'\n'}{likeRank ? `#${likeRank}` : '—'} ({profileData.TotalUp} likes)
            </Text>
            <Text
              style={{
                color: 'white',
                fontSize: 18,
                fontFamily: 'PoppinsBold',
                textAlign: 'center',
              }}
            >
              Total Animals
              {'\n'}{animalRank ? `#${animalRank}` : '—'} ({profileData.TotalAnimals} animals)
            </Text>
          </View>
          <TouchableOpacity
            style={{
              backgroundColor: COLORS.darkGreen,
              paddingVertical: 10,
              paddingHorizontal: 20,
              borderRadius: 20,
              marginTop: 14,
              width: '100%',
              alignItems: 'center',
            }}
            onPress={() => navigation.navigate('Leaderboard')}
          >
            <Text style={{ color: 'white', fontFamily: 'PoppinsBold' }}>
              View leaderboard
            </Text>
        </TouchableOpacity>
          <TouchableOpacity
            style={{
              backgroundColor: COLORS.darkGreen,
              paddingVertical: 10,
              paddingHorizontal: 20,
              borderRadius: 20,
              marginTop: 10,
              width: '100%',
              alignItems: 'center',
            }}
            onPress={() =>
              navigation.navigate('Animals', {
                username: profileData.UserName,
                email: profileData.ProfilePicture
              })
            }
          >
            <Text style={{ color: 'white', fontFamily: 'PoppinsBold' }}>
              View animal collection
            </Text>
          </TouchableOpacity>
        </View>
      </View>
      <Text
        style={{
          alignSelf: 'flex-start',
          marginLeft: 20,
          marginTop: 20,
          marginBottom: 10,
          fontSize: 22,
          fontFamily: 'PoppinsBold',
          color: 'white',
        }}
      >
        Posts:
      </Text>

      <View style={styles.postsGrid}>
        {userPosts
          .filter(p => p && p.photoURL)
          .map(p => (
            <TouchableOpacity
              key={p.ID}
              onPress={() =>
                navigation.navigate('PostScreen', {
                  post: p,
                })
              }
            >
              <Image
                source={{ uri: p.photoURL }}
                style={styles.profileImage}
              />
            </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  );
}