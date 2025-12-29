/**
 * LeaderboardScreen.js
 * 
 * Author: Marie
 * Submission: 12/28/25
 *
 * This screen shows a real-time leaderboard of users, ranked by total number
 * of upvotes or total number of animals. It uses Firestore's onSnapshot to 
 * live-update the leaderboard whenever the database changes without having 
 * to manually refresh. It also uses a 'mode' state variable which determines 
 * how the leaderboard is ranked and displayed.
 *
 * GenAI use:
 * - ChatGPT (GPT-5.2): assisted with debugging
 */

import { View, Text, ScrollView } from 'react-native';
import styles, { COLORS } from '../styles';
import { useEffect, useState } from 'react';
import { collection, query, orderBy, onSnapshot } from 'firebase/firestore';
import { auth, db } from '../firebaseInit-nonPersistentAuth.js'; 
import { TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';


export default function LeaderboardScreen() {
  /**
   * leaderboard
   * - Array of user profile objects pulled from Firestore
   * - Ordered in descending rank based on the current leaderboard mode
   */
  const [leaderboard, setLeaderboard] = useState([]);

  /**
   * navigation
   * used for:
   *   - navigating back
   *   - navigating to ProfileScreen or OtherProfileScreen
   */
  const navigation = useNavigation();

  /**
   * mode
   * - Determines how the leaderboard is ranked and displayed
   * - 'likes'   → rank users by Profiles.TotalUp
   * - 'animals' → rank users by Profiles.TotalAnimals
   */
    const [mode, setMode] = useState('likes');

  /**
   * Effect: Firestore real-time leaderboard subscription
   *
   * Behavior:
   * - Builds a Firestore query on Profiles collection
   * - Orders users by either TotalUp or TotalAnimals depending on `mode`
   * - Uses onSnapshot to update leaderboard live when data changes
   *
   * Cleanup:
   * - Returns Firestore unsubscribe function to prevent memory leaks
   */
  useEffect(() => {
    const field = mode === 'likes' ? 'TotalUp' : 'TotalAnimals';

    const q = query(
      collection(db, 'Profiles'),
      orderBy(field, 'desc')
    );

    const unsubscribe = onSnapshot(q, snapshot => {
      const users = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
      }));
      setLeaderboard(users);
    });

    return unsubscribe;
  }, [mode]);

  /**
   * Navigate to the correct profile screen when a user is selected
   *
   * Rules:
   * - If the selected user is the signed-in user → ProfileScreen
   * - Otherwise → OtherProfileScreen (audience view)
   */
  function goToProfile(user) {
    const currentUsername = auth.currentUser?.displayName;

    if (user.UserName === currentUsername) {
      navigation.navigate('ProfileScreen');
    } else {
      navigation.navigate('OtherProfileScreen', {
        profile: user,
      });
    }
  }

  /* ---------------------- Render ---------------------- */
  return (
      <ScrollView
        style={{ flex: 1, backgroundColor: COLORS.darkGreen }}
        contentContainerStyle={{ alignItems: 'center', paddingBottom: 40 }}
      >
        <TouchableOpacity onPress={() => navigation.goBack()}
          style={styles.goBackButton}
        >
          <Ionicons name="arrow-back" size={28} color="white" />
        </TouchableOpacity>
        {/* title */}
        <Text
          style={{
            fontSize: 32,
            fontFamily: 'PoppinsBold',
            color: 'white',
            marginTop: 60,
            marginBottom: 20,
          }}
        >
          Leaderboard
        </Text>

        
        <View
          style={{
            flexDirection: 'row',
            backgroundColor: COLORS.lightLightGreen,
            borderRadius: 20,
            padding: 6,
            marginBottom: 20,
          }}
        >
          <TouchableOpacity
            onPress={() => setMode('likes')}
            style={{
              paddingVertical: 8,
              paddingHorizontal: 16,
              borderRadius: 16,
              backgroundColor: mode === 'likes' ? COLORS.yellow : 'transparent',
            }}
          >
            <Text style={{ fontFamily: 'PoppinsBold' }}>Total Likes</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setMode('animals')}
            style={{
              paddingVertical: 8,
              paddingHorizontal: 16,
              borderRadius: 16,
              backgroundColor: mode === 'animals' ? COLORS.yellow : 'transparent',
            }}
          >
            <Text style={{ fontFamily: 'PoppinsBold' }}>Total Animals</Text>
          </TouchableOpacity>
        </View>

        {/* podium */}
        {leaderboard.length >= 3 && (
          <View style={{ alignItems: 'center', marginTop: 40 }}>
            {/* avatars */}
            <View
              style={{
                position: 'absolute',
                top: -50,
                width: 320,
                flexDirection: 'row',
                justifyContent: 'space-between',
                paddingHorizontal: 10,
                zIndex: 2,
              }}
            >
              {/* 2nd */}
              <TouchableOpacity onPress={() => goToProfile(leaderboard[1])}>
                <Image
                  source={{ uri: leaderboard[1].PhotoURL }}
                  style={{
                    width: 80,
                    height: 80,
                    borderRadius: 40,
                    marginTop: 50,
                    backgroundColor: 'white',
                  }}
                />
              </TouchableOpacity>
              {/* 1st */}
              <TouchableOpacity onPress={() => goToProfile(leaderboard[0])}>
                <Image
                  source={{ uri: leaderboard[0].PhotoURL }}
                  style={{
                    width: 90,
                    height: 90,
                    borderRadius: 45,
                    marginTop: 10,
                    backgroundColor: 'white',
                  }}
                />
              </TouchableOpacity>
              {/* 3rd */}
              <TouchableOpacity onPress={() => goToProfile(leaderboard[0])}>
                <Image
                  source={{ uri: leaderboard[2].PhotoURL }}
                  style={{
                    width: 70,
                    height: 70,
                    borderRadius: 35,
                    marginTop: 80,
                    marginRight:10,
                    backgroundColor: 'white',
                  }}
                />
              </TouchableOpacity>
            </View>

            {/* actual podium */}
            <Image
              source={require('../assets/podium.png')}
              style={{
                width: 320,
                height: 200,
                marginBottom: -35
              }}
              resizeMode="contain"
            />

            {/* names + likes under podium */}
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              width: 300,
              marginBottom: 20,
            }}
          >
            {/* 2nd place */}
            <View style={{ alignItems: 'center', width: 90 }}>
              <Text
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.6}
                style={styles.podiumName}
              >
                @{leaderboard[1].UserName}
              </Text>
              <Text style={styles.podiumLikes}>{mode === 'likes' ? `${leaderboard[1].TotalUp} likes` : `${leaderboard[1].TotalAnimals} animals`}</Text>
            </View>

            {/* 1st place */}
            <View style={{ alignItems: 'center', width: 90 }}>
              <Text
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.6}
                style={[styles.podiumName, {fontSize: 22, marginTop: -5 }]}
              >
                @{leaderboard[0].UserName}
              </Text>
              <Text style={styles.podiumLikes}>{mode === 'likes' ? `${leaderboard[0].TotalUp} likes`
              : `${leaderboard[0].TotalAnimals} animals`}</Text>
            </View>

            {/* 3rd place */}
            <View style={{ alignItems: 'center', width: 90 }}>
              <Text
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.6}
                style={styles.podiumName}
              >
                @{leaderboard[2].UserName}
              </Text>
              <Text style={styles.podiumLikes}>{mode === 'likes' ? `${leaderboard[2].TotalUp} likes`
              : `${leaderboard[2].TotalAnimals} animals`}</Text>
            </View>
          </View>
          </View>
        )}
        {/* rest of leaderboard */}
        <View style={{ width: '90%', marginTop: 10 }}>
          {leaderboard.slice(3).map((user, index) => {
            const isYou = auth.currentUser?.email === user.id;

            return (
              <TouchableOpacity
                key={user.id}
                onPress={() => goToProfile(user)}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  backgroundColor: isYou
                    ? COLORS.highlightGreen
                    : COLORS.lightLightGreen,
                  padding: 14,
                  borderRadius: 16,
                  marginBottom: 8,
                }}
              >
                {/* rank number */}
                <Text
                  style={{
                    fontFamily: 'PoppinsBold',
                    color: 'white',
                    fontSize: 16,
                    width: 40,
                  }}
                >
                  #{index + 4}
                </Text>

                {/* avatar */}
                <Image
                  source={{ uri: user.PhotoURL }}
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 20,
                    marginRight: 12,
                    backgroundColor: 'white',
                  }}
                />

                {/* username */}
                <Text
                  style={{
                    flex: 1,
                    fontFamily: 'PoppinsBold',
                    color: 'white',
                    fontSize: 16,
                  }}
                  numberOfLines={1}
                  adjustsFontSizeToFit
                >
                  @{user.UserName}{isYou ? ' (You)' : ''}
                </Text>

                {/* likes */}
                <Text
                  style={{
                    fontFamily: 'PoppinsBold',
                    color: COLORS.yellow,
                  }}
                >
                  {mode === 'likes'
                    ? `${user.TotalUp} likes`
                    : `${user.TotalAnimals} animals`}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
    </ScrollView>
  );
}