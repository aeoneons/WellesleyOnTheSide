import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, Image } from 'react-native';
import { SegmentedButtons } from 'react-native-paper'
import { useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import MapView, { Marker } from 'react-native-maps';

export default function AeMapScreen() {
  const navigation = useNavigation()

  function toNewScreen(screen) {
    navigation.navigate(screen)
  }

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
        }}
      >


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
});
