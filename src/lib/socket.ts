import { io, Socket } from 'socket.io-client';
import { SOCKET_URL } from '@/constants/config';

let socket: Socket | null = null;

/**
 * One connection for the whole app: chat, calls and presence share it.
 *
 * Two things the web does not have to think about and this had wrong:
 * the gateway lives on the **`/chat` namespace** (the root namespace has no
 * handlers, so a socket there connects and then hears nothing), and the
 * handshake is authenticated by the session **cookie**. React Native has no
 * cookie jar in JS, so the cookie can only ride on the polling request the
 * native stack makes — hence `polling` first, with the upgrade to websocket
 * after the session exists.
 */
export function getSocket(): Socket {
  if (!socket) {
    socket = io(`${SOCKET_URL}/chat`, {
      autoConnect: false,
      transports: ['polling', 'websocket'],
      /** The session is a cookie, so the handshake carries it like any request. */
      withCredentials: true,
      reconnection: true,
      reconnectionAttempts: 15,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      timeout: 10000,
    });

    // Inside the creation branch on purpose: `getSocket()` is called by every hook that listens, and
    // attaching these outside it added one more pair of handlers on each call.
    if (__DEV__) {
      socket.on('connect', () => console.log('socket connected', socket?.id));
      socket.on('connect_error', (error) => console.warn('socket error:', error.message));
    }
  }

  return socket;
}

export function connectSocket(): void {
  const current = getSocket();
  if (!current.connected) current.connect();
}

export function disconnectSocket(): void {
  socket?.disconnect();
}
