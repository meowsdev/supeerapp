import { Fragment } from 'react';
import { DaySeparator, startsNewDay } from '@/features/order-chat/components/DaySeparator';
import type { SupportMessage } from '../support.types';
import { SupportBubble } from './SupportBubble';

/**
 * Everything said with Support, in order, with a date pill wherever the day
 * turns over — the order chat's own timeline, for a thread whose two sides are
 * "me" and "Support".
 */
export function SupportTimeline({
  messages,
  viewerId,
  onCall,
}: {
  messages: SupportMessage[];
  viewerId?: string;
  onCall?: () => void;
}) {
  return (
    <>
      {messages.map((message, index) => (
        <Fragment key={message.id}>
          {startsNewDay(message.createdAt, messages[index - 1]?.createdAt) ? (
            <DaySeparator at={message.createdAt} />
          ) : null}

          <SupportBubble
            message={message}
            isMine={!message.fromSupport}
            viewerId={viewerId}
            onCall={onCall}
          />
        </Fragment>
      ))}
    </>
  );
}
