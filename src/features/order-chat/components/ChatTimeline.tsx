import { Fragment } from 'react';
import { parseCallLog } from '../call-log';
import type { ChatMessage } from '../order-chat.types';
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
 * Everything said about an order, in order: a date pill wherever the day
 * turns over, and each message as itself — a `SYSTEM` line that reads as a
 * call log is the call, not text.
 */
export function ChatTimeline({
  messages,
  viewerId,
  onCall,
}: {
  messages: ChatMessage[];
  viewerId?: string;
  /** "Call again" on a call that has ended: the same call the message box starts. */
  onCall?: () => void;
}) {
  return (
    <>
      {messages.map((message, index) => {
        const log = message.type === 'SYSTEM' ? parseCallLog(message.text) : null;
        const isMine = message.senderId === viewerId;

        return (
          <Fragment key={message.id}>
            {startsNewDay(message.createdAt, messages[index - 1]?.createdAt) ? (
              <DaySeparator at={message.createdAt} />
            ) : null}

            {log ? (
              <CallLogBubble
                log={log}
                isMine={isMine}
                viewerId={viewerId}
                at={message.createdAt}
                onCall={onCall}
              />
            ) : (
              <MessageBubble
                message={message}
                isMine={isMine}
                roleLabel={ROLE_LABEL[message.sender?.role ?? '']}
              />
            )}
          </Fragment>
        );
      })}
    </>
  );
}
