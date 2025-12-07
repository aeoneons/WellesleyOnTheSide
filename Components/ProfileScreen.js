import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, Image } from 'react-native';
import { SegmentedButtons } from 'react-native-paper'
import { useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import MapView, { Marker } from 'react-native-maps';
import posts from '../TestingData/posts';
import { useContext, useState, useEffect } from 'react';
import StateContext from './StateContext';
import { getDocFromBase } from '../firebaseInit-nonPersistentAuth';
import pika from '../TestingData/postpics/1.jpeg'
import { TouchableOpacity } from 'react-native';

export default function ProfileScreen() {
  const navigation = useNavigation()
  const [profileData, setProfileData] = useState({})
  const screenProps = useContext(StateContext);
  const signedInProps = screenProps
  const user = signedInProps.signedInUser

  async function getProfileData() {
    const profile = await getDocFromBase('Profiles', user.email)
    setProfileData(profile)
  }


  useEffect(() => {
    console.log('a')
    getProfileData()
  })

  return (


  <View style={styles.screen}>

    <TouchableOpacity style={styles.settingsButton} onPress={() => navigation.navigate('AddSettings')}>
      <Text style={styles.settingsText}>Settings</Text>
    </TouchableOpacity>

    <View style={styles.card}>
      <View style={styles.row}>


      <Image source={pika} style={styles.avatar} />
      

      <View style={styles.rightSide}>
        <Text style={styles.username}>{profileData.UserName}</Text>
        <Text style={styles.bio}>{profileData.Summary}</Text>
        <Text style={styles.likes}>{profileData.TotalUp}</Text>
      </View>

      </View>
    </View>
  </View>

  );
}

const styles = StyleSheet.create({
screen: {
  flex: 1,
  justifyContent: "flex-start",   
  alignItems: "center",
  paddingTop: 20, 
},
card: {
  width: "100%",
  maxWidth: 360,
  backgroundColor: "white",
  padding: 20,
  borderRadius: 18,
  shadowColor: "#000",
  shadowOpacity: 0.08,
  shadowRadius: 8,
  elevation: 3,
  marginTop: 70,  
},
row: {
flexDirection: "row",
alignItems: "flex-start",
},
avatar: {
width: 80,
height: 80,
borderRadius: 80,
marginRight: 15,
},
rightSide: {
flex: 1,
},
username: {
fontSize: 22,
fontWeight: "700",
},
bio: {
marginTop: 4,
color: "#555",
fontSize: 14,
},
likes: {
marginTop: 8,
fontSize: 15,
fontWeight: "600",
},settingsButton: {
  position: "absolute",
  top: 20,
  right: 20,
  padding: 8,
},

settingsText: {
  fontSize: 16,
  fontWeight: "600",
  color: "#333",
},
});