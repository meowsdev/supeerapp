import { useLocalSearchParams } from 'expo-router';
import { OrderChatScreen } from '@/features/order-chat/components/OrderChatScreen';

export default function OrderDetailRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();

  return <OrderChatScreen orderId={id} />;
}
