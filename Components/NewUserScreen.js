/**
 * NewUser.js
 *
 * Author: Jessalyn
 * Submission Date: 2025-12-29
 *
 * Purpose:
 * - Renders a new user signup screen with inputs for email, password, and username
 * - Validate email and password before signup
 * - Creatse a new user in Firebase Authentication with email/password
 * - Send verification email to the user before allowing sign-in
 * - Automatically updates the user profile in Firebase with displayName and photoURL
 * - Provide modular input components and error message display
 *
 * Primary authorship:
 * - Majority of this file written by Jessalyn (styling, Firebase integration, signup logic)
 *
 * Attribution (non-AI):
 * - Component structure and input handling adapted from Franklyn Turbak’s SignInOutPScreen (SimplerChatAppF25)
 *   https://github.com/wellesley-cs317-f25/SimplerChatAppF25/blob/pscreenDbRealtime/components/SignInOutPScreen.js
 * - KeyboardAvoidingView pattern referenced from React Native docs and freeCodeCamp tutorial:
 *   https://reactnative.dev/docs/keyboardavoidingview
 *   https://www.freecodecamp.org/news/how-to-make-your-react-native-app-respond-gracefully-when-the-keyboard-pops-up-7442c1535580/
 *
 * Notes:
 * - emailInput, passwordInput, and usernameInput are “component-like functions” to avoid the React Native
 *   keyboard-closing issue described in:
 *   https://stackoverflow.com/questions/59891992/keyboard-dismisses-while-typing-textinput-in-nested-functional-component-react-n
 * - signUpPane wraps inputs and buttons in a KeyboardAvoidingView to prevent keyboard from covering text inputs.
 */

import { getAllDocs } from '../firebaseInit-nonPersistentAuth.js';
import { useState, useEffect } from 'react';
import { KeyboardAvoidingView, Text, TextInput, View, Image } from 'react-native';
import { RNPButton } from './RNPButton.js'; // Lyn's wrapper for react-native-paper button
import LabeledTextInput from './LabeledTextInput.js';
import styles from '../styles.js';
import { firebaseConfig } from "../firebaseConfig.js"
import { initializeApp } from "firebase/app";
import { getFirestore, doc, setDoc, FirestoreError, getDoc } from 'firebase/firestore';
/*~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
 * Modified and new imports for nonpersistent authentication
 *~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~*/
import { auth,  // Firebase authentication object
         useSignedInUser, // hook for tracking whether user is signed in or not
         db // database
       } from '../firebaseInit-nonPersistentAuth.js'; 

import { // for email/password signup (registration):
         createUserWithEmailAndPassword, sendEmailVerification,
         // for checking auth
         getAuth, onAuthStateChanged, User,
         signOut, updateProfile,
          } from "firebase/auth";
import { useNavigation } from '@react-navigation/native';
  
