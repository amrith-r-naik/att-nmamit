"use client";

import { useState, useMemo } from "react";
import { Search, AlertCircle } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import type { ProcessedAttendanceData, Subject } from "@/types/attendance";

interface SubjectsViewProps {
  data: ProcessedAttendanceData;
}

export default function SubjectsView({ data }: SubjectsViewProps) {
  const { subjects } = data;
  const [query, setQuery] = useState("");

  // Sort: at-risk subjects first, then by percentage descending
  const sortedSubjects = useMemo(() => {
    return [...subjects].sort((a, b) => {
      const aAtRisk = parseFloat(a.percentage) < 75;
      const bAtRisk = parseFloat(b.percentage) < 75;
      if (aAtRisk !== bAtRisk) return aAtRisk ? -1 : 1;
      return parseFloat(b.percentage) - parseFloat(a.percentage);
    });
  }, [subjects]);

  const filtered = useMemo(() => {
    if (!query) return sortedSubjects;
    const q = query.toLowerCase();
    return sortedSubjects.filter(
      (s) =>
        s.name.toLowerCase().includes(q) || s.code.toLowerCase().includes(q)
    );
  }, [sortedSubjects, query]);

  const atRiskCount = subjects.filter(
    (s) => parseFloat(s.percentage) < 75
  ).length;

  function getStatusColor(percentage: string) {
    const pct = parseFloat(percentage);
    if (pct >= 85) return "text-green-600 dark:text-green-500";
    if (pct >= 75) return "text-yellow-600 dark:text-yellow-500";
    return "text-red-600 dark:text-red-500";
  }

  function getBackgroundColor(percentage: string) {
    const pct = parseFloat(percentage);
    if (pct >= 85)
      return "bg-green-50 dark:bg-green-950/20 border-green-200 dark:border-green-900";
    if (pct >= 75)
      return "bg-yellow-50 dark:bg-yellow-950/20 border-yellow-200 dark:border-yellow-900";
    return "bg-red-50 dark:bg-red-950/20 border-red-200 dark:border-red-900";
  }

  return (
    <div className="space-y-4 max-w-2xl mx-auto">
      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search subjects..."
          className="pl-10"
        />
      </div>

      {/* At-risk alert */}
      {atRiskCount > 0 && (
        <div className="flex items-center gap-2 p-3 rounded-lg bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900">
          <AlertCircle className="w-4 h-4 text-red-600 dark:text-red-500 flex-shrink-0" />
          <p className="text-sm text-red-900 dark:text-red-200">
            <span className="font-semibold">{atRiskCount}</span>{" "}
            {atRiskCount === 1 ? "subject" : "subjects"} below 75%
          </p>
        </div>
      )}

      {/* Subject list */}
      <div className="space-y-3">
        {filtered.map((subject, idx) => {
          const pct = parseFloat(subject.percentage);
          const isAtRisk = pct < 75;

          const needClasses = isAtRisk
            ? Math.ceil((0.75 * subject.totalClasses - subject.present) / 0.25)
            : 0;

          return (
            <div
              key={subject.code}
              className={`p-4 rounded-lg border transition-all hover:shadow-md ${getBackgroundColor(
                subject.percentage
              )}`}
            >
              <div className="flex items-start justify-between gap-3">
                {/* Left: Subject info */}
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-base leading-tight truncate">
                    {subject.name}
                  </h3>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {subject.present}/{subject.totalClasses}
                  </p>
                </div>

                {/* Right: Percentage */}
                <div className="text-right flex-shrink-0">
                  <div
                    className={`text-2xl font-bold tabular-nums ${getStatusColor(
                      subject.percentage
                    )}`}
                  >
                    {subject.percentage}%
                  </div>
                </div>
              </div>

              {/* At-risk warning */}
              {isAtRisk && (
                <>
                  <Separator className="my-2" />
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">
                      Attend {needClasses} more{" "}
                      {needClasses === 1 ? "class" : "classes"} to reach 75%
                    </span>
                  </div>
                </>
              )}
            </div>
          );
        })}
      </div>

      {/* Empty state */}
      {filtered.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">
          <p>No subjects found matching "{query}"</p>
        </div>
      )}
    </div>
  );
}
