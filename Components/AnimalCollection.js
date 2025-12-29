/**
 * AnimalCollection.js
 * 
 * Author: Marie
 * Submission: 12/28/25
 *
 * This screen displays a user's "animal collection", which is a grouped view 
 * of all animal-tagged posts made by a user, organized by animal type. The 
 * screen updates in real time using onSnapshot, so that the collection
 * automatically updates when posts are added or removed.
 * 
 * GenAI use:
 * - ChatGPT (GPT-5.2): assisted with debugging and tag code
 */

import { View, Text, TouchableOpacity, FlatList } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import styles, { COLORS } from '../styles.js';
import { useEffect, useState, useContext } from 'react';
import { collection, query, where, getDocs, doc, getDoc, onSnapshot } from 'firebase/firestore';
import StateContext from './StateContext';
import { db } from '../firebaseConfig';
import { useRoute } from '@react-navigation/native';

/**
 * List of valid animal tags.
 *
 * Used to:
 * - Filter post tags down to animal-related tags only
 * - Normalize and group posts in the AnimalCollection screen
 *
 */
export const animalTags = [
    'dog','cat','squirrel','turkey','rabbit','hawk',
    'duck','beaver','groundhog','goose','sheep',
    'frog','cow','chipmunk','raccoon','insect',
    'fox', 'deer','skunk','opossum','snake','mouse',
    'rat','bat','crow','bluejay','swan','turtle',
    'fish','owl','woodpecker','butterfly','dragonfly',
    'bee','firefly','ladybug','cicada','coyote','other',
  ];

/**
 * AnimalCollection component.
 *
 * Displays a user's animal-related posts grouped by animal type.
 * Each animal section shows thumbnails of posts tagged with that animal.
 *
 * Data behavior:
 * - Subscribes to the user's Profile document in Firestore
 * - Fetches all posts listed in the user's Posts array
 * - Groups posts by animal tag (based on animalTags)
 *
 * Navigation behavior:
 * - Back arrow returns to previous screen
 * - Tapping an image navigates to PostScreen for that post
 *
 * @returns {JSX.Element} Rendered Animal Collection screen
 */

export default function AnimalCollection() {
  const navigation = useNavigation();

  /* ---------------------- State & Context ---------------------- */

  /** Grouped animal data: [{ tag, posts[] }] */
  const [data, setData] = useState([]);

  /** Total number of posts by the user */
  const [totalPosts, setTotalPosts] = useState(0);

  /** Total number of distinct animals collected */
  const [totalAnimals, setTotalAnimals] = useState(0);

  /** Signed-in user (fallback if viewing own collection) */
  const screenProps = useContext(StateContext);
  const user = screenProps.signedInUser;

  /** Optional route params for viewing another user's collection */
  const route = useRoute();
  const username = route.params?.username ?? '--';
  const email = route.params?.email ?? user.email;

  /* ---------------------- Firestore Helpers ---------------------- */

  /**
   * Fetch full post documents given an array of post IDs.
   *
   * @param {string[]} postIds Array of Firestore post document IDs
   * @returns {Promise<Object[]>} Resolved array of post objects
   */
  async function getPosts(postIds) {
    const posts = postIds.map(async (id) => {
      const postRef = doc(db, 'Posts', id);
      const postDoc = await getDoc(postRef);
      return {
        ID: postDoc.id,
        ...postDoc.data(),
      };
    });

    return Promise.all(posts);
  }

  /* ---------------------- Firestore Subscription ---------------------- */

  /**
   * Subscribe to the user's Profile document.
   *
   * Whenever the user's Posts array changes:
   * - Fetch all corresponding post documents
   * - Group posts by animal tag
   * - Update counts and grouped display data
   */
  useEffect(() => {
    if (!email) return;

    const profileRef = doc(db, 'Profiles', email);

    const unsub = onSnapshot(profileRef, async (snap) => {
      if (!snap.exists()) return;

      const postIds = snap.data()?.Posts || [];
      const posts = await getPosts(postIds);

      const tagMap = {};
      const postCount = posts.length;

      posts.forEach(post => {
        (post.tags || []).forEach(rawTag => {
          const tag = rawTag.trim().toLowerCase();
          // skip non-animal tags
          if (!animalTags.includes(tag)) return;

          if (!tagMap[tag]) tagMap[tag] = [];

          tagMap[tag].push({
            post,
            id: post.ID,
            uri: post.photoURL,
          });
        });
      });

      const groupedData = Object.keys(tagMap)
        .sort() // put them in alphabetical order
        .map(tag => ({
          tag,
          posts: tagMap[tag],
        }));

      setData(groupedData);
      setTotalPosts(postCount);
      setTotalAnimals(groupedData.length);
    });

    return () => unsub();
  }, [email]);

  /* ---------------------- Render ---------------------- */
  return (
    <View style={{ flex: 1, backgroundColor: COLORS.lightGreen }}>
      {/* header */}
      <View
        style={{
          backgroundColor: COLORS.darkGreen,
          paddingTop: 60,
          paddingBottom: 20,
          paddingHorizontal: 20,
        }}
      >
        {/* back arrow */}
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={{ position: 'absolute', left: 20, top: 60 }}
        >
          <Ionicons name="arrow-back" size={28} color="white" />
        </TouchableOpacity>

        {/* title */}
        <View style={{ alignItems: 'center' }}>
          <Text
            style={{
              color: 'white',
              fontSize: 28,
              fontWeight: '700',
              marginTop: 10,
              fontFamily: 'PoppinsBold',
              textAlign: 'center',
            }}
          >
            @{username}’s
          </Text>

          <Text
            style={{
              color: 'white',
              fontSize: 28,
              fontWeight: '700',
              fontFamily: 'PoppinsBold',
              textAlign: 'center',
            }}
          >
            Animal Collection
          </Text>

          {/* stats */}
          <View
            style={{
              flexDirection: 'row',
              marginTop: 15,
              gap: 40,
              justifyContent: 'center',
            }}
          >
            <Text style={{ color: 'white', fontSize: 18, textAlign: 'center' }}>
              Total Posts:{'\n'}
              <Text style={{ fontWeight: '700' }}>{totalPosts}</Text>
            </Text>

            <Text style={{ color: 'white', fontSize: 18, textAlign: 'center' }}>
              Total Animals:{'\n'}
              <Text style={{ fontWeight: '700' }}>{totalAnimals}</Text>
            </Text>
          </View>
        </View>
      </View>

      {/* animal list */}
      <FlatList
        data={data}
        keyExtractor={(item) => item.tag}
        contentContainerStyle={{ padding: 16 }}
        renderItem={({ item }) => (
          <View style={{ marginBottom: 24 }}>
            <Text
              style={{
                color: 'white',
                fontSize: 18,
                fontWeight: '700',
                marginBottom: 10,
              }}
            >
              #{item.tag}; {item.posts.length} post
              {item.posts.length !== 1 && 's'}
            </Text>

            <View
              style={{
                flexDirection: 'row',
                flexWrap: 'wrap',
                gap: 10,
              }}
            >
              {item.posts.map((p) => (
                <TouchableOpacity
                  key={p.id}
                  activeOpacity={0.8}
                  onPress={() =>
                    navigation.navigate('PostScreen', {
                      post: p.post,
                      profile: p.post.Author,
                    })
                  }
                >
                  <Image
                    source={{ uri: p.uri }}
                    style={{
                      width: 100,
                      height: 100,
                      borderRadius: 6,
                      backgroundColor: '#ccc',
                    }}
                  />
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}
      />
    </View>
  );
}