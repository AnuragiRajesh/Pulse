import { MAX_IMAGE_BYTES } from '../config';
import { PickedImage } from '../types';

function chooseFile(): Promise<File | null> {
  return new Promise((resolve, reject) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/jpeg,image/png,image/webp,image/gif';
    input.addEventListener('change', () => resolve(input.files?.[0] || null));
    input.addEventListener('cancel', () => resolve(null));
    input.addEventListener('error', () => reject(new Error('Could not open the image picker')));
    input.click();
  });
}

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.addEventListener('load', () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Could not read the selected image'));
      }
    });
    reader.addEventListener('error', () => reject(new Error('Could not read the selected image')));
    reader.readAsDataURL(file);
  });
}

export async function selectImage(): Promise<PickedImage | null> {
  const file = await chooseFile();
  if (!file) {
    return null;
  }
  if (file.size > MAX_IMAGE_BYTES) {
    throw new Error('Image must be 5 MB or smaller');
  }
  if (!/^image\/(jpeg|jpg|png|webp|gif)$/.test(file.type)) {
    throw new Error('Choose a JPEG, PNG, WEBP or GIF image');
  }

  return {
    uri: await readAsDataUrl(file),
    type: file.type,
    fileName: file.name || `pulse-${Date.now()}.jpg`,
  };
}
