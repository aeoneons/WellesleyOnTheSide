import { useState, useContext } from 'react';
import { Text, View, Image } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import styles from '../styles.js';
import { db } from '../firebaseConfig.js';
import LabeledTextInput from './LabeledTextInput.js';
import { RNPButton } from './RNPButton.js';
import { MultipleSelectList } from 'react-native-dropdown-select-list';

//Written by Imara
export default function FilterScreen() {
    const navigation = useNavigation();

    const [wantedTags, setWantedTags] = useState({});
    const [textBoxInput, setTextBoxInput] = useState("Tags to exclude!!")

    const [selected, setSelected] = useState([]);
    const tagOptions = [
        { key: '1', value: 'dog ' },
        { key: '2', value: 'cat ' },
        { key: '3', value: 'squirell ' },
        { key: '4', value: 'turkey ' },
        { key: '5', value: 'rabbit ' },
        { key: '6', value: 'hawk ' },
        { key: '7', value: 'duck ' },
        { key: '8', value: 'beaver ' },
        { key: '9', value: 'groundhog ' },
        { key: '10', value: 'white goose ' },
        { key: '11', value: 'eastside ' },
        { key: '12', value: 'westside ' },
        { key: '13', value: 'academic quad ' },
        { key: '14', value: 'sev green ' },
        { key: '15', value: 'sci ' },
        { key: '16', value: 'lulu ' },
        { key: '17', value: 'quint ' },
        { key: '18', value: 'tower court ' },
        { key: '19', value: 'stone d ' },
        { key: '20', value: 'chipmunk ' },
    ]


    return (


        <View style={styles.screen}>

            <Text style={styles.header}>{"Filters"}</Text>

            <LabeledTextInput
                label="Tags to exclude"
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

            <MultipleSelectList
                placeholder="Select tags to include..."
                setSelected={(val) => setSelected(val)}
                data={tagOptions}
                label="Tags to Include"
                save='value'

            />

            <RNPButton
                title='Reset Filters'
                onPress={setTextBoxInput}
            />

        </View>
    )
}