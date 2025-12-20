import { useState } from "react";
import { Alert, ImageBackground, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { StatusBar } from 'expo-status-bar'
import { CameraView, useCameraPermissions } from "expo-camera";
import { useNavigation } from '@react-navigation/native';
import { useEffect } from "react";
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';

let camera;

//Adapted from https://snack.expo.dev/@fturbak/cameraview-example made by Franklyn Turbak
//Jessalyn connected it to the edit post screen


export default function GenTakePhoto() {
    const navigation = useNavigation();
    const [hasCameraStarted, setHasCameraStarted] = useState(false)
    const [perms, setPerms] = useCameraPermissions()
    const [showCamera, setShowCamera] = useState(false);

    const startCam = async () => {
        const perm = await setPerms()

        const actualPerm = perm

        console.log(perm.status)
        if (actualPerm.status === 'granted') {
            setHasCameraStarted(true)

        }
    }

    const takePic = async () => {
        const pic = await camera.takePictureAsync()
        console.log('a')
        savePic(pic)
    }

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

    async function savePic(pic) {
      console.log('c')
      navigation.navigate("EditPost", {selectedPhoto: pic.uri});
    }

    // const savePic = async () => {
    //     console.log('c')
    //     navigation.navigate("EditPost", {selectedPhoto: thePic.uri});
    // }

    useEffect(() => {startCam()
    }, [])



    return (
<<<<<<< HEAD
      <View style={{ flex: 1, backgroundColor: '#f6c1d1' }}>

        {/* top bar */}
        <View style={styles.topBar}>
          <Text style={styles.topText}>Take a photo to make a post!</Text>
        </View>

        {/* camera */}
        <View style={styles.cameraWrapper}>
          <CameraView
            facing="back"
            style={styles.squareCamera}
            ref={(r) => { camera = r }}
          />
        </View>

        {/* bottom bar */}
        <View style={styles.bottomBar}>

          <TouchableOpacity
            onPress={takePic}
            style={styles.whiteTakePictureButton}
          />

          <TouchableOpacity
            onPress={pickImage}
            style={styles.uploadButton}
          >
            <Ionicons name="image-outline" size={20} color="#fff" />
            <Text style={styles.uploadButtonText}>
              Upload a photo instead
            </Text>
          </TouchableOpacity>

        </View>

=======
    
    !hasCameraStarted ? 
    <View> 
      <Text> no camera </Text> 
    </View> :  
      <CameraView
      facing={'back'}
      style={{flex: 1}}
      ref={(r) => {camera = r}}
      >
      <View style={styles.transparentColContainer}>
          <View style={styles.takePictureButtonRow}>
            <View style={styles.centerTakePictureButton}>
              <TouchableOpacity onPress={takePic} style={styles.whiteTakePictureButton}>
              </TouchableOpacity>
            </View>
          </View>
>>>>>>> 2b0b569a9c0480a901efda1443cffa72793fbdaa
      </View>
    );
}


const styles = StyleSheet.create({
  topBar: {
    height: 180,
    justifyContent: 'center',
    alignItems: 'center',
  },

  topText: {
    fontSize: 24,
    fontWeight: '700',
    marginTop: 70,
  },

  cameraWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },

  squareCamera: {
    width: 360,
    height: 360,
    borderRadius: 20,
    overflow: 'hidden',
  },

  bottomBar: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-start',
    paddingTop: 20,
  },

  whiteTakePictureButton: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#fff',
    marginBottom: 30,
  },

  uploadText: {
    fontSize: 20,
    fontWeight: '600',
  },
  uploadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: '#df6fa0ff',
    marginTop: 4,
  },

  uploadButtonText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '500',
  },
})
