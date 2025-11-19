/**
 * API Client for attendance-related operations
 */

export interface AttendanceRecord {
  fsubcode: string;
  fsubname: string;
  fperiod: string;
  fnoclass: string;
  fpresent: "P" | "A";
  date: string;
}

export interface FetchAttendanceResponse {
  success: boolean;
  data?: AttendanceRecord[];
  lastSyncTime?: string;
  stats?: {
    totalRecords: number;
    dateRange: {
      start: string;
      end: string;
    };
    errors?: string[];
  };
  error?: string;
}

export interface IncrementalFetchOptions {
  incrementalSync: boolean;
  lastSyncTime: string;
}

export interface ValidateRegnoResponse {
  success: boolean;
  valid: boolean;
  error?: string;
}

/**
 * Fetch complete attendance data for a registration number
 */
export async function fetchAttendanceData(
  regno: string,
  options?: {
    startDate?: string;
    incrementalSync?: boolean;
    lastSyncTime?: string;
  }
): Promise<FetchAttendanceResponse> {
  try {
    const response = await fetch("/api/attendance/fetch", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        regno,
        startDate: options?.startDate,
        incrementalSync: options?.incrementalSync,
        lastSyncTime: options?.lastSyncTime,
      }),
    });

    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Failed to fetch attendance:", error);
    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : "Failed to fetch attendance data",
    };
  }
}

/**
 * Validate a registration number
 */
export async function validateRegno(
  regno: string
): Promise<ValidateRegnoResponse> {
  try {
    const response = await fetch("/api/attendance/validate", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ regno }),
    });

    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Failed to validate regno:", error);
    return {
      success: false,
      valid: false,
      error: error instanceof Error ? error.message : "Validation failed",
    };
  }
}

/**
 * Format registration number (uppercase, trim whitespace)
 */
export function formatRegno(regno: string): string {
  return regno.trim().toUpperCase();
}

/**
 * Check if registration number format is valid (basic client-side check)
 */
export function isRegnoFormatValid(regno: string): boolean {
  const pattern = /^[A-Z0-9]{6,15}$/i;
  return pattern.test(regno);
}
