import { Text, View, Image } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useContext, useState, useEffect } from 'react';
import StateContext from './StateContext';
import { getDocFromBase } from '../firebaseInit-nonPersistentAuth';
import { TouchableOpacity } from 'react-native';
import { getFirestore, collection, query, where, orderBy, onSnapshot, getDoc, doc } from "firebase/firestore";
import { ScrollView } from 'react-native';
import styles from '../styles.js';
import { db } from '../firebaseConfig.js';

//Written by Jessalyn, Marie and Imara
//Marie wrote the function that connects the post state to the database
//Imara did the styling
//Jessalyn did the rest
export default function ProfileScreen() {
  const navigation = useNavigation()
  const [profileData, setProfileData] = useState({})
  const screenProps = useContext(StateContext);
  const signedInProps = screenProps
  const user = signedInProps.signedInUser
  const [userPosts, setUserPosts] = useState([]);

  async function getProfileData() {
    const profile = await getDocFromBase('Profiles', user.email)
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


  


return (
  <ScrollView style={{ flex: 1, width: '100%',  backgroundColor: '#ffabcfff' }} contentContainerStyle={{ alignItems: 'center', paddingTop: 20}}>
    
    <TouchableOpacity style={styles.settingsButton} onPress={() => navigation.navigate('AddSettings')}>
      <Text style={styles.settingsText}>Settings</Text>
    </TouchableOpacity>

    <View style={styles.card}>
      <View style={styles.row}>
        <Image source={ {uri : profileData.PhotoURL} } style={styles.avatar} />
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
          key={p.ID}
          source={{ uri: p.photoURL }}
          style={styles.profileImage}
        />
      ))}
    </View>

  </ScrollView>
);
}

