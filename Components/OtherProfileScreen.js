import { Text, View, Image } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useContext, useState, useEffect } from 'react';
import StateContext from './StateContext';
import { getDocFromBase } from '../firebaseInit-nonPersistentAuth';
import { TouchableOpacity } from 'react-native';
import { getFirestore, collection, query, where, orderBy, onSnapshot, getDoc, doc } from "firebase/firestore";
import { ScrollView } from 'react-native';
import styles from '../styles.js';
import { db } from '../firebaseConfig.js';

export default function OtherProfileScreen() {
  const navigation = useNavigation()
  const route = useRoute()
  const { profile } = route.params;
  const [profileData, setProfileData] = useState({})
  const [userPosts, setUserPosts] = useState([]);;
  
  
  async function getProfileData() {
    const newprofile = await getDocFromBase('Profiles', profile.ProfilePicture)
    setProfileData(newprofile)
  }

  async function getPosts(postIds) {
      const posts = postIds.map(async (id) => 
      {
        const postRef = doc(db, 'Posts', id)
        const postDoc = await getDoc(postRef)
        return (postDoc)
      })
      const out = await Promise.all(posts)
      return out
    }


  useEffect(() => {
    const q = doc(db, 'Profiles', profile.ProfilePicture);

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

