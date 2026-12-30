import { Fragment } from 'react';
import type { OrderStatusLogEntry } from '@/features/orders/orders.types';
import { parseCallLog } from '../call-log';
import type { ChatMessage, ChatReadPerson } from '../order-chat.types';
import { CallLogBubble } from './CallLogBubble';
import { DaySeparator, startsNewDay } from './DaySeparator';
import { MessageBubble } from './MessageBubble';
import { StatusLogLine } from './StatusLogLine';

/** What a sender is on this order, for the line above their message. */
const ROLE_LABEL: Record<string, string> = {
  CLIENT: 'Client',
  PARTNER: 'Partner',
  SPECIALIST: 'Specialist',
};

/** One thing that happened in this chat: something said, or the status moving. */
type Entry =
  | { key: string; at: string; kind: 'message'; message: ChatMessage }
  | { key: string; at: string; kind: 'status'; entry: OrderStatusLogEntry };

/** Messages and status moves in the order they happened, oldest first. */
function merge(messages: ChatMessage[], statusLog: OrderStatusLogEntry[]): Entry[] {
  const entries: Entry[] = [
    ...messages.map(
      (message): Entry => ({
        key: `m-${message.id}`,
        at: message.createdAt,
        kind: 'message',
        message,
      })
    ),
    ...statusLog.map(
      (entry): Entry => ({ key: `s-${entry.id}`, at: entry.createdAt, kind: 'status', entry })
    ),
  ];
  return entries.sort((one, other) => one.at.localeCompare(other.at));
}

/**
 * Everything that happened on an order, in order: a date pill wherever the
 * day turns over, each message as itself — a `SYSTEM` line that reads as a
 * call log is the call, not text — and each status move as its own small
 * line, where it happened (owner, 2026-12-08).
 */
export function ChatTimeline({
  messages,
  statusLog = [],
  readState = [],
  viewerId,
  onCall,
}: {
  messages: ChatMessage[];
  statusLog?: OrderStatusLogEntry[];
  /** Who is in the chat and how far each has read it: the ticks on my own messages. */
  readState?: ChatReadPerson[];
  viewerId?: string;
  /** "Call again" on a call that has ended: the same call the message box starts. */
  onCall?: () => void;
}) {
  const entries = merge(messages, statusLog);

  return (
    <>
      {entries.map((entry, index) => {
        const log =
          entry.kind === 'message' && entry.message.type === 'SYSTEM'
            ? parseCallLog(entry.message.text)
            : null;
        const isMine = entry.kind === 'message' && entry.message.senderId === viewerId;

        return (
          <Fragment key={entry.key}>
            {startsNewDay(entry.at, entries[index - 1]?.at) ? <DaySeparator at={entry.at} /> : null}

            {entry.kind === 'status' ? (
              <StatusLogLine entry={entry.entry} />
            ) : log ? (
              <CallLogBubble
                log={log}
                isMine={isMine}
                viewerId={viewerId}
                at={entry.at}
                onCall={onCall}
              />
            ) : (
              <MessageBubble
                message={entry.message}
                isMine={isMine}
                roleLabel={ROLE_LABEL[entry.message.sender?.role ?? '']}
                readState={readState}
              />
            )}
          </Fragment>
        );
      })}
    </>
  );
}
