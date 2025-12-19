import { useState } from "react";
import { Alert, ImageBackground, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { StatusBar } from 'expo-status-bar'
import { CameraView, useCameraPermissions } from "expo-camera";
import { useNavigation } from '@react-navigation/native';
import { useEffect } from "react";


let camera;

//Adapted from https://snack.expo.dev/@fturbak/cameraview-example made by Franklyn Turbak
//Jessalyn connected it to the edit post screen


export default function GenTakePhoto() {
    const navigation = useNavigation();
    const [hasCameraStarted, setHasCameraStarted] = useState(false)
    const [perms, setPerms] = useCameraPermissions()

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
        // setThePic(pic)
        // console.log('b')
        savePic(pic)

    }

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
      </View>
    </CameraView>
      
    );




}


const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center'
  },
  startCameraContainer: {
    width: 130,
    borderRadius: 4,
    backgroundColor: '#14274e',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    height: 40
  },
  startCameraText: {
    color: '#fff',
    fontWeight: 'bold',
    textAlign: 'center'
  },
  transparentColContainer: {
    flex: 1,
    width: '100%',
    backgroundColor: 'transparent',
    flexDirection: 'row'
  },
  photoIconColumns: {
    position: 'absolute',
    left: '5%',
    top: '10%',
    flexDirection: 'column',
    justifyContent: 'space-between'
  },
  flashModeIconStyle: {
    // borderRadius: '50%',
    // [lyn, 2024/05/07] In more recent expo, 
    // borderRadius *must* be number, not perceent string
    borderRadius: 5,
    height: 25,
    width: 25
  },
  facingModeIconStyle: {
    marginTop: 20,
    // borderRadius: '50%',
    // [lyn, 2024/05/07] In more recent expo, 
    // borderRadius *must* be number, not perceent string
    borderRadius: 5,
    height: 25,
    width: 25
  },
  takePictureButtonRow: {
    position: 'absolute',
    bottom: 0,
    flexDirection: 'row',
    flex: 1,
    width: '100%',
    padding: 20,
    justifyContent: 'space-between'
  },
  centerTakePictureButton: {
   falignSelf: 'center',
    flex: 1,
    alignItems: 'center'
  },
  whiteTakePictureButton: {
    width: 70,
    height: 70,
    bottom: 0,
    borderRadius: 50,
    backgroundColor: '#fff'
  },
  preview: {
        backgroundColor: 'transparent',
        flex: 1,
        width: '100%',
        height: '100%'
  },
  endColumn: {
    flex: 1,
    flexDirection: 'column',
    padding: 15,
    justifyContent: 'flex-end'
  },
  previewButton: {
    width: 130,
    height: 40,
    alignItems: 'center',
    borderRadius: 4
  },
  previewButtonText: {
    color: '#fff',
    fontSize: 20
  }
})
