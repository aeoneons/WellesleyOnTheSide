import { View, TextInput, Text, TouchableOpacity, Switch } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useState, useContext, useEffect } from "react";
import StateContext from './StateContext';

import { doc, setDoc } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { storage, db } from "../firebaseConfig";
import { getDocFromBase, getAllDocs } from '../firebaseInit-nonPersistentAuth';
import * as Location from 'expo-location';
import { MultipleSelectList } from 'react-native-dropdown-select-list';
import { ScrollView, KeyboardAvoidingView } from 'react-native';
import { Image } from 'expo-image';

// Written by Marie, Imara, Jessalyn
// Marie wrote a large amount of the base code, Jessalyn added a few things to make 
// the post sent to to the firebase be more in line with how it is described inside 
// the firebase, Imara worked on everything filtering related and the styling
// Marie modified a lot of the styling, especially the tag selection - changing it 
// from being a dropdown menu to selecting buttons from a list
export default function EditPostScreen() {
  const [profileData, setProfileData] = useState({});
  const navigation = useNavigation();
  const route = useRoute();
  const { selectedPhoto } = route.params;

  const screenProps = useContext(StateContext);
  const signedInProps = screenProps;
  const user = signedInProps.signedInUser;

  const [Caption, setCaption] = useState("");
  const [locationPublic, setLocationPublic] = useState(true);
  const [postnum, setPostNum] = useState('0');
  const [location, setLocation] = useState({});
  const [gottenLocation, setgottenLocation] = useState(false);

  const [selected, setSelected] = useState([]);
  const [tagsOpen, setTagsOpen] = useState(false);


  const tagOptions = [
    'dog ','cat ','squirrel ','turkey ','rabbit ','hawk ',
    'duck ','beaver ','groundhog ','goose ','eastside ',
    'westside ','academicquad ','sevgreen ',
    'sci ','lulu ',
    'quint ','towercourt ','stoned ','chipmunk ',
    'lakewaban ','raccoon ','insect ','fox ', 'other '
  ]

  const toggleTag = (tag) => {
    setSelected(prev =>
      prev.includes(tag)
        ? prev.filter(t => t !== tag)
        : [...prev, tag]
    );
  };

  useEffect(() => {
    if (locationPublic) {
      startTracking();
    } else {
      setLocation({});
      setgottenLocation(false);
    }
  }, [locationPublic]);

  async function startTracking() {
    let permission = await Location.requestForegroundPermissionsAsync();
    if (permission.status !== 'granted') return;

    const subscription = await Location.getCurrentPositionAsync({});
    setLocation({
      latitude: subscription.coords.latitude,
      longitude: subscription.coords.longitude,
    });
    setgottenLocation(true);
  }

  async function getProfileData() {
    const profile = await getDocFromBase('Profiles', user.email);
    setProfileData(profile);

    const allPosts = await getAllDocs('Posts');
    const postnums = allPosts
      .map((doc) => parseInt(doc.data.ID))
      .sort((a, b) => a - b);

    if (postnums.length === 0) {
      setPostNum('0');
      return;
    }
    setPostNum(String(postnums.at(-1) + 1));
  }

  const handlePost = async () => {
    if (!gottenLocation && locationPublic) {
      alert("Please wait while we get your location");
      return;
    }

    const response = await fetch(selectedPhoto);
    const blob = await response.blob();

    const path = `posts/${postnum}.jpg`;
    const storageRef = ref(storage, path);
    await uploadBytes(storageRef, blob);
    const photoURL = await getDownloadURL(storageRef);

    const postDocRef = doc(db, 'Posts', postnum);
    const userDocRef = doc(db, 'Profiles', user.email);

    const beforePosts = profileData.Posts;

    const postData = {
      Author: profileData.UserName ?? "",
      authorUID: user.uid, // since usernames can change
      photoURL,
      Caption,
      tags: selected,
      createdAt: Date.now(),
      Vote: 0,
      ID: postnum,
      coords: location,
      WhoVoted: { Up: [], Down: [] },
    };

    await setDoc(postDocRef, postData);
    await setDoc(
      userDocRef,
      { Posts: [...beforePosts, postnum] },
      { merge: true }
    );

    navigation.navigate("WellesleyGO", { screen: "Home" });
  };

  return (
    <KeyboardAvoidingView behavior='padding'>
    <ScrollView
      contentContainerStyle={{
        padding: 20,
        paddingBottom: 40,
        backgroundColor: '#0d4f19',
        flexGrow: 1, 
      }}>
      <Text
        style={{
          fontSize: 32,
          marginBottom: 16,
          marginTop: 50,
          color: 'white',
          fontFamily: 'PoppinsBold'
        }}
      >
        Edit Post:
      </Text>
      <Image
        source={{ uri: selectedPhoto }}
        style={{ height:360, width:'100%', borderRadius:14 }}
      />
      
        <TextInput
          placeholder="Enter a caption..."
          value={Caption}
          onChangeText={setCaption}
          style={{
            marginTop:20,
            marginBottom:15,
            backgroundColor:'#fff',
            padding:15,
            borderRadius:12,
            fontSize: 16,
            fontFamily: 'PoppinsBold'
          }}
        />
      

      <View style={{ marginTop: 5 }}>
        <Text style={{ marginBottom: 15, fontSize: 20, fontFamily: 'PoppinsBold', color: 'white'}}>
          Select tags:
        </Text>

        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
          {tagOptions.map(tag => {
            const isSelected = selected.includes(tag);

            return (
              <TouchableOpacity
                key={tag}
                onPress={() => toggleTag(tag)}
                style={{
                  paddingVertical: 8,
                  paddingHorizontal: 14,
                  borderRadius: 20,
                  marginRight: 8,
                  marginBottom: 8,
                  backgroundColor: isSelected ? '#fad864' : '#588158',
                  borderWidth: 1,
                  borderColor: isSelected ? '#fad864' : '#588158',
                }}
              >
                <Text style={{ fontSize: 14, fontFamily: 'PoppinsBold', color: isSelected ? 'black' : 'white' }}>
                  {tag}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      <View style={{ flexDirection:'row', alignItems:'center', marginTop:16 }}>
        <Text style={{marginLeft: 5, marginRight:20, fontSize: '20', fontFamily: 'PoppinsBold', color: 'white'}}>Share current location?</Text>
        <Switch value={locationPublic} onValueChange={setLocationPublic} />
      </View>

      <View
        style={{
          flexDirection:'row',
          marginTop:30,
          justifyContent:'space-between',
        }}
      >
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={{
            flex:1,
            marginLeft: 15,
            marginRight: 10,
            backgroundColor:'#d12a2aff',
            padding:20,
            borderRadius:22,
            alignItems:'center',
          }}
        >
          <Text style={{ color:'white', fontFamily:'PoppinsBold', fontSize: '20'}}>Cancel</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={handlePost}
          style={{
            flex:1,
            marginLeft: 15,
            marginRight: 10,
            backgroundColor:'#fad864',
            padding:20,
            borderRadius:22,
            alignItems:'center',
          }}
        >
          <Text style={{ color:'black', fontFamily:'PoppinsBold', fontSize: '20'}}>Post</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
    </KeyboardAvoidingView>
  );
}
