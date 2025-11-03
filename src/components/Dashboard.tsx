"use client";

import { useState, useEffect } from "react";
import {
  BarChart3,
  Calendar,
  CalendarDays,
  TrendingUp,
  AlertCircle,
} from "lucide-react";
import SubjectSummary from "./SubjectSummary";
import SubjectCalendar from "./SubjectCalendar";
import DayView from "./DayView";
import StatsView from "./StatsView";
import { processAttendanceData } from "../lib/dataProcessing";
import type {
  ProcessedAttendanceData,
  AttendanceRecord,
} from "@/types/attendance";

interface Tab {
  id: string;
  name: string;
  icon: React.ComponentType<{ className?: string }>;
}

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState<string>("summary");
  const [attendanceData, setAttendanceData] =
    useState<ProcessedAttendanceData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    fetch("/attendance_data.json")
      .then((res) => res.json())
      .then((data: AttendanceRecord[]) => {
        const processed = processAttendanceData(data);
        setAttendanceData(processed);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error loading attendance data:", err);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading attendance data...</p>
        </div>
      </div>
    );
  }

  if (!attendanceData) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center text-destructive">
          <AlertCircle className="h-12 w-12 mx-auto mb-4" />
          <p>Failed to load attendance data</p>
        </div>
      </div>
    );
  }

  const tabs: Tab[] = [
    { id: "summary", name: "Subject Summary", icon: BarChart3 },
    { id: "calendar", name: "Calendar View", icon: Calendar },
    { id: "day", name: "Daily View", icon: CalendarDays },
    { id: "stats", name: "Statistics", icon: TrendingUp },
  ];

  return (
    <div className="w-full">
      <div className="space-y-6">
        <header className="text-center space-y-2 py-6">
          <h1 className="text-4xl font-bold tracking-tight">
            Attendance Dashboard
          </h1>
          <p className="text-muted-foreground">
            Track and analyze your attendance records
          </p>
        </header>

        <div className="bg-card border border-border rounded-lg p-2">
          <nav className="flex flex-wrap gap-2">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-md transition-colors ${
                    isActive
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "hover:bg-accent hover:text-accent-foreground"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span className="font-medium">{tab.name}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="min-h-[400px]">
          {activeTab === "summary" && <SubjectSummary data={attendanceData} />}
          {activeTab === "calendar" && (
            <SubjectCalendar data={attendanceData} />
          )}
          {activeTab === "day" && <DayView data={attendanceData} />}
          {activeTab === "stats" && <StatsView data={attendanceData} />}
        </div>
      </div>
    </div>
  );
}
