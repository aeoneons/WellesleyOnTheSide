import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, FlatList, Image,TouchableHighlight} from 'react-native';
import { SegmentedButtons } from 'react-native-paper'
import { useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useState, useContext } from 'react';
import StateContext from './StateContext';
//import posts from '../TestingData/posts';
import styles from '../styles.js';
import { getFirestore, collection, onSnapshot, query, orderBy } from "firebase/firestore";
import { useEffect } from "react";
import { doc, deleteDoc } from "firebase/firestore";
import { ref, deleteObject } from "firebase/storage";
import { storage } from "../firebaseConfig";
import { getDocFromBase } from '../firebaseInit-nonPersistentAuth.js';
import { setDoc } from 'firebase/firestore';
import { getAllDocs } from '../firebaseInit-nonPersistentAuth.js';
//import trashcan from '../TestingData/trashcan.jpeg'



export default function HomeScreen() {
  const [profileData, setProfileData] = useState({})
  const screenProps = useContext(StateContext);
  const signedInProps = screenProps
  const user = signedInProps.signedInUser

  const [posts, setPosts] = useState([]);

  const db = getFirestore();


  // delete post + image
  const handleDelete = async (post) => {
    try {
      // delete firestore doc
      await deleteDoc(doc(db, "Posts", post.id));

      // delete imgage from profile posts
      const userDocRef = doc(db, 'Profiles', user.email)

      const beforePosts = profileData.Posts

      await setDoc(userDocRef, {Posts: beforePosts.filter((oldpost) => oldpost !== post.ID)}, {merge: true})
      

      // delete image from storage
      if (post.photoPath) {
        const storageRef = ref(storage, post.photoPath);
        await deleteObject(storageRef);
      }
    } catch (err) {
      console.log("delete error:", err);
    }
  };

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


  /**
  const tempPhotos ={
    1: require('../TestingData/postpics/1.jpeg'),
    2: require('../TestingData/postpics/2.jpeg'),
    3: require('../TestingData/postpics/3.jpeg'),
  }*/

async function getProfileData() {
    const profile = await getDocFromBase('Profiles', user.email)
    setProfileData(profile)
  }

async function getProfileURL(authorname) {
  const allProfileDocs = await getAllDocs('Profiles')
  const allProfileData = allProfileDocs.map((doc) => doc.data)
  for (const data in allProfileData) {
    if (allProfileData[data].UserName === authorname) {
      return allProfileData[data].PhotoURL;
    }
  }
}
  
  const Posts = ({datam}) => {
      const [newurl, setUrl] = useState(null)
      const time = new Date(datam.createdAt).toLocaleString();
      const imageSource = { uri: datam.photoURL };
      const tags = datam.tags || [];

      async function get() {
        const url = getProfileURL(datam.Author)
        setUrl(url)
      }


      useEffect(() => {
        async function get() {
        const url = await getProfileURL(datam.Author)
        setUrl(url)
            }
          
      get()
  }, [])
      


      return (
        <View style={styles.post}>
          <View style = {styles.postCard}>
          <View style={styles.row}>
           <Image
            source={{uri : newurl}}
            style = {styles.postAvatar}
          />
          <Text style={styles.user}>
            {datam.Author}
          </Text>
          </View>
          </View>
          <Image
          
            source={imageSource}
            style = {styles.postImage}
          />
          <View>
            <Text style = {styles.time}>
              {time}
            </Text>
            <Text style = {styles.tag}>
              {tags.map((tag) => `#${tag}`)}
            </Text>

          </View>

          <Text style={styles.caption}>
            {datam.Caption}
          </Text>

          {datam.authorUID === user.uid && (
            <TouchableHighlight
              style={{
                color: "red",
                marginTop: 10,
                fontWeight: "bold"
              }}
              //source={pika}
              onPress={() => handleDelete(datam)}
            ><Image source={require('../TestingData/postpics/trash.jpeg') }  style={styles.trashImage}></Image>
            </TouchableHighlight>

          )}
        </View>
      )

  }

  

  return (
    <SafeAreaView style={styles.screen}>
      <Text style = {styles.greeting}>{`Hi ${profileData.UserName}!!!!`}</Text>
      <FlatList
        data = {posts}
        keyExtractor={post => post.id}
        showsVerticalScrollIndicator={false}
        renderItem={(post) => <Posts datam={post.item}> </Posts>} 
      
      />
      </SafeAreaView>

    
  );
}

