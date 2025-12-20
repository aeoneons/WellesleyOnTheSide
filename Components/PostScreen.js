import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, FlatList, Image,TouchableHighlight, TouchableOpacity} from 'react-native';
import { SegmentedButtons } from 'react-native-paper'
import { useNavigation, useRoute } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useState, useContext } from 'react';
import StateContext from './StateContext.js';
import styles from '../styles.js';
import { getFirestore, collection, onSnapshot, query, orderBy, Transaction } from "firebase/firestore";
import { useEffect } from "react";
import { doc, deleteDoc, runTransaction} from "firebase/firestore";
import { ref, deleteObject } from "firebase/storage";
import { storage } from "../firebaseConfig.js";
import { getDocFromBase } from '../firebaseInit-nonPersistentAuth.js';
import { setDoc } from 'firebase/firestore';
import { getAllDocs } from '../firebaseInit-nonPersistentAuth.js';
import { handleDown, handleUp } from './HandleVoting.js';


//Written by Jessalyn and Imara
//Imara did the styling
//Functionality was done by Jessalyn
export default function PostScreen() {
    const route = useRoute()
    const navigation = useNavigation();
    const { post, profile } = route.params;
    const [postProf, setPostProf] = useState({})
    
    const screenProps = useContext(StateContext);
    const signedInProps = screenProps
    const user = signedInProps.signedInUser

    const time = new Date(post.createdAt).toLocaleString();
    const imageSource = { uri: post.photoURL };
    const tags = post.tags || [];
    const [votes, setVotes] = useState(post.Vote)
    const id = post.ID


    async function getProfileURL(authorname) {
      const allProfileDocs = await getAllDocs('Profiles')
      const allProfileData = allProfileDocs.map((doc) => doc.data)
      for (const data in allProfileData) {
        if (allProfileData[data].UserName === authorname) {
          return allProfileData[data];
        }
      }
    }

     useEffect(() => {
        async function grab() {
        const prof = await getProfileURL(profile)
        setPostProf(prof)
            }
      grab()
  }, [])
    
    async function upPressed() {
        console.log('aaa', votes)
        const different = await handleUp(id, postProf.ProfilePicture, user)
        setVotes((prev) => prev + different)
    }

    async function downPressed() {
        console.log('aaa', votes)
        const different = await handleDown(id, postProf.ProfilePicture, user)
        setVotes((prev) => prev + different)
    }

    

    return (
        <View style={styles.post}>
          <View style = {styles.postCard}>
          <View style={styles.row}>
           <Image
            source={{uri : postProf.PhotoURL}}
            style = {styles.postAvatar}
          />
          <Text style={styles.user}>
            {post.Author}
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
            {post.Caption}
          </Text>
          <View style={{flexDirection:'row'}}> 

            <TouchableOpacity onPress={() => upPressed()} style={styles.button}>
              <Text>Up</Text>
            </TouchableOpacity>

            <Text> {votes} </Text>

            <TouchableOpacity onPress={() => downPressed()} style={styles.button}>
              <Text>Down</Text>
            </TouchableOpacity>
          </View>
        </View>
    )   
}