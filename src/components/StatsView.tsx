"use client";

import { getOverallStats } from "../lib/dataProcessing";
import type { ProcessedAttendanceData, Subject } from "@/types/attendance";

interface StatsViewProps {
  data: ProcessedAttendanceData;
}

export default function StatsView({ data }: StatsViewProps) {
  const { subjects, allRecords } = data;
  const stats = getOverallStats(subjects);

  const bestSubject = subjects.reduce(
    (best, current) =>
      parseFloat(current.percentage) > parseFloat(best.percentage)
        ? current
        : best,
    subjects[0]
  );

  const worstSubject = subjects.reduce(
    (worst, current) =>
      parseFloat(current.percentage) < parseFloat(worst.percentage)
        ? current
        : worst,
    subjects[0]
  );

  const atRiskSubjects = subjects.filter((s) => parseFloat(s.percentage) < 75);

  const uniqueDates = new Set(allRecords.map((r) => r.date));
  const daysAttended = uniqueDates.size;

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">Statistics & Insights</h2>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <div className="bg-card border border-border rounded-lg p-6 text-center shadow-sm">
          <div className="text-4xl font-bold text-primary mb-2">
            {stats.overallPercentage}%
          </div>
          <div className="text-sm text-muted-foreground">
            Overall Attendance
          </div>
        </div>

        <div className="bg-card border border-border rounded-lg p-6 text-center shadow-sm">
          <div className="text-4xl font-bold mb-2">{stats.totalClasses}</div>
          <div className="text-sm text-muted-foreground">Total Classes</div>
        </div>

        <div className="bg-card border border-border rounded-lg p-6 text-center shadow-sm">
          <div className="text-4xl font-bold mb-2">{daysAttended}</div>
          <div className="text-sm text-muted-foreground">Days Attended</div>
        </div>

        <div className="bg-card border border-border rounded-lg p-6 text-center shadow-sm">
          <div className="text-4xl font-bold text-green-600 mb-2">
            {stats.totalPresent}
          </div>
          <div className="text-sm text-muted-foreground">Classes Present</div>
        </div>

        <div className="bg-card border border-border rounded-lg p-6 text-center shadow-sm">
          <div className="text-4xl font-bold text-red-600 mb-2">
            {stats.totalAbsent}
          </div>
          <div className="text-sm text-muted-foreground">Classes Missed</div>
        </div>

        <div className="bg-card border border-border rounded-lg p-6 text-center shadow-sm">
          <div className="text-4xl font-bold mb-2">{stats.subjectCount}</div>
          <div className="text-sm text-muted-foreground">Total Subjects</div>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="bg-card border border-border rounded-lg p-6 shadow-sm">
          <h3 className="text-lg font-semibold mb-4">
            Best Performing Subject
          </h3>
          <div className="space-y-3">
            <div className="text-xl font-bold">{bestSubject.name}</div>
            <div className="text-sm text-muted-foreground">
              {bestSubject.code}
            </div>
            <div className="text-3xl font-bold text-green-600">
              {bestSubject.percentage}%
            </div>
            <div className="text-sm text-muted-foreground">
              {bestSubject.present}/{bestSubject.totalClasses} classes attended
            </div>
          </div>
        </div>

        <div className="bg-card border border-border rounded-lg p-6 shadow-sm">
          <h3 className="text-lg font-semibold mb-4">Needs Improvement</h3>
          <div className="space-y-3">
            <div className="text-xl font-bold">{worstSubject.name}</div>
            <div className="text-sm text-muted-foreground">
              {worstSubject.code}
            </div>
            <div className="text-3xl font-bold text-orange-600">
              {worstSubject.percentage}%
            </div>
            <div className="text-sm text-muted-foreground">
              {worstSubject.present}/{worstSubject.totalClasses} classes
              attended
            </div>
          </div>
        </div>
      </div>

      {atRiskSubjects.length > 0 && (
        <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-6">
          <h3 className="text-lg font-semibold mb-4 text-destructive">
            ⚠️ Subjects At Risk (Below 75%)
          </h3>
          <div className="space-y-3">
            {atRiskSubjects.map((subject: Subject) => (
              <div
                key={subject.code}
                className="bg-card border border-border rounded-lg p-4"
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="font-semibold">{subject.name}</div>
                    <div className="text-sm text-muted-foreground">
                      {subject.code}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-destructive">
                      {subject.percentage}%
                    </div>
                    <div className="text-xs text-muted-foreground">
                      Need{" "}
                      {Math.ceil(0.75 * subject.totalClasses - subject.present)}{" "}
                      more
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
