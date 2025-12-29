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

export const animalTags = [
    'dog','cat','squirrel','turkey','rabbit','hawk',
    'duck','beaver','groundhog','goose','sheep',
    'frog','cow','chipmunk','raccoon','insect',
    'fox', 'deer','skunk','opossum','snake','mouse',
    'rat','bat','crow','bluejay','swan','turtle',
    'fish','owl','woodpecker','butterfly','dragonfly',
    'bee','firefly','ladybug','cicada','coyote','other',
  ];

export default function AnimalCollection() {
  const navigation = useNavigation();
  const [data, setData] = useState([]);
  const [totalPosts, setTotalPosts] = useState(0);
  const [totalAnimals, setTotalAnimals] = useState(0);
  const screenProps = useContext(StateContext);
  const user = screenProps.signedInUser;
  const route = useRoute();
  const username = route.params?.username ?? '--';
  const email = route.params?.email ?? user.email;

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