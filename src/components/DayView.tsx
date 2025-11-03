"use client";

import { useState } from "react";
import { format, parseISO } from "date-fns";
import type {
  ProcessedAttendanceData,
  GroupedSubject,
  AttendanceRecord,
} from "@/types/attendance";

interface DayViewProps {
  data: ProcessedAttendanceData;
}

export default function DayView({ data }: DayViewProps) {
  const { dateMap } = data;

  const availableDates = Array.from(dateMap.keys()).sort().reverse();
  const [selectedDate, setSelectedDate] = useState<string>(
    availableDates[0] || ""
  );

  const dayRecords = selectedDate ? dateMap.get(selectedDate) || [] : [];

  const groupedBySubject = dayRecords.reduce<Record<string, GroupedSubject>>(
    (acc, record) => {
      const key = record.fsubcode;
      if (!acc[key]) {
        acc[key] = {
          code: record.fsubcode,
          name: record.fsubname,
          records: [],
        };
      }
      acc[key].records.push(record);
      return acc;
    },
    {}
  );

  const subjects = Object.values(groupedBySubject);

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">Daily Attendance View</h2>

      <div className="space-y-2">
        <label className="text-sm font-medium">Select Date</label>
        <select
          value={selectedDate}
          onChange={(e) => setSelectedDate(e.target.value)}
          className="w-full px-4 py-2 border border-border rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring"
        >
          {availableDates.map((date) => (
            <option key={date} value={date}>
              {format(parseISO(date), "EEEE, MMMM d, yyyy")}
            </option>
          ))}
        </select>
      </div>

      {dayRecords.length === 0 ? (
        <div className="bg-muted/50 rounded-lg p-8 text-center">
          <p className="text-muted-foreground">
            No attendance records for this date
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="bg-card border border-border rounded-lg p-6">
            <h3 className="text-xl font-semibold mb-2">
              {format(parseISO(selectedDate), "EEEE, MMMM d, yyyy")}
            </h3>
            <p className="text-muted-foreground">
              {subjects.length} subject{subjects.length !== 1 ? "s" : ""} •{" "}
              {dayRecords.length} total period
              {dayRecords.length !== 1 ? "s" : ""}
            </p>
          </div>

          <div className="space-y-4">
            {subjects.map((subject) => (
              <div
                key={subject.code}
                className="bg-card border border-border rounded-lg p-6 shadow-sm"
              >
                <div className="mb-4">
                  <h3 className="text-lg font-semibold">{subject.name}</h3>
                  <p className="text-sm text-muted-foreground">
                    {subject.code}
                  </p>
                </div>

                <div className="space-y-3">
                  {subject.records.map(
                    (record: AttendanceRecord, idx: number) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between p-3 bg-muted/30 rounded-md"
                      >
                        <div className="flex-1">
                          <div className="flex items-center gap-4">
                            <div className="font-medium">
                              Period {record.fperiod}
                            </div>
                            <div className="text-sm text-muted-foreground">
                              {record.fnoclass}{" "}
                              {record.fnoclass === "1" ? "class" : "classes"}
                            </div>
                          </div>
                        </div>
                        <div
                          className={`px-3 py-1 rounded-md font-medium text-sm ${
                            record.fpresent === "P"
                              ? "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300"
                              : "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300"
                          }`}
                        >
                          {record.fpresent === "P" ? "Present" : "Absent"}
                        </div>
                      </div>
                    )
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
