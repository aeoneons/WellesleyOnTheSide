 /**
 * LogIn.js
 * 
 * Authors: Imara, Marie, Jessalyn
 * Submission Date: 2025-12-29
 * 
 * Purpose:
 * - Provide a login screen for users using Firebase email/password authentication
 * - Verify user email before allowing access to the app
 * - Automatically create a new profile in Firestore if one does not exist for a verified user
 * - Support signing in, signing out, and navigation to the "NewUser" (signup) screen
 * - Provide modular, reusable input components for email and password
 * 
 * Primary authorship:
 * - Imara worked on styling
 * - Marie modified styling to match original Canva design and fixed splash screen issues
 * - Jessalyn updated functions to integrate with the database
 * 
 * Key features / state:
 * - `email` and `password` state variables with default test values
 * - `errorMsg` state variable for displaying errors to the user
 * - `signedInUser` from `useSignedInUser()` tracks the current authenticated user
 * - `signInUpPane` and `SignOutPane` render the appropriate UI based on authentication state
 * 
 * Auth & database integration:
 * - Uses Firebase Auth for sign-in, sign-out, and email verification
 * - Uses Firestore to store user profiles
 * - New user profiles are automatically created with default values if none exist
 *
 * Attribution (non-AI):
 * - Original component structure adapted from Franklyn Turbak’s SignInOutPScreen (SimplerChatAppF25)
 * - KeyboardAvoidingView pattern referenced from React Native docs and freeCodeCamp tutorial
 */

import { useContext, useState } from 'react';
import { KeyboardAvoidingView, Text, TextInput, View, Image} from 'react-native';
import { RNPButton } from './RNPButton.js'; // Lyn's wrapper for react-native-paper button
import LabeledTextInput from './LabeledTextInput.js';
import styles from '../styles.js';
import { getFirestore, doc, setDoc, FirestoreError, getDoc } from 'firebase/firestore';
import StateContext from './StateContext.js';
/*~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
 * Modified and new imports for nonpersistent authentication
 *~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~*/
import { auth,  // Firebase authentication object
         useSignedInUser, // hook for tracking whether user is signed in or not
         db
       } from '../firebaseInit-nonPersistentAuth.js'; 

import { // for email/password signup (registration):
         createUserWithEmailAndPassword, sendEmailVerification,
         // for email/password signin
         signInWithEmailAndPassword, 
         // for logging out:
         signOut
  } from "firebase/auth";
import { useNavigation } from '@react-navigation/native';
  
/**
 * Logs out current user.
 * @returns undefined
 */
export async function logOut({ auth, navigation }) {
  await signOut(auth);
  navigation.reset({
    index: 0,
    routes: [{ name: 'LogIn' }],
  });
}

