import { launchImageLibrary } from 'react-native-image-picker';
import { MAX_IMAGE_BYTES } from '../config';
import { PickedImage } from '../types';

export async function selectImage(): Promise<PickedImage | null> {
  const result = await launchImageLibrary({
    mediaType: 'photo',
    selectionLimit: 1,
    quality: 0.8,
    maxWidth: 1600,
    maxHeight: 1600,
  });

  if (result.didCancel) {
    return null;
  }
  if (result.errorCode) {
    throw new Error(result.errorMessage || 'Could not open the gallery');
  }

  const asset = result.assets?.[0];
  if (!asset?.uri) {
    return null;
  }
  if (asset.fileSize && asset.fileSize > MAX_IMAGE_BYTES) {
    throw new Error('Image must be 5 MB or smaller');
  }

  return {
    uri: asset.uri,
    type: asset.type || 'image/jpeg',
    fileName: asset.fileName || `pulse-${Date.now()}.jpg`,
  };
}
