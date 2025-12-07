import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, Image } from 'react-native';
import { Button, SegmentedButtons } from 'react-native-paper'
import { useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import MapView, { Marker } from 'react-native-maps';
import posts from '../TestingData/posts';
import { TextInput } from 'react-native-paper';
import { useState, useContext } from 'react';
import { getAllDocs, db } from '../firebaseInit-nonPersistentAuth';
import StateContext from './StateContext';
import { doc, setDoc } from 'firebase/firestore';

export default function SettingScreen() {
    const [newUsername, setNewUsername] = useState('');
    const [newBio, setNewBio] = useState('');
    const navigation = useNavigation()


    const screenProps = useContext(StateContext);
    const signedInProps = screenProps
    const user = signedInProps.signedInUser

    async function handleSave() {
        const allDocs = await getAllDocs('Profiles')
        const userNameData = allDocs.map((doc) => doc.data).map((data) => data.UserName)

        if (userNameData.includes(newUsername)) {alert('Username Taken!'); return;}
        
        const userProfile = doc(db, 'Profiles', user.email)
        setDoc(userProfile, {UserName: newUsername, Summary: newBio}, {merge: true})
        console.log('YAAY')

    }   



  return (
  <View style={styles.screen}>
    <Text style={styles.label}>Username</Text>
    <TextInput
        style={styles.input}
        value={newUsername}
        onChangeText={setNewUsername}
        placeholder={'Enter new username'}
    
    />

    <Text style={styles.label}>Bio</Text>
    <TextInput
        style={styles.input}
        value={newBio}
        onChangeText={setNewBio}
        placeholder={'Enter new bio'}
    
    />

    <Button onPress={() => handleSave()}> Save </Button>
    <Button onPress={() => navigation.navigate('Profile')}> Log Out? </Button>

  </View>

  );
}

const styles = StyleSheet.create({
screen: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f3f3f3',
},
label: {
    fontSize: 16,
    fontWeight: '600',
    marginTop: 20,
},
input: {
    marginTop: 8,
    backgroundColor: '#fff',
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ccc',
},
textArea: {
    height: 100,
    textAlignVertical: 'top',
},
});

