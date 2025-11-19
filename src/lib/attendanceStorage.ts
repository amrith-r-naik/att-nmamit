/**
 * LocalStorage service for attendance data persistence
 */

import type { AttendanceRecord } from "./attendanceApi";

const STORAGE_KEYS = {
  CURRENT_USER: "attendance_current_user",
  USER_DATA_PREFIX: "attendance_data_",
} as const;

export interface StoredAttendanceData {
  regno: string;
  data: AttendanceRecord[];
  lastSyncTime: string;
  totalRecords: number;
}

/**
 * Save attendance data to localStorage
 */
export function saveAttendanceData(
  regno: string,
  data: AttendanceRecord[],
  lastSyncTime: string
): void {
  try {
    const storageData: StoredAttendanceData = {
      regno,
      data,
      lastSyncTime,
      totalRecords: data.length,
    };

    const key = `${STORAGE_KEYS.USER_DATA_PREFIX}${regno}`;
    localStorage.setItem(key, JSON.stringify(storageData));
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, regno);

    console.log(`Saved ${data.length} records for ${regno} to localStorage`);
  } catch (error) {
    console.error("Failed to save to localStorage:", error);
    throw new Error("Failed to save attendance data locally");
  }
}

/**
 * Get attendance data from localStorage
 */
export function getAttendanceData(regno?: string): StoredAttendanceData | null {
  try {
    const targetRegno = regno || getCurrentRegno();
    if (!targetRegno) return null;

    const key = `${STORAGE_KEYS.USER_DATA_PREFIX}${targetRegno}`;
    const stored = localStorage.getItem(key);

    if (!stored) return null;

    const data: StoredAttendanceData = JSON.parse(stored);
    return data;
  } catch (error) {
    console.error("Failed to read from localStorage:", error);
    return null;
  }
}

/**
 * Get last sync timestamp
 */
export function getLastSyncTime(regno?: string): string | null {
  const data = getAttendanceData(regno);
  return data?.lastSyncTime || null;
}

/**
 * Get current user's registration number
 */
export function getCurrentRegno(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
  } catch (error) {
    console.error("Failed to get current user:", error);
    return null;
  }
}

/**
 * Set current user's registration number
 */
export function setCurrentRegno(regno: string): void {
  try {
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, regno);
  } catch (error) {
    console.error("Failed to set current user:", error);
    throw new Error("Failed to save user preference");
  }
}

/**
 * Clear attendance data for a specific user
 */
export function clearAttendanceData(regno?: string): void {
  try {
    const targetRegno = regno || getCurrentRegno();
    if (!targetRegno) return;

    const key = `${STORAGE_KEYS.USER_DATA_PREFIX}${targetRegno}`;
    localStorage.removeItem(key);

    // If clearing current user, also remove current user reference
    if (targetRegno === getCurrentRegno()) {
      localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    }

    console.log(`Cleared data for ${targetRegno}`);
  } catch (error) {
    console.error("Failed to clear localStorage:", error);
  }
}

/**
 * Clear all attendance data
 */
export function clearAllData(): void {
  try {
    const keys = Object.keys(localStorage);
    keys.forEach((key) => {
      if (
        key.startsWith(STORAGE_KEYS.USER_DATA_PREFIX) ||
        key === STORAGE_KEYS.CURRENT_USER
      ) {
        localStorage.removeItem(key);
      }
    });
    console.log("Cleared all attendance data");
  } catch (error) {
    console.error("Failed to clear all data:", error);
  }
}

/**
 * Check if user has stored data
 */
export function hasStoredData(regno?: string): boolean {
  return getAttendanceData(regno) !== null;
}

/**
 * Get all stored registration numbers
 */
export function getAllStoredRegnos(): string[] {
  try {
    const keys = Object.keys(localStorage);
    return keys
      .filter((key) => key.startsWith(STORAGE_KEYS.USER_DATA_PREFIX))
      .map((key) => key.replace(STORAGE_KEYS.USER_DATA_PREFIX, ""));
  } catch (error) {
    console.error("Failed to get stored regnos:", error);
    return [];
  }
}
