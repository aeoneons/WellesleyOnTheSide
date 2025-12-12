import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, FlatList, Image,TouchableHighlight, TouchableOpacity} from 'react-native';
import { SegmentedButtons } from 'react-native-paper'
import { useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useState, useContext } from 'react';
import StateContext from './StateContext';
//import posts from '../TestingData/posts';
import styles from '../styles.js';
import { getFirestore, collection, onSnapshot, query, orderBy, Transaction } from "firebase/firestore";
import { useEffect } from "react";
import { doc, deleteDoc, runTransaction} from "firebase/firestore";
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
      return allProfileData[data];
    }
  }
}
async function handleUp(id, profID) {
    //if (profID === user.email) {alert("You can't vote on your own post."); return;} 
    
    const postRef = doc(db, 'Posts', id)
    const profRef = doc(db, 'Profiles', profID)
    try {
      await runTransaction(db, async (trans) => {
        const postDoc = await trans.get(postRef);
        const profDoc = await trans.get(profRef);
        const newTotal = profDoc.data().TotalUp + 1;
        const newCount = postDoc.data().Vote + 1;
        const upVotedUsers = postDoc.data().WhoVoted.Up
        const downVotedUsers = postDoc.data().WhoVoted.Down

        if (downVotedUsers.includes(profID)) {alert('You already downvoted this post'); return;}
        if (upVotedUsers.includes(profID)) {
          console.log('removing upvote'); 

          const newUpVotedUsers = upVotedUsers.filter((email) => email !== profID )
          const newerCount = newCount - 2
          const newerTotal = newTotal - 2

          trans.update(postRef, {Vote: newerCount, WhoVoted: {Down: downVotedUsers, Up: newUpVotedUsers}})
          trans.update(profRef, {TotalUp: newerTotal})
          return;}

        trans.update(postRef, {Vote: newCount, WhoVoted: {Down: downVotedUsers, Up: [...upVotedUsers, profID]}})
        trans.update(profRef, {TotalUp: newTotal})
      } )

    } catch (error) {
      console.log('Transaction Failed: ', error)
    }
  }

async function handleDown(id, profID) {
    //if (profID === user.email) {alert("You can't vote on your own post."); return;}
    const postRef = doc(db, 'Posts', id)
    const profRef = doc(db, 'Profiles', profID)

    try {
      await runTransaction(db, async (trans) => {
        const postDoc = await trans.get(postRef);
        const newCount = postDoc.data().Vote - 1;
        const profDoc = await trans.get(profRef);
        const upVotedUsers = postDoc.data().WhoVoted.Up
        const downVotedUsers = postDoc.data().WhoVoted.Down

        if (upVotedUsers.includes(profID)) {alert('You already upvoted this post'); return;}
        if (downVotedUsers.includes(profID)) {
          console.log('removing downvote'); 

          const newDownVotedUsers = downVotedUsers.filter((email) => email !== profID )
          const newerCount = newCount + 2

          trans.update(postRef, {Vote: newerCount, WhoVoted: {Down: newDownVotedUsers, Up: upVotedUsers}})
          return;}

        trans.update(postRef, {Vote: newCount, WhoVoted: {Down: [...downVotedUsers, profID], Up: upVotedUsers}})
        trans.update(postRef, {Vote: newCount})



      
      } )

    } catch (error) {
      console.log('Transaction Failed: ', error)
    }

  }
  
  const Posts = ({datam}) => {
      const [profile, setNewProfile] = useState({})
      const time = new Date(datam.createdAt).toLocaleString();
      const imageSource = { uri: datam.photoURL };
      const tags = datam.tags || [];
      const votes = datam.Vote
      const id = datam.ID



      useEffect(() => {
        async function grab() {
        const prof = await getProfileURL(datam.Author)
        
        setNewProfile(prof)
            }
          
      grab()
  }, [])
      
      

      return (
        <View style={styles.post}>
          <View style = {styles.postCard}>
          <View style={styles.row}>
           <Image
            source={{uri : profile.PhotoURL}}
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
          <View style={{flexDirection:'row'}}> 

            <TouchableOpacity onPress={() => handleUp(id, profile.ProfilePicture)} style={styles.button}>
              <Text>Up</Text>
            </TouchableOpacity>

            <Text> {votes} </Text>

            <TouchableOpacity onPress={() => handleDown(id, profile.ProfilePicture)} style={styles.button}>
              <Text>Down</Text>
            </TouchableOpacity>
          </View>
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

