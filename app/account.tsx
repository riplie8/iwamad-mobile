import { Redirect } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useAuth } from '../src/context/AuthContext';
import { authErrorMessage, signOutUser } from '../src/lib/auth';

export default function AccountScreen() {
  const { user, status } = useAuth();
  const [error, setError] = useState('');

  async function handleSignOut() {
    setError('');
    try {
      await signOutUser();
    } catch {
      setError(authErrorMessage(''));
    }
  }

  if (status === 'loading') {
    return (
      <View style={styles.container}>
        <Text>Checking sign-in</Text>
      </View>
    );
  }

  if (!user) {
    return <Redirect href="/login" />;
  }

  return (
    <View style={styles.container}>
      <Text>Signed in as {user.email}</Text>
      {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
      <Pressable accessibilityRole="button" onPress={handleSignOut} style={styles.button}>
        <Text style={styles.buttonText}>Sign out</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 24,
    gap: 12,
  },
  button: {
    minHeight: 44,
    padding: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 6,
    backgroundColor: '#123AFF',
  },
  buttonText: {
    color: 'white',
  },
  error: {
    color: '#b00020',
  },
});
