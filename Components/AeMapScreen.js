import { StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import { Button, SegmentedButtons } from 'react-native-paper'
import { useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import MapView, { Marker } from 'react-native-maps';
import { useContext, useState, useEffect } from 'react';
import { query } from 'firebase/firestore';
import { collection } from 'firebase/firestore';
import { db } from '../firebaseConfig'; 
import { onSnapshot } from 'firebase/firestore';
import StateContext from './StateContext';
import { orderBy } from 'firebase/firestore';
import styles, { COLORS } from '../styles.js';
import { useRoute } from '@react-navigation/native';
import { Image } from 'expo-image';

//written by Jessalyn, Imara and Marie
//Imara worked on the styling
//Marie made the useffect that connected the posts state to the data base
//added focusLocation, and fixed an issue with marker previews not showing up
//Jessalyn did the rest

export default function AeMap() {
  const navigation = useNavigation()
  const screenProps = useContext(StateContext);
  const signedInProps = screenProps
  const user = signedInProps.signedInUser
  const route = useRoute();
  const focusLocation = route.params?.focusLocation;
  const [selectedPostId, setSelectedPostId] = useState(null);

  const [posts, setPosts] = useState([]);

  
  function sendToPost(post, profileID) {
    navigation.navigate('PostScreen', {post: post, profile: profileID})
  }
  const markerMaker = posts.map((post) => {
    return (
    <Marker
      key={post.id}
      coordinate={{
        latitude: Number(post.coords.latitude),
        longitude: Number(post.coords.longitude),
      }}
      title={post.Author}
      description={post.Caption}
      onPress={() => {
        if (selectedPostId === post.id) {
          // only send to post on the second tap
          sendToPost(post, post.Author);
        } else {
          // show the preview on the first tap
          setSelectedPostId(post.id);
        }
      }}
      // send to post if clicking on the preview
      onCalloutPress={() => sendToPost(post, post.Author)} 
    >
    <View style={styles.marker}>
      <Image
      style={styles.markerImage}
      source = {{ uri: post.photoURL }}
      />
    </View>
    </Marker>
        )
      }
    )


  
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
  

  return (
  <View style={{ flex: 1 }}>
    <MapView
      style={{ flex: 1 }}
      initialRegion={{
        latitude: focusLocation?.latitude ?? 42.29382386669834,
        longitude: focusLocation?.longitude ?? -71.30632218669392,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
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

