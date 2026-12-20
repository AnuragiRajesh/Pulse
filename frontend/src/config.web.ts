const DEV_API_URL = 'http://localhost:5000/api';
const PROD_API_URL = 'https://pulse-backend.onrender.com/api';

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || (import.meta.env.DEV ? DEV_API_URL : PROD_API_URL);
export const PAGE_SIZE = 10;
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
