import { PermissionsAndroid, Platform } from 'react-native';
import { mediaDevices, type MediaStream } from 'react-native-webrtc';
import { api } from '@/lib/api';

/** STUN alone connects most calls; the backend's list (TURN included) replaces it when it answers. */
const FALLBACK_ICE = [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302'] }];
const ICE_CACHE_MS = 60 * 60 * 1000;

export type IceServer = { urls: string | string[]; username?: string; credential?: string };

let cached: { list: IceServer[]; at: number } | null = null;

/** The TURN/STUN list the backend hands out, kept for an hour. A failure is not fatal: STUN alone is tried. */
export async function iceServers(): Promise<IceServer[]> {
  if (cached && Date.now() - cached.at < ICE_CACHE_MS) return cached.list;
  try {
    const { data } = await api.get<{ iceServers: IceServer[] }>('/calls/ice-servers');
    cached = { list: data.iceServers?.length ? data.iceServers : FALLBACK_ICE, at: Date.now() };
  } catch {
    return FALLBACK_ICE;
  }
  return cached.list;
}

/** Android asks at the moment of use; iOS asks through the plugin's usage strings. */
async function allowed(withVideo: boolean): Promise<boolean> {
  if (Platform.OS !== 'android') return true;
  const wanted = [
    PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
    ...(withVideo ? [PermissionsAndroid.PERMISSIONS.CAMERA] : []),
  ];
  const answer = await PermissionsAndroid.requestMultiple(wanted);
  return answer[PermissionsAndroid.PERMISSIONS.RECORD_AUDIO] === 'granted';
}

export type OpenedMedia = {
  stream: MediaStream;
  /** A video call whose camera would not start: it goes on as audio, as on the web. */
  noCamera: boolean;
};

/**
 * The microphone, and the camera for a video call. A camera that cannot start
 * still leaves a working audio call; a microphone that cannot throws a line
 * the person can act on.
 */
export async function openMedia(withVideo: boolean): Promise<OpenedMedia> {
  if (!(await allowed(withVideo))) throw new Error('Allow the microphone to make calls');

  if (withVideo) {
    try {
      const stream = await mediaDevices.getUserMedia({
        audio: true,
        video: { width: 640, height: 360, frameRate: 24, facingMode: 'user' },
      });
      return { stream: stream as MediaStream, noCamera: false };
    } catch {
      // Fall through to audio only.
    }
  }

  try {
    const stream = await mediaDevices.getUserMedia({ audio: true });
    return { stream: stream as MediaStream, noCamera: withVideo };
  } catch {
    throw new Error('The microphone could not be opened');
  }
}
