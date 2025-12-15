import { useState, useContext } from 'react';
import { Text, View, Image } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import styles from '../styles.js';
import { db } from '../firebaseConfig.js';
import LabeledTextInput from './LabeledTextInput.js';
import { RNPButton } from './RNPButton.js';

export default function FilterScreen() {
    const navigation = useNavigation();

    const [wantedTags, setWantedTags] = useState({});
    const [textBoxInput, setTextBoxInput] = useState("Tags to exclude!!")

    

    return(


         <View style={styles.screen}>
    
             <Text style = {styles.header}>{"Filters"}</Text>

             <LabeledTextInput
                       label= "Tags to exclude"
                       placeholder='Type here...'     
                       //onChangeText={ text => {setEmail(text);  setErrorMsg('');} }
                      // keyboardType='email-address' // includes @ character
                   />
            <LabeledTextInput
                       label='Tags to include'
                       placeholder='Type here...'     
                       //onChangeText={ text => {setEmail(text);  setErrorMsg('');} }
                      // keyboardType='email-address' // includes @ character
                   />
            <RNPButton 
                title='Reset Filters' 
                onPress={setTextBoxInput}
            />
              
        </View>
    )
}