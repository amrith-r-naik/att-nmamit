"use client";

import { useState } from "react";
import { BarChart3, Calendar, CalendarDays, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import SubjectsView from "./SubjectsView";
import SubjectCalendar from "./SubjectCalendar";
import DayView from "./DayView";
import StatsView from "./StatsView";
import WelcomeScreen from "./WelcomeScreen";
import LoadingScreen from "./LoadingScreen";
import SyncControl from "./SyncControl";
import UserSettings from "./UserSettings";
import { useAttendanceData } from "@/hooks/useAttendanceData";
import { processAttendanceData } from "../lib/dataProcessing";
import type { ProcessedAttendanceData } from "@/types/attendance";

interface Tab {
  id: string;
  name: string;
  icon: React.ComponentType<{ className?: string }>;
}

export default function Dashboard() {
  // mobile-first: default to subjects-only focus
  const [activeTab, setActiveTab] = useState<string>("subjects");

  // Use attendance data hook
  const {
    data,
    regno,
    lastSyncTime,
    isLoading,
    isFetching,
    isValidating,
    error,
    validateAndFetch,
    refreshData,
    incrementalFetch,
    clearData,
    hasData,
    isFirstTime,
  } = useAttendanceData();

  // Process data for components
  const attendanceData: ProcessedAttendanceData | null = data
    ? processAttendanceData(data)
    : null;

  // Show loading screen on initial load
  if (isLoading) {
    return <LoadingScreen />;
  }

  // Show welcome screen for first-time users
  if (isFirstTime || !hasData) {
    return (
      <WelcomeScreen
        onSubmit={validateAndFetch}
        isLoading={isValidating || isFetching}
        error={error}
      />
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
        <header className="flex items-center justify-between py-4 px-4 md:px-0">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Attendance</h1>
            <p className="text-sm text-muted-foreground">Track your progress</p>
          </div>
          <div className="flex items-center gap-2">
            <SyncControl
              lastSyncTime={lastSyncTime}
              onFullSync={refreshData}
              onIncrementalSync={incrementalFetch}
              isSyncing={isFetching}
            />
            {regno && (
              <UserSettings
                currentRegno={regno}
                onChangeUser={validateAndFetch}
                onClearData={clearData}
                isLoading={isFetching}
              />
            )}
          </div>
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
          {activeTab === "subjects" && attendanceData && (
            <SubjectsView data={attendanceData} />
          )}
          {activeTab === "calendar" && attendanceData && (
            <SubjectCalendar data={attendanceData} />
          )}
          {activeTab === "day" && attendanceData && (
            <DayView data={attendanceData} />
          )}
          {activeTab === "stats" && attendanceData && (
            <StatsView data={attendanceData} />
          )}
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
