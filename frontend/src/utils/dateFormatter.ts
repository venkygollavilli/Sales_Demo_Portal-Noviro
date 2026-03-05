/**
 * Utility function to format UTC date string to IST (Indian Standard Time)
 * The backend stores all timestamps in UTC, so we need to explicitly parse them as UTC
 * and convert to IST (UTC+5:30)
 */
export const formatToIST = (dateString: string | null): string => {
  if (!dateString) return "";
  
  // Parse the date string - if it doesn't have 'Z' or timezone, treat as UTC
  let date: Date;
  if (dateString.endsWith('Z')) {
    // Already has UTC indicator
    date = new Date(dateString);
  } else if (dateString.includes('+') || dateString.includes('-') && dateString.match(/[+-]\d{2}:\d{2}$/)) {
    // Has timezone offset
    date = new Date(dateString);
  } else {
    // No timezone info - assume UTC and append 'Z'
    date = new Date(dateString + (dateString.includes('T') ? 'Z' : ''));
  }
  
  // Convert to IST (Asia/Kolkata is UTC+5:30)
  return date.toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false
  }) + " IST";
};
