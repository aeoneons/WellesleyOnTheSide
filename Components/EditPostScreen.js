import { View, TextInput, Text, Image, Button, TouchableOpacity } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useState, useContext, useEffect } from "react";
import StateContext from './StateContext';

import { getFirestore, collection, addDoc, updateDoc, doc, setDoc } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { storage, db, auth } from "../firebaseConfig";
import { Switch } from 'react-native';
import { getDocFromBase } from '../firebaseInit-nonPersistentAuth';
import { getAllDocs } from '../firebaseInit-nonPersistentAuth';
import * as Location from 'expo-location';
import { subscribe } from 'firebase/data-connect';
import { MultipleSelectList } from 'react-native-dropdown-select-list';
import styles from '../styles.js';

//written by Marie, Imara, Jessalyn
//Marie wrote a large amount of the base code, Jessalyn added a few things to make the post sent to to the firebase be more in line
//with how it is described inside the firebase, Imara worked on everything filitering related and the styling
export default function EditPostScreen() {
  const [profileData, setProfileData] = useState({})
  const navigation = useNavigation();
  const route = useRoute();
  const { selectedPhoto } = route.params;
  const { signedInUser } = useContext(StateContext);
  const [Caption, setCaption] = useState("");
  const [tags, setTags] = useState("");
  const [locationPublic, setLocationPublic] = useState(true);
  const screenProps = useContext(StateContext);
  const signedInProps = screenProps
  const user = signedInProps.signedInUser
  const [postnum, setPostNum] = useState('0')
  const [location, setLocation] = useState({})
  const [gottenLocation, setgottenLocation] = useState(false)

  const [selected, setSelected] = useState([]);
  const tagOptions = [
        { key:'1', value: 'dog '},
        { key:'2', value: 'cat '},
        { key:'3', value: 'squirell '},
        { key:'4', value: 'turkey '},
        { key:'5', value: 'rabbit '},
        { key:'6', value: 'hawk '},
        { key:'7', value: 'duck '},
        { key:'8', value: 'beaver '},
        { key:'9', value: 'groundhog '},
        { key:'10', value: 'white goose '},
        { key:'11', value: 'eastside '},
        { key:'12', value: 'westside '},
        { key:'13', value: 'academic quad '},
        { key:'14', value: 'sev green '},
        { key:'15', value: 'sci '},
        { key:'16', value: 'lulu '},
        { key:'17', value: 'quint '},
        { key:'18', value: 'tower court '},
        { key:'19', value: 'stone d '},
        { key:'20', value: 'chipmunk '},
      ]

  async function startTracking() {
    let permission = await Location.requestForegroundPermissionsAsync();
    console.log('here')
    if (permission.status !== 'granted') {
      console.log('aaa')
      return;
    }
    const subscription = await Location.getCurrentPositionAsync(
      {accuracy: Location.Accuracy.BestForNavigation,
        distanceInterval: 1,}
    );

    console.log('jere')
    setLocation({latitude: subscription.coords.latitude, longitude: subscription.coords.longitude})
    setgottenLocation(true)
    console.log('done')
  }

  useEffect(() => {
    getProfileData()
    startTracking()
    }, [])

  async function getProfileData() {
      const profile = await getDocFromBase('Profiles', user.email)
      setProfileData(profile)

      const allPosts = await getAllDocs('Posts')
      const postnums = allPosts.map((doc) => doc.data).map((data) => parseInt(data.ID)).sort((a, b) => a-b)
      if (postnums.length === 0) {setPostNum('0'); return;}
      console.log('AAA', postnums)
      setPostNum(JSON.stringify(parseInt(postnums.at(-1))+1))
  }

// function handleTagChange(){

// }

  const handlePost = async () => {
    if (gottenLocation === false && locationPublic === true) {alert("Please Wait While We Get Your Location"); return;}
    try {
      // convert local photo to blob
      const response = await fetch(selectedPhoto);
      const blob = await response.blob();

      // upload to Firebase Storage
      const path = `posts/${postnum}.jpg`;
      const storageRef = ref(storage, path);
      await uploadBytes(storageRef, blob);
      const photoURL = await getDownloadURL(storageRef);

      // save Firestore document

      const postDocRef = doc(db, 'Posts', postnum)
      const userDocRef = doc(db, 'Profiles', user.email)

      const beforePosts = profileData.Posts

      const postData = {
        authorUID: signedInUser.uid,
        Author: profileData.UserName ?? "",
        photoURL,
        photoPath: path,
        Caption,
        tags: selected, //.map(t => t.trim()).filter(t => t.length > 0),
        createdAt: Date.now(),
        Vote: 0,
        ID: postnum,
        coords: location,
        WhoVoted: {Up:[], Down:[]}

      };


      await setDoc(postDocRef, postData);
      console.log(beforePosts)
      await setDoc(userDocRef, {Posts: [...beforePosts, postnum]}, {merge: true})
      
      navigation.navigate("WellesleyGO", { screen: "Home" });

    } catch (error) {
      console.log("error posting:", error);
    }
  };
  
  const [age, setAge] = useState('');

  const handleChange = (event) => {
    setAge(event.target.value);
  };

  return (
    <View style={styles.screen}>
      
      <Image 
        source={{ uri: selectedPhoto }} 
        style={{ height:300, width:'100%', borderRadius:10 }} 
      />

      <TextInput
        placeholder="Enter a caption..."
        value={Caption}
        onChangeText={setCaption}
        style={{
          marginTop:20,
          borderColor: 'grey',
          borderWidth: 1,
          //backgroundColor:'#eee',
          padding:10,
          borderRadius:10,
          marginBottom: 10,
        }}
      />
      <MultipleSelectList
        placeholder="Select your tags..."
        setSelected={(val)=> setSelected(val)}
        data = {tagOptions}
        label = "Your Tags"
        save = 'value'
    
        />

      

      <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 20 }}>
        <Text style={{ marginRight: 10 }}>Share location?</Text>
        <Switch
          value={locationPublic}
          onValueChange={setLocationPublic}
        />
      </View>

      <View style={{ marginTop:20 }}>
        <Button title="Post" onPress={handlePost} />

        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={{ textAlign:'center', marginTop:20 }}>
            Cancel
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}