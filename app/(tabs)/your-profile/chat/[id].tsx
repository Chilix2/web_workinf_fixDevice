import React from 'react';
import { useLocalSearchParams } from 'expo-router';
import { ChatScreen } from '../../../../components/pages/ChatScreen';

export default function ChatPage() {
  const { id } = useLocalSearchParams();
  
  return <ChatScreen userId={id as string} />;
}