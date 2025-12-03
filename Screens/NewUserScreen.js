//import { StatusBar } from 'expo-status-bar';
//import { StyleSheet, Text, View } from 'react-native';

import { useState, useEffect } from 'react';
import { KeyboardAvoidingView, Text, TextInput, View } from 'react-native';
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
         signOut

         
  } from "firebase/auth";
import { useNavigation } from '@react-navigation/native';
  


export default function NewUser() {
  const navigation = useNavigation()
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


  useEffect( () => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
        if (user) {
            await user.reload()
            console.log('HERE1')
            if (user.emailVerified) {
                console.log('HERE2')
                const userDocRef = doc(db, 'Profiles', user.email)
                console.log('id')
                const olddoc = await getDoc(userDocRef)
                console.log('wjt')
                
                if (!olddoc.exists()) {
                    console.log('HERE3')
                    const ProfileData = {
                    Posts: [],
                    ProfilePicture: user.email,
                    Summary: '',
                    UserName: 'temp'
                    }
                    try {
                    await setDoc(userDocRef, ProfileData)
                    console.log('added new profile')
                    } catch {error}{
                        const errorMessage = error.message;
                        displayErrorMsg(`${addProfile}: errorMessage`)
                    }


                }
            }}
    return () => {
        unsubscribe()
    }
        })}, [navigation, username])

  /**
   * Wrapper for auth createUserWithEmailAndPassword function that:
   *   1. Checks email and password input for valdity
   *   2. Uses errorMsg to tell user to check for verification email 
   */
  async function signUpUserEmailPasswordName() {
    if (!isValidEmail(email)) { return; }
    if (!isValidPassword(password)) { return; }   
    if (!isValidUsername(username)) { return; }

    

    try {
      // Invoke Firebase authentication API for email/password sign up
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user; // could also use auth.currentUser    
      
      

      

      console.log(`signUpUserEmailPassword for email '${email}' succeeded but still needs verification; user object is ${JSON.stringify(user)}`);
      // Send verification email
      await sendEmailVerification(user);
      displayErrorMsg(`signUp: a verification email has been sent to ${user.email}. You will not be able to sign in to this account until you click on the verification link in that email.`);
      // Don't clear email/password inputs, because likely to sign *in* with them. 

      await signOut(auth)
      navigation.navigate('LogIn')

    
         
        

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

  function isValidUsername(usernameString) {
    //idealy check if this is a unqiue username but idk how to do that
    return true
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
          keyboardType='default' // includes @ character
      />
  );

  const AuthButtons = () => (
      <View style={styles.buttonHolder}>
        <RNPButton 
           title='Sign Up' 
           onPress={signUpUserEmailPasswordName}
        />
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
       style={signedInUser?.emailVerified ? styles.hidden : styles.signInOutPane }
    >	   
      {emailInput()}
      {passwordInput()}  
      {usernameInput()}  
      <AuthButtons/>
      <ErrorMsg/>
    </KeyboardAvoidingView>
  );

  

  return (
    <View style={styles.pscreen}>
      {signUpPane()}
    </View>
  );

}





