export interface SummaryFile {
  audioId: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
  key: string;
  status: number;
}

// Interface for getSignedUrl parameters
export interface GetSignedUrlParams {
  fileName: string;
}

// Interface for uploadFile parameters
export interface UploadFileParams {
  file: globalThis.File; // Use globalThis.File to avoid naming conflict
  url: string;
  onProgress?: (progress: number) => void; // Optional progress callback
}

// Interface for uploadAudio parameters (matching UploadAudioParams)
export interface UploadAudioParams {
  fileName: string;
  fileSize: number;
  mimeType: string;
  key: string;
  hashFile: string;
  fileDuration: number; // Duration in seconds
}
