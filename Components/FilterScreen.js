import { useState, useContext } from 'react';
import { Text, View, Image, TouchableOpacity} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import styles from '../styles.js';
import { db } from '../firebaseConfig.js';
import LabeledTextInput from './LabeledTextInput.js';
import { RNPButton } from './RNPButton.js';
import { COLORS } from '../styles.js';
import { MultipleSelectList } from 'react-native-dropdown-select-list';
import StateContext from './StateContext.js';


//Written by Imara
export default function FilterScreen() {
    const navigation = useNavigation();

    const [wantedTags, setWantedTags] = useState({});
    const [textBoxInput, setTextBoxInput] = useState("Tags to exclude!!")

    //const screenProps = useContext(StateContext);
    const signedInProps = useContext(StateContext);


    const [selected, setSelected] = useState([]);

    //const signedInProps = screenProps.signedInProps

    function signIn() { signedInProps.filterTags(); }

    const toggleTag = (tag) => {
     signedInProps.setFilteredTags(prev =>
      prev.includes(tag)
        ? prev.filter(t => t !== tag)
        : [...prev, tag]
    );
    };

    function mysetSelected(selected) {
        console.log(selected)
        // let x = [];//signedInProps.filteredTags;
        // x.push(selected);
        signedInProps.setFilteredTags(selected);
        // signedInProps.filterTags(x);
    }

    function handleSelected(val) {
        console.log(`handle selected ${val}`)
        // const valuesArray = Array.isArray(val) ? val : [val];

        // signedInProps.setFilteredTags(prev =>
        //     Array.isArray(prev)
        //         ? [...prev, ...valuesArray]
        //         : valuesArray
        // );

        // console.log(signedInProps)
    }



    const tagOptions = [
    'dog ','cat ','squirrel ','turkey ','rabbit ','hawk ',
    'duck ','beaver ','groundhog ','goose ','eastside ',
    'westside ','academicquad ','sevgreen ', 'sheep ',
    'sci ','lulu ', 'offcampus ', 'frog ', 'cow ',
    'quint ','towercourt ','stoned ','chipmunk ',
    'lakewaban ','raccoon ','insect ','fox ','deer ',
    'skunk ','opossum ','snake ','mouse ','beetle ',
    'rat ','bat ','crow ','bluejay ','swan ','turtle ',
    'fish ','owl ','woodpecker ','butterfly ','dragonfly ',
    'bee ','firefly ','ladybug ','cicada ','coyote ','other ',
  ]
    function sendToHome() {
        navigation.navigate('WellesleyGO')
    }
    function resetAllFilters(){
        signedInProps.setFilteredTags([]);
        navigation.navigate('WellesleyGO');
    }

    return (

        //signedInProps.filterTags &&
        <View style={styles.screen}>

            <Text style={styles.header}>{"Filters"}</Text>
            <Text style={styles.header}>data.name</Text>

            {/* <LabeledTextInput
                label="Tags to exclude"
                placeholder='Type here...'

            />
            <LabeledTextInput
                label='Tags to include'
                placeholder='Type here...'
            />
            <MultipleSelectList
                placeholder="Select tags to include..."
                setSelected={(val) => console.log(val)}
                data={tagOptions}
                label="Tags to Include"
                save='value'
                onSelect={()=> console.log("onselect")}

            /> */}

            <View style={{ marginTop: 5 }}>
                    <Text style={{ marginBottom: 15, fontSize: 20, fontFamily: 'PoppinsBold', color: 'white'}}>
                      Select tags to include:
                    </Text>
            
                    <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
                      {tagOptions.map(tag => {
                        const isSelected = signedInProps.filteredTags.includes(tag);
            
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
                              backgroundColor: isSelected ? COLORS.yellow : COLORS.lightLightGreen,
                              borderWidth: 1,
                              borderColor: isSelected ?  COLORS.yellow : COLORS.lightLightGreen,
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
            <RNPButton
                title='Set Filters'
                onPress={sendToHome}
            />
            <RNPButton
                title='Reset Filters'
                onPress={resetAllFilters}
            />

        </View>
    )
}