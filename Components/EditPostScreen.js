import { View, TextInput, Text, Image, Button, TouchableOpacity } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useState, useContext } from "react";
import StateContext from './StateContext';

import { getFirestore, collection, addDoc, updateDoc } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { storage, db, auth } from "../firebaseConfig";
import { Switch } from 'react-native';


export default function EditPostScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const { selectedPhoto } = route.params;
  const { signedInUser } = useContext(StateContext);
  const [Caption, setCaption] = useState("");
  const [tags, setTags] = useState("");
  const [locationPublic, setLocationPublic] = useState(true);


  const handlePost = async () => {
    try {
      // convert local photo to blob
      const response = await fetch(selectedPhoto);
      const blob = await response.blob();

      // upload to Firebase Storage
      const path = `posts/${Date.now()}.jpg`;
      const storageRef = ref(storage, path);
      await uploadBytes(storageRef, blob);
      const photoURL = await getDownloadURL(storageRef);

      // save Firestore document
      const docRef = await addDoc(collection(db, "Posts"), {
        authorUID: signedInUser.uid,
        Author: signedInUser.displayName ?? "",
        photoURL,
        photoPath: path,
        Caption,
        tags: tags.split(",").map(t => t.trim()).filter(t => t.length > 0),
        createdAt: Date.now()
      });

      await updateDoc(docRef, { id: docRef.id });

      navigation.navigate("WellesleyGO", { screen: "Home" });

    } catch (error) {
      console.log("error posting:", error);
    }
  };

  return (
    <View style={{ flex:1, padding:20 }}>
      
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
          backgroundColor:'#eee',
          padding:10,
          borderRadius:10
        }}
      />

      <TextInput
        placeholder="Enter tags... (comma separated)"
        value={tags}
        onChangeText={setTags}
        style={{
          marginTop:10,
          backgroundColor:'#eee',
          padding:10,
          borderRadius:10
        }}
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