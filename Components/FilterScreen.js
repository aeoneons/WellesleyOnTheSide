/**
 * FilterScreen.js
 *
 * Author(s): Imara
 * Submission Date: 2025-12-29
 *
 * Purpose:
 * - Provide a UI for users to select and manage content filters using tags
 * - Allow users to include or reset tag-based filters
 * - Persist selected filters via shared application state (StateContext)
 *
 * Primary authorship:
 * - Majority of this file written by Imara
 *
 * Attribution (non-AI):
 * - React Navigation hooks (useNavigation) referenced from official React Navigation docs
 * - Touchable tag UI pattern adapted from common React Native tag-toggle examples
 *
 * Modifications:
 * - Implemented tag toggling using shared StateContext (filteredTags)
 * - Replaced dropdown-based tag selection with custom TouchableOpacity chips
 * - Added reset functionality that clears filters and navigates home
 *
 * GenAI use:
 * - ChatGPT (GPT-5.2): assisted with documentation, code organization, and explanation
 */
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


/**
 * FilterScreen component.
 *
 * Renders a screen allowing users to:
 * - Select tags to include as filters
 * - Toggle tags on/off via interactive buttons
 * - Apply selected filters and return to the home screen
 * - Reset all filters to the default (empty) state
 *
 * Data behavior:
 * - Uses shared application state from StateContext to read/write filteredTags
 * - Maintains local UI state where necessary (e.g., text input, selection state)
 *
 * @returns {JSX.Element} Rendered Filter screen UI
 *
 * @modifies {React.State}
 * - wantedTags (unused placeholder)
 * - textBoxInput (unused placeholder)
 * - selected (legacy dropdown state)
 *
 * @modifies {Context.State}
 * - filteredTags via signedInProps.setFilteredTags
 *
 * @modifies {Navigation}
 * - Navigates back to 'WellesleyGO' when filters are set or reset
 *
 * @throws {Error} Not intentionally thrown; errors logged to console when debugging
 */

export default function FilterScreen() {
    /** Navigation handler from React Navigation */
    const navigation = useNavigation();

    //const [wantedTags, setWantedTags] = useState({});
    //const [textBoxInput, setTextBoxInput] = useState("Tags to exclude!!")

    /**
     * Access shared global state related to signed-in user
     * Includes filteredTags and setter methods
     */
    const signedInProps = useContext(StateContext);


    //const [selected, setSelected] = useState([]);

    //const signedInProps = screenProps.signedInProps

    //function signIn() { signedInProps.filterTags(); }


    /**
     * Toggle a tag in the global filteredTags array.
     * - If the tag is already selected, remove it
     * - Otherwise, add it to the array
     *
     * @param {string} tag Tag name to toggle
     */
    const toggleTag = (tag) => {
     signedInProps.setFilteredTags(prev =>
      prev.includes(tag)
        ? prev.filter(t => t !== tag)
        : [...prev, tag]
    );
    };

    /**
     * Legacy handler for dropdown-based multi-select.
     * Currently unused but retained for potential future UI changes.
     *
     * @param {Array<string>} selected Selected tag values
     */
    function mysetSelected(selected) {
        console.log(selected)
        // let x = [];//signedInProps.filteredTags;
        // x.push(selected);
        signedInProps.setFilteredTags(selected);
        // signedInProps.filterTags(x);
    }

    //function handleSelected(val) {
       // console.log(`handle selected ${val}`)
        // const valuesArray = Array.isArray(val) ? val : [val];

        // signedInProps.setFilteredTags(prev =>
        //     Array.isArray(prev)
        //         ? [...prev, ...valuesArray]
        //         : valuesArray
        // );

        // console.log(signedInProps)
   // }



    /**
     * All available tag options that users can filter by.
     * These are rendered as toggleable "chips".
     */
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

    /**
     * Apply selected filters and return to the home screen.
     */
    function sendToHome() {
        navigation.navigate('WellesleyGO')
    }

    /**
     * Clear all filters and return to the home screen.
     */
    function resetAllFilters(){
        signedInProps.setFilteredTags([]);
        navigation.navigate('WellesleyGO');
    }

    return (

        //signedInProps.filterTags &&
        <View style={styles.screen}>

            

            <View style={{ marginTop: 5 }}>
                    <Text style={{ textAlign: 'center', marginBottom: 15, fontSize: 18, fontFamily: 'PoppinsBold', color: 'white'}}>
                      Select an animal or location to filter by:
                    </Text>
            
                    <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginLeft: 20}}>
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

            {/* Action buttons */}

            <RNPButton
                title='Set Filter'
                onPress={sendToHome}
            />
            <RNPButton
                title='Reset Filter'
                onPress={resetAllFilters}
            />

        </View>
    )
}