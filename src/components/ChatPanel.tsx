import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { useAuth } from '../context/AuthContext';
import { useChat } from '../hooks/useChat';
import { sendMessage } from '../lib/chat';
import { askNotificationPermission } from '../lib/notifications';

type ChatPanelProps = {
  eventId: number;
  eventTitle: string;
};

export default function ChatPanel({ eventId, eventTitle }: ChatPanelProps) {
  const { user } = useAuth();
  const { messages, status } = useChat(eventId, eventTitle);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState('');
  const isSendDisabled = sending || text.trim().length === 0;

  useEffect(() => {
    void askNotificationPermission();
  }, []);

  const handleSend = async () => {
    if (isSendDisabled) {
      return;
    }

    setSendError('');
    setSending(true);
    try {
      await sendMessage(eventId, text.trim());
      setText('');
    } catch (error) {
      setSendError(
        error instanceof Error && 'code' in error && error.code === 'PERMISSION_DENIED'
          ? 'Chat permission denied. Your message is still in the box.'
          : 'Could not send your message. Try again.',
      );
    } finally {
      setSending(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Live chat</Text>
      {user ? (
        <>
          <TextInput
            value={text}
            onChangeText={setText}
            placeholder="Write a message"
            editable={!sending}
            maxLength={200}
            style={styles.input}
          />
          {sendError ? <Text accessibilityRole="alert" style={styles.sendError}>{sendError}</Text> : null}
          <Pressable
            accessibilityRole="button"
            disabled={isSendDisabled}
            onPress={handleSend}
            style={({ pressed }) => [
              styles.sendButton,
              isSendDisabled && styles.sendButtonDisabled,
              pressed && !isSendDisabled && styles.sendButtonPressed,
            ]}
          >
            <Text style={styles.sendButtonText}>Send</Text>
          </Pressable>
        </>
      ) : (
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push('/login')}
          style={({ pressed }) => [styles.sendButton, pressed && styles.sendButtonPressed]}
        >
          <Text style={styles.sendButtonText}>Sign in to chat</Text>
        </Pressable>
      )}

      {status === 'connecting' && <Text>Connecting</Text>}
      {status === 'error' && <Text>Chat unavailable</Text>}
      {status === 'live' && messages.length === 0 && <Text>No messages yet</Text>}

      {messages
        .slice()
        .reverse()
        .map((message) => (
          <Text key={message.id} style={styles.message}>
            {message.author}: {message.text}
          </Text>
        ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignSelf: 'stretch',
    marginTop: 20,
    gap: 8,
  },
  heading: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  input: {
    minHeight: 44,
    borderWidth: 1,
    borderColor: '#bbb',
    borderRadius: 8,
    paddingHorizontal: 12,
  },
  sendButton: {
    minHeight: 44,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 8,
    backgroundColor: '#007AFF',
  },
  sendError: {
    color: '#b00020',
  },
  sendButtonDisabled: {
    opacity: 0.5,
  },
  sendButtonPressed: {
    backgroundColor: '#005BBB',
  },
  sendButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  message: {
    fontSize: 16,
  },
});
