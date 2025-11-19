"use client";

import { useState, useEffect, useCallback } from "react";
import {
  fetchAttendanceData,
  validateRegno,
  formatRegno,
  type AttendanceRecord,
  type FetchAttendanceResponse,
} from "@/lib/attendanceApi";
import {
  saveAttendanceData,
  getAttendanceData,
  getCurrentRegno,
  clearAttendanceData,
  type StoredAttendanceData,
} from "@/lib/attendanceStorage";

interface UseAttendanceDataReturn {
  // Data state
  data: AttendanceRecord[] | null;
  regno: string | null;
  lastSyncTime: string | null;

  // Loading states
  isLoading: boolean;
  isFetching: boolean;
  isValidating: boolean;

  // Error states
  error: string | null;

  // Actions
  fetchData: (
    regno: string,
    options?: { startDate?: string }
  ) => Promise<boolean>;
  refreshData: () => Promise<boolean>;
  incrementalFetch: () => Promise<boolean>;
  validateAndFetch: (regno: string) => Promise<boolean>;
  clearData: () => void;

  // Helpers
  hasData: boolean;
  isFirstTime: boolean;
}

export function useAttendanceData(): UseAttendanceDataReturn {
  const [data, setData] = useState<AttendanceRecord[] | null>(null);
  const [regno, setRegno] = useState<string | null>(null);
  const [lastSyncTime, setLastSyncTime] = useState<string | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [isFetching, setIsFetching] = useState(false);
  const [isValidating, setIsValidating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load data from localStorage on mount
  useEffect(() => {
    const loadStoredData = () => {
      try {
        const currentRegno = getCurrentRegno();
        if (currentRegno) {
          const stored = getAttendanceData(currentRegno);
          if (stored) {
            setData(stored.data);
            setRegno(stored.regno);
            setLastSyncTime(stored.lastSyncTime);
          }
        }
      } catch (err) {
        console.error("Failed to load stored data:", err);
      } finally {
        setIsLoading(false);
      }
    };

    loadStoredData();
  }, []);

  // Fetch attendance data (full sync)
  const fetchData = useCallback(
    async (
      regnoInput: string,
      options?: { startDate?: string }
    ): Promise<boolean> => {
      setIsFetching(true);
      setError(null);

      try {
        const formattedRegno = formatRegno(regnoInput);

        const response: FetchAttendanceResponse = await fetchAttendanceData(
          formattedRegno,
          options
        );

        if (response.success && response.data) {
          // Save to localStorage
          saveAttendanceData(
            formattedRegno,
            response.data,
            response.lastSyncTime || new Date().toISOString()
          );

          // Update state
          setData(response.data);
          setRegno(formattedRegno);
          setLastSyncTime(response.lastSyncTime || new Date().toISOString());

          return true;
        } else {
          setError(response.error || "Failed to fetch attendance data");
          return false;
        }
      } catch (err) {
        const errorMsg =
          err instanceof Error ? err.message : "An unexpected error occurred";
        setError(errorMsg);
        return false;
      } finally {
        setIsFetching(false);
      }
    },
    []
  );

  // Incremental fetch (merge with existing data)
  const incrementalFetch = useCallback(async (): Promise<boolean> => {
    if (!regno || !lastSyncTime) {
      setError("No existing data to update");
      return false;
    }

    setIsFetching(true);
    setError(null);

    try {
      const response: FetchAttendanceResponse = await fetchAttendanceData(
        regno,
        { incrementalSync: true, lastSyncTime }
      );

      if (response.success && response.data) {
        // Merge new data with existing data
        const existingData = data || [];
        const newRecords = response.data;

        // Create a map for deduplication (by date + subject code + period)
        const recordMap = new Map<string, (typeof response.data)[0]>();

        // Add existing records first
        existingData.forEach((record) => {
          const key = `${record.date}_${record.fsubcode}_${record.fperiod}`;
          recordMap.set(key, record);
        });

        // Add/update with new records
        newRecords.forEach((record) => {
          const key = `${record.date}_${record.fsubcode}_${record.fperiod}`;
          recordMap.set(key, record);
        });

        // Convert back to array
        const mergedData = Array.from(recordMap.values());

        // Save to localStorage
        saveAttendanceData(
          regno,
          mergedData,
          response.lastSyncTime || new Date().toISOString()
        );

        // Update state
        setData(mergedData);
        setLastSyncTime(response.lastSyncTime || new Date().toISOString());

        return true;
      } else {
        setError(response.error || "Failed to fetch new data");
        return false;
      }
    } catch (err) {
      const errorMsg =
        err instanceof Error ? err.message : "An unexpected error occurred";
      setError(errorMsg);
      return false;
    } finally {
      setIsFetching(false);
    }
  }, [regno, lastSyncTime, data]);

  // Validate and fetch
  const validateAndFetch = useCallback(
    async (regnoInput: string): Promise<boolean> => {
      setIsValidating(true);
      setError(null);

      try {
        const formattedRegno = formatRegno(regnoInput);

        // First validate
        const validation = await validateRegno(formattedRegno);

        if (!validation.success || !validation.valid) {
          setError(validation.error || "Invalid registration number");
          setIsValidating(false);
          return false;
        }

        // Then fetch
        setIsValidating(false);
        return await fetchData(formattedRegno);
      } catch (err) {
        const errorMsg =
          err instanceof Error ? err.message : "Validation failed";
        setError(errorMsg);
        setIsValidating(false);
        return false;
      }
    },
    [fetchData]
  );

  // Refresh current user's data
  const refreshData = useCallback(async (): Promise<boolean> => {
    if (!regno) {
      setError("No user data to refresh");
      return false;
    }

    return await fetchData(regno);
  }, [regno, fetchData]);

  // Clear all data
  const clearData = useCallback(() => {
    clearAttendanceData();
    setData(null);
    setRegno(null);
    setLastSyncTime(null);
    setError(null);
  }, []);

  return {
    // Data
    data,
    regno,
    lastSyncTime,

    // Loading states
    isLoading,
    isFetching,
    isValidating,

    // Error
    error,

    // Actions
    fetchData,
    refreshData,
    incrementalFetch,
    validateAndFetch,
    clearData,

    // Helpers
    hasData: data !== null && data.length > 0,
    isFirstTime: !regno,
  };
}
