import { StyleSheet, Text, View, Image, TouchableOpacity } from 'react-native';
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

//written by Jessalyn, Imara and Marie
//Imara worked on the styling
//Marie made the useffect thatt connected the posts state to the data base

export default function AeMap() {
  const navigation = useNavigation()
  const screenProps = useContext(StateContext);
  const signedInProps = screenProps
  const user = signedInProps.signedInUser

  const [posts, setPosts] = useState([]);

  
  function sendToPost(post, profileID) {
    navigation.navigate('PostScreen', {post: post, profile: profileID})
  }
  const markerMaker = posts.map((post) => {
    return (
    <Marker
      key = {post.ID}
      coordinate={post.coords}
      description={post.Caption}
      title={post.Author}
      onPress={() => sendToPost(post, post.Author)}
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
        latitude: 42.29382386669834,
        longitude: -71.30632218669392,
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
        Campus Map
      </Text>
    </View>
  </View>
  );
}

