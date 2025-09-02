import moment from 'moment';

/**
 * Composable for message formatting utilities
 * Handles time formatting and response content formatting
 */
export function useMessageFormatting() {
  const formatTime = (dateString: string): string => {
    return moment(dateString).format('HH:mm');
  };

  const formatResponse = (response: string): string => {
    // Convert markdown-like formatting to HTML
    let formatted = response
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') // Bold
      .replace(/\n/g, '<br>'); // Line breaks

    // Create links for URLs
    const urlRegex = /(https?:\/\/[^\s]+)/g;
    formatted = formatted.replace(
      urlRegex,
      '<a href="$1" target="_blank">$1</a>'
    );

    return formatted;
  };

  return {
    formatTime,
    formatResponse,
  };
}
