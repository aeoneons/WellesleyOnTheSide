/**
 * ProfileScreen.js
 * 
 * Authors: Marie, Jessalyn, Imara 
 * Submission Date: 2025-12-28
 * 
 * Purpose:
 * This screen allows the user to view their own profile, with their username, bio,
 * profile picture, leaderboard rankings, and posts. Users can view the leaderboard,
 * their own animal collection, edit their profile, or log out from this screen.
 * 
 * Written by Marie, Imara, Jessalyn:
*   - Imara did the styling
*   - Marie wrote the function that connects the post state to the database, 
*     organized the posts as a grid + made them clickable, added leaderboard 
*     rankings and leaderboard/animal buttons, and fixed an issue with the logout 
*     button
*   - Jessalyn did the rest
 * 
 * @returns {JSX.Element} Rendered ProfileScreen component
 */

import { Text, View, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useContext, useState, useEffect } from 'react';
import StateContext from './StateContext';
import { getDocFromBase } from '../firebaseInit-nonPersistentAuth';
import { TouchableOpacity } from 'react-native';
import { getFirestore, collection, query, where, orderBy, onSnapshot, getDoc, doc, updateDoc } from "firebase/firestore";
import { ScrollView } from 'react-native';
import styles, { COLORS } from '../styles.js';
import { db } from '../firebaseConfig.js';
import { signOut } from 'firebase/auth';
import { auth } from '../firebaseInit-nonPersistentAuth';
import { Image } from 'expo-image';
import { animalTags } from './AnimalCollection';


/**
 * computeAnimalSet
 *
 * Computes the unique set of animal tags from an array of posts.
 *
 * @param {Array<Object>} posts - Array of post objects, each containing a 'tags' array
 * @returns {Array<string>} Unique animal tags found in posts, normalized to lowercase
 *
 */
export function computeAnimalSet(posts) {
      const set = new Set();

      posts.forEach(post => {
        (post.tags || []).forEach(rawTag => {
          const tag = rawTag.trim().toLowerCase();
          if (animalTags.includes(tag)) {
            set.add(tag);
          }
        });
      });

      return Array.from(set);
    }


/**
 * ProfileScreen component
 *
 * Displays the signed-in user's profile and provides navigation to leaderboard,
 * animal collection, edit profile, settings, individual post screens, and logout.
 *
 * State:
 * - profileData: user's profile information from Firestore
 * - userPosts: array of user's posts fetched from Firestore
 * - likeRank: user's leaderboard rank based on total likes
 * - animalRank: user's leaderboard rank based on total animals
 *
 * Firestore usage:
 * - Subscribes to 'Profiles/{user.email}' for real-time updates
 * - Updates 'AnimalSet' and 'TotalAnimals' in Firestore if new animals are detected
 * - Subscribes to full 'Profiles' collection to compute leaderboard rankings
 *
 * Navigation:
 * - Navigates to 'AddSettings', 'Leaderboard', 'Animals', 'PostScreen', 'LogIn'
 *
 * @returns {JSX.Element} ProfileScreen UI
 */
