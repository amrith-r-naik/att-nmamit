"use client";

import { useState } from "react";
import {
  format,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  getDay,
} from "date-fns";
import type { ProcessedAttendanceData, Subject } from "@/types/attendance";

interface SubjectCalendarProps {
  data: ProcessedAttendanceData;
}

interface DateStatus {
  status: "no-class" | "absent" | "present";
  classes: number;
}

export default function SubjectCalendar({ data }: SubjectCalendarProps) {
  const { subjects } = data;
  const [selectedSubject, setSelectedSubject] = useState<Subject>(subjects[0]);
  const [currentDate, setCurrentDate] = useState<Date>(new Date(2025, 7));

  const goToPreviousMonth = () => {
    setCurrentDate(
      new Date(currentDate.getFullYear(), currentDate.getMonth() - 1)
    );
  };

  const goToNextMonth = () => {
    setCurrentDate(
      new Date(currentDate.getFullYear(), currentDate.getMonth() + 1)
    );
  };

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });
  const firstDayOfWeek = getDay(monthStart);
  const calendarDays: (Date | null)[] = Array(firstDayOfWeek)
    .fill(null)
    .concat(days);

  const getDateStatus = (day: Date | null): DateStatus | null => {
    if (!day) return null;

    const dateStr = format(day, "yyyy-MM-dd");
    const dayRecords = selectedSubject.records.filter(
      (r) => r.date === dateStr
    );

    if (dayRecords.length === 0) {
      return { status: "no-class", classes: 0 };
    }

    const hasAbsent = dayRecords.some((r) => r.fpresent === "A");
    const totalClasses = dayRecords.reduce(
      (sum, r) => sum + parseInt(r.fnoclass || "0"),
      0
    );

    return {
      status: hasAbsent ? "absent" : "present",
      classes: totalClasses,
    };
  };

  const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">Subject Calendar View</h2>

      <div className="space-y-2">
        <label className="text-sm font-medium">Select Subject</label>
        <select
          value={selectedSubject.code}
          onChange={(e) =>
            setSelectedSubject(subjects.find((s) => s.code === e.target.value)!)
          }
          className="w-full px-4 py-2 border border-border rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring"
        >
          {subjects.map((subject) => (
            <option key={subject.code} value={subject.code}>
              {subject.name} ({subject.code}) - {subject.percentage}%
            </option>
          ))}
        </select>
      </div>

      <div className="bg-card border border-border rounded-lg p-6 shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={goToPreviousMonth}
            className="p-2 hover:bg-accent rounded-md transition-colors"
          >
            ← Previous
          </button>
          <h3 className="text-xl font-semibold">
            {format(currentDate, "MMMM yyyy")}
          </h3>
          <button
            onClick={goToNextMonth}
            className="p-2 hover:bg-accent rounded-md transition-colors"
          >
            Next →
          </button>
        </div>

        <div className="grid grid-cols-7 gap-2 mb-2">
          {dayNames.map((day) => (
            <div
              key={day}
              className="text-center text-sm font-medium text-muted-foreground py-2"
            >
              {day}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-2">
          {calendarDays.map((day, index) => {
            const status = getDateStatus(day);

            return (
              <div
                key={index}
                className={`aspect-square flex flex-col items-center justify-center p-2 rounded-md border ${
                  !day
                    ? "border-transparent"
                    : status?.status === "present"
                    ? "bg-green-50 border-green-200 dark:bg-green-950 dark:border-green-800"
                    : status?.status === "absent"
                    ? "bg-red-50 border-red-200 dark:bg-red-950 dark:border-red-800"
                    : "bg-muted/30 border-border"
                }`}
              >
                {day && (
                  <>
                    <div className="text-sm font-medium">
                      {format(day, "d")}
                    </div>
                    {status && status.status !== "no-class" && (
                      <div className="text-xs text-muted-foreground">
                        {status.classes}
                      </div>
                    )}
                  </>
                )}
              </div>
            );
          })}
        </div>

        <div className="flex gap-6 mt-6 pt-6 border-t border-border">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-green-200 dark:bg-green-800 rounded border border-green-300 dark:border-green-700"></div>
            <span className="text-sm">Present</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-red-200 dark:bg-red-800 rounded border border-red-300 dark:border-red-700"></div>
            <span className="text-sm">Absent</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-muted/30 rounded border border-border"></div>
            <span className="text-sm">No Class</span>
          </div>
        </div>
      </div>
    </div>
  );
}
