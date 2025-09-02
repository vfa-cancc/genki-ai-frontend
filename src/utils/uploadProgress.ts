// File upload with progress tracking utility
export interface UploadProgressCallback {
  (progress: number): void;
}

export interface UploadWithProgressParams {
  file: File;
  url: string;
  onProgress?: UploadProgressCallback;
}

/**
 * Upload file to S3 presigned URL with real progress tracking
 * @param params Upload parameters
 * @returns Promise that resolves when upload completes
 */
export function uploadFileWithProgress({
  file,
  url,
  onProgress,
}: UploadWithProgressParams): Promise<Response> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();

    // Track upload progress
    xhr.upload.addEventListener('progress', (event) => {
      if (event.lengthComputable && onProgress) {
        const progress = Math.round((event.loaded / event.total) * 100);
        onProgress(progress);
      }
    });

    // Handle successful completion
    xhr.addEventListener('load', () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        // Create a Response-like object for compatibility
        const response = new Response(xhr.response, {
          status: xhr.status,
          statusText: xhr.statusText,
          headers: new Headers(),
        });
        resolve(response);
      } else {
        reject(new Error(`Upload failed with status: ${xhr.status}`));
      }
    });

    // Handle errors
    xhr.addEventListener('error', () => {
      reject(new Error('Upload failed due to network error'));
    });

    // Handle aborts
    xhr.addEventListener('abort', () => {
      reject(new Error('Upload was aborted'));
    });

    // Setup and send request
    xhr.open('PUT', url);
    const mimeType = file.type === 'video/mp4' ? 'audio/mp4' : file.type;
    xhr.setRequestHeader('Content-Type', mimeType);
    xhr.send(file);
  });
}
