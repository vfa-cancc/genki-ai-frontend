// File validation utilities
export interface FileValidationResult {
  isValid: boolean;
  error?: string;
}

export interface UploadFile {
  name: string;
  type: string;
  size: number;
  file: File;
  selected: boolean;
}

// Allowed file extensions
export const ALLOWED_EXTENSIONS = [
  '.mp3',
  '.m4a',
  '.wav',
  '.aac',
  '.ogg',
  '.flac',
  '.wma',
  '.mp4',
  '.mp4a',
];

// Max file size (50MB)
export const MAX_FILE_SIZE = 50 * 1024 * 1024;

/**
 * Validate file size
 */
export const validateFileSize = (file: File): FileValidationResult => {
  if (file.size > MAX_FILE_SIZE) {
    return {
      isValid: false,
      error: 'home.upload.fileSizeError',
    };
  }
  return { isValid: true };
};

/**
 * Validate file extension
 */
export const validateFileExtension = (file: File): FileValidationResult => {
  const fileName = file.name.toLowerCase();
  const hasValidExtension = ALLOWED_EXTENSIONS.some((ext) =>
    fileName.endsWith(ext)
  );

  if (!hasValidExtension) {
    return {
      isValid: false,
      error: 'home.upload.fileTypeError',
    };
  }
  return { isValid: true };
};

/**
 * Comprehensive file validation
 */
export const validateFile = (file: File): FileValidationResult => {
  // Check file size
  const sizeValidation = validateFileSize(file);
  if (!sizeValidation.isValid) {
    return sizeValidation;
  }

  // Check file extension
  const extensionValidation = validateFileExtension(file);
  if (!extensionValidation.isValid) {
    return extensionValidation;
  }

  return { isValid: true };
};

/**
 * Convert File to UploadFile format
 */
export const createUploadFile = (file: File): UploadFile => {
  return {
    name: file.name,
    type: file.type,
    size: file.size,
    file: file,
    selected: false,
  };
};
