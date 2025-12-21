import { View, Text, ScrollView } from 'react-native';
import styles, { COLORS } from '../styles';
import { useEffect, useState } from 'react';
import { collection, query, orderBy, onSnapshot } from 'firebase/firestore';
import { auth, db } from '../firebaseInit-nonPersistentAuth.js'; 
import { TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';

//Written by Marie
export default function LeaderboardScreen() {
  const [leaderboard, setLeaderboard] = useState([]);
  const navigation = useNavigation();

  useEffect(() => {
    const q = query(
      collection(db, 'Profiles'),
      orderBy('TotalUp', 'desc')
    );

    const unsubscribe = onSnapshot(q, snapshot => {
      const users = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
      }));

      setLeaderboard(users);
    });

    return unsubscribe;
  }, []);

  function goToProfile(user) {
    const currentUsername = auth.currentUser?.displayName;

    if (user.UserName === currentUsername) {
      navigation.navigate('ProfileScreen');
    } else {
      navigation.navigate('OtherProfileScreen', {
        profile: user,
      });
    }
  }

  return (
      <ScrollView
        style={{ flex: 1, backgroundColor: COLORS.darkGreen }}
        contentContainerStyle={{ alignItems: 'center', paddingBottom: 40 }}
      >
        <TouchableOpacity onPress={() => navigation.goBack()}
          style={styles.goBackButton}
        >
          <Ionicons
            name="chevron-back"
            size={28}
            color="white"
          />
        </TouchableOpacity>
        {/* title */}
        <Text
          style={{
            fontSize: 32,
            fontFamily: 'PoppinsBold',
            color: 'white',
            marginTop: 60,
            marginBottom: 20,
          }}
        >
          Leaderboard
        </Text>

        {/* podium */}
        {leaderboard.length >= 3 && (
          <View style={{ alignItems: 'center', marginTop: 40 }}>
            {/* avatars */}
            <View
              style={{
                position: 'absolute',
                top: -50,
                width: 320,
                flexDirection: 'row',
                justifyContent: 'space-between',
                paddingHorizontal: 10,
                zIndex: 2,
              }}
            >
              {/* 2nd */}
              <TouchableOpacity onPress={() => goToProfile(leaderboard[1])}>
                <Image
                  source={{ uri: leaderboard[1].PhotoURL }}
                  style={{
                    width: 80,
                    height: 80,
                    borderRadius: 40,
                    marginTop: 50,
                    backgroundColor: 'white',
                  }}
                />
              </TouchableOpacity>
              {/* 1st */}
              <TouchableOpacity onPress={() => goToProfile(leaderboard[0])}>
                <Image
                  source={{ uri: leaderboard[0].PhotoURL }}
                  style={{
                    width: 90,
                    height: 90,
                    borderRadius: 45,
                    marginTop: 10,
                    backgroundColor: 'white',
                  }}
                />
              </TouchableOpacity>
              {/* 3rd */}
              <TouchableOpacity onPress={() => goToProfile(leaderboard[0])}>
                <Image
                  source={{ uri: leaderboard[2].PhotoURL }}
                  style={{
                    width: 70,
                    height: 70,
                    borderRadius: 35,
                    marginTop: 80,
                    marginRight:10,
                    backgroundColor: 'white',
                  }}
                />
              </TouchableOpacity>
            </View>

            {/* actual podium */}
            <Image
              source={require('../assets/podium.png')}
              style={{
                width: 320,
                height: 200,
                marginBottom: -35
              }}
              resizeMode="contain"
            />

            {/* names + likes under podium */}
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              width: 300,
              marginBottom: 20,
            }}
          >
            {/* 2nd place */}
            <View style={{ alignItems: 'center', width: 90 }}>
              <Text
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.6}
                style={podiumName}
              >
                @{leaderboard[1].UserName}
              </Text>
              <Text style={podiumLikes}>{leaderboard[1].TotalUp} likes</Text>
            </View>

            {/* 1st place */}
            <View style={{ alignItems: 'center', width: 90 }}>
              <Text
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.6}
                style={[podiumName, {fontSize: 22, marginTop: -5 }]}
              >
                @{leaderboard[0].UserName}
              </Text>
              <Text style={podiumLikes}>{leaderboard[0].TotalUp} likes</Text>
            </View>

            {/* 3rd place */}
            <View style={{ alignItems: 'center', width: 90 }}>
              <Text
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.6}
                style={podiumName}
              >
                @{leaderboard[2].UserName}
              </Text>
              <Text style={podiumLikes}>{leaderboard[2].TotalUp} likes</Text>
            </View>
          </View>
          </View>
        )}
        {/* rest of leaderboard */}
        <View style={{ width: '90%', marginTop: 10 }}>
          {leaderboard.slice(3).map((user, index) => {
            const isYou = auth.currentUser?.email === user.id;

            return (
              <TouchableOpacity
                key={user.id}
                onPress={() => goToProfile(user)}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  backgroundColor: isYou
                    ? COLORS.highlightGreen
                    : COLORS.lightLightGreen,
                  padding: 14,
                  borderRadius: 16,
                  marginBottom: 8,
                }}
              >
                {/* rank number */}
                <Text
                  style={{
                    fontFamily: 'PoppinsBold',
                    color: 'white',
                    fontSize: 16,
                    width: 40,
                  }}
                >
                  #{index + 4}
                </Text>

                {/* avatar */}
                <Image
                  source={{ uri: user.PhotoURL }}
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 20,
                    marginRight: 12,
                    backgroundColor: 'white',
                  }}
                />

                {/* username */}
                <Text
                  style={{
                    flex: 1,
                    fontFamily: 'PoppinsBold',
                    color: 'white',
                    fontSize: 16,
                  }}
                  numberOfLines={1}
                  adjustsFontSizeToFit
                >
                  @{user.UserName}{isYou ? ' (You)' : ''}
                </Text>

                {/* likes */}
                <Text
                  style={{
                    fontFamily: 'PoppinsBold',
                    color: COLORS.yellow,
                  }}
                >
                  {user.TotalUp} likes
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
    </ScrollView>
  );
}

const podiumText = {
  color: 'white',
  fontFamily: 'PoppinsBold',
  fontSize: 16,
  textAlign: 'center',
};

const podiumAvatar = {
  width: 60,
  height: 60,
  borderRadius: 30,
  borderWidth: 3,
  borderColor: COLORS.yellow,
  backgroundColor: 'white',
};

const podiumName = {
  color: 'white',
  fontFamily: 'PoppinsBold',
  fontSize: 18,
  textAlign: 'center',
};

const podiumLikes = {
  color: COLORS.yellow,
  fontFamily: 'PoppinsBold',
  fontSize: 14,
  marginTop: 2,
};
