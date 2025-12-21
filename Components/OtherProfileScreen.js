import { Text, View } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useContext, useState, useEffect } from 'react';
import StateContext from './StateContext';
import { getDocFromBase } from '../firebaseInit-nonPersistentAuth';
import { TouchableOpacity } from 'react-native';
import { getFirestore, collection, query, where, orderBy, onSnapshot, getDoc, doc } from "firebase/firestore";
import { ScrollView } from 'react-native';
import styles, { COLORS } from '../styles.js';
import { db } from '../firebaseConfig.js';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';

//Written by Jessalyn
//modified by marie to add leaderboard rankings and fix ui

export default function OtherProfileScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const { profile } = route.params;

  const [profileData, setProfileData] = useState({});
  const [userPosts, setUserPosts] = useState([]);
  const [likeRank, setLikeRank] = useState(null);

  async function getProfileData() {
    const newProfile = await getDocFromBase('Profiles', profile.ProfilePicture);
    setProfileData(newProfile);
  }

  async function getPosts(postIds) {
    const posts = postIds.map(async id => {
      const postRef = doc(db, 'Posts', id);
      return await getDoc(postRef);
    });

    const out = await Promise.all(posts);
    return out.map(p => p.data());
  }

  useEffect(() => {
    const q = doc(db, 'Profiles', profile.ProfilePicture);

    const unsub = onSnapshot(q, async snap => {
      const postIds = snap.data().Posts || [];
      const posts = await getPosts(postIds);
      setUserPosts(posts);
      getProfileData();
    });

    return unsub;
  }, []);

  // compute leaderboard rank for user
  useEffect(() => {
    if (!profileData?.UserName) return;

    const q = query(
      collection(db, 'Profiles'),
      orderBy('TotalUp', 'desc')
    );

    const unsub = onSnapshot(q, snapshot => {
      const users = snapshot.docs.map(doc => doc.data());
      const index = users.findIndex(
        u => u.UserName === profileData.UserName
      );

      if (index !== -1) setLikeRank(index + 1);
    });

    return unsub;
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
        <Ionicons name="chevron-back" size={32} color="white" />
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

          <Text
            style={{
              color: 'white',
              fontSize: 18,
              fontFamily: 'PoppinsBold',
              textAlign: 'center',
            }}
          >
            Total Likes{'\n'}
            {likeRank ? `#${likeRank}` : '—'} ({profileData.TotalUp} likes)
          </Text>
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
        {userPosts.map(p => (
          <TouchableOpacity
            key={p.ID}
            onPress={() =>
              navigation.navigate('PostScreen', {
                post: p,
                profile: p.Author,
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