export default function ProfileScreen() {
  const navigation = useNavigation()
  // Profile and posts state
  const [profileData, setProfileData] = useState({})
  const screenProps = useContext(StateContext);
  const signedInProps = screenProps

  // Retrieve signed-in user from global StateContext
  const user = signedInProps.signedInUser
  const [userPosts, setUserPosts] = useState([]);
  const [likeRank, setLikeRank] = useState(null);
  const [animalRank, setAnimalRank] = useState(null);

   /**
   * getPosts
   *
   * Fetches post documents from Firestore by an array of post IDs.
   *
   * @param {Array<string>} postIds - Array of Firestore post document IDs
   * @returns {Promise<Array<Object>>} Array of Firestore document snapshots
   */
  async function getPosts(postIds) {
      const posts = postIds.map(async (id) => 
      {
        const postRef = doc(db, 'Posts', id)
        const postDoc = await getDoc(postRef)
        return (postDoc)
      }
      
        )

      const out = await Promise.all(posts)
      return out
    }

//   useEffect(() => {
//     if (!user) return; // wait until user is loaded

//     console.log("Signed-in user UID:", user.uid);

//     //console.log('a')
//     const q = query(
//       collection(db, "Posts"),
//       where("authorUID", "==", user.uid),
//       orderBy("createdAt", "desc")
//     );

//   const unsub = onSnapshot(q, snap => {
//     const filteredPosts = snap.docs.map(d => ({ id: d.id, ...d.data() }));
//     console.log("All posts:", filteredPosts); 

//     getProfileData()
//     setUserPosts(filteredPosts);
//   });

//   return unsub;
// }, []);

  /**
   * useEffect: Subscribe to profile updates and fetch posts
   *
   * Behavior:
   * - Listens to Firestore 'Profiles/{user.email}' document
   * - Fetches user's posts based on IDs in the profile
   * - Computes user's animal set and updates Firestore if changed
   * - Updates component state: profileData and userPosts
   *
   * Dependencies: [user]
   */
  useEffect(() => {
    if (!user) return; // wait until user is loaded

    const profileRef = doc(db, 'Profiles', user.email);

    const unsub = onSnapshot(profileRef, async (snap) => {
      const postids = snap.data()?.Posts ?? [];
      const userposts = await getPosts(postids)
      const animalSet = computeAnimalSet(userposts.map(p => p.data()));
      const existingAnimals = snap.data().AnimalSet || [];

      // Update Firestore if animal set changed
      const changed =
        existingAnimals.length !== animalSet.length ||
        !existingAnimals.every(a => animalSet.includes(a));

      if (changed) {
        await updateDoc(profileRef, {
          AnimalSet: animalSet,
          TotalAnimals: animalSet.length,
        });
      }

      setUserPosts(userposts.map((thing) => thing.data()))
      setProfileData(snap.data());
  }, [user]);

  return unsub;
  }, []);
  
  /**
   * useEffect: Calculate leaderboard rankings
   *
   * Behavior:
   * - Subscribes to all profiles ordered by TotalUp (likes) and TotalAnimals
   * - Determines signed-in user's rank in each category
   * - Updates likeRank and animalRank state
   *
   * Dependencies: [profileData]
   */
  useEffect(() => {
    if (!auth.currentUser?.displayName) return;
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

  /**
   * logOut
   *
   * Signs the user out using Firebase Auth and resets navigation to LogIn screen
   */
  async function logOut() {
    await signOut(auth);

    navigation.reset({
      index: 0,
      routes: [{ name: 'LogIn' }],
    });
  }
  
// ------------------- Render -------------------
return (
  <ScrollView style={{ flex: 1, width: '100%',  backgroundColor: COLORS.lightGreen }} contentContainerStyle={{ alignItems: 'center', paddingBottom: 40}}>
    
    <TouchableOpacity
      style={styles.settingsButton}
      onPress={() => navigation.navigate('AddSettings')}
    >
      <Text style={styles.settingsText}>Settings</Text>
    </TouchableOpacity>

    <View
      style={{
        width: '100%',
        backgroundColor: COLORS.darkGreen,
        padding: 20,
        alignItems: 'center',
      }}
    >
      <View
        style={{
          flexDirection: 'row',
          backgroundColor: COLORS.lightLightGreen,
          borderRadius: 20,
          padding: 16,
          width: '100%',
          alignItems: 'center',
          marginTop: 40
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
          <View style={{ flexDirection: 'column' }}>
            <Text
              style={{
                color: 'white',
                fontSize: 20,
                fontFamily: 'PoppinsBold',
                marginBottom: 4,
              }}
            >
              @{profileData.UserName}
            </Text>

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
            marginBottom: 2,
            textAlign: 'center'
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
       <View style={{ alignItems: 'center' }}>
          <Text style={{ color: 'white', fontSize: 18, fontFamily: 'PoppinsBold', textAlign: 'center'}}>
            Total Likes:
            {'\n'}{likeRank ? `#${likeRank}` : '—'} ({profileData.TotalUp} likes)
          </Text>
        </View>

        <View style={{ alignItems: 'center' }}>
          <Text style={{ color: 'white', fontSize: 18, fontFamily: 'PoppinsBold', textAlign: 'center'}}>
            Total Animals
            {'\n'}{animalRank ? `#${animalRank}` : '—'} ({profileData.TotalAnimals} animals)
          </Text>
        </View>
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
          disabled={!profileData?.UserName}
          onPress={() =>
            navigation.navigate('Animals', {
              username: profileData.UserName,
            })
          }
        >
          <Text style={{ color: 'white', fontFamily: 'PoppinsBold' }}>
            View animal collection
          </Text>
        </TouchableOpacity>
      </View>
    

      <View
        style={{
          flexDirection: 'row',
          gap: 10,
          marginTop: 20,
          width: '100%',
        }}
      >
        <TouchableOpacity
          style={{
            flex: 1,
            backgroundColor: COLORS.yellow,
            paddingVertical: 10,
            borderRadius: 20,
            alignItems: 'center',
          }} onPress={() => navigation.navigate('AddSettings')}
        >
          <Text style={{ fontFamily: 'PoppinsBold' }}>Edit Profile</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={{
            flex: 1,
            backgroundColor: COLORS.red,
            paddingVertical: 10,
            borderRadius: 20,
            alignItems: 'center',
          }} onPress={() => {
              Alert.alert(
                "Log out?",
                "You will need to log in again to access your account.",
                [
                  {
                    text: "Cancel",
                    style: "cancel",
                  },
                  {
                    text: "Log out",
                    style: "destructive",
                    onPress: logOut,
                  },
                ]
              );
            }}
        >
          <Text style={{ color: 'white', fontFamily: 'PoppinsBold' }}>Log out</Text>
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
        color: 'white'
      }}
    >
      Posts:
    </Text>

   <View style={styles.postsGrid}>
      {userPosts
        .filter(p => p && p.photoURL)
        .map((p) => (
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

