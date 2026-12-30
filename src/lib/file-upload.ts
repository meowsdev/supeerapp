import * as DocumentPicker from 'expo-document-picker';
import { api } from './api';
import type { RecordedVoice } from '@/hooks/useVoiceRecorder';
import { voiceFileUrl } from './voice-message';

/** A file on its way to the backend. React Native sends it by its local uri, not its bytes. */
export type PickedFile = {
  uri: string;
  name: string;
  type: string;
};

/**
 * Send a picked file to one of the backend's `/uploads/*` routes and give back
 * the saved path. `field` is the form field that route reads: `image` for a
 * picture, `file` for a PDF, `audio` for a voice message.
 */
export async function uploadFile(endpoint: string, field: string, file: PickedFile): Promise<string> {
  const body = new FormData();
  body.append(field, file as unknown as Blob);

  const { data } = await api.post<{ url: string }>(endpoint, body, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data.url;
}

/**
 * A recorded voice message, uploaded on its own. What comes back is the saved
 * path with the length the recorder counted written after it, which is the
 * only shape the backend accepts for an AUDIO message (`lib/voice-message.ts`).
 */
export async function uploadVoice(voice: RecordedVoice): Promise<string> {
  const path = await uploadFile('/uploads/voice-message', 'audio', voice.file);
  return voiceFileUrl(path, voice.seconds);
}

/** The one kind of document the backend's chat accepts (`/uploads/chat-document`, up to 10 MB). */
const PDF_TYPE = 'application/pdf';

/** Ask for one PDF. `null` means they backed out; the picker needs no permission of its own. */
export async function pickPdf(): Promise<PickedFile | null> {
  const picked = await DocumentPicker.getDocumentAsync({ type: PDF_TYPE, copyToCacheDirectory: true });
  const asset = picked.assets?.[0];
  if (picked.canceled || !asset) return null;

  const name = asset.name?.toLowerCase().endsWith('.pdf') ? asset.name : `${asset.name || 'document'}.pdf`;
  return { uri: asset.uri, name, type: asset.mimeType ?? PDF_TYPE };
}
