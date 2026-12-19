const { v2: cloudinary } = require('cloudinary');
const env = require('./env');

const isConfigured = Boolean(
  env.cloudinary.cloudName && env.cloudinary.apiKey && env.cloudinary.apiSecret,
);

if (isConfigured) {
  cloudinary.config({
    cloud_name: env.cloudinary.cloudName,
    api_key: env.cloudinary.apiKey,
    api_secret: env.cloudinary.apiSecret,
    secure: true,
  });
}

/**
 * Upload an image buffer to Cloudinary and return its secure URL.
 * Falls back to a compressed base64 data URL when Cloudinary is not configured.
 */
async function uploadImage(buffer, mimetype) {
  const base64 = buffer.toString('base64');
  const dataUri = `data:${mimetype};base64,${base64}`;

  if (!isConfigured) {
    return dataUri;
  }

  const result = await cloudinary.uploader.upload(dataUri, {
    folder: 'pulse/posts',
    resource_type: 'image',
    transformation: [{ width: 1280, crop: 'limit' }, { quality: 'auto:good' }],
  });
  return result.secure_url;
}

module.exports = { uploadImage, isConfigured };
