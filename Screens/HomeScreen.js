import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, FlatList, Image } from 'react-native';
import { SegmentedButtons } from 'react-native-paper'
import { useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import posts from '../TestingData/posts';


export default function  HomeScreen() {
  const navigation = useNavigation()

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
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bottomBar: {
    padding: 16,      
  },post: {
    marginBottom: 30,
  },
  user: {
    fontWeight: 'bold',
    fontSize: 16,
    padding: 10,
  },
  image: {
    width: '100%',
    height: 400,
    backgroundColor: '#eee'
  },
  caption: {
    padding: 10,
  },
});
