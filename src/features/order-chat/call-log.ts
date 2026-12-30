/*
 * A call's history line in a chat, saved by the backend when a call ends
 * (master-backend/src/modules/calls/call-log.ts). It arrives as a chat message
 * whose text is this JSON. Ported from master-web's `lib/call/call-log.ts`
 * unchanged, so both clients read one call the same way.
 */
export type CallLogOutcome = 'COMPLETED' | 'NO_ANSWER' | 'DECLINED' | 'CANCELLED';

export type CallLog = {
  type: 'CALL_LOG';
  v: number;
  callId: string;
  mode: 'GROUP' | 'DIRECT';
  media: 'AUDIO' | 'VIDEO';
  caller: { userId: string; name: string };
  outcome: CallLogOutcome;
  startedAt: string | null;
  endedAt: string;
  durationSec: number;
  joined: { userId: string; name: string }[];
};

/** The log in a message's text, or null when it is any other message. */
export function parseCallLog(text?: string | null): CallLog | null {
  if (!text || !text.startsWith('{')) return null;
  try {
    const value = JSON.parse(text) as Partial<CallLog>;
    return value?.type === 'CALL_LOG' ? (value as CallLog) : null;
  } catch {
    return null;
  }
}

/** "2 min 35 sec", for the detail line. */
export function spokenDuration(totalSec: number): string {
  const hours = Math.floor(totalSec / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;
  const parts = [
    hours ? `${hours} hr` : '',
    minutes ? `${minutes} min` : '',
    seconds || (!hours && !minutes) ? `${seconds} sec` : '',
  ];
  return parts.filter(Boolean).join(' ');
}

/** m:ss, or h:mm:ss past an hour. */
export function formatCallDuration(totalSec: number): string {
  const two = (value: number) => String(value).padStart(2, '0');
  const hours = Math.floor(totalSec / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;
  return hours > 0 ? `${hours}:${two(minutes)}:${two(seconds)}` : `${minutes}:${two(seconds)}`;
}

export type CallLogView = {
  title: string;
  detail: string;
  /** The red, missed look. */
  isMissed: boolean;
  /** Call again (I called) or call back (they called, or I missed it). */
  actionLabel: string;
};

/** How one person sees a call log. `isCaller`: I made it. `wasIn`: I was in it. */
export function describeCallLog(
  log: CallLog,
  { isCaller, wasIn }: { isCaller: boolean; wasIn: boolean }
): CallLogView {
  const media = log.media === 'VIDEO' ? 'video call' : 'voice call';
  const isGroup = log.mode === 'GROUP';
  const people = log.joined.length;

  if (log.outcome === 'COMPLETED') {
    if (wasIn || isCaller) {
      return {
        title: isGroup ? `Group ${media}` : isCaller ? `Outgoing ${media}` : `Incoming ${media}`,
        detail: [spokenDuration(log.durationSec), isGroup ? `${people} people` : '']
          .filter(Boolean)
          .join(' · '),
        isMissed: false,
        actionLabel: 'Call again',
      };
    }
    // A group call that went on without me.
    return {
      title: `Missed group ${media}`,
      detail: `${people} people talked · ${formatCallDuration(log.durationSec)}`,
      isMissed: true,
      actionLabel: 'Call back',
    };
  }

  if (isCaller) {
    const why =
      log.outcome === 'DECLINED'
        ? 'Not answered (declined)'
        : log.outcome === 'CANCELLED'
          ? 'Cancelled'
          : 'Nobody answered';
    return { title: `Outgoing ${media}`, detail: why, isMissed: false, actionLabel: 'Call again' };
  }
  return {
    title: `Missed ${media}`,
    detail: `${log.caller.name} called`,
    isMissed: true,
    actionLabel: 'Call back',
  };
}
