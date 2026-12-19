import { Platform } from 'react-native';

/**
 * API base URL.
 * - Debug builds talk to the local backend. Android emulator reaches the host at 10.0.2.2.
 * - Release builds (the APK) talk to the Render backend. Replace this URL after deploying.
 */
const DEV_API_URL = Platform.OS === 'android' ? 'http://10.0.2.2:5000/api' : 'http://localhost:5000/api';
const PROD_API_URL = 'https://pulse-backend.onrender.com/api';

export const API_BASE_URL = __DEV__ ? DEV_API_URL : PROD_API_URL;
export const PAGE_SIZE = 10;
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
