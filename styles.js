import { StyleSheet } from 'react-native';
import Constants from 'expo-constants';
import MapView, { Marker } from 'react-native-maps';

export default StyleSheet.create({
  screen: {
      flex: 1,
      paddingTop: Constants.statusBarHeight,
      backgroundColor: '#ffabcfff',
      alignItems: 'center',
      justifyContent: 'center',
      //justifyContent: 'space-between',
      //justifyContent: "flex-start",   
  },
  mapScreen: {
    flex: 1,         
    justifyContent: "space-between" 
  },
  loginScreen: {
      flex: 1,
      paddingTop: Constants.statusBarHeight,
      backgroundColor: '#ffabcfff',
      alignItems: 'center',
      justifyContent: 'center',
    },
  pscreenText: {
    textAlign: 'center',
    fontSize: 25
  },
  jsonContainer: {
      flex: 1,
      width: '98%',
      borderWidth: 1,
      borderStyle: 'dashed', // Lyn sez: doesn't seem to work 
      borderColor: 'blue',
  },
  json: {
      padding: 10, 
      color: 'blue', 
  },
  subComponentContainer: {
      padding: 10, 
      color: 'blue', 
      borderWidth: 1,
      borderStyle: 'dashed', // Lyn sez: doesn't seem to work 
      borderColor: 'coral',
      backgroundColor: 'pink',
  },
  hidden: {
      display: 'none',
  },
  visible: {
      display: 'flex',
  },
  loginLogoutPane: {
      
      flex: 3, 
      alignItems: 'center',
      justifyContent: 'center',
  }, 
  labeledInput: {
      
      width: "100%",
      margintop: 100,
      alignItems: 'center',
      justifyContent: 'top',
  }, 
  inputLabel: {
      fontSize: 20,
  }, 
  textInput: {
      width: "80%",
      fontSize: 20,
      borderRadius: 5,
      paddingVertical: 8,
      paddingHorizontal: 16,
      borderColor: "rgba(0, 0, 0, 0.2)",
      borderWidth: 1,
      marginTop:15,
      marginBottom: 8,
  },
  buttonHolder: {
    
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      flexDirection: "row",
      flexWrap: 'wrap',
  },
  button: {
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 10,
      elevation: 3,
      backgroundcolor: '#a35dffff', 
      // backgroundColor: 'steelblue',
      margin: 3,
  },
  buttonDisabled: {
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 10,
      elevation: 3,
      // backgroundColor: 'powderblue',
      margin: 3,
  },
  buttonText: {
      fontSize: 15,
      fontWeight: 'bold',
      color: 'white',
  },
  smallButtonText: {
    fontSize: 13,
    fontWeight: 'bold',
    color: 'white',
 },
  WellesleyGOText:{ 
    margintop: 100,
    borderColor:'red',
    marginBottom: 20,
    fontSize: 40,
    fontFamily: 'Poppins',
    fontWeight: 'bold',
    color: '#7359abff',
  },
  errorBox: {
      width: '80%',
      borderWidth: 1,
      borderStyle: 'dashed', // Lyn sez: doesn't seem to work 
      borderColor: 'red',
  },
  errorMessage: {
      color: 'red',
      padding: 10, 
  },
  chatPane: {
    flex: 1,
    width:'100%',
    alignItems: "center",
    backgroundColor: 'white',
  },
  header: {
    marginTop: 10,
    fontSize: 25,
    fontWeight: 'bold'
  },
  pickerStyles:{
    width:'70%',
    backgroundColor:'plum',
    color:'black'
  },
  messageList: {
    width:'90%',
    marginTop: 5,
  },
  messageItem: {
    marginTop: 5,
    marginBottom: 5,
    backgroundColor:'bisque',
    color:'black',
    borderWidth: 1,
    borderColor: 'blue',
  },
  messageDateTime: {    //paddingLeft: 1,
    color:'gray',
  },
  time:{
    textAlign: 'right',
    marginRight: 30,
    paddingLeft: 5,
    color:'gray',
  },
  messageAuthor: {
    paddingLeft: 5,
    color:'blue',
  },
  messageContent: {
    padding: 5,
    color:'black',
  },
  composePane: {
    width:'100%',
    borderWidth: 1,
    borderColor: 'blue',
  },
  textInputArea: {
    fontSize: 14, 
    padding:3,
  },
  composeButton: {
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 8,
      paddingHorizontal: 10,
      borderRadius: 10,
      elevation: 3,
      backgroundColor: 'salmon',
      margin: 5,
      marginLeft: 10,
  },
  composeButtonText: {
      fontSize: 16,
      lineHeight: 21,
      fontWeight: 'bold',
      letterSpacing: 0.25,
      color: 'white',
  },
  signInOutPane: {
    //flex:, 
    margintop:10,
    alignItems: 'center',
    justifyContent: 'center',
 },
 container: {
    flex: 1,
    justifyContent: 'center',
    backgroundColor: '#5ec5deff',
    padding: 20,
    width: '100%',
    height: '100%', 
    alignItems: 'center',
    justifyContent: 'center',
  },
  bottomBar: {
    padding: 16,      
  },
  post: {
    width:375,
    display: 'flex',
    borderColor:'#fca0c8ff',
    borderWidth: 5,
    //alignItems: 'center',
    borderRadius: 20,
    backgroundColor: '#fac5dcff',
    marginBottom: 30,
  },
  postImage: {
    height: 300,
    borderRadius: 10,
    width: 300,
    //height: 400,
    borderColor: 'white',
    borderWidth:3,
    backgroundColor: '#eee',
    alignSelf: 'center',
    marginBottom: 30,
    //justifyContent: 'left',
    //alignItems: 'center',
  },
  user: {
    textAlign: 'left',
    marginLeft: 10,
    marginBottom: 20,
    fontWeight: 'bold',
    fontSize: 20,
    padding: 10,
  },
  image: {
    height: 300,
    borderRadius: 20,
    width: 300,
    //height: 400,
    backgroundColor: '#eee'
  },
  caption: {
    fontSize: 20,
    fontFamily: 'Amatic SC',
    //fontWeight: 'bold',
    textAlign: 'center',
    padding: 10,
    color: '#6e6e6eff',
    
  },
  logo: {
    //marginTop:1,
    marginBottom: 30,
    alignItems:'center',  
    height: 140,
    borderRadius: 20,
    objectFit: 'contain',
  },
  greeting: {
    textAlign: 'left',
    fontSize: 25,
    fontFamily: 'Lora',
    fontWeight: 'bold',
    color: '#000000ff',
    marginBottom: 15,

  },
  mapHeader:{
    textAlign: 'center',
    fontSize: 25,
    fontFamily: 'Lora',
    fontWeight: 'bold',
    color: 'black',
    marginBottom: 15,
  },
  
card: {
  width: "100%",
  maxWidth: 370,
  backgroundColor: '#fd88bbff',
  padding: 10,
  borderRadius: 12,
  shadowColor: "#000",
  shadowOpacity: 0.08,
  shadowRadius: 8,
  elevation: 3,
  marginTop: 70,
  marginBottom: 50,  
},

row: {
flexDirection: "row",
alignItems: "flex-start",
},
avatar: {
borderColor: 'white',
borderWidth:5,
width: 80,
height: 80,
borderRadius: 80,
marginRight: 15,
},
postAvatar: {
borderColor: 'white',
borderWidth:3,
width: 60,
height: 60,
borderRadius: 80,
marginLeft:10,
},
rightSide: {
flex: 1,
},
username: {
fontSize: 22,
fontWeight: "700",
},
bio: {
marginTop: 4,
color: "#555",
fontSize: 14,
},
likes: {
marginTop: 8,
fontSize: 15,
fontWeight: "600",

},
settingsButton: {
  position: "absolute",
  top: 20,
  right: 20,
  padding: 8,
  backgroundColor: '#f891beff',
  borderRadius: 10,

},
settingsText: {
  fontSize: 16,
  fontWeight: "600",
  color: "#333",
},
profileImage: 
{
  width: '33.33%',
  height: 120,
  aspectRatio: 1,
  borderWidth: 1,
  borderColor: '#fff',
  },
  mapScreen: {
    flex: 1,  
    backgroundColor: '#ffabcfff',
    //alignItems: 'center',       
    justifyContent: "space-between" 
  },
  mapContainer: {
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
  postsGrid:{ 
    display: 'flex',
    flexDirection: 'row',
    flexWrap: 'wrap',
    width: '100%' 
  },
  trashImage:{
    height: 40,
    width: 40,
    //height: 400,
    //backgroundColor: '#eee',
    alignSelf: 'right',
    //justifyContent: 'center',
    marginLeft: 320,
    marginBottom: 7,

    objectFit: 'contain',
  },
  upVote:{
    height: 30,
    width: 30,
    alignSelf: 'left',
    //justifyContent: 'center',
    marginLeft: 10,
    marginRight:1,
    marginBottom: 10,

    objectFit: 'contain',

  },
   downVote:{
    height: 25,
    width: 25,
    alignSelf: 'left',
    //justifyContent: 'center',
    marginLeft: 10,
    marginBottom: 4,

    objectFit: 'contain',

  },
  tag:{
    fontSize: 14,
    fontFamily: 'Amatic SC',
    //fontWeight: 'bold',
    textAlign: 'left',
    marginLeft: 10,
    padding: 4,
    color: 'black',
  },
  postCard:{
    width: "95%",
    alignSelf: 'center',
    //textAlign: 'left',
    maxWidth: 370,
    backgroundColor: '#fb98c3ff',
    padding: 7,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
    marginTop: 20,
    marginBottom: 20,  
  },
  filter:{
    //marginTop: 10,
    fontSize: 30,
    marginLeft: 10,
    fontFamily: 'Lora',
    color: 'grey',
    fontWeight: 'bold',
    marginBottom: 10,
  },
  filterImage:{
    width: 3,
    height: 50,
    aspectRatio: 1,
    alignSelf: 'left',
  },
  editPostContainer: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
  },

  editPostImage: {
    height: 360,
    width: '100%',
    borderRadius: 14,
  },
  input: {
    marginTop: 16,
    marginBottom: 10,
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 12,
  },
  editPostLocationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
  },
  editPostLocationText: {
    marginRight: 10,
  },
  editPostButtonRow: {
    flexDirection: 'row',
    marginTop: 24,
    justifyContent: 'space-between',
  },
  editPostCancelButton: {
    flex: 1,
    marginRight: 10,
    backgroundColor: '#d12a2aff',
    padding: 14,
    borderRadius: 22,
    alignItems: 'center',
  },
  editPostPostButton: {
    flex: 1,
    marginLeft: 10,
    backgroundColor: '#689959',
    padding: 14,
    borderRadius: 22,
    alignItems: 'center',
  },
  editPostButtonText: {
    color: 'white',
    fontWeight: '800',
  },
  });
