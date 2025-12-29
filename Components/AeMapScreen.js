/**
 * AeMapScreen.js
 * 
 * Authors: Jessalyn, Imara and Marie
 * Submission: 12/28/25
 * 
 * Allows users to view the posts on a map, based on where other users have posted them.
 * Clicking on a map button from the homescreen will take you to the location of that post.
 * Clicking on marker will show the post's caption and the poster's username.
 * Clicking on a marker again will take you to that post.
 * 
 * Written by Jessalyn, Imara and Marie:
 *   - Imara worked on the styling
 *   - Marie made the useffect that connected the posts state to the data base added 
 *     focusLocation, and fixed an issue with marker previews not showing up
 *   - Jessalyn did the rest
 * 
 * @returns The AeMapScreen component
 */

import { StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import { Button, SegmentedButtons } from 'react-native-paper'
import { useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import MapView, { Marker } from 'react-native-maps';
import { useContext, useState, useEffect, useRef } from 'react';
import { query } from 'firebase/firestore';
import { collection } from 'firebase/firestore';
import { db } from '../firebaseConfig'; 
import { onSnapshot } from 'firebase/firestore';
import StateContext from './StateContext';
import { orderBy } from 'firebase/firestore';
import styles, { COLORS } from '../styles.js';
import { useRoute } from '@react-navigation/native';
import { Image } from 'expo-image';

export default function AeMap() {
  const navigation = useNavigation()
  const screenProps = useContext(StateContext);
  const signedInProps = screenProps
  const user = signedInProps.signedInUser
  const route = useRoute();
  const focusLocation = route.params?.focusLocation;
  const focusPostId = route.params?.focusPostId;
  const [selectedPostId, setSelectedPostId] = useState(null);
  const [posts, setPosts] = useState([]);
  const markerRefs = useRef({});
  
  function sendToPost(post, profileID) {
    navigation.navigate('PostScreen', {post: post, profile: profileID})
  }

  const markerMaker = posts.filter(post => post.coords && post.coords.latitude && post.coords.longitude)
  .map(post => (
    <Marker
      ref={(ref) => {
        if (ref) markerRefs.current[post.id] = ref;
      }}
      key={post.id}
      coordinate={{
        latitude: Number(post.coords.latitude),
        longitude: Number(post.coords.longitude),
      }}
      title={post.Author}
      description={post.Caption}
      onPress={() => {
        if (selectedPostId === post.id) {
          sendToPost(post, post.Author);
        } else {
          setSelectedPostId(post.id);
        }
      }}
      onCalloutPress={() => sendToPost(post, post.Author)}
    >
      <View style={styles.marker}>
        <Image
          style={styles.markerImage}
          source={{ uri: post.photoURL }}
        />
      </View>
    </Marker>
  ));
  
  useEffect(() => {
    const q = query(
      collection(db, "Posts"),
      orderBy("createdAt", "desc")
    );
  
    const unsubscribe = onSnapshot(q, snapshot => {
      const firebasePosts = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setPosts(firebasePosts);
      
    });
    
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!focusPostId) return;

    const marker = markerRefs.current[focusPostId];
    if (marker) {
      marker.showCallout();
      setSelectedPostId(focusPostId);
    }
  }, [posts, focusPostId]);

  return (
  <View style={{ flex: 1 }}>
    <MapView
      key={
        focusLocation
          ? `${focusLocation.latitude}-${focusLocation.longitude}`
          : 'default-map'
      }
      style={{ flex: 1 }}
      initialRegion={{
        latitude: focusLocation?.latitude ?? 42.29382386669834,
        longitude: focusLocation?.longitude ?? -71.30632218669392,
        latitudeDelta: focusLocation ? 0.003 : 0.01,
        longitudeDelta: focusLocation ? 0.003 : 0.01,
      }}
    >
      {markerMaker}
    </MapView>
    <View
      style={{
        position: 'absolute',
        top: 60,
        alignSelf: 'center',
        backgroundColor: COLORS.lightGreen,
        paddingHorizontal: 20,
        paddingVertical: 10,
        borderRadius: 20,
      }}
    >
      <Text
        style={{
          fontSize: 22,
          fontFamily: 'PoppinsBold',
          color: 'white',
        }}
      >
        Map View
      </Text>
    </View>
  </View>
  );
}

