import { mediaUrl } from './media-url';

/*
 * Voice messages, read and written exactly as master-web's `lib/voice-message.ts` does it: the recording is
 * uploaded on its own (`POST /uploads/voice-message`), and the AUDIO message then carries the saved path with
 * its length after it ("?d=12"). The length travels with the link because a player cannot always read a
 * recording's own duration, and the backend accepts no other shape for an AUDIO message.
 */

/** Longest voice message, in seconds: recording stops by itself here. */
export const VOICE_MAX_SECONDS = 180;

/** Under a second is a slip of the finger, as in WhatsApp. */
export const VOICE_MIN_SECONDS = 1;

/** The path, with the length the recorder counted. */
export const voiceFileUrl = (path: string, seconds: number) =>
  `${path}?d=${Math.max(1, Math.round(seconds))}`;

/** Where to play it from, and how long it is (0 when the link does not say). */
export function readVoiceUrl(fileUrl: string): { src: string; seconds: number } {
  const [path, query = ''] = fileUrl.split('?');
  const seconds = Number(new URLSearchParams(query).get('d')) || 0;
  return { src: mediaUrl(path) ?? path, seconds };
}

/** 0:07, 1:25 */
export const formatVoiceTime = (seconds: number) => {
  const whole = Math.max(0, Math.floor(seconds));
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
};
