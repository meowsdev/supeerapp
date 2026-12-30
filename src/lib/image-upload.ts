import * as ImagePicker from 'expo-image-picker';
import { type PickedFile, uploadFile } from './file-upload';
import { toast } from './toast';

/** A picture on its way to the backend: a file like any other (`file-upload.ts` sends it). */
export type PickedImage = PickedFile;

/** Not a failed request: the person said no to the photo library. */
export class PhotoPermissionDenied extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'PhotoPermissionDenied';
  }
}

/** The backend takes JPG, PNG and WEBP only; anything else is sent as a JPEG. */
const ALLOWED = ['jpg', 'jpeg', 'png', 'webp'];

function fileFrom(asset: ImagePicker.ImagePickerAsset, basename: string): PickedImage {
  const guess = (asset.fileName ?? asset.uri).split('.').pop()?.toLowerCase() ?? '';
  const extension = ALLOWED.includes(guess) ? guess : 'jpg';

  return {
    uri: asset.uri,
    name: `${basename}.${extension}`,
    type: asset.mimeType ?? `image/${extension === 'jpg' ? 'jpeg' : extension}`,
  };
}

/**
 * Ask for one picture from the library. `null` means they backed out; a
 * refused library throws `PhotoPermissionDenied`, so the screen can say why
 * instead of showing a request error.
 */
export async function pickImage({
  basename,
  deniedMessage,
  square = false,
}: {
  /** What the uploaded file is called, without its extension. */
  basename: string;
  deniedMessage: string;
  /** A picture shown in a circle is cropped square; a screenshot never is. */
  square?: boolean;
}): Promise<PickedImage | null> {
  const allowed = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!allowed.granted) throw new PhotoPermissionDenied(deniedMessage);

  const picked = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsEditing: square,
    ...(square ? { aspect: [1, 1] as [number, number] } : {}),
    quality: 0.8,
  });
  if (picked.canceled || !picked.assets[0]) return null;

  return fileFrom(picked.assets[0], basename);
}

/**
 * The photo button of every chat: one picker, one message when the library is
 * refused. It never throws, so the box can simply show the thumbnail or
 * nothing at all.
 */
export async function pickChatPhoto(): Promise<PickedImage | null> {
  try {
    return await pickImage({ basename: 'chat', deniedMessage: 'Allow photos to send a picture' });
  } catch (error) {
    toast.error(error instanceof PhotoPermissionDenied ? error.message : 'The photo could not be opened');
    return null;
  }
}

/** Send it to one of the backend's `/uploads/*` routes (field `image`) and give back the saved path. */
export const uploadImage = (endpoint: string, picture: PickedImage) =>
  uploadFile(endpoint, 'image', picture);
