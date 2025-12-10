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
import pika from '../TestingData/postpics/1.jpeg'

//import trashcan from '../TestingData/trashcan.jpeg'



export default function HomeScreen() {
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

  /**
  const tempPhotos ={
    1: require('../TestingData/postpics/1.jpeg'),
    2: require('../TestingData/postpics/2.jpeg'),
    3: require('../TestingData/postpics/3.jpeg'),
  }*/
  
  const Posts = ({datam}) => {
      const time = new Date(datam.createdAt).toLocaleString();
      const imageSource = { uri: datam.photoURL };
      const tags = datam.tags || [];

      return (
        <View style={styles.post}>
          <View style = {styles.postCard}>
          <View style={styles.row}>
           <Image
            source={require('../TestingData/postpics/1.jpeg')}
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
      <Text style = {styles.greeting}>{`Hi ${user.displayName}!!!!`}</Text>
      <FlatList
        data = {posts}
        keyExtractor={post => post.id}
        showsVerticalScrollIndicator={false}
        renderItem={(post) => <Posts datam={post.item}> </Posts>} 
      
      />
      </SafeAreaView>

    
  );
}

