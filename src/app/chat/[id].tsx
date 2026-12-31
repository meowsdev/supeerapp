import { useLocalSearchParams } from 'expo-router';
import { DirectChatScreen } from '@/features/direct-chat/components/DirectChatScreen';

export default function DirectChatRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <DirectChatScreen conversationId={id} />;
}
