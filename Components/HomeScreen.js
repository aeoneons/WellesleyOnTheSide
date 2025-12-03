import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, FlatList, Image } from 'react-native';
import { SegmentedButtons } from 'react-native-paper'
import { useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useState, useContext } from 'react';
import StateContext from './StateContext';
import posts from '../TestingData/posts';
import styles from '../styles.js';



export default function HomeScreen() {
  const navigation = useNavigation()
  const screenProps = useContext(StateContext);
  const signedInProps = screenProps
  const user = signedInProps.signedInUser

  const tempPhotos ={
    1: require('../TestingData/postpics/1.jpeg'),
    2: require('../TestingData/postpics/2.jpeg'),
    3: require('../TestingData/postpics/3.jpeg'),
  }
  
  function toNewScreen(screen) {
    navigation.navigate(screen)
  }
  
  const Posts = ({datam}) => {
      const time = datam.TimeTaken
      const imageSource = tempPhotos[datam.PhotoVideo]
      const tags = datam.Tags

      return (
        <View style={styles.post}>
          <Text>{user.displayName}</Text>
        
          <Text style={styles.user}>
            {datam.Author}
          </Text>

          <Image
            source={imageSource}
            style = {styles.image}
          />

          <View>
            <Text>
              {tags.map((tag) => `#${tag}`)}
            </Text>
            <Text>
              {time}
            </Text>
          </View>

          <Text style={styles.caption}>
            {datam.Caption}
          </Text>

        </View>
      )

  }


  return (
    <SafeAreaView style={styles.screen}>
      <FlatList
        data = {posts}
        keyExtractor={post => post.UID}
        showsVerticalScrollIndicator={false}
        renderItem={(post) => <Posts datam={post.item}> </Posts>} 
      
      />

      </SafeAreaView>

    
  );
}

