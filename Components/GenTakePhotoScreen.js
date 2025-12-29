/**
 * GenTakePhoto.js
 *
 * Author(s): Marie, Jessalyn
 * Submission Date: 2025-12-29
 *
 * Purpose:
 * - Provide a camera-first interface for creating a new post
 * - Allow the user to:
 *   (1) take a photo using the device camera
 *   (2) upload an existing photo from their image library
 * - Navigate to EditPostScreen with the selected image URI
 *
 * Primary authorship:
 * - Marie: wrote the majority of the base camera and UI logic
 * - Jessalyn: fixed and finalized navigation to EditPostScreen
 *
 * Attribution (non-AI):
 * - CameraView setup adapted from Expo Snack example by Franklyn Turbak:
 *   https://snack.expo.dev/@fturbak/cameraview-example
 *  - Expo Camera and Expo Image Picker documentation
 * - React Navigation patterns referenced from Stack Navigation Example F25
 *
 * Modifications:
 * - Added image-library upload option as an alternative to taking a photo
 * - Centralized navigation to EditPostScreen with selectedPhoto passed via route params
 * - Global camera ref used to trigger takePictureAsync from UI controls
 *
 * GenAI use:
 * - ChatGPT (GPT-5.2): assisted with documentation 
 */
import { useState } from "react";
import { Alert, ImageBackground, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { StatusBar } from 'expo-status-bar'
import { CameraView, useCameraPermissions } from "expo-camera";
import { useNavigation } from '@react-navigation/native';
import { useEffect } from "react";
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons'
import styles, { COLORS } from '../styles.js';

/**
 * Global camera reference.
 *
 * Used to call imperative camera methods (e.g., takePictureAsync)
 * from button handlers outside the CameraView component.
 */
let camera;

/**
 * GenTakePhoto component.
 *
 * Screen that allows the user to:
 * - Take a photo using the device camera
 * - OR select an existing photo from the image library
 *
 * After a photo is captured or selected, the user is navigated
 * to EditPostScreen with the image URI passed via route params.
 *
 * Attribution:
 * - CameraView setup adapted from Expo Snack example by Franklyn Turbak
 * - Base implementation by Marie
 * - Navigation connection to EditPostScreen by Jessalyn
 *
 * @returns {JSX.Element} Rendered camera / photo selection screen
 */
export default function GenTakePhoto() {
  const navigation = useNavigation();

  /* ---------------------- Camera & Permission State ---------------------- */

  /** Whether camera permissions have been granted and camera may be used */
  const [hasCameraStarted, setHasCameraStarted] = useState(false)

  /** Camera permission state and request function (Expo Camera hook) */
  const [perms, setPerms] = useCameraPermissions()

  /** (Reserved) toggle for conditionally rendering camera UI */
  const [showCamera, setShowCamera] = useState(false);

  /* ---------------------- Camera Helpers ---------------------- */

  /**
   * Requests foreground camera permissions and initializes camera access.
   * Runs once when the component mounts.
   */
  const startCam = async () => {
    const perm = await setPerms()

    const actualPerm = perm

    console.log(perm.status)
    if (actualPerm.status === 'granted') {
      setHasCameraStarted(true)

    }
  }

  /**
   * Captures a photo using the CameraView reference
   * and forwards the image URI to the EditPost screen.
   */
  const takePic = async () => {
    const pic = await camera.takePictureAsync()
    console.log('a')
    savePic(pic)
  }

  /**
   * Launches the device image library so the user can upload
   * an existing photo instead of taking one.
   */
  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 1,
    });

    if (!result.canceled) {
      navigation.navigate("EditPost", {
        selectedPhoto: result.assets[0].uri,
      });
    }
  };

  /**
   * Navigates to the EditPost screen with the captured image URI.
   *
   * @param {Object} pic Photo object returned by CameraView
   */
  async function savePic(pic) {
    console.log('c')
    navigation.navigate("EditPost", { selectedPhoto: pic.uri });
  }

  // const savePic = async () => {
  //     console.log('c')
  //     navigation.navigate("EditPost", {selectedPhoto: thePic.uri});
  // }

  /**
   * Request camera permissions when the screen first mounts.
   */
  useEffect(() => {
    startCam()
  }, [])


  /* ---------------------- Render ---------------------- */
  return (
    <View style={{ flex: 1, backgroundColor: COLORS.lightGreen }}>

      <View style={{
        height: 180,
        justifyContent: 'center',
        alignItems: 'center',
      }}>
        <Text style={{
          fontSize: 32,
          fontFamily: 'PoppinsBold',
          marginTop: 80,
          marginBottom: 16,
          color: 'black',
        }
        }>Take a photo!</Text>
      </View>

      <View style={{
        alignItems: 'center',
        justifyContent: 'center',
      }}>
        <CameraView
          facing="back"
          style={{
            width: 360,
            height: 360,
            borderRadius: 20,
            overflow: 'hidden',
          }}
          ref={(r) => { camera = r }}
        />
      </View>
      <View style={{
        flex: 1,
        alignItems: 'center',
        justifyContent: 'flex-start',
        paddingTop: 20,
      }}>

        <TouchableOpacity
          onPress={takePic}
          style={{
            width: 70,
            height: 70,
            borderRadius: 35,
            backgroundColor: 'white',
            marginBottom: 30,
          }}
        />

        <TouchableOpacity
          onPress={pickImage}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 8,
            paddingVertical: 10,
            paddingHorizontal: 16,
            borderRadius: 20,
            backgroundColor: COLORS.darkGreen,
            marginTop: 2,
          }}
        >
          <Ionicons name="image-outline" size={30} color="white" />
          <Text style={{ marginTop: 5, marginBottom: 10, fontSize: 20, fontFamily: 'PoppinsBold', color: 'white' }}>
            Upload a photo instead
          </Text>
        </TouchableOpacity>

      </View>

    </View>
  );
}
