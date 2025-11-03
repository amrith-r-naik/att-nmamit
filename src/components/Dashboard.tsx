"use client";

import { useState, useEffect } from "react";
import {
  BarChart3,
  Calendar,
  CalendarDays,
  TrendingUp,
  AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import SubjectsView from "./SubjectsView";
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
  // mobile-first: default to subjects-only focus
  const [activeTab, setActiveTab] = useState<string>("subjects");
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
    { id: "subjects", name: "Subjects", icon: BarChart3 },
    { id: "calendar", name: "Calendar", icon: Calendar },
    { id: "day", name: "Daily", icon: CalendarDays },
    { id: "stats", name: "Stats", icon: TrendingUp },
  ];

  return (
    <div className="w-full">
      <div className="space-y-4">
        <header className="text-center py-4">
          <h1 className="text-2xl font-bold tracking-tight">Attendance</h1>
          <p className="text-sm text-muted-foreground">
            Subjects focused dashboard
          </p>
        </header>

        {/* Desktop / tablet tabs (visible from md up) */}
        <div className="hidden md:block">
          <Tabs
            value={activeTab}
            onValueChange={setActiveTab}
            className="w-full"
          >
            <TabsList className="grid w-full grid-cols-4">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <TabsTrigger key={tab.id} value={tab.id} className="gap-2">
                    <Icon className="h-4 w-4" />
                    <span>{tab.name}</span>
                  </TabsTrigger>
                );
              })}
            </TabsList>
          </Tabs>
        </div>

        <div className="min-h-[420px] pb-20 md:pb-4">
          {activeTab === "subjects" && <SubjectsView data={attendanceData} />}
          {activeTab === "calendar" && (
            <SubjectCalendar data={attendanceData} />
          )}
          {activeTab === "day" && <DayView data={attendanceData} />}
          {activeTab === "stats" && <StatsView data={attendanceData} />}
        </div>
      </div>

      {/* Bottom navigation - mobile first, thumb friendly */}
      <nav className="fixed left-0 right-0 bottom-0 bg-card/95 backdrop-blur-sm border-t border-border shadow-lg md:hidden z-50">
        <div className="safe-bottom">
          <div className="flex items-center justify-around px-2 py-3">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <Button
                  key={tab.id}
                  variant={isActive ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex flex-col items-center justify-center gap-1 h-auto py-2 min-w-[64px] ${
                    isActive ? "" : "text-muted-foreground"
                  }`}
                >
                  <Icon className="w-6 h-6" />
                  <span className="text-xs font-medium">{tab.name}</span>
                </Button>
              );
            })}
          </div>
        </div>
      </nav>
    </div>
  );
}
