import { Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useContext, useState, useEffect } from 'react';
import StateContext from './StateContext';
import { getDocFromBase } from '../firebaseInit-nonPersistentAuth';
import { TouchableOpacity } from 'react-native';
import { getFirestore, collection, query, where, orderBy, onSnapshot, getDoc, doc } from "firebase/firestore";
import { ScrollView } from 'react-native';
import styles, { COLORS } from '../styles.js';
import { db } from '../firebaseConfig.js';
import { signOut } from 'firebase/auth';
import { auth } from '../firebaseInit-nonPersistentAuth';
import { Image } from 'expo-image';



//Written by Jessalyn, Marie and Imara
//Imara did the styling
// Marie wrote the function that connects the post state to the database, 
// organized the posts as a grid + made them clickable, 
// added leaderboard rankings and leaderboard/animal buttons, 
// and fixed an issue with the logout button
//Jessalyn did the rest
export default function ProfileScreen() {
  const navigation = useNavigation()
  const [profileData, setProfileData] = useState({})
  const screenProps = useContext(StateContext);
  const signedInProps = screenProps
  const user = signedInProps.signedInUser
  const [userPosts, setUserPosts] = useState([]);
  const [likeRank, setLikeRank] = useState(null);

  async function getProfileData() {
    const profile = await getDocFromBase('Profiles', user.email)
    console.log(profile)
    setProfileData(profile)
  }

  async function getPosts(postIds) {
      const posts = postIds.map(async (id) => 
      {
        const postRef = doc(db, 'Posts', id)
        const postDoc = await getDoc(postRef)
        return (postDoc)
      }
      
        )

      const out = await Promise.all(posts)
      return out
    }

//   useEffect(() => {
//     if (!user) return; // wait until user is loaded

//     console.log("Signed-in user UID:", user.uid);

//     //console.log('a')
//     const q = query(
//       collection(db, "Posts"),
//       where("authorUID", "==", user.uid),
//       orderBy("createdAt", "desc")
//     );

//   const unsub = onSnapshot(q, snap => {
//     const filteredPosts = snap.docs.map(d => ({ id: d.id, ...d.data() }));
//     console.log("All posts:", filteredPosts); 

//     getProfileData()
//     setUserPosts(filteredPosts);
//   });

//   return unsub;
// }, []);


  useEffect(() => {
    if (!user) return; // wait until user is loaded

    console.log("Signed-in user UID:", user.uid);
    const q = doc(db, 'Profiles', user.email);

    const unsub = onSnapshot(q, async (snap) => {
      const postids = snap.data().Posts
      const userposts = await getPosts(postids)
      setUserPosts(userposts.map((thing) => thing.data()))
      getProfileData()
  });

  return unsub;
  }, []);
  
  // calculate like ranking
  useEffect(() => {
    if (!auth.currentUser?.displayName) return;
    const q = query(
      collection(db, 'Profiles'),
      orderBy('TotalUp', 'desc')
    );

    const unsubscribe = onSnapshot(q, snapshot => {
      const users = snapshot.docs.map(doc => doc.data());

      const index = users.findIndex(
        u => u.UserName === auth.currentUser.displayName
      );

      if (index !== -1) {
        setLikeRank(index + 1);
      }
    });

    return unsubscribe;
  }, []);

  async function logOut() {
    await signOut(auth);

    navigation.reset({
      index: 0,
      routes: [{ name: 'LogIn' }],
    });
  }


return (
  <ScrollView style={{ flex: 1, width: '100%',  backgroundColor: COLORS.lightGreen }} contentContainerStyle={{ alignItems: 'center', paddingBottom: 40}}>
    
    <TouchableOpacity
      style={styles.settingsButton}
      onPress={() => navigation.navigate('AddSettings')}
    >
      <Text style={styles.settingsText}>Settings</Text>
    </TouchableOpacity>

    <View
      style={{
        width: '100%',
        backgroundColor: COLORS.darkGreen,
        padding: 20,
        alignItems: 'center',
      }}
    >
      <View
        style={{
          flexDirection: 'row',
          backgroundColor: COLORS.lightLightGreen,
          borderRadius: 20,
          padding: 16,
          width: '100%',
          alignItems: 'center',
          marginTop: 40
        }}
      >
        <Image
          source={{ uri: profileData.PhotoURL }}
          style={{
            width: 80,
            height: 80,
            borderRadius: 16,
            backgroundColor: 'white',
            marginRight: 14,
          }}
        />
        <View style={{ flexDirection: 'column' }}>
          <Text
            style={{
              color: 'white',
              fontSize: 20,
              fontFamily: 'PoppinsBold',
              marginBottom: 4,
            }}
          >
            @{profileData.UserName}
          </Text>

          <Text
            style={{
              color: COLORS.gray,
              fontSize: 15,
              fontFamily: 'PoppinsBold',
            }}
          >
            {profileData.Summary}
          </Text>
        </View>
      </View>

      <View
        style={{
          backgroundColor: COLORS.lightLightGreen,
          borderRadius: 20,
          padding: 16,
          marginTop: 16,
          width: '100%',
        }}
      >
        <Text
          style={{
            color: 'white',
            fontSize: 25,
            fontFamily: 'PoppinsBold',
            marginBottom: 2,
            textAlign: 'center'
          }}
        >
          Leaderboard Rankings:
        </Text>

      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'center',
          gap: 60,
          marginTop: 2,
        }}
      >
       <View style={{ alignItems: 'center' }}>
          <Text style={{ color: 'white', fontSize: 18, fontFamily: 'PoppinsBold', textAlign: 'center'}}>
            Total Likes:
            {'\n'}{likeRank ? `#${likeRank}` : '—'} ({profileData.TotalUp} likes)
          </Text>
        </View>

        <View style={{ alignItems: 'center' }}>
          <Text style={{ color: 'white', fontSize: 18, fontFamily: 'PoppinsBold', textAlign: 'center'}}>
            Total Animals
            {'\n'}#0 (0 animals)
          </Text>
        </View>
      </View>

        <TouchableOpacity
          style={{
            backgroundColor: COLORS.darkGreen,
            paddingVertical: 10,
            paddingHorizontal: 20,
            borderRadius: 20,
            marginTop: 14,
            width: '100%',
            alignItems: 'center',
          }}
          onPress={() => navigation.navigate('Leaderboard')}
        >
          <Text style={{ color: 'white', fontFamily: 'PoppinsBold' }}>
            View leaderboard
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={{
            backgroundColor: COLORS.darkGreen,
            paddingVertical: 10,
            paddingHorizontal: 20,
            borderRadius: 20,
            marginTop: 10,
            width: '100%',
            alignItems: 'center',
          }}
        >
          <Text style={{ color: 'white', fontFamily: 'PoppinsBold' }}>
            View animal collection
          </Text>
        </TouchableOpacity>
      </View>
    

      <View
        style={{
          flexDirection: 'row',
          gap: 10,
          marginTop: 20,
          width: '100%',
        }}
      >
        <TouchableOpacity
          style={{
            flex: 1,
            backgroundColor: COLORS.yellow,
            paddingVertical: 10,
            borderRadius: 20,
            alignItems: 'center',
          }} onPress={() => navigation.navigate('AddSettings')}
        >
          <Text style={{ fontFamily: 'PoppinsBold' }}>Edit Profile</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={{
            flex: 1,
            backgroundColor: COLORS.red,
            paddingVertical: 10,
            borderRadius: 20,
            alignItems: 'center',
          }} onPress={logOut}
        >
          <Text style={{ color: 'white', fontFamily: 'PoppinsBold' }}>Log out</Text>
        </TouchableOpacity>
      </View>
    </View>

    <Text
      style={{
        alignSelf: 'flex-start',
        marginLeft: 20,
        marginTop: 20,
        marginBottom: 10,
        fontSize: 22,
        fontFamily: 'PoppinsBold',
        color: 'white'
      }}
    >
      Posts:
    </Text>

   <View style={styles.postsGrid}>
      {userPosts.map((p) => (
        <TouchableOpacity
          key={p.ID}
          onPress={() =>
            navigation.navigate('PostScreen', {
              post: p,
              profile: p.Author,
            })
          }
          activeOpacity={0.8}
        >
          <Image
            source={{ uri: p.photoURL }}
            style={styles.profileImage}
          />
        </TouchableOpacity>
      ))}
    </View>
  </ScrollView>
);
}

