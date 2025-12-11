import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, Image } from 'react-native';
import { SegmentedButtons } from 'react-native-paper'
import { useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import MapView, { Marker } from 'react-native-maps';
import posts from '../TestingData/posts';
import { useContext, useState, useEffect } from 'react';
import StateContext from './StateContext';
import { getDocFromBase } from '../firebaseInit-nonPersistentAuth';
import pika from '../TestingData/postpics/1.jpeg';
import { TouchableOpacity } from 'react-native';
import { getFirestore, collection, query, where, orderBy, onSnapshot, getDoc, doc } from "firebase/firestore";
import { ScrollView } from 'react-native';
import styles from '../styles.js';

const temp = "https://firebasestorage.googleapis.com/v0/b/wellesleygo-c52d1.firebasestorage.app/o/posts%2F8.jpg?alt=media&token=8333b55e-d0aa-4980-92cd-755cd899d92d"

export default function ProfileScreen() {
  const navigation = useNavigation()
  const [profileData, setProfileData] = useState({})
  const screenProps = useContext(StateContext);
  const signedInProps = screenProps
  const user = signedInProps.signedInUser
  const [userPosts, setUserPosts] = useState([]);
  const db = getFirestore();

  async function getProfileData() {
    const profile = await getDocFromBase('Profiles', user.email)
    setProfileData(profile)
  }


  useEffect(() => {
    if (!user) return; // wait until user is loaded

    console.log("Signed-in user UID:", user.uid);

    //console.log('a')
    getProfileData()
    const q = query(
      collection(db, "Posts"),
      where("authorUID", "==", user.uid),
      orderBy("createdAt", "desc")
    );

  const unsub = onSnapshot(q, snap => {
    const allPosts = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    console.log("All posts:", allPosts); 

    const filteredPosts = allPosts.filter(p => p.authorUID === user.uid);
    console.log("Posts matching current user:", filteredPosts);
    getProfileData()
    console.log(profileData)
    setUserPosts(filteredPosts);
  });

  return unsub;
}, []);


  useEffect(() => {
    if (!user) return; // wait until user is loaded

    console.log("Signed-in user UID:", user.uid);

    //console.log('a')
    getProfileData()
    const q = query(doc(db, 'Profiles', user.email));

  const unsub = onSnapshot(q, snap => {
    getProfileData()
  });

  return unsub;
  }, []);



return (
  <ScrollView style={{ flex: 1, width: '100%',  backgroundColor: '#ffabcfff' }} contentContainerStyle={{ alignItems: 'center', paddingTop: 20}}>
    
    <TouchableOpacity style={styles.settingsButton} onPress={() => navigation.navigate('AddSettings')}>
      <Text style={styles.settingsText}>Settings</Text>
    </TouchableOpacity>

    <View style={styles.card}>
      <View style={styles.row}>
        <Image source={ profileData.PhotoURL !== "" ? {uri : profileData.PhotoURL} : {uri: temp} } style={styles.avatar} />
        <View style={styles.rightSide}>
          <Text style={styles.username}>{profileData.UserName}</Text>
          <Text style={styles.bio}>{profileData.Summary}</Text>
          <Text style={styles.likes}>{profileData.TotalUp}</Text>
        </View>
      </View>
    </View>

    <View style={styles.postsGrid}>
      {userPosts.map((p) => (
        <Image
          key={p.id}
          source={{ uri: p.photoURL }}
          style={styles.profileImage}
        />
      ))}
    </View>

  </ScrollView>
);
}

