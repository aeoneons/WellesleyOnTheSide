import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, FlatList, Image, TouchableHighlight, TouchableOpacity } from 'react-native';
import { SegmentedButtons, RadioButton, Provider as PaperProvider } from 'react-native-paper'
import { useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useState, useContext } from 'react';
import StateContext from './StateContext';
//import posts from '../TestingData/posts';
import styles from '../styles.js';
import { getFirestore, collection, onSnapshot, query, orderBy, Transaction } from "firebase/firestore";
import { useEffect } from "react";
import { doc, deleteDoc, runTransaction } from "firebase/firestore";
import { ref, deleteObject } from "firebase/storage";
import { storage } from "../firebaseConfig";
import { getDocFromBase } from '../firebaseInit-nonPersistentAuth.js';
import { setDoc } from 'firebase/firestore';
import { getAllDocs } from '../firebaseInit-nonPersistentAuth.js';
import { db } from '../firebaseInit-nonPersistentAuth.js';
import { handleDown, handleUp } from './HandleVoting.js';



//Written by Jessalyn, Imara, Marie
//Imara worked on the filitering and styling
//Marie worked on connecting the posts to the database and the delete function,
//modified the styling, and added the timeAgo function
//Jessalyn wrote everything else
export default function HomeScreen({route}) {
  const name = route.params;
  const navigation = useNavigation()

  const [profileData, setProfileData] = useState({})
  const screenProps = useContext(StateContext);
  const signedInProps = screenProps
  const user = signedInProps.signedInUser

  const [posts, setPosts] = useState([]);

  const [popSortedPosts, setPopSortedPosts] = useState([]);

  const [checked, setChecked] = useState('first');
  const [value, setValue] = useState('popular');


  //const [data, setData] = useState(() => sortArray(posts, "popularity", true));
  //  const [sortKey, setSortKey] = useState("Vote");

  const [sortMode, setSortMode] = useState("Newest"); //other option is sorting by "Most Popular"



  // delete post + image
  const handleDelete = async (post) => {
    try {
      // delete firestore doc
      await deleteDoc(doc(db, "Posts", post.id));

      // delete imgage from profile posts
      const userDocRef = doc(db, 'Profiles', user.email)

      const beforePosts = profileData.Posts

      await setDoc(userDocRef, { Posts: beforePosts.filter((oldpost) => oldpost !== post.ID) }, { merge: true })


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

  function timeAgo(timestamp) {
    const now = new Date();
    const then = new Date(timestamp);

    const seconds = Math.floor((now - then) / 1000);

    if (seconds < 60) return `Just now`;

    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;

    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;

    const days = Math.floor(hours / 24);
    if (days < 7) return `${days}d ago`;

    const weeks = Math.floor(days / 7);
    if (weeks < 4) return `${weeks}w ago`;

    const months = Math.floor(days / 30);
    if (months < 12) return `${months}mo ago`;

    const years = Math.floor(days / 365);
    return `${years}y ago`;
  }

  const Posts = ({ datam }) => {
    const [profile, setNewProfile] = useState({})
    const time = timeAgo(datam.createdAt);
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

    function sendToPost() {
      navigation.navigate('PostScreen', { post: datam, profile: datam.Author })
    }

    function sendToProfile() {
      if (profile.UserName === profileData.UserName) { alert('You are not able to go to your own profile'); return; }
      navigation.navigate('OtherProfileScreen', { profile: profile })
    }


    return (
      <TouchableOpacity onPress={() => sendToPost()}>
        <View style={styles.post}>
          <View style={styles.postCard}>
            <View style={{flexDirection: 'row'}}>
              <TouchableOpacity onPress={() => sendToProfile()}>
                <Image
                  source={{ uri: profile.PhotoURL }}
                  style={styles.postAvatar}
                />
              </TouchableOpacity>
              <View style={{flexDirection: 'column'}}>
                <Text style={styles.user}>
                  @{datam.Author}
                </Text>
                <Text style={styles.time}>
                  {time}
                </Text>
              </View>
            </View>
            <Text style={styles.caption}>{datam.Caption}</Text>
          </View>
          <Image

            source={imageSource}
            style={styles.postImage}
          />
          <View>
            <Text style={styles.tag}>
              {tags.map((tag) => `#${tag}`)}
            </Text>

          </View>
          <View style={{ flexDirection: 'row' }}>

            <TouchableOpacity onPress={() => handleUp(id, profile.ProfilePicture, user)} style={styles.button}>
              <Image source={require('../TestingData/postpics/up.jpeg')} style={styles.upVote}></Image>

            </TouchableOpacity>

            <Text> {votes} </Text>

            <TouchableOpacity onPress={() => handleDown(id, profile.ProfilePicture, user)} style={styles.button}>
              <Image source={require('../TestingData/postpics/down.jpeg')} style={styles.downVote}></Image>
            </TouchableOpacity>
          </View>
          {datam.authorUID === user.uid && (
            <TouchableHighlight
              style={{
                color: "red",
                marginTop: 10,
                fontWeight: "bold"
              }}
              onPress={() => handleDelete(datam)}
            ><Image source={require('../TestingData/postpics/trash.jpeg')} style={styles.trashImage}></Image>
            </TouchableHighlight>

          )}
        </View>
      </TouchableOpacity>
    )

  }

  /* function sortByTime(){
        //const sortedPosts = [...posts].sort((a,b)=> a.time.)
        return(
          <FlatList
            data = {posts}
            keyExtractor={post => post.id}
            showsVerticalScrollIndicator={false}
            renderItem={(post) => <Posts datam={post.item}> </Posts>} 
          />
        )
       

  }
  function sortByPopularity(){
     const sortedPosts = [...posts].sort((a,b)=> b.time - a.time);
      setPopSortedPosts(sortedPosts);
        
   } */
  
/*   function handleChangeSortMode(event) {
    console.log(`What is Event Target Value? ${Object.keys(event.target)}`)
    const newSortMode = event.target.value;
    setSortMode(newSortMode);
    const sortedData = sortedPosts();
    setPosts(sortedData);

  }


  function sortArray(array, sortKey, isMostPopular) {
    function comparator(datum1, datum2) {
      const val1 = datum1[sortKey];
      const val2 = datum2[sortKey];
      if (isMostPopular) {
        return val1 < val2 ? -1 : val1 > val2 ? 1 : 0;
      } else {
        return val1 > val2 ? -1 : val1 < val2 ? 1 : 0;
      }
    }
    // console.log(`sortArray with sortKey="${sortKey}" and isAscending=${isAscending}`);
    let arrayCopy = [...array];
    return arrayCopy.sort(comparator);
  }
 */
  function filteredPosts(){
    const postsCopy = [];
    
  }
  function sortedPosts() {
    const postsCopy = [...posts];
    postsCopy.sort((datum1, datum2) => {
      if (sortMode == "Most Popular") {
        return datum2.Vote - datum1.Vote;
      }
      else if (sortMode === "Newest") {
        return datum2.createdAt - datum1.createdAt;
      }
    });
    return postsCopy;
  }
  
  function sendToFilter() {
    navigation.navigate('FilterScreen')
  }


  //console.log(JSON.stringify(posts));
  
  //console.log("")

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <Text>{signedInProps.filterTags}</Text>
          <TouchableOpacity onPress={() => sendToFilter()} style={styles.filter}>
            <Image source={require('../assets/filter.png')} style={styles.filterImage} />
          </TouchableOpacity>
          <View style={styles.tabRow}>
            <Text
              style={[
                styles.tabText,
                sortMode === 'Newest' && styles.tabActive
              ]}
              onPress={() => setSortMode('Newest')}
            >
              Newest
            </Text>

            <Text
              style={[
                styles.tabText,
                sortMode === 'Most Popular' && styles.tabActive
              ]}
              onPress={() => setSortMode('Most Popular')}
            >
              Most Popular
            </Text>
          </View>
        </View>
      </View>
        <FlatList
          data={sortedPosts()}
          keyExtractor={post => post.id}
          showsVerticalScrollIndicator={false}
          renderItem={(post) => <Posts datam={post.item}> </Posts>}
        />
    </View>


  );
}

