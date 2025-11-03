"use client";

import type { ProcessedAttendanceData } from "@/types/attendance";

interface SubjectSummaryProps {
  data: ProcessedAttendanceData;
}

export default function SubjectSummary({ data }: SubjectSummaryProps) {
  const { subjects } = data;

  const sortedSubjects = [...subjects].sort(
    (a, b) => parseFloat(b.percentage) - parseFloat(a.percentage)
  );

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">Subject Summary</h2>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {sortedSubjects.map((subject) => (
          <div
            key={subject.code}
            className="bg-card border border-border rounded-lg p-6 shadow-sm hover:shadow-md transition-shadow"
          >
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold">{subject.name}</h3>
                <p className="text-sm text-muted-foreground">{subject.code}</p>
              </div>

              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-bold text-primary">
                  {subject.percentage}%
                </span>
                <span className="text-sm text-muted-foreground">
                  attendance
                </span>
              </div>

              <div className="grid grid-cols-3 gap-4 pt-4 border-t border-border">
                <div className="text-center">
                  <div className="text-2xl font-bold">
                    {subject.totalClasses}
                  </div>
                  <div className="text-xs text-muted-foreground">Total</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600">
                    {subject.present}
                  </div>
                  <div className="text-xs text-muted-foreground">Present</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-red-600">
                    {subject.absent}
                  </div>
                  <div className="text-xs text-muted-foreground">Absent</div>
                </div>
              </div>

              {parseFloat(subject.percentage) < 75 && (
                <div className="bg-destructive/10 text-destructive text-sm px-3 py-2 rounded-md font-medium">
                  ⚠️ Below 75% - At Risk!
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