export default function LogIn() {
  const navigation = useNavigation()
  const screenProps = useContext(StateContext);
  const signedInProps = screenProps
  function signIn(username) { signedInProps.signInUser(username); }
  
  // Default email and password (simplifies testing)
  // const defaultEmail = ... your email here ...
  // const defaultPassword = ... your password here ...
  const defaultEmail = 'ml118@wellesley.edu';
  const defaultPassword = 'yoyoyoyo' // A terrible password in general, but
                                     // OK for testing Firebase authentication
  

  /**  State variable for email input; provide default email for testing */
  const [email, setEmail] = useState(defaultEmail); 

  /**  State variable for password input; provide default password for testing */
  const [password, setPassword] = useState(defaultPassword); 

  /**  State variable for errors and other feedback displayed in red box */
  const [errorMsg, setErrorMsg] = useState('');

  /**  Modular way to track whether signedInUser is a user object or null */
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

  /**
   * Wrapper for auth signInWithEmailAndPassword function that:
   *   1. Verifies that signed in user is verified (and otherwise reminds
   *      them to verify if not)
   *   2. Sets email and password inputs back to defaults 
   *   3. Navigates to chat pScreen if user is verified 
   */
  async function signInUserEmailPassword() {
    if (!isValidEmail(email)) { return; }
    if (!isValidPassword(password)) { return; }    
    try {
      // Invoke Firebase authentication API for email/password sign in
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user; // could also use auth.currentUser      
      // Only log in user if their email is verified
      if (checkEmailVerification(user)) {
        // Clear email/password inputs
        console.log(`signInUserEmailPassword for email '${email}' succeeded with verified user object ${JSON.stringify(userCredential.user)}.`);
        
        const userDocRef = doc(db, 'Profiles', user.email)
        const olddoc = await getDoc(userDocRef)

        if (!olddoc.exists()) {
          const profileData = {
            Posts: [],
            ProfilePicture: user.email, // variable should be called email, but for some reason it was accidentally linked to the profile picture when we first created the app and we never changed it. it would make more sense to change it but it's more work than it's worth now since we've already been using it for everything
            Summary: '',
            UserName: user.displayName || 'New User',
            TotalUp: 0,
            TotalAnimals: 0,
            // actual profile picture
            PhotoURL: "https://firebasestorage.googleapis.com/v0/b/wellesleygo-c52d1.firebasestorage.app/o/posts%2F-1.jpg?alt=media&token=eaee64eb-6801-41e7-8c96-cd428aee9a75"
            }

          await setDoc(userDocRef, profileData)
          console.log('New Profile Created')
        }
        signIn(user)


        navigation.reset({ // prevent users from being able to go to the splash screen
          index: 0,
          routes: [{ name: 'WellesleyGO' }],
        }); // Go to the Home Screen
      } // No need for `else` b/c checkEmailVerification displays errorMsg
        // for unverified users
    } catch (error) {
      displayErrorMsg(`signIn error: ${error.message}`);
    }
  }

  /**
   * @param {Object} user: non-null user object 
   * @returns boolean indicating whether user.email is verified 
   * @modifies errorMsg in case where user.email is not verified. 
   */
  function checkEmailVerification(user) {
    if (user.emailVerified) {
      console.log(`checkEmailVerification: ${user.email} is verified`);
      setErrorMsg(''); // clear any previous error message
      return true;
    } else {
      displayErrorMsg(`checkEmailVerification: You cannot sign in as ${user.email} until you verify that this is your email address. You can verify this email address by clicking on the link in a verification email sent by this app to ${user.email}.`)
      return false; 
    }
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
          defaultValue={defaultEmail}
          onChangeText={ text => {setEmail(text);  setErrorMsg('');} }
          keyboardType='email-address' // includes @ character
      />
  );

  const passwordInput = () => (
      <LabeledTextInput
        label='Password:'    
        placeholder='Enter your password'   
        defaultValue={defaultPassword} 
        onChangeText={ text => {setPassword(text);  setErrorMsg('');} }
        keyboardType='default' // does not include @ character
      />
  );

  const AuthButtons = () => (
    <View>
      <View style={styles.buttonHolder}>
        <RNPButton 
           title='Sign In' 
           textColor="white"
           onPress={signInUserEmailPassword}
        />
      </View>
      <Text 
           title='Sign Up' 
           onPress={() => navigation.navigate('NewUser')}
           style={{color: 'white', marginTop: 20}}
      >
      Don't have an account? Sign Up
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
  const signInUpPane = () => (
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
      <AuthButtons/>
      <ErrorMsg/>
    </KeyboardAvoidingView>
  );

  const SignOutPane = () => (
      <View
         // Using styles.hidden (with display 'none') and other styles
         // is another way to hide/show views. 
         style={signedInUser?.emailVersssified ? styles.signInOutPane : styles.hidden }
      >
        <Text style={styles.pscreenText}>
          You are signed in as {signedInUser?.email}
        </Text>
        <RNPButton title="Sign Out" onPress={logOut}/>
      </View>
  )

  return (
    <View style={styles.screen}>
    
      <Image source={require('../TestingData/postpics/white+goose.jpeg') } style={styles.logo}/>
      <Text style={styles.WellesleyGOText}>WellesleyGo</Text>
      {signInUpPane()}
      <SignOutPane/>
    </View>
  );

}





