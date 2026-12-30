import type { Socket } from 'socket.io-client';
import { getSocket } from '@/lib/socket';
import type { CallAck } from './call.types';

/**
 * Every call request goes to the server over the chat socket and is answered
 * through its acknowledgement: `{ ok: true, ... }` or `{ ok: false, error }`.
 * One place does that, so the engine and the "who is calling where" cache ask
 * the same way and fail with the same words.
 */
const ACK_TIMEOUT_MS = 10_000;

let bound: Socket | null = null;

export function setCallSocket(socket: Socket | null) {
  bound = socket;
}

export function callSocket(): Socket {
  return bound ?? getSocket();
}

export async function callRequest<T extends object>(event: string, payload: unknown): Promise<T> {
  const socket = callSocket();
  if (!socket.connected) throw new Error('No connection. Try again.');

  let ack: CallAck<T>;
  try {
    ack = (await socket.timeout(ACK_TIMEOUT_MS).emitWithAck(event, payload)) as CallAck<T>;
  } catch {
    throw new Error('The server could not be reached, try again');
  }
  if (!ack?.ok) throw new Error((ack as { error?: string })?.error || 'The call could not be made');
  return ack;
}
