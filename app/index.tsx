import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { StyleSheet, Text, View, Pressable } from 'react-native';
import { Link, router } from 'expo-router';

const broken: number = "text";

export default function HomeScreen() {
  const [likes, setLikes] = useState(0); 

  return (
    <View style={styles.container}>
      <Text style={styles.text}>Hello, World!</Text>
      <Text style={styles.text}>Akhmet Sultan</Text>
      <StatusBar style="auto" />
      <Text style={styles.text1}>Likes: {likes}</Text>
      <Pressable 
        onPress={() => setLikes(likes + 1)} 
        style={styles.button}
      >
        <Text style={styles.buttonText}>Like</Text>
      </Pressable>

      <View style={styles.navigation}>
        <Link href="/events" asChild>
          <Pressable style={styles.button}>
            <Text style={styles.buttonText}>Events</Text>
          </Pressable>
        </Link>
        <Pressable accessibilityRole="button" onPress={() => router.push('/account')} style={styles.button}>
          <Text style={styles.buttonText}>Account</Text>
        </Pressable>
      </View>

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#DAF5F5',
    alignItems: 'center',
    justifyContent: 'center'
  },
  text: {
    fontSize: 32,
  },

  text1: {
    marginVertical: 30,
    fontSize: 30,
  },

  navigation: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    columnGap: 12,
  },
  button: {
    backgroundColor: '#123AFF',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 6,
    marginTop: 16,
    alignItems: 'center',
  },
  buttonText: {
    fontSize: 20,
    color: 'white'
  }
});
