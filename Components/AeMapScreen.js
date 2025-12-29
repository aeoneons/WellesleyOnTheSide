/**
 * AeMap.js
 *
 * Authors: Jessalyn, Imara, Marie
 * Submission Date: 2025-12-13
 *
 * Purpose:
 * - Render an interactive map showing posts that have geographic coordinates
 * - Display each post as a custom image marker on the map
 * - Allow users to:
 *   (1) tap a marker to preview the post (caption + username)
 *   (2) tap again (or tap the callout) to navigate to the full post
 * - Optionally focus the map on a specific post/location when navigated from Home
 *
 * Primary authorship:
 * - Jessalyn: core map logic, marker interactions, navigation
 * - Imara: styling (overlays)
 * - Marie:Firestore real-time subscription (useEffect with onSnapshot, focusLocation behavior,
 *         fix for marker previews not appearing
 *
 * Attribution (non-AI):
 * - Firestore real-time listener pattern adapted from course examples using:
 *   onSnapshot + unsubscribe cleanup
 * - React Navigation patterns referenced from Stack Navigation Example F25
 * - react-native-maps Marker + ref usage adapted from official documentation
 *
 * Modifications:
 * - Added support for focusing a specific marker using route.params.focusPostId
 * - Marker refs stored in useRef to allow programmatic callout display
 * - Defensive filtering to ensure only posts with valid coordinates are rendered
 *
 * GenAI use:
 * - ChatGPT (GPT-5.2): assisted with documentation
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

/**
 * AeMap component.
 *
 * Displays a map populated with markers corresponding to user posts
 * that include geographic coordinates.
 *
 * Data behavior:
 * - Subscribes to Firestore "Posts" collection in real time
 * - Orders posts by creation time (newest first)
 * - Filters out posts without valid latitude/longitude
 *
 * Navigation behavior:
 * - Receives optional route params:
 *   - focusLocation: { latitude, longitude }
 *   - focusPostId: Firestore post ID
 * - If focusPostId is provided, automatically opens that marker’s callout
 *
 * @returns {JSX.Element} Rendered map screen with post markers
 *
 * @modifies {React.State}
 * - posts: list of all posts from Firestore
 * - selectedPostId: ID of currently selected marker
 */

export default function AeMap() {
  /* ---------------------- Navigation controller ---------------------- */
  /** Navigation controller */
  const navigation = useNavigation()

  /** Access global signed-in user state (not directly used, but available) */
  const screenProps = useContext(StateContext);
  const signedInProps = screenProps
  const user = signedInProps.signedInUser


  /** Route params */
  const route = useRoute();
  const focusLocation = route.params?.focusLocation;
  const focusPostId = route.params?.focusPostId;

  /* ---------------------- Local Component State ---------------------- */

  /** ID of the currently selected marker */
  const [selectedPostId, setSelectedPostId] = useState(null);

  /** All posts fetched from Firestore */
  const [posts, setPosts] = useState([]);

  /**
   * Refs to Marker components, keyed by post ID.
   * Used to programmatically show callouts.
   */
  const markerRefs = useRef({});

  /* ---------------------- Navigation Helpers ---------------------- */

  /**
   * Navigate to the full Post screen.
   *
   * @param {Object} post Firestore post object
   * @param {string} profileID User ID of the post author
   */
  function sendToPost(post, profileID) {
    navigation.navigate('PostScreen', {post: post, profile: profileID})
  }

  /* ---------------------- Marker Rendering ---------------------- */

  /**
   * Render markers for posts that have valid coordinates.
   * Each marker:
   * - Displays the post image
   * - Shows a preview callout
   * - Navigates to the full post when pressed twice or via callout
   */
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

  /* ---------------------- Firestore Subscription ---------------------- */

  /**
   * Subscribe to the Posts collection in Firestore.
   * Updates posts in real time and cleans up on unmount.
   */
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

  /* ---------------------- Focused Marker Behavior ---------------------- */

  /**
   * If navigated with a focusPostId, automatically open
   * that marker’s callout once posts have loaded.
   */
  useEffect(() => {
    if (!focusPostId) return;

    const marker = markerRefs.current[focusPostId];
    if (marker) {
      marker.showCallout();
      setSelectedPostId(focusPostId);
    }
  }, [posts, focusPostId]);

  /* ---------------------- Render ---------------------- */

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

