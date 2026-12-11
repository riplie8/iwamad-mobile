import { Redirect } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';

import { useAuth } from '../src/context/AuthContext';
import { authErrorMessage, signOutUser } from '../src/lib/auth';
import { decodeTokenPayload } from '../src/lib/jwt';

export default function AccountScreen() {
  const { user, status } = useAuth();
  const [error, setError] = useState('');
  const [tokenExpiry, setTokenExpiry] = useState<{
    owner: NonNullable<typeof user>;
    minutes: number;
  } | null>(null);

  useEffect(() => {
    if (!user) {
      return;
    }

    let active = true;
    user.getIdToken()
      .then((token) => {
        const payload = decodeTokenPayload(token);
        if (active) {
          setTokenExpiry({
            owner: user,
            minutes: Math.round((payload.exp * 1000 - Date.now()) / 60_000),
          });
        }
      })
      .catch(() => {
        if (active) {
          setTokenExpiry(null);
        }
      });

    return () => {
      active = false;
    };
  }, [user]);

  async function handleSignOut() {
    setError('');
    try {
      await signOutUser();
    } catch {
      setError(authErrorMessage(''));
    }
  }

  if (status !== 'loading' && !user) {
    return <Redirect href="/login" />;
  }

  return (
    <ScrollView contentContainerStyle={styles.container} contentInsetAdjustmentBehavior="automatic">
      {status === 'loading' ? (
        <Text>Checking sign-in</Text>
      ) : (
        <>
          <Text>Signed in as {user?.email}</Text>
          {tokenExpiry?.owner === user && <Text>Token expires in {tokenExpiry.minutes} min</Text>}
          {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
          <Pressable accessibilityRole="button" onPress={handleSignOut} style={styles.button}>
            <Text style={styles.buttonText}>Sign out</Text>
          </Pressable>
        </>
      )}
    </ScrollView>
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
