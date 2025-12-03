import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, Image } from 'react-native';
import { SegmentedButtons } from 'react-native-paper'
import { useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import MapView, { Marker } from 'react-native-maps';
import posts from '../TestingData/posts';

export default function AeMapScreen() {
  const navigation = useNavigation()

  const tempPhotos ={
    1: require('../TestingData/postpics/1.jpeg'),
    2: require('../TestingData/postpics/2.jpeg'),
    3: require('../TestingData/postpics/3.jpeg'),
  }

  function toNewScreen(screen) {
    navigation.navigate(screen)
  }

  const markerMaker = posts.map((post) => 
    <Marker
      key = {post.UID}
      coordinate={post.coord}
      title= {post.Title}
      description={post.Caption}
    >
    <View style={styles.marker}>
      <Image
      style={styles.markerImage}
      source = {tempPhotos[post.PhotoVideo]}
      />
    </View>
    </Marker>
  
    )

  return (
  <SafeAreaView style={styles.screen}>

    <View style={styles.container}>
      <MapView 
        style={styles.map}
        initialRegion={{
          latitude: 42.29382386669834,
          longitude: -71.30632218669392,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        }}>
        
        {markerMaker}
      </MapView>

    </View>

    

    <SegmentedButtons
        value={'AeMap'}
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
        ]}/>
    </SafeAreaView>

  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,         
    justifyContent: "space-between" 
  },
  container: {
    flex: 1,         
  },
  map: {
    flex: 1,
  },
  bottomBar: {
    padding: 16,      
  },
  marker: {
    width: 50,
    height: 50,
    borderRadius: 25,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: '#fff',
  },
  markerImage: {
    width: '100%',
    height: '100%',
  },
});
