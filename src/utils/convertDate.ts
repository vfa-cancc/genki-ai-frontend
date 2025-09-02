/**
 * Utility functions for date and timestamp conversion using moment.js
 */
import moment from 'moment';

/**
 * Convert various timestamp formats to milliseconds using moment.js
 * @param timestamp - Can be ISO string, numeric string, or number
 * @returns timestamp in milliseconds
 */
export function convertToMilliseconds(timestamp: string | number): number {
  let momentObj: moment.Moment;

  if (typeof timestamp === 'string') {
    // Check if it's an ISO date string (contains T and Z)
    if (timestamp.includes('T') && timestamp.includes('Z')) {
      // ISO date string: "2025-07-25T09:42:03.361Z"
      momentObj = moment(timestamp);
    } else {
      // Numeric string timestamp
      const timestampNum = parseInt(timestamp);
      // If timestamp is in seconds (Unix timestamp), convert to milliseconds
      if (timestampNum.toString().length === 10) {
        momentObj = moment.unix(timestampNum);
      } else {
        momentObj = moment(timestampNum);
      }
    }
  } else {
    // Already a number
    if (timestamp.toString().length === 10) {
      // Unix timestamp in seconds
      momentObj = moment.unix(timestamp);
    } else {
      // Timestamp in milliseconds
      momentObj = moment(timestamp);
    }
  }

  return momentObj.valueOf(); // Returns milliseconds
}

/**
 * Calculate time elapsed in minutes between two timestamps using moment.js
 * @param startTime - Start timestamp in milliseconds
 * @param endTime - End timestamp in milliseconds (default: current time)
 * @returns elapsed time in minutes
 */
export function calculateElapsedMinutes(
  startTime: number,
  endTime: number = moment().valueOf()
): number {
  const start = moment(startTime);
  const end = moment(endTime);
  return end.diff(start, 'minutes');
}

/**
 * Calculate remaining minutes from a total duration
 * @param elapsedMinutes - Minutes that have elapsed
 * @param totalMinutes - Total duration in minutes (default: 60)
 * @returns remaining minutes (clamped between 0 and totalMinutes)
 */
export function calculateRemainingMinutes(
  elapsedMinutes: number,
  totalMinutes = 60
): number {
  return Math.min(totalMinutes, Math.max(0, totalMinutes - elapsedMinutes));
}

/**
 * Get countdown text for auto-delete timer using moment.js
 * @param audioCreatedAt - Audio creation timestamp (string or number)
 * @param currentTime - Current timestamp in milliseconds (default: Date.now())
 * @param totalMinutes - Total duration in minutes (default: 60)
 * @returns countdown text in Japanese
 */
export function getCountdownText(
  audioCreatedAt: string | number | null,
  currentTime = Date.now(),
  totalMinutes = 60
): {
  remainingMinutes: number;
  text: string;
  isExpired: boolean;
} {
  if (!audioCreatedAt) {
    return {
      remainingMinutes: 0,
      text: 'テキストは転写後60分で自動的に削除されます。',
      isExpired: false,
    };
  }

  // Convert timestamp to milliseconds using moment.js
  const audioCreatedTime = convertToMilliseconds(audioCreatedAt);

  // Calculate elapsed and remaining time using moment.js
  const elapsedMinutes = calculateElapsedMinutes(audioCreatedTime, currentTime);
  const remainingMinutes = calculateRemainingMinutes(
    elapsedMinutes,
    totalMinutes
  );

  // Generate text based on remaining time
  if (remainingMinutes <= 0) {
    return {
      remainingMinutes: 0,
      text: 'テキストは削除されました。',
      isExpired: true,
    };
  }

  return {
    remainingMinutes,
    text: `テキストは転写後${remainingMinutes}分で自動的に削除されます。`,
    isExpired: false,
  };
}
