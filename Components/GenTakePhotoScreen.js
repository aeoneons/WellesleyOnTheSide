import { useState } from "react";
import { Alert, ImageBackground, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { StatusBar } from 'expo-status-bar'
import { CameraView, useCameraPermissions } from "expo-camera";
import { useNavigation } from '@react-navigation/native';
import { useEffect } from "react";
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons'
import styles, { COLORS } from '../styles.js';


let camera;

//Adapted from https://snack.expo.dev/@fturbak/cameraview-example made by Franklyn Turbak
//Marie did most of the base code; Jessalyn fixed the connection to the edit post screen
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
            <Text style={{ marginTop: 5, marginBottom: 10, fontSize: 20, fontFamily: 'PoppinsBold', color: 'white'}}>
              Upload a photo instead
            </Text>
          </TouchableOpacity>

        </View>

      </View>
    );
}
