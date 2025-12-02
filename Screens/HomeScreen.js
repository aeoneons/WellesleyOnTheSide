import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View } from 'react-native';
import { SegmentedButtons } from 'react-native-paper'
import { useNavigation } from '@react-navigation/native';
import { useState } from "react";

export default function  HomeScreen() {
  const navigation = useNavigation()


  function toNewScreen(screen) {
    navigation.navigate(screen)
  }
  return (
    <View>
      <View style={styles.container}>
        <Text>This is the HomeScreen </Text>
        <StatusBar style="auto" />
      </View>

      

      <SegmentedButtons
        value={'Home'}
        onValueChange={toNewScreen}
        buttons={[
          {
            value:'LogIn',
            label:'To Login'
          },

          {
            value:'Home',
            label:'To Home'
          },

          {
            value:'AeMap',
            label:'To Map'
          },

          {
            value:'NewAccount',
            label:'To New Account'
          }
        ]}      
      
      />

    </View>

    
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
