import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, FlatList, TouchableHighlight, TouchableOpacity, RefreshControl } from 'react-native';
import { SegmentedButtons, RadioButton, Provider as PaperProvider } from 'react-native-paper'
import { useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useState, useContext } from 'react';
import StateContext from './StateContext';
import styles, { COLORS } from '../styles.js';
import { getFirestore, collection, onSnapshot, query, orderBy, Transaction } from "firebase/firestore";
import { useEffect } from "react";
import { doc, deleteDoc, runTransaction } from "firebase/firestore";
import { ref, deleteObject } from "firebase/storage";
import { auth, storage } from "../firebaseConfig";
import { getDocFromBase } from '../firebaseInit-nonPersistentAuth.js';
import { setDoc } from 'firebase/firestore';
import { getAllDocs } from '../firebaseInit-nonPersistentAuth.js';
import { db } from '../firebaseInit-nonPersistentAuth.js';
import { handleDown, handleUp } from './HandleVoting.js';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Image } from 'expo-image';

//Written by Jessalyn, Imara, Marie
//Imara worked on the filtering and styling
//Marie worked on connecting the posts to the database and the delete function,
//modified the styling, added the timeAgo function, and map marker for each post
//Jessalyn wrote everything else
export default function HomeScreen({route}) {
  //const name = route.params;
  const navigation = useNavigation()

  const [profileData, setProfileData] = useState({})
  const screenProps = useContext(StateContext);
  const signedInProps = screenProps
  const user = signedInProps.signedInUser

  const [gettingPosts, setGettingPosts] = useState(false);
  const [posts, setPosts] = useState([]);
  const [Profiles, setProfiles] = useState({})
  const [popSortedPosts, setPopSortedPosts] = useState([]);

  
  const [checked, setChecked] = useState('first');
  const [value, setValue] = useState('popular');


  //const [data, setData] = useState(() => sortArray(posts, "popularity", true));
  //  const [sortKey, setSortKey] = useState("Vote");

  const [sortMode, setSortMode] = useState("Newest"); //other option is sorting by "Most Popular"

  const [userVotes, setUserVotes] = useState({});

  // delete post + image
  const handleDelete = async (post) => {
    try {
      // delete from screen immediately
      setPosts(prev => prev.filter(p => p.ID !== post.ID));

      // delete firestore doc
      await deleteDoc(doc(db, "Posts", post.ID));

      // delete imgage from profile posts
      const userDocRef = doc(db, 'Profiles', user.email);

      const beforePosts = profileData.Posts ?? [];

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

  async function grab() {
      const docs = await getAllDocs('Posts')
      const profDocs = await getAllDocs('Profiles')
      const docData = docs.map((thing) => thing.data).sort((a,b) => a.createdAt - b.createdAt)
      const profData = profDocs.map((thing) => thing.data)

      const constprofPosts = profData.map((data) => (data.Posts).map((postID) => [postID, data]))
      setProfiles(Object.fromEntries(constprofPosts.flat()))
      setPosts(docData)
    }

  useEffect(() => {
     grab()
  }, []);

  function handleRefresh() {
    setGettingPosts(true);
    grab()
    setGettingPosts(false);
  }

  const Posts = ({ datam, Profiles }) => {
    const id = datam.ID
    const profile = Profiles[id]
    const time = timeAgo(datam.createdAt);
    const tags = datam.tags || [];
    const [votes, setVotes] = useState(datam.Vote)
    const hasLocation = 
      datam.coords && typeof datam.coords.latitude === 'number' 
      && typeof datam.coords.longitude === 'number';    
    
    function checkVoteState(email) {
      const upVotes = datam?.WhoVoted?.Up ?? [];
      const downVotes = datam?.WhoVoted?.Down ?? [];

      if (downVotes.includes(email)) {return 'down'}
      if (upVotes.includes(email)) {return 'up'}
      return null
    }
    
    const [voteState, setNewVoteState] = useState(checkVoteState(user.email))

    function goToMap() {
      if (!hasLocation) return;

      const focusLocation = {
        latitude: Number(datam.coords.latitude),
        longitude: Number(datam.coords.longitude),
      };

      navigation.navigate('AeMap', {focusLocation: focusLocation, focusPostId: datam.id,});
    }
    
    async function handleUpPress() {
      const difference = await handleUp(id, profile.ProfilePicture, user);
      setVotes((prev) => prev + difference)
      if (difference === 1) {
        setNewVoteState('up')
      } else if (difference === -1) {
        setNewVoteState(null)
      }
      // setUserVotes(prev => ({
      //   ...prev,
      //   [id]: prev[id] === 'up' ? null : 'up',
      // }));
    }

    async function handleDownPress() {
      const difference = await handleDown(id, profile.ProfilePicture, user);
      setVotes((prev) => prev + difference)
      if (difference === -1) {
        setNewVoteState('down')
      } else if (difference === 1) {
        setNewVoteState(null)
      }

      // setUserVotes(prev => ({
      //   ...prev,
      //   [id]: prev[id] === 'down' ? null : 'down',
      // }));
    }

    // useEffect(() => {
    //   async function grabProf() {
    //     const prof = await getProfileURL(datam.Author)
    //     setNewProfile(prof)
    //   }
    //   grab()
    // }, [])

    function sendToPost() {
      navigation.navigate('PostScreen', { post: datam, profile: datam.Author })
    }

    function sendToProfile() {
      if (profile.UserName === profileData.UserName) { navigation.navigate('ProfileScreen')}
      else {navigation.navigate('OtherProfileScreen', { profile: profile })}
    }

    return (
      <TouchableOpacity onPress={() => sendToPost()}>
        <View style={styles.post}>
          <View style={styles.postCard}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <TouchableOpacity onPress={() => sendToProfile()}>
                  <Image
                    source={{ uri: profile.PhotoURL }}
                    style={styles.postAvatar}
                  />
                </TouchableOpacity>

                <View style={{ marginLeft: 8 }}>
                  <Text style={styles.user}>@{datam.Author}</Text>
                  <Text style={styles.time}>{time}</Text>
                </View>
              </View>

              {/* map marker if location is enabled */}
              {hasLocation && (
                <TouchableOpacity onPress={goToMap}>
                  <MaterialCommunityIcons
                    name="map-marker"
                    size={30}
                    color={COLORS.red}
                    style={{marginLeft: 90, marginBottom: 22}}
                  />
                </TouchableOpacity>
              )}

              {/* trash option if you are the user */}
              {datam.authorUID === user.uid && (
                <TouchableOpacity onPress={() => handleDelete(datam)}>
                  <MaterialCommunityIcons
                    name="trash-can-outline"
                    size={30}
                    color="black"
                    style={{marginBottom: 20}}
                  />
                </TouchableOpacity>
              )}
            </View>
            <Text style={styles.caption}>{datam.Caption}</Text>
          </View>
          <Image
            source={{ uri: datam.photoURL }}
            contentFit="cover"
            transition={200}
            cachePolicy="memory-disk"
            style={styles.postImage}
          />
          {/* tags */}
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Text
              style={[
                styles.tag,
                {
                  flex: 1,
                  marginRight: 10,
                  marginBottom: 4
                }
              ]}
              numberOfLines={1}
              ellipsizeMode="tail"
            >
              {tags.map((tag) => `#${tag} `)}
            </Text>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                backgroundColor: COLORS.darkGreen,
                borderRadius: 999,
                paddingHorizontal: 10,
                paddingVertical: 6,
                marginRight: 10,
                marginBottom: 10,
                gap: 10,
              }}
            >
              <TouchableOpacity onPress={() => handleUpPress()}>
                <MaterialCommunityIcons
                  name="arrow-up-bold"
                  size={22}
                  color={voteState === 'up' ? COLORS.yellow : 'white'}
                />
              </TouchableOpacity>

              <Text
                style={{
                  fontFamily: 'PoppinsBold',
                  color: 'white',
                  fontSize: 18,
                }}
              >
                {votes}
              </Text>

              <TouchableOpacity onPress={() => handleDownPress()}>            
                <MaterialCommunityIcons
                  name="arrow-down-bold"
                  size={22}
                  color={voteState === 'down' ? COLORS.red : 'white'}
                />
              </TouchableOpacity>
            </View>
          </View>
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
          keyExtractor={post => post.createdAt}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={gettingPosts}
              onRefresh={handleRefresh}
            />
            }
          renderItem={({ item }) => (
            <Posts
              datam={item}
              Profiles={Profiles}
            />
          )}
          // optimized using: https://reactnative.dev/docs/optimizing-flatlist-configuration
          initialNumToRender={3}
          maxToRenderPerBatch={5}
          windowSize={7}
          removeClippedSubviews
          updateCellsBatchingPeriod={50}
        />
    </View>


  );
}

