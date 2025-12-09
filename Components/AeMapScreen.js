import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, Image } from 'react-native';
import { Button, SegmentedButtons } from 'react-native-paper'
import { useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import MapView, { Marker } from 'react-native-maps';
import posts from '../TestingData/posts';
import { useContext, useState, useEffect } from 'react';
import { query } from 'firebase/firestore';
import { collection } from 'firebase/firestore';
import { db } from '../firebaseConfig'; 
import { onSnapshot } from 'firebase/firestore';
import StateContext from './StateContext';
import { orderBy } from 'firebase/firestore';

export default function AeMap() {
  const navigation = useNavigation()
  const screenProps = useContext(StateContext);
  const signedInProps = screenProps
  const user = signedInProps.signedInUser

  const [posts, setPosts] = useState([]);

  
  const markerMaker = posts.map((post) => 
    <Marker
      key = {post.UID}
      coordinate={post.coords}
      description={post.Caption}
      title={post.Author}
    >
    <View style={styles.marker}>
      <Image
      style={styles.markerImage}
      source = {{ uri: post.photoURL }}
      />
    </View>
    </Marker>
  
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

  function showstuff() {
    console.log('aa')
    console.log(posts)
  }
  

  return (
  <SafeAreaView style={styles.screen}>

    <View style={styles.container}>
      <MapView 
        style={styles.map}
        initialRegion={{
          latitude: 42.29382386669834,
          longitude: -71.30632218669392,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        }}>
        
        {markerMaker}
      </MapView>

    </View>
    <Button onPress={showstuff}> TESTING </Button>

    
    </SafeAreaView>

  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,         
    justifyContent: "space-between" 
  },
  container: {
    flex: 1,         
  },
  map: {
    flex: 1,
  },
  bottomBar: {
    padding: 16,      
  },
  marker: {
    width: 50,
    height: 50,
    borderRadius: 25,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: '#fff',
  },
  markerImage: {
    width: '100%',
    height: '100%',
  },
});
