import { Fragment, type ReactNode } from 'react';
import { parseCallLog } from '@/features/chat/call-log';
import type { ChatMessage, ChatReadPerson } from '@/features/chat/chat.types';
import { CallLogBubble } from './CallLogBubble';
import { DaySeparator, startsNewDay } from './DaySeparator';
import { MessageBubble } from './MessageBubble';

/** What a sender is on this order, for the line above their message. */
const ROLE_LABEL: Record<string, string> = {
  CLIENT: 'Client',
  PARTNER: 'Partner',
  SPECIALIST: 'Specialist',
};

/**
 * Something that belongs in the timeline but was not said: an order's status moving. The chat does not know
 * what it is -- the screen that owns it draws it and hands it here with the moment it happened, so a chat
 * without any (a thread with one partner) carries no order code at all.
 */
export type TimelineExtra = { id: string; at: string; node: ReactNode };

/** One thing that happened in this chat. */
type Entry =
  | { key: string; at: string; kind: 'message'; message: ChatMessage }
  | { key: string; at: string; kind: 'extra'; node: ReactNode };

/** Messages and the screen's own entries in the order they happened, oldest first. */
function merge(messages: ChatMessage[], extras: TimelineExtra[]): Entry[] {
  const entries: Entry[] = [
    ...messages.map(
      (message): Entry => ({
        key: `m-${message.id}`,
        at: message.createdAt,
        kind: 'message',
        message,
      })
    ),
    ...extras.map(
      (extra): Entry => ({ key: `x-${extra.id}`, at: extra.at, kind: 'extra', node: extra.node })
    ),
  ];
  return entries.sort((one, other) => one.at.localeCompare(other.at));
}

/**
 * Everything that happened in a chat, in order: a date pill wherever the day
 * turns over, each message as itself — a `SYSTEM` line that reads as a call
 * log is the call, not text — and each of the screen's own entries where it
 * happened (an order's status moves, owner 2026-12-08).
 */
export function ChatTimeline({
  messages,
  extras = [],
  readState = [],
  viewerId,
  onCall,
}: {
  messages: ChatMessage[];
  /** The screen's own entries, drawn between the messages by when they happened. */
  extras?: TimelineExtra[];
  /** Who is in the chat and how far each has read it: the ticks on my own messages. */
  readState?: ChatReadPerson[];
  viewerId?: string;
  /** "Call again" on a call that has ended: the same call the message box starts. */
  onCall?: () => void;
}) {
  const entries = merge(messages, extras);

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

            {entry.kind === 'extra' ? (
              entry.node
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
