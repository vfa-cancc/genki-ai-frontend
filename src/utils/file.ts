import CryptoJS from 'crypto-js';

export function hashFile(file: File) {
  // Always return a Promise
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    // Wait till complete
    reader.onloadend = function () {
      if (typeof reader.result === 'string') {
        const hash = CryptoJS.SHA256(reader.result).toString();
        resolve(hash);
      } else {
        reject(new Error('FileReader result is null or not a string'));
      }
    };
    // Make sure to handle error states
    reader.onerror = function (e: any) {
      reject(e);
    };
    reader.readAsText(file);
  });
}

export function bytesToMB(bytes) {
  return (bytes / (1024 * 1024)).toFixed(2);
}

export enum SizeType {
  MB = 'MB',
  KB = 'KB',
  BYTE = 'BYTE',
}

export enum DialogType {
  ERROR = 'Errors',
  INFO = 'Info',
  SUCCESS = 'Successful',
  CONFIRM = 'Confirm',
}

export enum SocketCode {
  WS_START_ANSWER = 'WS_START_ANSWER',
  WS_GENERATING = 'WS_GENERATING',
  WS_END = 'WS_END',
  WS_ERROR_4001_NO_MASTER_DATA = 'ERR_4001_NO_MASTER_DATA',
}

export enum ERROR_CODE {
  ERR_NETWORK = 'ERR_NETWORK',
  ERR_401 = '401',
}

export const ROWS_PER_PAGE_OPTIONS = [10, 20, 50];

export const FILE_TYPE_QUASAR = [
  'text/txt',
  'application/pdf',
  'application/msword',
  'text/csv',
  'text/plain',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'image/jpeg',
  'image/png',
];

export function formatFileSize(bytes: number, decimals = 2) {
  if (!+bytes) return '0 Bytes';

  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB'];

  const i = Math.floor(Math.log(bytes) / Math.log(k));

  const sizeIndex = i < sizes.length ? i : sizes.length - 1;

  return `${parseFloat((bytes / Math.pow(k, sizeIndex)).toFixed(dm))} ${
    sizes[sizeIndex]
  }`;
}
