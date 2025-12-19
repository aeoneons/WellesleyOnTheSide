import React, { useState } from 'react';
import { View, Text, Button, Image, TouchableOpacity } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useNavigation } from '@react-navigation/native';
import styles from '../styles.js';

//Written by Marie, Imara
//Imara did the styling
//Marie did the functionality
export default function TakePhotoScreen() {
  const navigation = useNavigation();

  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 1,
    });

    if (!result.canceled) {
      navigation.navigate("EditPost", {
        selectedPhoto: result.assets[0].uri
      });
    }
  };

  return (
    <View style={styles.screen}>
      <View style = {styles.card}>
      <Text>Upload a photo and make a post!</Text>
      </View>
      <TouchableOpacity onPress={pickImage}>
        <Text style={{ fontSize:18, marginTop:20 }}>Choose from your Camera Roll</Text>
      </TouchableOpacity>
    </View>
  )}