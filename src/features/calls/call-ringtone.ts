import { useEffect } from 'react';
import { Vibration } from 'react-native';
import { type AudioPlayer, createAudioPlayer, setAudioModeAsync } from 'expo-audio';

/**
 * The phone rings (owner, 2026-12-30). A ringing call plays the ring tone and
 * buzzes; a call going out plays the ringback, so the caller hears that it is
 * ringing at the other end. Both stop the moment the call is answered, declined
 * or ends.
 *
 * The two files are the app's own (`assets/sounds/`): the 440/480 Hz pair every
 * phone network uses, 2s on 4s off for the ring, 1.2s on 2.4s off for the
 * ringback, each a seamless loop.
 */
export type RingTone = 'incoming' | 'outgoing';

const SOURCE = {
  incoming: require('@/assets/sounds/incoming-call.mp3'),
  outgoing: require('@/assets/sounds/outgoing-call.mp3'),
} as const;

/** Buzz while the phone rings, in the pattern people know. The caller's side never buzzes. */
const BUZZ_PATTERN = [0, 600, 1000];

const players: Partial<Record<RingTone, AudioPlayer>> = {};
let ringing: RingTone | null = null;
let audioModeSet = false;

/**
 * A ring is heard even with the phone on silent on Android. It asks for **no**
 * audio focus (`mixWithOthers`): the call itself (WebRTC) already holds the
 * focus, and a ring that fights its own call is a ring nobody hears.
 */
async function readyAudioMode() {
  if (audioModeSet) return;
  audioModeSet = true;
  await setAudioModeAsync({ playsInSilentMode: true, interruptionMode: 'mixWithOthers' }).catch(
    () => {
      audioModeSet = false;
    }
  );
}

function player(tone: RingTone) {
  const existing = players[tone];
  if (existing) return existing;
  const made = createAudioPlayer(SOURCE[tone]);
  made.loop = true;
  players[tone] = made;
  return made;
}

export function startRing(tone: RingTone) {
  if (ringing === tone) return;
  stopRing();
  ringing = tone;
  void readyAudioMode().then(() => {
    // Answered (or hung up) while the audio mode was being set: do not start a ring nobody waits for.
    if (ringing !== tone) return;
    player(tone).play();
  });
  if (tone === 'incoming') Vibration.vibrate(BUZZ_PATTERN, true);
}

export function stopRing() {
  if (!ringing) return;
  const sound = players[ringing];
  ringing = null;
  sound?.pause();
  // Back to the start, so the next ring begins on the tone and not mid-silence.
  sound?.seekTo(0);
  Vibration.cancel();
}

/**
 * What the call card hears: the tone to play, or null for silence. One hook,
 * mounted with the card, so a ring can never outlive the screen that rang.
 */
export function useRingTone(tone: RingTone | null) {
  useEffect(() => {
    if (!tone) {
      stopRing();
      return;
    }
    startRing(tone);
    return stopRing;
  }, [tone]);
}
