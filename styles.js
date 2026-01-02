import { StyleSheet } from 'react-native';
import Constants from 'expo-constants';

export const COLORS = {
    darkGreen: '#0d4f19',
    lightGreen: '#77a363',
    yellow: '#fad864',
    lightLightGreen: '#719368',
    red: '#c10202ff',
    gray: '#656464ff',
    highlightGreen: '#6fa54e'
  };

export default StyleSheet.create({
  screen: {
      flex: 1,
      paddingTop: Constants.statusBarHeight,
      backgroundColor: COLORS.darkGreen,
      alignItems: 'center',
      justifyContent: 'center',
      //justifyContent: 'space-between',
      //justifyContent: "flex-start",   
  },
  loginScreen: {
      flex: 1,
      paddingTop: Constants.statusBarHeight,
      backgroundColor: COLORS.darkGreen,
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
      color: 'white',
  }, 
  textInput: {
      width: "80%",
      fontSize: 20,
      color: 'white',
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
      borderRadius: 20,
      elevation: 3,
      backgroundcolor: COLORS.yellow, 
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
    color: COLORS.yellow,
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
    textAlign: 'left',
    marginLeft: 7,
    marginBottom: 15,
    fontFamily: "CanvaSans",
    color: COLORS.gray,
    fontSize: 14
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
    width:370,
    display: 'flex',
    borderWidth: 5,
    borderColor: COLORS.lightLightGreen,
    //alignItems: 'center',
    borderRadius: 20,
    backgroundColor: COLORS.lightLightGreen,
    marginBottom: 10,
  },
  postImage: {
    height: 340,
    borderRadius: 10,
    width: 340,
    //height: 400,
    backgroundColor: '#eee',
    alignSelf: 'center',
    marginBottom: 20,
    //justifyContent: 'left',
    //alignItems: 'center',
  },
  user: {
    textAlign: 'left',
    marginLeft: 2,
    fontWeight: 'bold',
    color: 'white',
    fontSize: 16,
    padding: 2,
    fontFamily: "CanvaSans"
  },
  image: {
    height: 300,
    borderRadius: 20,
    width: 280,
    //height: 400,
    backgroundColor: '#eee',
  },
  caption: {
    fontSize: 18,
    fontFamily: "CanvaSans",
    //fontWeight: 'bold',
    textAlign: 'left',
    marginLeft: 12,
    marginTop: 12,
    marginBottom: -10,
    color: 'white',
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
    fontSize: 18,
    fontFamily: 'PoppinsBold',
    color: 'white',
    marginBottom: 12,

  },
  mapHeader:{
    textAlign: 'center',
    fontSize: 28,
    fontFamily: 'PoppinsBold',
    fontWeight: 'bold',
    color: 'black',
    marginBottom: 30,
    marginTop: 20
  },
card: {
  width: "100%",
  maxWidth: 370,
  backgroundColor: COLORS.lightGreen,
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
width: 80,
height: 80,
borderRadius: 80,
marginRight: 15,
},
postAvatar: {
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
fontFamily: 'PoppinsBold',
},
bio: {
marginTop: 4,
color: "#555",
fontFamily: 'PoppinsBold',
fontWeight: 200,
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
  backgroundColor: COLORS.darkGreen,
  borderRadius: 10,
  marginTop: 20
},
settingsText: {
  fontSize: 16,
  fontFamily: 'PoppinsBold',
  color: "white",
},
profileImage: 
{
  width: '33.33%',
  height: 120,
  aspectRatio: 1,
  },
  mapScreen: {
    flex: 1,  
    backgroundColor: COLORS.lightGreen,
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
    borderColor: COLORS.darkGreen,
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
  upVote:{
    height: 30,
    width: 30,
    alignSelf: 'left',
    //justifyContent: 'center',
    marginLeft: 2,
    marginBottom: 6,

    objectFit: 'contain',

  },
   downVote:{
    height: 25,
    width: 25,
    alignSelf: 'left',
    //justifyContent: 'center',
    marginRight: 4,
    marginLeft: 4,
    marginBottom: 2,

    objectFit: 'contain',

  },
  tag:{
    fontSize: 16,
    fontFamily: 'PoppinsBold',
    //fontWeight: 'bold',
    textAlign: 'left',
    marginLeft: 10,
    padding: 4,
    color: '#606060',
  },
  postCard:{
    width: "95%",
    alignSelf: 'center',
    //textAlign: 'left',
    maxWidth: 370,
    backgroundColor: COLORS.lightLightGreen,
    elevation: 3,
    marginTop: 8,
    marginRight: 15,
    marginBottom: 20,  
  },
  filter:{
    //marginTop: 10,
    fontSize: 30,
    marginRight: 80,
    fontFamily: 'Lora',
    color: 'grey',
    fontWeight: 'bold',
  },
  filterImage:{
    width: 3,
    height: 35,
    aspectRatio: 1,
    alignSelf: 'left',
  },
  radioRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  label: {
    fontSize: 16,
  },
  header: {
  padding: 5,
},

headerTop: {
  flexDirection: 'row',
  alignItems: 'center',
},

tabRow: {
  flexDirection: 'row',
  marginRight: -50,
  marginBottom: 10,
  marginTop: 20,
},

tabText: {
  color: 'gray',
  fontSize: 18,
  marginRight: 60,
  fontFamily: 'CanvaSans'
},

tabActive: {
  color: 'white',
  fontFamily: 'CanvaSans'
},
filterText: {
  color: 'white',
  fontSize: 18,
  textAlign: 'center',
  fontFamily: 'CanvaSans',
  marginTop: 10,
  marginBottom: 10,
},
pillRow: {
  flexDirection: 'row',
  marginTop: 12,
},

pill: {
  color: '#cfe3d3',
  marginRight: 12,
},

pillActive: {
  color: 'white',
  backgroundColor: '#4a7c59',
  paddingHorizontal: 12,
  paddingVertical: 4,
  borderRadius: 16,
},

postFooter: {
  flexDirection: 'row',
  justifyContent: 'space-between',
  alignItems: 'center',
},

voteBubble: {
  backgroundColor: '#2f5d3a',
  paddingHorizontal: 14,
  paddingVertical: 6,
  borderRadius: 20,
  marginRight: 5,
  marginBottom: 5
},

voteText: {
  color: 'white',
  fontWeight: 'bold',
},
leaderboardContainer: {
  flex: 1,
  backgroundColor: COLORS.darkGreen,
},

leaderboardHeader: {
  flexDirection: 'row',
  alignItems: 'center',
  padding: 16,
  gap: 12,
},

leaderboardTitle: {
  fontSize: 22,
  fontFamily: 'PoppinsBold',
  color: 'white',
},

leaderboardToggleRow: {
  flexDirection: 'row',
  justifyContent: 'center',
  gap: 30,
  marginBottom: 10,
},

leaderboardToggleActive: {
  color: 'white',
  fontWeight: '700',
},

leaderboardToggleInactive: {
  color: '#A8C1A0',
},

podiumWrapper: {
  alignItems: 'center',
  marginBottom: 10,
},

podiumImage: {
  width: 300,
  height: 100,
},

podiumSpot: {
  position: 'absolute',
  alignItems: 'center',
},

podiumFirst: {
  top: 40,
},

podiumSecond: {
  left: 30,
  top: 80,
},

podiumThird: {
  right: 30,
  top: 80,
},

leaderboardAvatar: {
  width: 50,
  height: 50,
  borderRadius: 25,
},

leaderboardUsername: {
  color: 'white',
  fontFamily: 'PoppinsBold',
},

leaderboardLikes: {
  color: 'white',
  fontSize: 12,
},

leaderboardList: {
  backgroundColor: COLORS.lightLightGreen,
  borderTopLeftRadius: 20,
  borderTopRightRadius: 20,
  paddingTop: 10,
},

leaderboardRow: {
  flexDirection: 'row',
  alignItems: 'center',
  padding: 14,
  borderBottomWidth: 1,
  borderColor: '#8AA37B',
  gap: 12,
},

leaderboardRank: {
  color: 'white',
  fontWeight: '700',
  width: 28,
},
goBackButton: {
  position: 'absolute',
  top: 60,
  left: 20,
  zIndex: 10,
},
SignUpScreen: {
  flex: 1,
  backgroundColor: COLORS.darkGreen,
  alignItems: 'center',
  justifyContent: 'center',
  },
SignUplogo: {
  height: 140,
  borderRadius: 20,
  objectFit: 'contain',
},
podiumText: {
  color: 'white',
  fontFamily: 'PoppinsBold',
  fontSize: 16,
  textAlign: 'center',
},podiumAvatar: {
  width: 60,
  height: 60,
  borderRadius: 30,
  borderWidth: 3,
  borderColor: COLORS.yellow,
  backgroundColor: 'white',
},podiumName: {
  color: 'white',
  fontFamily: 'PoppinsBold',
  fontSize: 18,
  textAlign: 'center',
},podiumLikes: {
  color: COLORS.yellow,
  fontFamily: 'PoppinsBold',
  fontSize: 14,
  marginTop: 2,
},

});
