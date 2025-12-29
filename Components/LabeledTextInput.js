/**
 * LabeledTextInput.js
 *
 * Author: Adapted by project team
 * Submission Date: 2025-12-29
 * 
 * Purpose:
 * - Provide a reusable, styled text input component with a visible label
 * - Standardize form inputs across the app (e.g., captions, usernames, filters)
 *
 * Primary authorship:
 * - Original component by Franklyn Turbak (CS317 SimplerChatAppF25)
 * - Minor adaptations and styling adjustments adapted by Jessalyn and Marie
 *
 * Attribution (non-AI):
 * - Adapted from:
 *   https://github.com/wellesley-cs317-f25/SimplerChatAppF25/blob/pscreenDbRealtime/components/LabeledTextInput.js
 *
 */
import { Text, TextInput, View } from 'react-native';
import styles from '../styles';

//Adapted from https://github.com/wellesley-cs317-f25/SimplerChatAppF25/blob/pscreenDbRealtime/components/LabeledTextInput.js made by Franklyn Turbak
export default function LabeledTextInput (
  { label,
    placeholder,
    textState,
    defaultValue,
    onChangeText,
    keyboardType
  }
  ) {
  return (
      <View style={styles.labeledInput}>
        <Text style={styles.inputLabel}>{label}</Text>
        <TextInput
           style={styles.textInput}
           placeholder={placeholder}
           placeholderTextColor='#a9a9a9ff' 
           value={textState}
           defaultValue={defaultValue}    
           // defaultValue={defaultValue === '' ? undefined : defaultValue}
           // No need to have following line or `email` property, 
           // be automatically updated correctly by default:
           // value={email}
           onChangeText={onChangeText}
           // Helpful settings from CS317 F23 final project team TasteBuds:
           // 
           // Note: keyboard type can be one of the following: 
           // default, number-pad, decimal-pad, numeric, email-address, phone-pad, url
           keyboardType={keyboardType}
           autoCorrect={false}
           autoCapitalize='none'
           autoComplete='off'
          /> 
      </View>
  );
}
