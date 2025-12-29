/**
 * HomeScreen.js
 *
 * Authors: Jessalyn, Marie, Imara 
 * Submission Date: 2025-12-28
 *
 * Purpose:
 *  Render the main home feed displaying all posts
 *  Support sorting posts by:
 *   (1) Newest
 *   (2) Most Popular (vote count)
 *  Allow users to:
 *   - Navigate to individual posts
 *   - Navigate to user profiles
 *   - Vote on posts (up/down)
 *   - Delete their own posts
 *   - View map markers for posts with locations
 *   - Refresh the feed manually
 *
 * Primary authorship:
 * - Imara: Filtering logic and styling
 * - Marie: Firebase post fetching, deletion logic, timeAgo utility, map markers, styling modifications
 * - Jessalyn: overall component structure, navigation, remaining logic and everything else
 *
 * Attribution (non-AI):
 * - Firestore CRUD and snapshot patterns adapted from CS317 Firebase examples
 * - Navigation patterns referenced from Stack Navigation Example (CS317)
 *
 * GenAI use:
 * - ChatGPT (GPT-5.2): assisted with documentation and code commenting
 */

// ---------------------- Imports ----------------------
import { Text, View, FlatList, TouchableOpacity, RefreshControl } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useState, useContext } from 'react';
import StateContext from './StateContext';
import styles, { COLORS } from '../styles.js';
import { onSnapshot, query, doc, deleteDoc, setDoc } from "firebase/firestore";
import { useEffect } from "react";
import { ref, deleteObject } from "firebase/storage";
import { storage } from "../firebaseConfig";
import { getDocFromBase, getAllDocs, db } from '../firebaseInit-nonPersistentAuth.js';
import { handleDown, handleUp } from './HandleVoting.js';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { Alert } from 'react-native';

// ---------------------- Home Screen Component ----------------------

/**
 * HomeScreen Component
 *
 * Displays the scrolling feed of posts.
 * Handles post sorting, deletion, voting, refresh,
 * and navigation to PostScreen, ProfileScreen, and Map.
 *
 * @returns {JSX.Element} HomeScreen UI
 */

export default function HomeScreen() {
  /* ---------------------- Navigation ---------------------- */
  const navigation = useNavigation()

  /* ---------------------- Global State ---------------------- */
  const screenProps = useContext(StateContext);
  const signedInProps = screenProps
  const user = signedInProps.signedInUser


  /* ---------------------- Local State ---------------------- */
  const [profileData, setProfileData] = useState({})
  const [gettingPosts, setGettingPosts] = useState(false);
  const [posts, setPosts] = useState([]);
  const [Profiles, setProfiles] = useState({})
  const [sortMode, setSortMode] = useState("Newest"); //other option is sorting by "Most Popular"
  const [userVotes, setUserVotes] = useState({});
  const [filters, setfilters] = useState([]);




  /* ---------------------- Delete Post ---------------------- */
  /**
   * Deletes a post from:
   * - local state (immediate UI update)
   * - Firestore Posts collection
   * - author's Profile document
   * - Firebase Storage (image)
   */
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


  /* ---------------------- Profile Listener ---------------------- */
  /**
   * Subscribes to the signed-in user's profile document
   * to keep profile data (including Posts[]) in sync.
   */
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

  /* ---------------------- Fetch User Profile and URL ---------------------- */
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

  /* ---------------------- Time Formatting ---------------------- */
  /**
   * Converts a timestamp into "time ago" format.
   */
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

  /* ---------------------- Fetch Posts & Profiles ---------------------- */
  /**
   * Fetches all posts and profiles from Firestore.
   * Builds a lookup table mapping postID -> profile data.
   */
  async function grab() {
    const docs = await getAllDocs('Posts')
    const profDocs = await getAllDocs('Profiles')
    // Sort posts by creation time
    const docData = docs.map((thing) => thing.data).sort((a, b) => a.createdAt - b.createdAt)
    const profData = profDocs.map((thing) => thing.data)

    // Creates a lookup table
    const constprofPosts = profData.map((data) => (data.Posts).map((postID) => [postID, data]))
    setProfiles(Object.fromEntries(constprofPosts.flat()))
    setPosts(docData)
  }

  useEffect(() => {
    grab()
  }, []);

  /* ---------------------- Refresh Handler ---------------------- */
  function handleRefresh() {
    setGettingPosts(true);
    grab()
    setGettingPosts(false);
  }

  /* ---------------------- Individual Post Component ---------------------- */
  /**
   * Renders a single post card in the feed.
   */
  const Posts = ({ datam, Profiles }) => {
    const id = datam.ID
    const profile = Profiles[id]
    const time = timeAgo(datam.createdAt);
    const tags = datam.tags || [];
    const [votes, setVotes] = useState(datam.Vote)

    // Checks if post has loctaions coordinates
    const hasLocation =
      datam.coords && typeof datam.coords.latitude === 'number'
      && typeof datam.coords.longitude === 'number';

    // Checks the users current vote states
    function checkVoteState(email) {
      const upVotes = datam?.WhoVoted?.Up ?? [];
      const downVotes = datam?.WhoVoted?.Down ?? [];

      if (downVotes.includes(email)) { return 'down' }
      if (upVotes.includes(email)) { return 'up' }
      return null
    }

    const [voteState, setNewVoteState] = useState(checkVoteState(user.email))

    // Navigation Helper Function 
    function goToMap() {
      if (!hasLocation) return;

      const focusLocation = {
        latitude: Number(datam.coords.latitude),
        longitude: Number(datam.coords.longitude),
      };
      navigation.navigate('AeMap', { focusLocation: focusLocation, focusPostId: datam.id, });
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
      if (!profile) return;
      if (datam.authorUID === user.uid) { navigation.navigate('ProfileScreen') }
      else { navigation.navigate('OtherProfileScreen', { profile: profile }) }
    }

    /* ---------------------- Render ---------------------- */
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
                    style={{ marginLeft: 90, marginBottom: 22 }}
                  />
                </TouchableOpacity>
              )}
              {/* trash option if you are the user */}
              {datam.authorUID === user.uid && (
                <TouchableOpacity onPress={() => {
                  Alert.alert(
                    "Delete?",
                    "Deleted Posts are not recoverable.",
                    [
                      {
                        text: "Cancel",
                        style: "cancel",
                      },
                      {
                        text: "Delete",
                        style: "destructive",
                        onPress: () => handleDelete(datam),
                      },
                    ]);}}>
                  <MaterialCommunityIcons
                    name="trash-can-outline"
                    size={30}
                    color="black"
                    style={{ marginBottom: 20 }}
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
  function filteredPosts() {
    const filteredTags = [...signedInProps.filteredTags];
    const postFilterCopy = [...posts];
    console.log(`FILTEREDTAGSS ${filteredTags}`);
    const returnValue = [];
    filteredTags.forEach((elt) => {
      postFilterCopy.map((post) => {
        if (post.tags.includes(elt)) {
          console.log(`POSTTAGSS ${post.tags.includes(elt)}`);
          returnValue.push(post);
        }
      })
    })
    console.log(`PostFIltercoppy ${JSON.stringify(returnValue[0])}`);
    return returnValue;
    
  }
  //console.log(`These are the filterd posts ${filteredPosts}`)
  /* ---------------------- Sorting ---------------------- */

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
        data={ signedInProps.filteredTags.length === 0 ? sortedPosts(): filteredPosts()}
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

