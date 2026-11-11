// Multer limits for every upload endpoint (the files are read into memory before they are validated and written, so the size must be capped here)
export const MAX_IMAGE_BYTES = 15 * 1024 * 1024;
export const ONE_FILE = { fileSize: MAX_IMAGE_BYTES, files: 4 };
export const MANY_FILES = { fileSize: MAX_IMAGE_BYTES, files: 300 }; // product form: photos of every colour / memory variant