export default function NewUser() {
  navigator = useNavigation();
  const [email, setEmail] = useState(''); 
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('')
  const [errorMsg, setErrorMsg] = useState('');
  const signedInUser = useSignedInUser();

  /**
   * @param {string} msg
   *
   * @modifies errorMsg state variable and console to display msg
   */
  function displayErrorMsg(msg) {
    console.log(msg); // for debugging from console:     
    setErrorMsg(msg); 
  }


  /**
   * Wrapper for auth createUserWithEmailAndPassword function that:
   *   1. Checks email and password input for valdity
   *   2. Uses errorMsg to tell user to check for verification email 
   */
  async function signUpUserEmailPasswordName() {
    if (!isValidEmail(email)) { return; }
    if (!isValidPassword(password)) { return; }   

    

    try {
      // Invoke Firebase authentication API for email/password sign up
      const userCredential = await createUserWithEmailAndPassword(auth, email, password); 
      
      const user = userCredential.user; // could also use auth.currentUser    
      
      updateProfile(user, {displayName: username, photoURL: email})

      console.log(`signUpUserEmailPassword for email '${email}' succeeded but still needs verification; user object is ${JSON.stringify(user)}`);
      // Send verification email
      await sendEmailVerification(user);
      displayErrorMsg(`signUp: a verification email has been sent to ${user.email}. You will not be able to sign in to this account until you click on the verification link in that email.`);
      // Don't clear email/password inputs, because likely to sign *in* with them. 


    
         
        

    } catch (error) {
      const errorMessage = error.message; 
      // const errorCode = error.code; // Could use this, too.
      displayErrorMsg(`signUp: ${errorMessage}`);
    };
  }

  /**
   * @param {string} emailString
   *
   * @returns boolean indicating whether emailString is a valid email address.
   *
   * @modifies errorMsg to specify an error message for any emailString
   *   that is invalid.
   */
  function isValidEmail(emailString) {
    // Put any tests here for email string validity
    if (!email.includes('@')) {
      displayErrorMsg(`email '${emailString}' invalid: does not contain @`);
      return false;
    }
    return true;    
  }

  /**
   * @param {string} passwordString
   *
   * @returns boolean indicating whether passwordString is a valid password.
   *
   * @modifies errorMsg to specify an error message for any passwordString
   *   that is invalid.
   */
  function isValidPassword(passwordString) {
    // Put any tests here for password string validity
    if (password.length < 8) {
      displayErrorMsg(`password '${passwordString}' invalid: too short.`);      
      return false;      
    }
    return true;    
  }



  /*
   * emailInput and passwordInput are component-like functions (whose names
   * begin with lowercase letters) that encapsulate TextInput components.
   * They can't be actual components (whose names begin with capital letters)
   * because of the issue described in
   *
   *   https://stackoverflow.com/questions/59891992/keyboard-dismisses-while-typing-textinput-in-nested-functional-component-react-n
   *
   * that causes the keyboard to close after every character is typed.
   * Instead, they must be called as regular functions within JSX to
   * avoid this problem.
   */

  const emailInput = () => (
      <LabeledTextInput
          label='Email:'
          placeholder='Enter your email'     
          defaultValue={''}
          onChangeText={ text => {setEmail(text);  setErrorMsg('');} }
          keyboardType='email-address' // includes @ character
      />
  );

  const passwordInput = () => (
      <LabeledTextInput
        label='Password:'    
        placeholder='Enter your password'     
        defaultValue={''}
        onChangeText={ text => {setPassword(text);  setErrorMsg('');} }
        keyboardType='default' // does not include @ character
      />
  );

  const usernameInput = () => (
      <LabeledTextInput
          label='Username:'
          placeholder='Enter your username'     
          defaultValue={''}
          onChangeText={ text => {setUsername(text);  setErrorMsg('');} }
          keyboardType='default'
          style = {{backgroundColor:'#add8e6'}}
      />
  );

  const AuthButtons = () => (
    <View>
      <View style={styles.buttonHolder}>
        <RNPButton 
           title='Sign Up' 
           onPress={signUpUserEmailPasswordName}
        />
      </View>
      <Text
          onPress={() => navigator.pop()}
          style={{color: 'white', marginTop: 20}}
        >
      Already have an account? Sign In
      </Text>

    </View>
  );

  const ErrorMsg = () => (  
      <View style={errorMsg === '' ? styles.hidden : styles.errorBox}>
        <Text style={styles.errorMessage}>{errorMsg}</Text>
      </View>
  );

  /*
   * Like emailInput and passwordInput above, signInUpPane is a
   * component-like function (whose name begins with a lowercase letter)
   * rather than an actual component (whose name begins with a capital letter)
   * because of the issue described in
   *
   *   https://stackoverflow.com/questions/59891992/keyboard-dismisses-while-typing-textinput-in-nested-functional-component-react-n
   *
   * that causes the keyboard to close after every character is typed.
   * Instead, it must be called as regular functions within JSX to
   * avoid this problem.
   */
  const signUpPane = () => (
    // KeyboardAvodingView helps to prevent a keyboard from covering
    // the TextInput component in which text is being entered. See
    //   https://reactnative.dev/docs/keyboardavoidingview
    // and
    //   https://www.freecodecamp.org/news/how-to-make-your-react-native-app-respond-gracefully-when-the-keyboard-pops-up-7442c1535580/
    
    <KeyboardAvoidingView
       behavior='padding'
       // Using styles.hidden (with display 'none') and other styles
       // is another way to hide/show views. 
       style={styles.signInOutPane}
    >	   
      {emailInput()}
      {passwordInput()}  
      {usernameInput()}  
      <AuthButtons/>
      <ErrorMsg/>
    </KeyboardAvoidingView>
  );

  

  return (
    <View style={styles.SignUpScreen}>
      <Image source={require('../TestingData/postpics/white+goose.jpeg') } style={styles.SignUplogo}/>
      <Text style={styles.WellesleyGOText}>WellesleyGo</Text>
      {signUpPane()}
    </View>
  );

}





