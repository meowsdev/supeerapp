import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AudioModule,
  RecordingPresets,
  setAudioModeAsync,
  useAudioRecorder,
} from 'expo-audio';
import type { PickedFile } from '@/lib/file-upload';
import { VOICE_MAX_SECONDS, VOICE_MIN_SECONDS } from '@/lib/voice-message';
import { toast } from '@/lib/toast';

/** A finished recording, ready to upload. */
export type RecordedVoice = {
  file: PickedFile;
  seconds: number;
};

/** What the phone records in; the backend takes m4a. */
const EXTENSION = 'm4a';
const MIME = 'audio/m4a';

/**
 * Records one voice message, the way WhatsApp does and the way master-web's
 * `useVoiceRecorder` does: start, a running count, then the bin throws it
 * away or send hands it over. It stops by itself at three minutes, and a
 * recording shorter than a second is treated as a slip of the finger.
 *
 * The microphone is released the moment recording stops, and again if the
 * screen is left while it is still running.
 */
export function useVoiceRecorder(onFinished: (voice: RecordedVoice) => void) {
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const [isRecording, setIsRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const startedAt = useRef(0);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  // Read in callbacks and timers that outlive the render that made them.
  const recorderRef = useRef(recorder);
  const finishedRef = useRef(onFinished);
  useEffect(() => {
    recorderRef.current = recorder;
    finishedRef.current = onFinished;
  });

  const clearTimer = useCallback(() => {
    if (timer.current) clearInterval(timer.current);
    timer.current = null;
  }, []);

  const stop = useCallback(
    async (keep: boolean) => {
      if (!isRecording) return;
      clearTimer();
      setIsRecording(false);
      setSeconds(0);

      const length = (Date.now() - startedAt.current) / 1000;
      try {
        await recorderRef.current.stop();
      } catch {
        // Already stopped: whatever was recorded is still on disk.
      }
      const uri = recorderRef.current.uri;
      if (!keep || !uri) return;

      if (length < VOICE_MIN_SECONDS) {
        toast.info('The voice message is too short, record it again.');
        return;
      }
      finishedRef.current({
        file: { uri, name: `voice.${EXTENSION}`, type: MIME },
        seconds: Math.min(length, VOICE_MAX_SECONDS),
      });
    },
    [clearTimer, isRecording]
  );

  const start = useCallback(async () => {
    if (isRecording) return;

    const allowed = await AudioModule.requestRecordingPermissionsAsync();
    if (!allowed.granted) {
      toast.error('Allow the microphone, then try again.');
      return;
    }

    try {
      await setAudioModeAsync({ playsInSilentMode: true, allowsRecording: true });
      await recorderRef.current.prepareToRecordAsync();
      recorderRef.current.record();
    } catch {
      toast.error('The microphone could not be started.');
      return;
    }

    startedAt.current = Date.now();
    setSeconds(0);
    setIsRecording(true);
    timer.current = setInterval(() => {
      const elapsed = (Date.now() - startedAt.current) / 1000;
      setSeconds(elapsed);
      // Three minutes is the end: it sends what there is, as on the web.
      if (elapsed >= VOICE_MAX_SECONDS) void stop(true);
    }, 250);
  }, [isRecording, stop]);

  // Leaving the screen mid-recording throws it away and frees the microphone.
  useEffect(
    () => () => {
      if (timer.current) clearInterval(timer.current);
      void recorderRef.current.stop().catch(() => undefined);
    },
    []
  );

  return {
    isRecording,
    seconds,
    start,
    cancel: () => void stop(false),
    finish: () => void stop(true),
  };
}
