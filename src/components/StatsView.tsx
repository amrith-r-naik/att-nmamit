"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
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
        <Card>
          <CardContent className="p-6 text-center">
            <div className="text-4xl font-bold text-primary mb-2">
              {stats.overallPercentage}%
            </div>
            <div className="text-sm text-muted-foreground">
              Overall Attendance
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6 text-center">
            <div className="text-4xl font-bold mb-2">{stats.totalClasses}</div>
            <div className="text-sm text-muted-foreground">Total Classes</div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6 text-center">
            <div className="text-4xl font-bold mb-2">{daysAttended}</div>
            <div className="text-sm text-muted-foreground">Days Attended</div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6 text-center">
            <div className="text-4xl font-bold text-green-600 mb-2">
              {stats.totalPresent}
            </div>
            <div className="text-sm text-muted-foreground">Classes Present</div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6 text-center">
            <div className="text-4xl font-bold text-red-600 mb-2">
              {stats.totalAbsent}
            </div>
            <div className="text-sm text-muted-foreground">Classes Missed</div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6 text-center">
            <div className="text-4xl font-bold mb-2">{stats.subjectCount}</div>
            <div className="text-sm text-muted-foreground">Total Subjects</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Best Performing Subject</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="text-xl font-bold">{bestSubject.name}</div>
            <Badge variant="secondary">{bestSubject.code}</Badge>
            <div className="text-3xl font-bold text-green-600">
              {bestSubject.percentage}%
            </div>
            <div className="text-sm text-muted-foreground">
              {bestSubject.present}/{bestSubject.totalClasses} classes attended
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Needs Improvement</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="text-xl font-bold">{worstSubject.name}</div>
            <Badge variant="secondary">{worstSubject.code}</Badge>
            <div className="text-3xl font-bold text-orange-600">
              {worstSubject.percentage}%
            </div>
            <div className="text-sm text-muted-foreground">
              {worstSubject.present}/{worstSubject.totalClasses} classes
              attended
            </div>
          </CardContent>
        </Card>
      </div>

      {atRiskSubjects.length > 0 && (
        <Card className="border-destructive/50 bg-destructive/5">
          <CardHeader>
            <CardTitle className="text-destructive">
              ⚠️ Subjects At Risk (Below 75%)
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {atRiskSubjects.map((subject: Subject) => (
              <Card key={subject.code}>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="font-semibold">{subject.name}</div>
                      <Badge variant="outline" className="mt-1">
                        {subject.code}
                      </Badge>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-destructive">
                        {subject.percentage}%
                      </div>
                      <div className="text-xs text-muted-foreground">
                        Need{" "}
                        {Math.ceil(
                          0.75 * subject.totalClasses - subject.present
                        )}{" "}
                        more
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
